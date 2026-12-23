# compiler

[tree-sitter](https://github.com/tree-sitter/tree-sitter) 0.27, rewritten in
[Blood](https://github.com/anomalyco/blood) from upstream's source. It has the parser generator and
the runtime, and needs no C code: it can parse a language straight from its `grammar.json`. Only
making that from a `grammar.js` needs [bun](https://bun.sh), to run the JavaScript.

It does not use the `tree_sitter` package that comes with Blood. Unicode properties and case
folding do come from Blood's `regex` package, which `blood pkg fetch` downloads.

## Usage

Needs Blood 0.0.19. Run these in this directory.

```bash
blood pkg fetch
blood build ts.main -o tree-sitter
```

| Command | What it does |
| --- | --- |
| `./tree-sitter generate GRAMMAR OUT_DIR` | Write all of the next three, from a `grammar.js`, or from a `grammar.json` (which it then does not write). The module is `tree-sitter-NAME.wasm` |
| `./tree-sitter grammar GRAMMAR.JS OUT.JSON` | Write `grammar.json` |
| `./tree-sitter node-types GRAMMAR.JSON OUT.JSON` | Write `node-types.json` |
| `./tree-sitter wasm GRAMMAR.JSON OUT.WASM` | Write a WebAssembly module for web-tree-sitter |
| `./tree-sitter parse GRAMMAR.JSON FILE...` | Print the trees of files, the way upstream does |
| `./tree-sitter query GRAMMAR.JSON QUERY.SCM FILE...` | Print what a query finds. With no files, only check the query |
| `./tree-sitter test GRAMMAR.JSON PATH...` | Run the examples of corpora (`.txt`) and compile queries (`.scm`) |

On a Mac whose clang is older than 16, Blood's output does not compile. With
[Zig](https://ziglang.org) installed, this gets around it:

```bash
export BLOOD_CC=$PWD/script/zig-cc
```

As a library:

```blood
let (l, warnings) = ts.gen.load_language(grammar_json)?
let t = ts.rt.parse(l, text)
let q = ts.rt.compile_query(l, "(string) @s")?
let c = ts.rt.QueryCursor.new(t.root_node())
while c.next_match(q, t, l) is .Some(m) {
    // m.pattern, m.captures[0].node
}
```

## Tests

```bash
blood test
```

```bash
python3 script/test-languages.py
```

The second uses `../languages` as a test suite: for each of them it compares the generated
`grammar.json` and `node-types.json` with the ones in the repository, runs all examples of `test/corpus`, and compiles
all queries. It takes about 20 seconds.

`upstream/compare-wasm.ts` compares WebAssembly modules with ones that `tree-sitter build --wasm`
made of the C parsers: their tables, their lexers step by step, and trees from web-tree-sitter.

```bash
bun upstream/compare-wasm.ts OURS_DIR CLANG_DIR json
```

## Where things are

| Directory | Namespace | What |
| --- | --- | --- |
| `generate/` | `ts.gen` | From `grammar.js` to `grammar.json` (`grammar_js.blood`), from that to tables, from tables to a language in memory (`language.blood`), and from that to WebAssembly (`wasm.blood`) |
| `runtime/` | `ts.rt` | Lexer, parser, trees, cursors and queries |
| `corpus/` | `ts.corpus` | Reading corpus files |
| `upstream/` | | Comparing with upstream |

Nodes are numbers in one array for the whole tree, not objects with reference counts. A `Node` is
only valid with the `Tree` it is from.

The WebAssembly modules have the same tables as upstream's C parser. Their lexers are not code for each
state, but tables too, with one small function that runs them.

In the file, the large tables are packed: each list of symbols is there once, and a state only says
which lists it has and what they lead to. The module unpacks them itself when it is loaded, in
`__wasm_apply_data_relocs`, so for web-tree-sitter there is no difference. All files together are
about 85% smaller that way, or 44% when gzipped. It does not save memory.

## What is missing

- **Incremental parsing.** Trees cannot be edited, and there is no `ts_tree_get_changed_ranges`.
- **C parsers.** There is no `parser.c`; the only output that can be run is WebAssembly.
- **External scanners.** The commands that make wasm or parse refuse a grammar with one. No language here has one.
- **JavaScript.** Like upstream, it runs a `grammar.js` with another program and upstream's `dsl.js`. That program is always bun; there is no `--js-runtime`, and no built-in QuickJS.
- **Predicates.** `Query.predicates` returns them, but as in upstream's C library, `#eq?` and the like are up to the caller. The `query` command ignores them.
- **Input other than UTF-8 in one piece.** No UTF-16, and no reading in chunks.
- **Stopping early.** No timeouts, progress callbacks or going on with a stopped parse.
- **Loading.** No loading of compiled parsers or wasm; a language always comes from `grammar.json`, and its tables are made each time. That takes under 2 seconds for most languages here, and about 7 for Ruby and SQL.
- **The rest of the CLI**: highlighting, tags, `:cst` and other corpus attributes besides `:error` and `:fail-fast`, updating corpora, logs and graphs.

Some queries, such as `["a"?]+`, run forever. They do so in upstream as well.

## Licence

A port of tree-sitter, which is under the MIT licence. See
[LICENSE-THIRD-PARTY](LICENSE-THIRD-PARTY) for it and the others.
