// Compiles a grammar's queries at build time, and adds them to its wasm.

import { Language, Parser, Query } from "web-tree-sitter";
import runtime from "web-tree-sitter/package.json";
import { addQueries, LAYOUT_VERSION, makeQuery, snapshot } from "./queries.js";

const C = {};
let ready: Promise<void> | undefined;

/** All that can be asked of a query, as text. */
function describe(query: Query, parser: Parser, samples: string[]): string {
  const patterns = Array.from({ length: query.patternCount() }, (_, i) => [
    query.startIndexForPattern(i),
    query.endIndexForPattern(i),
    query.isPatternRooted(i),
    query.isPatternNonLocal(i),
  ]);
  const results = samples.map((source) => {
    const tree = parser.parse(source)!;
    try {
      return [query.matches(tree.rootNode), query.captures(tree.rootNode)].map((list) =>
        JSON.stringify(list, (key, value) => (key === "node" ? [value.type, value.startIndex, value.endIndex] : value)),
      );
    } finally {
      tree.delete();
    }
  });
  const { captureNames, captureQuantifiers, predicates, setProperties, assertedProperties, refutedProperties } = query;
  return JSON.stringify([
    patterns, results, captureNames, captureQuantifiers, predicates, setProperties, assertedProperties, refutedProperties,
  ]);
}

/**
 * The wasm of a grammar with its queries added, given the queries' sources by kind. Fails if a
 * restored query does not do the same as the compiled one on the samples.
 */
export async function precompile(name: string, wasm: Uint8Array, sources: Record<string, string>, samples: string[]): Promise<Uint8Array> {
  if (runtime.version !== LAYOUT_VERSION) {
    throw new Error(`web/queries.js is for web-tree-sitter ${LAYOUT_VERSION}, not ${runtime.version}; see LAYOUT_VERSION there`);
  }
  await (ready ??= Parser.init(C));
  const language = await Language.load(wasm);
  const parser = new Parser();
  parser.setLanguage(language);
  const queries: [string, string, Uint8Array][] = [];
  for (const [kind, source] of Object.entries(sources)) {
    const compiled = new Query(language, source);
    const bytes = snapshot(C, compiled[0]);
    const expected = describe(compiled, parser, samples);
    compiled.delete();
    const restored = makeQuery(Query, C, language, source, bytes);
    if (describe(restored, parser, samples) !== expected) throw new Error(`${name}: the precompiled ${kind} query is not right`);
    restored.delete();
    queries.push([kind, source, bytes]);
  }
  parser.delete();
  return addQueries(wasm, queries);
}
