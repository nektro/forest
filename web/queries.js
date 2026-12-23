// Compiled queries as bytes, so that pages do not have to compile them. The build adds them to
// each grammar's wasm (web/precompile.ts), and forest.js puts them back into the memory of
// web-tree-sitter.

/**
 * The version of web-tree-sitter whose memory layout this file knows. Before changing it, compare
 * `struct TSQuery` and the structs it is made of (lib/src/query.c in tree-sitter) with the numbers
 * below.
 */
export const LAYOUT_VERSION = "0.27.3";

// `TSQuery` is 13 arrays, a pointer to the language, and a count. Each array is a pointer, a size
// and a capacity. Only the elements of `capture_quantifiers` have pointers in them: they are
// arrays of bytes.
const QUERY_SIZE = 164;
const LANGUAGE = 156;
const QUANTIFIERS = 48;
const ARRAY_SIZE = 12;
/** Where each array is in `TSQuery`, and the size of its elements. */
const ARRAYS = [
  [0, 1], // captures.characters
  [12, 8], // captures.slices
  [24, 1], // predicate_values.characters
  [36, 8], // predicate_values.slices
  [QUANTIFIERS, ARRAY_SIZE],
  [60, 20], // steps
  [72, 6], // pattern_map
  [84, 8], // predicate_steps
  [96, 28], // patterns
  [108, 8], // step_offsets
  [120, 2], // negated_fields
  [132, 1], // string_buffer
  [144, 2], // repeat_symbols_with_rootless_patterns
];

const align = (n) => (n + 3) & ~3;

function concat(parts) {
  const out = new Uint8Array(parts.reduce((n, part) => n + part.length, 0));
  let at = 0;
  for (const part of parts) {
    out.set(part, at);
    at += part.length;
  }
  return out;
}

/**
 * Copy a query out of web-tree-sitter's module `C`: the struct, the contents of its arrays, and
 * then the arrays in `capture_quantifiers`. Pointers and capacities are 0.
 */
export function snapshot(C, query) {
  const memory = new DataView(C.HEAPU8.buffer);
  const u32 = (at) => memory.getUint32(at, true);
  const contents = (array, size) => {
    const length = u32(array + 4) * size;
    const out = new Uint8Array(align(length));
    out.set(C.HEAPU8.subarray(u32(array), u32(array) + length));
    return out;
  };
  const clear = (bytes, array) => {
    bytes.fill(0, array, array + 4);
    bytes.fill(0, array + 8, array + 12);
  };

  const struct = C.HEAPU8.slice(query, query + QUERY_SIZE);
  struct.fill(0, LANGUAGE, LANGUAGE + 4);
  const parts = [struct];
  const quantifiers = [];
  for (const [at, size] of ARRAYS) {
    const part = contents(query + at, size);
    if (at === QUANTIFIERS) {
      for (let i = 0; i < part.length; i += ARRAY_SIZE) {
        quantifiers.push(contents(u32(query + at) + i, 1));
        clear(part, i);
      }
    }
    clear(struct, at);
    parts.push(part);
  }
  return concat([...parts, ...quantifiers]);
}

/** Make a query from a snapshot, for the language at an address. Returns the query's address. */
export function restore(C, language, bytes) {
  let from = QUERY_SIZE;
  // Deleting a query frees its arrays one by one, so each gets its own memory. Allocating can
  // replace C.HEAPU8.
  const fill = (array, size) => {
    const count = new DataView(C.HEAPU8.buffer).getUint32(array + 4, true);
    const length = count * size;
    const address = length ? C._malloc(length) : 0;
    C.HEAPU8.set(bytes.subarray(from, from + length), address);
    from += align(length);
    const memory = new DataView(C.HEAPU8.buffer);
    memory.setUint32(array, address, true);
    memory.setUint32(array + 8, count, true);
    return [address, count];
  };

  const query = C._malloc(QUERY_SIZE);
  C.HEAPU8.set(bytes.subarray(0, QUERY_SIZE), query);
  let quantifiers = [0, 0];
  for (const [at, size] of ARRAYS) {
    const array = fill(query + at, size);
    if (at === QUANTIFIERS) quantifiers = array;
  }
  for (let i = 0; i < quantifiers[1]; i++) fill(quantifiers[0] + i * ARRAY_SIZE, 1);
  new DataView(C.HEAPU8.buffer).setUint32(query + LANGUAGE, language, true);
  return query;
}

/**
 * `new Query(language, source)`, but with a snapshot in place of compiling, if there is one.
 * `C` is the object that was given to `Parser.init`.
 */
export function makeQuery(Query, C, language, source, bytes) {
  // If something else called Parser.init first, C is not the module.
  if (!bytes || !C?._ts_query_new) return new Query(language, source);
  const compile = C._ts_query_new;
  C._ts_query_new = (address) => restore(C, address, bytes);
  try {
    return new Query(language, source);
  } finally {
    C._ts_query_new = compile;
  }
}

// ---- In a wasm file ----

// A custom section holds the size of a JSON header, the header, and the snapshots:
//
//   { layout: LAYOUT_VERSION, queries: { [kind]: { source: hash, size } } }
const SECTION = "forest.queries";

function hash(text) {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193);
  return h >>> 0;
}

function leb(n) {
  const out = [];
  for (; n > 127; n >>>= 7) out.push((n & 127) | 128);
  return Uint8Array.from([...out, n]);
}

/** Add snapshots to a wasm file. `queries` is `[kind, source, snapshot]`s. */
export function addQueries(wasm, queries) {
  const encoder = new TextEncoder();
  const header = { layout: LAYOUT_VERSION, queries: {} };
  for (const [kind, source, bytes] of queries) header.queries[kind] = { source: hash(source), size: bytes.length };
  const json = encoder.encode(JSON.stringify(header));
  const name = encoder.encode(SECTION);
  const size = new Uint8Array(4);
  new DataView(size.buffer).setUint32(0, json.length, true);
  const content = concat([leb(name.length), name, size, json, ...queries.map(([, , bytes]) => bytes)]);
  return concat([wasm, Uint8Array.of(0), leb(content.length), content]);
}

/**
 * The snapshots in a wasm file by kind, given the sources by kind. Those of other sources or for
 * another version of web-tree-sitter are left out.
 */
export function readQueries(wasm, sources) {
  const found = {};
  const decoder = new TextDecoder();
  let at = 8;
  const number = () => {
    let n = 0;
    for (let shift = 0; ; shift += 7) {
      const byte = wasm[at++];
      n |= (byte & 127) << shift;
      if (!(byte & 128)) return n >>> 0;
    }
  };
  while (at < wasm.length) {
    const id = wasm[at++];
    const size = number();
    const end = at + size;
    if (id === 0) {
      const length = number();
      const name = decoder.decode(wasm.subarray(at, at + length));
      at += length;
      if (name === SECTION) {
        const headerSize = new DataView(wasm.buffer, wasm.byteOffset + at).getUint32(0, true);
        at += 4;
        const header = JSON.parse(decoder.decode(wasm.subarray(at, at + headerSize)));
        at += headerSize;
        if (header.layout !== LAYOUT_VERSION) return found;
        for (const [kind, query] of Object.entries(header.queries)) {
          // A copy, so as not to keep the whole file.
          if (sources[kind] !== undefined && hash(sources[kind]) === query.source) found[kind] = wasm.slice(at, at + query.size);
          at += query.size;
        }
        return found;
      }
    }
    at = end;
  }
  return found;
}
