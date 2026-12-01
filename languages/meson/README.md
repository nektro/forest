# tree-sitter-meson

A [tree-sitter](https://tree-sitter.github.io) grammar for
[Meson](https://mesonbuild.com) build definitions (`meson.build`,
`meson.options` and `meson_options.txt`), as Meson's own lexer and parser read
them (`mesonbuild/mparser.py`), with no external scanner. It covers
assignments and `+=`, `if`/`elif`/`else`/`endif`, `foreach` over one or two
variables, `break` and `continue`, function and method calls with keyword
arguments, subscripts, arrays, dictionaries, the ternary `?:`, `or`, `and`,
`not`, `in` and `not in`, the comparison and arithmetic operators, binary,
octal and hex integers, `'...'` and `'''...'''` strings, f-strings
(`f'...@var@...'`, `f'''...'''`), escape sequences, comments, `\` line
continuations, and the `testcase` blocks of Meson's own project tests.

## How it works without a scanner

Meson ends a statement at a line break, except inside `()`, `[]` and `{}`,
where its lexer counts brackets and turns line breaks into whitespace.

- **Line breaks are tokens and also extras.** tree-sitter lexes only the
  tokens the current state accepts, and treats an extra as a regular token
  wherever it is valid. A line break is valid after a complete statement and
  between the lines of a block. Inside brackets no line break is valid, so it
  is skipped like a space, the way Meson's bracket count does.
- **Blocks are statement lists that end in a line break.** A source file is
  Meson's `codeblock`: lines, any of them empty, between line breaks. Inside
  `if` and `foreach` the `block` starts at the first statement, so a clause
  with only blank lines and comments has no `block`.
- **Text in a string outranks a comment.** At a `#` in `'#include <x.h>'`,
  the comment is the longer match; lexical precedence keeps it string text.
  Multiline string text is lexed in pieces (runs of non-quotes, `'`, `''`), so
  the lexer never follows a pattern past a quote and falls back to a comment,
  and the closing `'''` wins as the longest match.

## Tree shape

- `source_file` holds statements and `comment`s. Statements are
  `assignment` (`left`, `operator` `=` or `+=`, `right`), `if_statement`,
  `foreach_statement`, `testcase_statement`, `break_statement`,
  `continue_statement`, and bare expressions (most often calls).
- `if_statement` has a `condition`, a `consequence` `block`, and
  `alternative`s: `elif_clause`s (`condition`, `consequence`) and an
  `else_clause` (`body`). `foreach_statement` has one or two `variable`s,
  `items` and a `body`.
- Expressions are `conditional_expression` (`condition`, `consequence`,
  `alternative`), `binary_expression` (`left`, `operator`, `right`; `not in`
  is an `operator` of two tokens), `unary_expression` (`not` or `-`, with an
  `operand`), `call_expression` (`function`, `arguments`), `method_call`
  (`object`, `method`, `arguments`), `subscript_expression` (`object`,
  `index`), `parenthesized_expression`, `array`, `dictionary` (of `pair`s with
  `key` and `value`), `identifier`, `integer`, `boolean`, `string` and
  `format_string`.
- `argument_list` holds expressions and `keyword_argument`s (`name`,
  `value`).
- Precedence follows Meson: `?:` binds loosest, then `or`, `and`, the
  comparisons, `+` and `-`, then `*`, `/` and `%`. `not` and `-` apply to a
  postfix expression, so `not a == b` is `(not a) == b` and `-a.b()` is
  `-(a.b())`.
- `string` holds `escape_sequence`s (`\n`, `\'`, `\x41`, `é`,
  `\U0001F600`, `\101`, `\N{...}`) when single-quoted; `'''...'''` is raw and
  has no children. `format_string` also holds `interpolation`s (`@name@`), one
  token each. A backslash that does not start an escape (`'\d'`) is plain
  text, as in Meson. `@0@` placeholders for `.format()` and
  `configure_file()` are plain string text.

## Leniency and limits

- **Semantics are not checked**: unknown functions and keyword arguments,
  positional arguments after keyword ones, and types all parse.
- **Line breaks are accepted where they are not meaningful**, such as after
  an operator (`a or` then `b` on the next line). Meson allows them only
  inside brackets. A line break before an operator ends the statement, so
  `or b` on the next line is an error in both.
- **Nested ternaries and chained comparisons parse** (`a ? b : c ? d : e`,
  `a == b == c`); Meson rejects both. So is a UTF-8 byte order mark, which
  Meson rejects.
- **Assignments are statements only.** Meson's parser accepts `f(a = 1)` and
  its interpreter rejects it; here it is a syntax error.
- **`testcase` is always a keyword at the start of a statement**, so a
  variable named `testcase` cannot be assigned there. Meson reserves it only
  in its own project tests.
- **`foreach` needs a line break after its items**, and every block ends in
  one before `endif`/`endforeach`.
- Machine files (cross and native files) are INI files with Meson values,
  and are not covered.

## Queries

- `highlights.scm`: keywords, the builtin objects (`meson`, `build_machine`,
  `host_machine`, `target_machine`) as `@variable.builtin`, Meson's builtin
  functions (`@function.builtin`), other calls (`@function.call`), methods
  (`@function.method.call`), keyword argument names (`@variable.parameter`),
  strings, escapes, f-string interpolations (`@string.special`), numbers,
  booleans, operators and punctuation.
- `folds.scm`: `if`, `elif`, `else` and `foreach` clauses, argument lists,
  arrays and dictionaries.
- `tags.scm`: assigned and `foreach` variables as definitions; function and
  method calls as references.

## Validation

`script/check-meson-files.sh <dir-or-file>...` parses every `meson.build`,
`meson.options` and `meson_options.txt` under the given paths and lists the
ones with syntax errors. Results from 2026-11-18:

| Input | Files | Errors |
| --- | --- | --- |
| mesonbuild/meson (its own build files and `test cases/`) | 1,667 | 15, all intentional: 11 `test cases/failing/` files Meson rejects at parse time (`~`, `3 += 4`, `x[0] = 1`, `0123`, `or` on a new line, `f(args = 1)`, an unterminated string, `= >%@`) and 4 junk subproject files |
| GNOME/glib | 64 | 0 |
| systemd/systemd | 243 | 0 |
| PostgreSQL (regress and contrib) and nixpkgs | 74 | 0 |

Of the `failing/` tests Meson rejects at parse time, four parse here: three
files with a byte order mark and one nested ternary (see above).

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
script/check-meson-files.sh ~/src/meson
```

The highlight tests are in `test/highlight-web/` and
`script/check-highlights.ts` runs them, picking between captures the way
`web/forest.js` does.

`tree-sitter test --update` writes corpus trees without field names. To record
them with fields, run `script/update-corpus-fields.py` instead, then review the
diff: it records what the parser does now, not what it should do.
