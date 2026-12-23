# tree-sitter-haskell

A [tree-sitter](https://tree-sitter.github.io) grammar for
[Haskell](https://www.haskell.org): Haskell 2010 and most of GHC's extensions,
with no external scanner.

Haskell delimits blocks by the column of their first token, and other grammars
track the open blocks in a scanner. Here everything is in `grammar.js`:

- **Indentation.** A line break is a token that says how far the next line is
  indented: `_nl_0`, `_nl_1`, `_nl_2`, ... up to 39, and one for everything
  deeper. Each kind of block (`do`, `let` and `where`, `case`) has one rule per
  width, whose items are separated by the line break of that width, so a block
  ends at the first line with another one. Where a line break means nothing,
  the same tokens are extras.
- **Blocks that start in the middle of a line** (`let a = 1`) have an unknown
  width, as a parser cannot see columns. The first line break that may separate
  two items sets it.
- **Lines that go on with the one before.** Punctuation, operators, `then`,
  `else`, `of`, `in`, `where`, `deriving` and `via` hold the line break before
  them, as none of them can start an item.
- **Arguments on the next line.** Any other line may be the next item of a
  block or hold more arguments for the line before. The parser tries both. It
  prefers an item of a block with that width, then an item that sets the width
  of a block, then an argument.
- **Follow sets.** An LR parser has a copy of the states of an expression for
  every set of tokens that may follow one. `closed` in `grammar.js` makes those
  sets the same everywhere: an expression may be followed by any token in
  `follow`, then by a token that never matches. Without it, the generator runs
  out of memory. Tokens that may follow an expression or a type belong in that
  list.
- **Patterns are expressions.** Up to the `=`, `<-` or `->` after it, a pattern
  looks like an expression, so both have the same rules, as in GHC's parser.

## Tree shape

- `haskell` holds the `header` (`module M (...) where`), then the `import`s and
  declarations.
- An `equation` defines a function or binds a pattern. Its `left` is a
  `variable`, an `apply` (`f x y`), an `infix` (`x <> y`) or a pattern. It has a
  `right` or `guarded_equation`s, and may have a `where`. The equations of one
  function are not grouped.
- `signature` has one or more `name`s and a `type`.
- `data_type`, `newtype`, `type_synonym`, `kind_signature`, `type_family`,
  `type_instance`, `class`, `instance` and `deriving_instance` declare types.
  A type's name and parameters are its `head` (or `name`), which is a type: a
  `name`, or a `type_apply` with a `constructor` and `argument`s.
  A `data_constructor` holds a type as well, and a record's `fields` are its
  argument. The `constructors` of a GADT are `declarations` with `signature`s.
- `apply` has one `function` and all of its `argument`s. `infix` has `left`,
  `operator` and `right`. A grammar does not know the fixity of operators, so
  they all associate to the left.
- `do`, `rec`, `case`, `lambda_case`, `let`, `let_in` and `where` hold a block:
  `statements`, `alternatives` or `declarations`, whether it is written with
  layout or with braces.
- `variable` and `constructor` are names in expressions; `variable` and `name`
  are names in types. `M.x` is a `qualified` with a `module` and a `name`.
- An `operator` is symbols, a `constructor_operator` starts with `:`, a
  `qualified_operator` is `M.+` and an `infix_name` is `` `f` ``.
- `quasiquote` and `cpp` lines are one token. Pragmas are `pragma`, and
  comments that document something are `haddock`.

## Queries

- `highlights.scm`: functions where they are defined and called, parameters,
  types, constructors, fields, modules, keywords, literals, comments,
  documentation and pragmas. The last matching pattern wins, so general
  patterns come first.
- `injections.scm`: comments as `comment`.
- `tags.scm`: modules, functions, types, classes, constructors and fields, and
  calls.
- `folds.scm`: blocks, exports, imports, records, lists and comments.

## Validation

`script/check-haskell-files.sh <dir>...` parses every `.hs` file under the
given directories and lists the ones with syntax errors. On 2026-12-23, with
[ghc/ghc](https://gitlab.haskell.org/ghc/ghc) `56abdcf`:

| Directory | Files | Parse without errors |
| --- | --- | --- |
| `compiler` | 872 | 865 |
| `libraries`, `utils`, `ghc`, `hadrian` | 1,336 | 1,321 |
| `testsuite` | 11,989 | 11,788 |

Most of the first two are files where `#if` and `#else` each hold part of one
declaration. Of the tests with errors, 87 are in `should_fail` directories, and
others use the extensions listed below.

For the files of `compiler`, `libraries` and `utils` that parse, the blocks
were also checked against the source: every line at column 0 starts a
declaration, and the items of a layout block share a column.

Parsing runs at about 12 MB/s. The wasm that `web/build.ts` makes is about
2.2 MB (184 KB gzipped; 13 MB from `tree-sitter build --wasm`, which takes two
minutes), and `tree-sitter generate` takes three seconds.

## Limits

- An operator at the start of a line goes on with the innermost expression
  before it, whatever its indentation. In `f $ do` with a block and then
  `<> x` on a line of its own, the `<>` is read as part of the block's last
  statement.
- Lines that are indented by 40 columns or more all have the same width.
- Code is parsed with the C preprocessor's lines left out, so all branches of
  an `#if` are read one after another.
- `f $x` is a splice, `f !x` a strict pattern and `f ~x` a lazy one, as in GHC
  with TemplateHaskell and BangPatterns. `(x !)` and `(x $$)`, sections with
  one of those operators and no space after it, are errors.
- `*` is a type only as an operand (`* -> *`), not as an argument (`Proxy *`).
- An `if`, `case` or `let` on a line of its own is not read as an argument of
  the line before, which BlockArguments allows.
- An empty block (`case x of`, `let`) in another block reads the next line as
  its first item.
- On an indented line after an expression, a name that starts with `where`
  (`whereFrom = 1`) is read as `where` and the rest of the name. At column 0 it
  is not.
- Comments nest up to four levels.
- In arrow notation, `proc` is supported and `-<` is an operator, but
  `(| ... |)` is not. Modifiers (`%1 x`) are only read in function types.
- A comment on a line of its own, and an operator or punctuation at the start
  of a line, begin at the line break before them, so their range starts at the
  end of the previous line. `$`, `!`, `~` and `%` with a space after them hold
  that space.

## Development

```bash
tree-sitter generate --js-runtime bun
```

```bash
tree-sitter test
```

```bash
HASKELL_WASM=../../dist/tree-sitter-haskell.wasm bun script/check-highlights.ts
```

```bash
script/check-haskell-files.sh ~/src/ghc/compiler
```

Without `HASKELL_WASM`, which needs `bun run build` first, `check-highlights.ts`
builds the wasm with `tree-sitter build --wasm`.

`HASKELL_MAX_INDENT=4 tree-sitter generate --js-runtime bun` makes a parser with
fewer widths, which is easier to debug.

`tree-sitter test --update` writes corpus trees without field names. To
record them with fields, run `script/update-corpus-fields.py` instead, then
review the diff: it records what the parser does now, not what it should do.
