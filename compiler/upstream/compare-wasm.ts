// Compares WebAssembly modules from this compiler with ones that clang made of the C parser.
//
// Usage: bun upstream/compare-wasm.ts OURS_DIR CLANG_DIR LANGUAGE...
//
// Both directories have files named tree-sitter-LANGUAGE.wasm; `tree-sitter build --wasm` makes
// those for the second one. This compares:
//
//   - all tables of the language
//   - the lexers, step by step, from every state and on every kind of character
//   - trees that web-tree-sitter makes of the examples in ../languages, also when damaged
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { Language, Parser, type Tree } from "web-tree-sitter";

const [oursDir, clangDir, ...names] = process.argv.slice(2);
const languages = join(import.meta.dir, "../../languages");

let seed = 1;
function random(n: number): number {
  seed = (Math.imul(seed, 1103515245) + 12345) & 0x7fffffff;
  return (seed >> 8) % n;
}

// ---- Tables ----

const LANGUAGE_FIELDS = ["abi", "symbols", "aliases", "tokens", "externals", "states", "largeStates", "productions", "fields"];

type Lex = (lexer: number, state: number) => number;

class Module {
  view: DataView;
  table: WebAssembly.Table;
  at: number;
  log: string[] = [];
  text: number[] = [];
  place = 0;
  // How often the lexer asked for the end of the text.
  asked = 0;

  constructor(file: string) {
    const bytes = readFileSync(file);
    const memory = new WebAssembly.Memory({ initial: Math.ceil(bytes.length / 65536) + 32 });
    this.table = new WebAssembly.Table({ initial: 16, element: "anyfunc" });
    const constant = (value: number) => new WebAssembly.Global({ value: "i32", mutable: false }, value);
    const env = {
      memory,
      __indirect_function_table: this.table,
      __memory_base: constant(131072),
      __table_base: constant(8),
      __stack_pointer: new WebAssembly.Global({ value: "i32", mutable: true }, 65536),
    };
    const { exports } = new WebAssembly.Instance(new WebAssembly.Module(bytes), { env });
    (exports.__wasm_apply_data_relocs as () => void)();
    this.view = new DataView(memory.buffer);
    const name = Object.keys(exports).find((x) => x.startsWith("tree_sitter_"))!;
    this.at = (exports[name] as () => number)();
    this.addCallbacks();
  }

  u32 = (p: number) => this.view.getUint32(p, true);
  u16 = (p: number) => this.view.getUint16(p, true);
  field = (offset: number) => this.u32(this.at + offset);

  string(p: number): string | null {
    if (p === 0) return null;
    let end = p;
    while (this.view.getUint8(end)) end++;
    return new TextDecoder().decode(new Uint8Array(this.view.buffer, p, end - p));
  }

  hex = (p: number, size: number) => (p === 0 ? "none" : Buffer.from(this.view.buffer, p, size).toString("base64"));

  // Everything that a language points to, as text. Padding and unused bytes are left out.
  tables(): Record<string, unknown> {
    const n = Object.fromEntries(LANGUAGE_FIELDS.map((name, i) => [name, this.field(i * 4)]));
    const longest = this.u16(this.at + 36);
    const all = n.symbols + n.aliases;
    const out: Record<string, unknown> = { ...n, longest };
    out.parseTable = this.hex(this.field(40), n.largeStates * n.symbols * 2);
    let actions = 1;
    const place = (sym: number, value: number) => {
      if (sym < n.tokens) actions = Math.max(actions, value + 1);
    };
    for (let s = 0; s < n.largeStates; s++) for (let c = 0; c < n.tokens; c++) place(c, this.u16(this.field(40) + (s * n.symbols + c) * 2));
    const small: number[][] = [];
    for (let i = 0; i < n.states - n.largeStates; i++) {
      let p = this.field(44) + this.u32(this.field(48) + i * 4) * 2;
      const row = [this.u32(this.field(48) + i * 4), this.u16(p)];
      p += 2;
      for (let g = row[1]; g > 0; g--) {
        const count = this.u16(p + 2);
        place(this.u16(p + 4), this.u16(p));
        for (let k = 0; k < count + 2; k++) row.push(this.u16(p + k * 2));
        p += 4 + count * 2;
      }
      small.push(row);
    }
    out.small = small;
    const list: unknown[] = [];
    for (let k = 0; k < actions; ) {
      const p = this.field(52) + k * 8;
      const count = this.view.getUint8(p);
      list.push([k, count, this.view.getUint8(p + 1)]);
      for (let j = 1; j <= count; j++) {
        const a = p + j * 8;
        const type = this.view.getUint8(a);
        list.push(type > 1 ? type : this.hex(a, type === 0 ? 6 : 8).replace(/^AP/, "AA"));
      }
      k += count + 1;
    }
    out.actions = list;
    out.names = Array.from({ length: all }, (_, i) => this.string(this.u32(this.field(56) + i * 4)));
    if (n.fields) {
      out.fieldNames = Array.from({ length: n.fields + 1 }, (_, i) => this.string(this.u32(this.field(60) + i * 4)));
      out.fieldMaps = Array.from({ length: n.productions }, (_, i) => {
        const index = this.u16(this.field(64) + i * 4);
        return this.hex(this.field(68) + index * 4, this.u16(this.field(64) + i * 4 + 2) * 4);
      });
    }
    out.metadata = this.hex(this.field(72), all * 3);
    out.publicSymbols = this.hex(this.field(76), all * 2);
    const map: number[] = [];
    for (let p = this.field(80); ; ) {
      const sym = this.u16(p);
      map.push(sym);
      if (sym === 0) break;
      const count = this.u16(p + 2);
      for (let k = 0; k <= count; k++) map.push(this.u16(p + 2 + k * 2));
      p += 4 + count * 2;
    }
    out.aliasMap = map;
    out.aliasSequences = this.hex(this.field(84), n.productions * longest * 2);
    out.modes = this.hex(this.field(88), n.states * 6);
    out.hasKeywords = this.field(96) !== 0;
    out.word = this.u16(this.at + 100);
    out.scanner = this.hex(this.at + 104, 28);
    out.primary = this.hex(this.field(132), n.states * 2);
    out.name = this.string(this.field(136));
    const longestSet = this.u16(this.at + 144);
    out.longestSet = longestSet;
    let sets = 0;
    for (let s = 0; s < n.states; s++) sets = Math.max(sets, this.u16(this.field(88) + s * 6 + 4));
    out.reserved = sets ? this.hex(this.field(140), (sets + 1) * longestSet * 2) : this.field(140);
    const supertypes = this.field(148);
    out.supertypes = Array.from({ length: supertypes }, (_, i) => {
      const sym = this.u16(this.field(152) + i * 2);
      const slice = this.field(156) + sym * 4;
      return [sym, this.hex(this.field(160) + this.u16(slice) * 2, this.u16(slice + 2) * 2)];
    });
    out.version = this.hex(this.at + 164, 3);
    return out;
  }

  // ---- Lexers ----

  // Functions for the lexer to call. JavaScript functions cannot go into a table by themselves,
  // so a module that imports and exports them wraps them.
  addCallbacks() {
    const wrapper = new Uint8Array([
      0, 0x61, 0x73, 0x6d, 1, 0, 0, 0,
      1, 15, 3, 0x60, 2, 0x7f, 0x7f, 0, 0x60, 1, 0x7f, 0, 0x60, 1, 0x7f, 1, 0x7f,
      2, 19, 3, 1, 0x65, 1, 0x61, 0, 0, 1, 0x65, 1, 0x62, 0, 1, 1, 0x65, 1, 0x63, 0, 2,
      7, 13, 3, 1, 0x61, 0, 0, 1, 0x62, 0, 1, 1, 0x63, 0, 2,
    ]);
    const e = {
      a: (_: number, skip: number) => {
        this.log.push(skip ? "skip" : "advance");
        this.place++;
        this.look();
      },
      b: () => this.log.push(`accept ${this.u16(LEXER + 4)}`),
      c: () => {
        this.asked++;
        return this.place >= this.text.length ? 1 : 0;
      },
    };
    const { exports } = new WebAssembly.Instance(new WebAssembly.Module(wrapper), { e });
    [exports.a, exports.b, exports.c].forEach((f, i) => this.table.set(i + 1, f as never));
    this.view.setUint32(LEXER + 8, 1, true);
    this.view.setUint32(LEXER + 12, 2, true);
    this.view.setUint32(LEXER + 24, 3, true);
  }

  look() {
    this.view.setInt32(LEXER, this.text[this.place] ?? 0, true);
  }

  lex(offset: number, state: number, text: number[]): string {
    this.text = text;
    this.place = 0;
    this.log = [];
    this.look();
    const found = (this.table.get(this.field(offset)) as Lex)(LEXER, state);
    return `${found & 1} ${this.log.join(" ")}`;
  }
}

const LEXER = 70000;

function compareLexers(ours: Module, clang: Module, samples: string[]): { steps: number; bad: string[] } {
  const interesting = new Set<number>([-1, 0, 0xd800, 0xdbff, 0xdc00, 0xdfff, 0x10ffff, 0x80, 0xffff, 0x10000]);
  for (let c = 0; c < 128; c++) interesting.add(c);
  for (const s of samples) for (const c of s) interesting.add(c.codePointAt(0)!);
  const wide = [...interesting];
  let steps = 0;
  const bad: string[] = [];
  for (const offset of [92, 96]) {
    if (ours.field(offset) === 0) continue;
    const count = stateCount(ours, offset);
    for (let state = 0; state <= count; state++) {
      const tests = wide.map((c) => [c]);
      tests.push([]);
      for (let k = 0; k < 40; k++) {
        tests.push([random(0x110000)]);
        tests.push(Array.from({ length: 2 + random(8) }, () => (random(4) ? 32 + random(95) : wide[random(wide.length)])));
        const s = samples[random(samples.length)];
        const at = random(s.length);
        tests.push([...s.slice(at, at + 20)].map((c) => c.codePointAt(0)!));
      }
      for (const text of tests) {
        steps++;
        const a = ours.lex(offset, state, text);
        const b = clang.lex(offset, state, text);
        if (a !== b && bad.length < 5) bad.push(`lexer at ${offset}, state ${state}, text ${text}: ${a} instead of ${b}`);
      }
    }
  }
  return { steps, bad };
}

// States that do not exist return at once, without asking for the end of the text.
function stateCount(m: Module, offset: number): number {
  let count = 0;
  for (;;) {
    const before = m.asked;
    m.lex(offset, count, []);
    if (m.asked === before) return count;
    count++;
  }
}

// ---- Trees ----

function show(tree: Tree): string {
  const out: string[] = [];
  const c = tree.walk();
  for (;;) {
    out.push(`${c.nodeType}${c.nodeIsNamed ? "" : "'"}${c.nodeIsMissing ? "?" : ""}:${c.currentFieldName ?? ""}:${c.startIndex}-${c.endIndex}:${c.currentNode.parseState}`);
    if (c.gotoFirstChild()) {
      out.push("(");
      continue;
    }
    while (!c.gotoNextSibling()) {
      if (!c.gotoParent()) {
        c.delete();
        return out.join(" ");
      }
      out.push(")");
    }
  }
}

function damage(text: string): string {
  let s = text;
  for (let k = 1 + random(4); k > 0; k--) {
    const at = random(s.length + 1);
    const what = random(5);
    if (what === 0) s = s.slice(0, at) + s.slice(at + 1 + random(12));
    else if (what === 1) s = s.slice(0, at) + String.fromCharCode(32 + random(95)) + s.slice(at);
    else if (what === 2) s = s.slice(0, at) + ["\ud83d", "\udc00", "\0", "é", "漢", "\ud83d\ude00", "\u00a0", "\ufeff"][random(8)] + s.slice(at);
    else if (what === 3) s = s.slice(0, at);
    else {
      const from = random(s.length + 1);
      s = s.slice(0, at) + s.slice(from, from + random(30)) + s.slice(at);
    }
  }
  return s;
}

function examples(name: string): string[] {
  const out: string[] = [];
  for (const dir of ["examples", "test/corpus"]) {
    const path = join(languages, name, dir);
    for (const f of readdirSync(path, { recursive: true, withFileTypes: true })) {
      if (!f.isFile() || f.name.startsWith(".")) continue;
      const text = readFileSync(join(f.parentPath, f.name), "utf8");
      if (dir === "examples") out.push(text);
      else for (const part of text.split(/^=+$\n.*\n(?:.*\n)*?=+$\n/m).slice(1)) out.push(part.split(/^---+$/m)[0]);
    }
  }
  return out.filter((x) => x.trim().length > 0);
}

await Parser.init();
let failed = 0;
for (const name of names) {
  const file = `tree-sitter-${name}.wasm`;
  const problems: string[] = [];
  const ours = new Module(join(oursDir, file));
  const clang = new Module(join(clangDir, file));
  const a = ours.tables();
  const b = clang.tables();
  for (const key of Object.keys(b)) if (JSON.stringify(a[key]) !== JSON.stringify(b[key])) problems.push(`${key} is not the same`);

  const texts = examples(name);
  const { steps, bad } = compareLexers(ours, clang, texts);
  problems.push(...bad);

  const parser = new Parser();
  const [x, y] = [await Language.load(join(oursDir, file)), await Language.load(join(clangDir, file))];
  const parse = (l: Language, text: string) => {
    parser.setLanguage(l);
    const tree = parser.parse(text)!;
    const out = show(tree);
    tree.delete();
    return out;
  };
  const inputs = [...texts];
  for (let k = 0; k < 300; k++) inputs.push(damage(texts[random(texts.length)].slice(0, 3000)));
  let different = 0;
  for (const text of inputs) if (parse(x, text) !== parse(y, text)) different++;
  if (different) problems.push(`${different} trees are not the same`);

  failed += problems.length ? 1 : 0;
  console.log(`${problems.length ? "FAIL" : "ok  "} ${name}: ${steps} lexer runs, ${inputs.length} trees`);
  for (const p of problems) console.log(`  ${p}`);
}
process.exit(failed ? 1 : 0);
