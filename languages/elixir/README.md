# tree-sitter-elixir

A [tree-sitter](https://tree-sitter.github.io) grammar for
[Elixir](https://elixir-lang.org), with no external scanner.

Everything is in `grammar.js`, including the parts of Elixir's syntax that
other grammars hand to a scanner:

- **Newlines** end an expression only where one can end. Elsewhere (after
  an operator or a comma, inside brackets and argument lists) they are
  whitespace. A newline is a token in `extras` rather than skipped
  whitespace, so that while the lexer looks for an operator at the start of
  the next line it never skips the newline and reads `x\n:a` as `x :a`.
- **Operators at the start of a line** continue the expression before it,
  as in Elixir: `|>`, `|`, `||`, `&&`, `<>`, `++`, `::`, `=`, `==`, `when`,
  `and` and `or`. Each is a token that holds the newline before it (and any
  blank lines) and needs a blank after it, so that `order` on a new line is
  not `or` followed by `der`. Comment lines may come between: a comment on
  a line of its own starts at the newline before it, so the newline that
  follows it is the one in front of the operator.
- **Calls without parentheses.** After a name, spacing decides what comes
  next, as in Elixir's tokenizer: `foo -1` and `foo +1` pass an argument
  while `foo - 1` and `foo-1` are binary; `foo [1]` passes a list and
  `foo[1]` is an access; `foo (1)` passes a parenthesized expression and
  `foo(1)` is an argument list. `-` and `+` come in three tokens for this:
  right after the left side, with a blank after, and with a blank before
  only.
- **`do` blocks** go to the outermost call without parentheses:
  `if foo(a) do ... end` and `foo bar do ... end` give the block to `if` and
  `foo`.
- **Stab clauses.** After a line of a clause's body, the next line may
  continue the body or start the next clause (`a -> b\n c -> d`); only the
  `->` tells, so the parser tries both. Likewise `a, b when c ->` guards
  both arguments rather than `b` alone. Only the first clause may have no
  arguments (`fn -> x end`).
- **Strings, charlists, heredocs and sigils**, with escapes and
  interpolations. A heredoc ends at a line that starts with its three
  quotes, after any indentation; a contents token may span lines but never
  holds such a line. Sigils take all eight delimiters and heredocs; a
  lowercase sigil has escapes and interpolations, an uppercase one
  (including multi-letter names like `~HTML`) has neither. No contents token
  starts with `#` or a newline (`_hash` and `_quoted_newline` take those):
  otherwise the lexer, having followed both the contents and a comment from
  there, would end with the comment once the contents stop at a `#{`.
- **Keywords** need the blank after the colon, as in Elixir, so `a::b` in a
  bitstring is a type and `a: b` a keyword. Operators and quoted strings can
  be keywords too: `[||: 2, "a b": 1]`.

## Tree shape

Node names follow the
[tree-sitter-elixir](https://github.com/elixir-lang/tree-sitter-elixir)
grammar:

- `source` holds expressions. There are no statements: `def`, `if`,
  `case`, `defmodule` and the rest are `call`s.
- `call` has a `target` (an `identifier`, a `dot`, or another `call` for
  `unquote(name)(args)`), optional `arguments` and an optional `do_block`.
  `foo.bar` without parentheses is a `call` whose target is a `dot`;
  `fun.(x)` is a call on a `dot` with no `right`. `Foo.{A, B}` and `foo.Bar`
  are plain `dot`s.
- `arguments` holds expressions and, last, `keywords`, a list of `pair`s
  with a `key` (`keyword` or `quoted_keyword`) and a `value`.
- `do_block` holds expressions or `stab_clause`s, then `else_block`,
  `after_block`, `rescue_block` and `catch_block`. A `stab_clause` has
  `left` (`arguments`, or a `when` `binary_operator` whose left is the
  `arguments`), `operator` and `right` (a `body`). `anonymous_function` and
  `block` (parentheses) hold stab clauses too.
- `binary_operator` has `left`, `operator` and `right`; `unary_operator`
  has `operator` and `operand`. `@doc "x"` is a `unary_operator` whose
  operand is a call, `&1` one whose operand is an `integer`, and `&+/2` one
  whose operand divides an `operator_identifier`. The right side of `when`
  and `|` may be `keywords` (`t when t: term`, `%{map | a: 1}`).
- `access_call` has `target` and `key`.
- `map` has an optional `struct` and a `map_content`; `list`, `tuple` and
  `bitstring` hold their elements directly.
- `string`, `charlist`, `quoted_atom`, `quoted_keyword` and `sigil` hold
  `quoted_content`, `escape_sequence` and `interpolation`; a `sigil` also has
  a `sigil_name`. Contents may be split into several `quoted_content` nodes
  at newlines and `#`s.
- `Foo.Bar.Baz` is a single `alias`. `..` on its own (`Enum.slice(l, ..)`)
  is an `operator_identifier`.

## Queries

- `highlights.scm`: definitions (`def`, `defmacro`, ... and the names they
  define), the macros that read like keywords (`if`, `case`, `with`,
  `import`, ...), calls, module attributes as constants and `@doc` strings
  as documentation, atoms and keywords as symbols, `~r` contents as regexes,
  sigils, strings, escapes, interpolation, numbers, operators and
  punctuation. The last matching pattern wins, so general patterns come
  first.
- `injections.scm`: comments as `comment`, `~r` contents as `regex`.
- `tags.scm`: modules, functions and macros defined, and calls.
- `folds.scm`: do blocks, functions, clauses, collections, strings and
  sigils.

## Validation

`script/check-ex-files.sh <dir>...` parses every `.ex` and `.exs` file
under the given directories and lists the ones with syntax errors. On
2026-11-30:

| Checkout | Files | Parse without errors |
| --- | --- | --- |
| [elixir-lang/elixir](https://github.com/elixir-lang/elixir) `2ac1c3d` | 568 | 565 |
| [phoenixframework/phoenix](https://github.com/phoenixframework/phoenix) `0bb2604` | 207 | 207 |
| [elixir-ecto/ecto](https://github.com/elixir-ecto/ecto) `3476e19` | 130 | 130 |
| [elixir-plug/plug](https://github.com/elixir-plug/plug) `f6cb9a9` | 78 | 78 |
| [phoenixframework/phoenix_live_view](https://github.com/phoenixframework/phoenix_live_view) `62674c2` | 239 | 239 |

The three with errors are tests of rare forms: `[%{}: :%]` (`%{}` as a
keyword), `%URI.t(){}` (a remote call as a struct name) and `h(== / 2)` (a
bare operator as an argument).

Parsing runs at about 17 MB/s. The wasm that `web/build.ts` makes is about
175 KB (45 KB gzipped), and `tree-sitter generate` takes under a second.

## Limits

- A comment on a line of its own starts at the newline before it (see
  Newlines above), so its range begins at the end of the previous line.
- Operators at the start of a line other than those listed above end the
  expression before them, and those listed need a blank after them:
  `a\n::b` is an error.
- `foo -1`, `foo [1]` and `foo (1)` are calls even when `foo` is a variable.
  Elixir's parser reads them the same way and leaves it to the compiler,
  which warns.
- `not in` needs a blank after `in`, so that `not included?(x)` is `not`
  applied to a call.
- `..` on its own is only an element of a list, tuple, map or argument list
  in parentheses, an access key or the whole of a block. After a call
  without parentheses it would be read as an argument, and `first..last`
  as a call.
- A sigil's modifiers are part of its closing delimiter (`/iu` in
  `~r/a/iu`): a token like `[a-zA-Z]+` valid after an expression would
  clash with identifiers and keywords and multiply the parse table.
- A `keyword` holds the blank after its colon.
- Struct names are aliases, identifiers, atoms, `@attr`, `^var` and
  `name(args)`; `%{map | a: 1,}` with a trailing comma is an error.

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
script/check-ex-files.sh ~/src/elixir ~/src/phoenix ~/src/ecto
```

`tree-sitter test --update` writes corpus trees without field names. To
record them with fields, run `script/update-corpus-fields.py` instead, then
review the diff: it records what the parser does now, not what it should do.
