# tree-sitter-lean

A [tree-sitter](https://tree-sitter.github.io) grammar for
[Lean 4](https://lean-lang.org), with no external scanner.

Lean's syntax depends on columns, and other grammars track them in a scanner.
Here everything is in `grammar.js`:

- **Indentation.** A line break is a token that says how far the next line is
  indented: `_nl_0`, `_nl_2`, `_nl_4`, ... Each kind of block (tactics, `do`
  elements, alternatives, `calc` steps, chains of `let`) has one rule per
  width, whose items are separated by the line break of that width, so a
  block ends at the first line that is indented less. An even width also
  takes the next odd one, and everything from 24 columns on is one width.
- **Line breaks that mean nothing.** The same tokens are extras. Operators,
  closing brackets and other punctuation hold the line break before them, so
  that `a\n  + b` and a `)` on its own line go on with the term.
- **Arguments on the next line.** After a line break, a deeper line may hold
  more arguments (`f a\n    b`) or the next item of a block. The parser tries
  both and prefers the item.
- **Follow sets.** An LR parser has a copy of the states of a term for every
  set of tokens that may follow one. With a rule per width there would be
  more copies than tree-sitter can number, so `closed` in `grammar.js` makes
  those sets the same everywhere: a term may be followed by any token in
  `FOLLOW`, then by a token that never matches. Tokens that may follow a term
  belong in that list.
- **Notations.** Lean programs define their own syntax, which a grammar
  cannot follow. Commands, tactics and term macros that it does not know are
  read as a name with arguments (`generic_command`, `tactic`), and the common
  operators of Lean, Std and Mathlib are built in. In a quotation, what cannot
  be read as a term, tactic or command is read as a series of tokens.

## Tree shape

- `source_file` holds commands. A `declaration` has optional `attributes` and
  `modifier`s, then a `definition` (`def`), `theorem` (also `lemma`),
  `abbrev`, `opaque`, `axiom`, `example`, `instance`, `inductive` or
  `structure` (also `class`). `namespace`, `section`, `mutual` and `end` are
  commands of their own and do not contain what is between them. `open A in`,
  `set_option ... in` and `variable ... in` are an `in_command` with the
  command they apply to.
- Declarations have a `name`, binders (`explicit_binder`,
  `implicit_binder`, `strict_implicit_binder`, `instance_binder`), a `type`
  and a `body`, which is a term, `match_alternatives` or `where_fields`.
  `where_declarations`, `termination_by`, `decreasing_by` and `deriving`
  follow the body.
- `application` has one `function` and one `argument`, so `f a b` is
  `(application (application f a) b)`.
- `binary_expression` has `left`, `operator` and `right`. `→` is one too.
- `Foo.bar.baz` is a single `identifier`, as in Lean's lexer. A `projection`
  is a field of something else: `(f x).y`, `x.1`. `.foo` is a
  `dot_identifier`, and `x |>.f a` a `pipe_projection`.
- `by` holds a `tactic_sequence` and `do` a `do_sequence`. Most tactics are a
  `tactic` with a `name`, then terms and `keyword`s, and `alternatives` for
  `induction ... with`. `have`, `let`, `suffices`, `if`, `match`, `first`,
  bullets and `<;>` have nodes of their own (`tactic_have`, ...). The elements
  of a `do` that differ from terms do too (`do_let`, `do_if`, `do_for`, ...).
- `match_alternatives` holds `match_alternative`s with `pattern`s and a
  `body`, in terms, tactics and `do` blocks.
- `quotation` starts with a `quotation_category` when it has one
  (`` `(tactic| ``), and `$x` is an `antiquotation`.

## Queries

- `highlights.scm`: declarations and the names they define, binders,
  keywords, tactics, constructors, types (names whose last part starts with a
  capital letter), attributes, literals, escapes, interpolation, `sorry`,
  comments and doc comments. The last matching pattern wins, so general
  patterns come first.
- `injections.scm`: comments as `comment`.
- `tags.scm`: declarations, constructors, fields and namespaces, and calls.
- `folds.scm`: tactic and `do` blocks, alternatives, declarations with
  fields, lists, quotations and block comments.

## Validation

`script/check-lean-files.sh <dir>...` parses every `.lean` file under the
given directories and lists the ones with syntax errors. On 2026-12-23, with
[leanprover/lean4](https://github.com/leanprover/lean4) `6079107`:

| Directory | Files | Parse without errors |
| --- | --- | --- |
| `src` | 2,861 | 2,794 |
| `tests`, `doc`, `script` | 5,602 | 5,154 |

Many of the tests with errors are errors on purpose, define their own syntax,
or are playground files in Lean 3 syntax. Those under `src` are mostly the
limits below.

Parsing runs at about 4 MB/s. The wasm that `web/build.ts` makes is about
1.2 MB (250 KB gzipped; 17 MB from `tree-sitter build --wasm`), and
`tree-sitter generate` takes two seconds.

## Limits

- Syntax that a file defines for itself is only parsed when it looks like a
  name with arguments or uses a known operator. Lake's `configuration`
  command is not.
- An even width and the next odd one are the same, so a block that is one
  column deeper than the block around it is read as part of that block.
- `do { a; b }` is read as a structure instance and is an error with more
  than one element. `do` with a line break or `do a; b` works.
- Items aligned under the first tactic or element on the line of the `by` or
  `do` (`by simp\n   rfl`) are not part of its block.
- tree-sitter follows only a few readings at a time, so a long and deeply
  nested `do` block can end up with an error that its parts do not have on
  their own.
- `cases x with simp | cons a as => ?_`, with a tactic for every case, is an
  error when the body of an alternative is `?_` and more tactics follow.
- `where`, `termination_by`, `decreasing_by` and `deriving` after a body must
  be indented by at most five columns.
- A comment on a line of its own, a closing bracket or an operator at the
  start of a line begins at the line break before it, so its range starts at
  the end of the previous line.

## Development

```bash
tree-sitter generate --js-runtime bun
```

```bash
tree-sitter test
```

```bash
bun script/check-highlights.ts
```

```bash
script/check-lean-files.sh ~/src/lean4/src
```

`tree-sitter test --update` writes corpus trees without field names. To
record them with fields, run `script/update-corpus-fields.py` instead, then
review the diff: it records what the parser does now, not what it should do.
