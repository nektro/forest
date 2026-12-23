# tree-sitter-powershell

A [tree-sitter](https://tree-sitter.github.io) grammar for PowerShell 7
scripts, modules and data files (`.ps1`, `.psm1`, `.psd1`), with no external
scanner. It covers commands with parameters, splatting, `--%`, the `&` and `.`
operators, pipelines, `&&`/`||` chains, background `&` and redirections;
expressions with every operator (case-insensitive, with the `-i` and `-c`
forms), casts, type literals with generic and array types, member access,
`?.`, `::`, method calls (including `.Where{ }`), indexing, ranges, `-f`,
`??`, `??=` and the ternary operator; `@()`, `@{}`, `$()` and script blocks;
expandable and verbatim strings and here-strings; `if`/`elseif`/`else`,
`switch` with its flags, `foreach`, `for`, `while`, `do`/`while`,
`do`/`until`, labeled loops, `try`/`catch`/`finally`, `trap`, `return`,
`exit`, `throw`, `break`, `continue`, `using`; functions and filters with
parameter lists, `param` blocks with attributes, `begin`/`process`/`end`;
classes with properties, methods, constructors and `base()` calls; and enums.

## How it works without a scanner

- **Two modes, two sets of states.** PowerShell reads a statement that
  starts with a value (`$x`, `1`, `"s"`, `(`, `[int]`, `-not`) as an
  expression and one that starts with a bare word as a command, whose
  arguments are read in argument mode. Here the two are different parse
  states with their own tokens: after a value `-eq` is an operator, after a
  command it is a parameter, and `1..3` is a range in one and a word in the
  other.
- **Keywords come from the word token.** The bare word that names a command
  is the grammar's `word`, so `if` is a keyword at the start of a statement
  and a word in arguments (`Write-Host if`), and `foreach` after `|` is the
  `ForEach-Object` alias.
- **Newlines end statements only where a statement may end.** Elsewhere,
  after `|`, `,`, an operator, `(` or `{`, they are whitespace, so pipelines
  and conditions may span lines without a backtick.
- **`else` and `catch` on the next line.** After the `}` of an `if` or a
  `try`, a newline would end the statement. The clauses may start with a
  newline, and tree-sitter's GLR parser follows both readings until the next
  token settles it: `else` continues the `if`, and a command (even one named
  `elsewhere`) starts a new statement.
- **Here-strings** end at a line that starts with `"@` or `'@`. The closing
  token includes the newline before it; `@'...'@` is a single token.
- **Arguments are pieces with nothing between them.** `$dir\bin`,
  `"$a"_old` and `-D$name=1` are each one argument, a `concatenation`; every
  piece after the first is an immediate token. In argument mode
  `$x.Name` is member access, as it is to PowerShell.

## Tree shape

- `program` holds statements and comments. A statement is an
  `assignment_expression`, a `pipeline` (only when there is a `|`), a
  `pipeline_chain`, a `command`, an expression, or one of the keyword
  statements.
- `command` has `name` (a `command_name`, or after `&`/`.` the value being
  called, with the operator in `invocation`), then `argument`s (`word`,
  `command_parameter`, `number`, `variable`, `splat_variable`, strings,
  `concatenation`, `array_literal`, `script_block`, `stop_parsing`, ...) and
  `redirect`s. `-Name:value` is the parameter, a `:` and the value.
- Expressions are `binary_expression` (`left`, `operator`, `right`),
  `unary_expression`, `postfix_expression`, `ternary_expression`,
  `cast_expression` (`type`, `value`), `member_access` (`object`,
  `operator`, `member`), `invocation_expression` (`function`, `arguments`),
  `element_access`, `array_literal` (`1, 2, 3`), `parenthesized_expression`,
  `sub_expression`, `array_expression`, `hash_table` of `hash_entry`s,
  `script_block` and `type_literal`.
- Types are `type_name`, `array_type` and `generic_type`. An `attribute` has
  a `name` and its arguments, positional or `attribute_argument`s.
- `function_definition` has `name`, optional `parameters` and a `body`
  `script_block`, which holds a `param_block`, `named_block`s and statements.
  A `parameter` has `attribute`s, `type`s, a `name` and a `default`.
- `expandable_string` and `expandable_here_string` hold `string_content`,
  `escape_sequence`s, `variable`s and `sub_expression`s.

## Leniency and limits

- **Keywords match their common spellings**: `if`, `If`, `IF`, and
  `ForEach`, `ElseIf` and `DynamicParam`. tree-sitter finds keywords through
  the word token only for keywords it can tell apart from every other token,
  and in this grammar it drops case-insensitive patterns, so `fOrEaCh` is a
  command. Operators are fully case-insensitive.
- **The comma binds loosely.** In PowerShell `1, 2 + 3` is `(1, 2) + 3`;
  here it is `1, (2 + 3)`, so that commas can separate method and attribute
  arguments.
- **Statements are lenient** about where they appear: `param` and
  `begin`/`process`/`end` are recognised at any statement start, so a command
  named `process` must be called with `&`.
- **Words cannot start with a digit** in command position (`7z` is not a
  command name), and a switch clause's bare pattern cannot start with `*`.
- Curly quotes (`“ ”`, `‘ ’`), `configuration` (DSC), `data` sections,
  workflows' `parallel`/`sequence` and a `|` at the start of a line are not
  supported; `data { }` and `parallel { }` parse as commands.
- Semantics are not checked: `break` outside a loop, `param` after a
  statement and `else` after `else` all parse.

## Queries

- `highlights.scm`: keywords by kind, commands (`@function.call`), functions,
  methods and properties, parameters (`@variable.parameter`), variables, with
  PowerShell's own and scoped ones (`$env:`, `$script:`) as
  `@variable.builtin`, `$true`/`$false`/`$null`, types and attributes,
  strings and escapes, numbers, labels and operators.
- `injections.scm`: comments as `comment`; the verbatim-string pattern of
  `-match`, `-replace` and `-split` as `regex`.
- `folds.scm`: blocks, hashtables, `param` blocks, here-strings and comments.
- `tags.scm`: functions, classes, enums and methods as definitions; commands
  and method calls as references.

## Validation

`script/check-ps-files.sh <dir-or-file>...` parses every `.ps1`, `.psm1` and
`.psd1` file under the given paths and lists the ones with syntax errors.
Results on 2026-12-01:

| Input | Files | Bytes | Errors |
| --- | --- | --- | --- |
| swiftlang/swift (`0e4d3eb8648`) | 5 | 283,396 | 0 |
| rust-lang/rust (`8eb778d0409`) | 4 | 406,622 | 0 |
| Kitware/CMake (`83f4fba5b46`) | 81 | 51,345 | 0 |
| ziglang/zig (`9281d7d39c8`) | 4 | 11,914 | 0 |
| python/cpython, mesonbuild/meson, php/php-src, elixir-lang/elixir, gleam-lang/gleam | 7 | 16,637 | 0 |

That is 101 files and 770 KB, parsed at about 18 MB/s. Beyond having no
errors, no keyword is parsed as a command name in any of them.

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
script/check-ps-files.sh ~/src/swift ~/src/cmake
```

The highlight tests are in `test/highlight-web/` and
`script/check-highlights.ts` runs them, because an assertion comment inside a
here-string would be text; the script removes the assertion lines before
parsing.

`tree-sitter test --update` writes corpus trees without field names. To record
them with fields, run `script/update-corpus-fields.py` instead, then review the
diff: it records what the parser does now, not what it should do.

`tree-sitter test --update` writes corpus trees without field names. To
record them with fields, run `script/update-corpus-fields.py` instead, then
review the diff: it records what the parser does now, not what it should do.
