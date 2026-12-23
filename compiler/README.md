# compiler

[tree-sitter](https://github.com/tree-sitter/tree-sitter) 0.27, rewritten in
[Blood](https://github.com/anomalyco/blood) from upstream's source. It has the parser generator and
the runtime, and needs no C code: it can parse a language straight from its `grammar.json`.

It does not use the `tree_sitter` package that comes with Blood.

## Usage

Needs Blood 0.0.19. Run these in this directory.

```bash
blood build ts.main -o tree-sitter
```

| Command | What it does |
| --- | --- |
| `./tree-sitter generate GRAMMAR.JSON OUT_DIR` | Write `parser.c`, `node-types.json` and `tree_sitter/*.h` |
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
`node-types.json` with the one in the repository, runs all examples of `test/corpus`, and compiles
all queries. It takes about 20 seconds.

`upstream/compare.py` compares trees, nodes, cursors and queries with upstream's C runtime, on
damaged texts and random queries. It needs upstream's source and a C compiler:

```bash
python3 upstream/compare.py PATH/TO/tree-sitter/lib json
```

## Where things are

| Directory | Namespace | What |
| --- | --- | --- |
| `generate/` | `ts.gen` | From `grammar.json` to tables, and from tables to C (`render.blood`) or to a language in memory (`language.blood`) |
| `runtime/` | `ts.rt` | Lexer, parser, trees, cursors and queries |
| `corpus/` | `ts.corpus` | Reading corpus files |
| `upstream/` | `ts.probe` | Comparing with upstream |

Nodes are numbers in one array for the whole tree, not objects with reference counts. A `Node` is
only valid with the `Tree` it is from.

## What is missing

- **Incremental parsing.** Trees cannot be edited, and there is no `ts_tree_get_changed_ranges`.
- **Running external scanners.** `generate` supports them, but `parse`, `query` and `test` refuse such a grammar. No language here has one.
- **`grammar.js`.** The input is the `grammar.json` that `tree-sitter generate` or upstream's `dsl.js` makes from it.
- **Predicates.** `Query.predicates` returns them, but as in upstream's C library, `#eq?` and the like are up to the caller. The `query` command ignores them.
- **Input other than UTF-8 in one piece.** No UTF-16, and no reading in chunks.
- **Stopping early.** No timeouts, progress callbacks or going on with a stopped parse.
- **Loading.** No loading of compiled parsers or wasm; a language always comes from `grammar.json`, and its tables are made each time. That takes under 2 seconds for most languages here, and about 7 for Ruby and SQL.
- **The rest of the CLI**: highlighting, tags, `:cst` and other corpus attributes besides `:error` and `:fail-fast`, updating corpora, logs and graphs.

Some queries, such as `["a"?]+`, run forever. They do so in upstream as well.

## Licence

A port of tree-sitter, which is under the MIT licence. See
[LICENSE-THIRD-PARTY](LICENSE-THIRD-PARTY) for it and the others.
