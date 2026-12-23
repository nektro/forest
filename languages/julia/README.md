# tree-sitter-julia

A [tree-sitter](https://tree-sitter.github.io) grammar for
[Julia](https://julialang.org) 1.12 (and the `+%` operators and labeled
`break` of the versions after it), with no external scanner.

Everything is in `grammar.js`, including the parts of Julia's syntax that
other grammars hand to a scanner:

- **Newlines** end a statement, a matrix row or a macro's arguments, and are
  whitespace elsewhere: after an operator, and in parentheses, braces and
  argument lists. `_newline_guard` is a token that never matches. It clashes
  with the newline token, which keeps tree-sitter from merging states where a
  newline means something with states where it does not.
- **Whitespace between elements.** `[a -b]` has two elements while `[a - b]`
  and `[a-b]` have one, and the same goes for `@m a -b`. The operators that
  are both infix and prefix (`+`, `-`, `~`, `:`, `<:`, `>:`) come in three
  tokens: right after the left side, with whitespace after, and with
  whitespace before only. In a row, the last one starts an element.
- **Precedence** is by name rather than by number, since the order is not a
  line: an element of a row ends before a ` -b`, but not before an ` == b`,
  though both could start the next one.
- **Ternaries.** With whitespace on both sides, a `:` binds more loosely than
  any other operator, so that `a ? b == c : d` is not read as a range.
- **Juxtaposition** (`2x`, `2sqrt(y)`, `(a + b)c`) needs a name right after the
  number, bracket or `'`, which is an immediate token. `2x^2` is `2(x^2)`.
- **`'`** right after an expression is an adjoint. Elsewhere it starts a
  character.
- **Strings.** Contents outrank comments, so a `#` in a string is not one. In
  `"""` strings, one or two quotes are contents.
- **Nested comments** are a regular expression that follows `#= #= =# =#` three
  levels deep.
- **Contextual keywords.** `public`, `outer`, `as`, `in` and `isa` are names
  where they cannot be keywords.

## Tree shape

- `source_file` and `block` hold statements. Blocks (`if_statement`,
  `for_statement`, `let_statement`, `compound_statement` for `begin`, ...) are
  expressions, as in Julia, and have a `body`.
- `function_definition` and `macro_definition` have a `signature`, which is an
  expression: a `call_expression`, perhaps in a `typed_expression` (the return
  type) and a `where_expression`. The short form `f(x) = x` is an `assignment`
  whose left side is one.
- `struct_definition`, `abstract_definition` and `primitive_definition` have a
  `name`, which holds the type's parameters and supertype as well:
  `(binary_expression left: (parametrized_type_expression ...) ...)`.
- `binary_expression` has `left`, `operator` and `right`. `in`, `isa` and `∈`
  are operators too, but have no node of their own. `=` is an `assignment`,
  `+=` and `.=` a `compound_assignment_expression`, `a:b` a
  `range_expression`, and `a:s:b` a range of a range.
- An `operator` can be a value: `map(+, xs)`, `(==)`.
- `call_expression` has a `function`, `arguments` and perhaps a `do`.
  `f.(x)` is a `broadcast_call_expression`. Keyword arguments are
  `assignment`s in the `argument_list`, before or after the `;`.
- `macrocall_expression` has a `macro` and `arguments`: an `argument_list`
  for `@m(a, b)` or a `macro_argument_list` for `@m a b`.
- `index_expression` has a `value` and an `index`, which is what the brackets
  would be on their own: a `vector_expression`, `matrix_expression` or
  `comprehension_expression`. `a[end]` holds an `end_expression`.
- `[a, b]` is a `vector_expression`; `[a b; c d]` a `matrix_expression` of
  `matrix_row`s. A `generator` has a `body`, `for_clause`s and `if_clause`s.
- `(a, b)` is a `tuple_expression`, and so are `()` and `(; a = 1)`. `(a; b)` is
  a `parenthesized_expression`. `a, b = b, a` has two `open_tuple`s.
- `:a` and `:(a + b)` are `quote_expression`s, `$a` an
  `interpolation_expression`, and `$a` in a string a `string_interpolation`.
- `r"..."i` and `Markdown.md"..."` are `prefixed_string_literal`s with a
  `prefix` and perhaps a `suffix`. `var"..."` is an `identifier`.

## Queries

- `highlights.scm`: definitions, parameters, calls, macros, types (capitalized
  names, and names where a type belongs), fields, docstrings, symbols,
  strings and their interpolations, numbers, operators, keywords and
  punctuation. The last matching pattern wins, so general patterns come first.
- `injections.scm`: comments as `comment`, `r"..."` as `regex`, `md"..."` and
  `doc"..."` as `markdown`, `html"..."` as `html`.
- `locals.scm`, `tags.scm` and `folds.scm`.

## Validation

`script/check-jl-files.sh <dir>...` parses every `.jl` file under the given
directories and lists the ones with syntax errors. On 2026-12-23, with
[JuliaLang/julia](https://github.com/JuliaLang/julia) `f6d5862` (1.15.0-DEV):

| Directory | Files | Parse without errors |
| --- | --- | --- |
| `base` | 202 | 197 |
| `stdlib` | 259 | 258 |
| `Compiler`, `JuliaSyntax`, `JuliaLowering` | 157 | 155 |
| `test` | 302 | 296 |
| everything else | 13 | 12 |

That leaves out the 17 `*_ir.jl` files in `JuliaLowering/test`, which hold the
compiler's output and are not Julia. Most of the 15
files with errors have a form listed under Limits; the rest are tests of rare
syntax (`:(@$name(x))`, `:(;;)`, `function + end`).

`script/check-precedence.py` checks how every pair of infix operators nests
(3,961 pairs) against the order in Julia's own parser.

Parsing runs at about 6 MB/s. The wasm that `web/build.ts` makes is about
930 KB (130 KB gzipped), and `tree-sitter generate` takes under a second.

## Limits

- Block comments nested more than three levels deep end early.
- `a!=b` without spaces is read as `a! = b`: `a!` is a name, and a regular
  expression cannot look ahead to see that the `!` belongs to the `=`.
- `x == 1 : n`, a range with spaces next to a looser operator, is read as
  `(x == 1) : n`.
- `[a == b -c]` is one element, though Julia reads two: only operators that bind
  tighter than `-` end before it.
- `if x -1 > 0`, with whitespace on one side only, is read as a body on the
  condition's line: `if x; -1 > 0`.
- `x && return a, b` is a tuple of `x && return a` and `b`. `return a, b` on its
  own is as it should be.
- The prefix operators `±`, `∓` and `⋆` are infix only, and `where` is not a
  name after another expression or a macro: `@assert where === x`.
- `const` is a statement, not an expression: `a, const b = c` is an error.
  `global` and `local` may follow `=` and `->`, but not other operators.
- `using` among parenthesized macro arguments (`@eval(m, using A)`), a
  docstring on the line of what it documents (`"doc" f(x) = x`) and
  `import A: B.c` are errors.

## Size

An LR parser has a copy of an expression's states for every set of tokens that
may follow one. Julia's expressions hold blocks, blocks hold expressions, and
elements may follow each other with nothing between them, so there are many such
sets. The first version of this grammar had 31,000 states and a 114 MB
`parser.c`. Two things bring that down to 6,700:

- `adjoint_expression` has alternatives in which any token that can follow a
  primary expression does, and then `_never`, which never matches. The parser
  never gets to use them, but they make the lookahead of a primary the same
  everywhere, so there is one copy of what is inside `if ... end` and `f(...)`
  rather than one per place. **A new token that may follow or start an
  expression belongs in `_end_primary`** (or `START` or `FOLLOW_LINE`): one
  that is missing doubles the parser. `_never` is two tokens: error recovery
  may make up one, and the CLI does not report a missing token that is hidden.
  `inline` and `line` do the same for whole expressions.
- What `const`, `global`, `local` and a tuple without parentheses may be in is
  kept to statements.

`tree-sitter generate --report-states-for-rule -` shows which rules have the most
states, and with the name of a rule, the lookahead of each.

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
script/check-precedence.py
```

```bash
script/check-jl-files.sh ~/src/julia
```

`tree-sitter test --update` writes corpus trees without field names. To
record them with fields, run `script/update-corpus-fields.py` instead, then
review the diff: it records what the parser does now, not what it should do.
