# tree-sitter-gleam

A [tree-sitter](https://tree-sitter.github.io) grammar for
[Gleam](https://gleam.run), with no external scanner.

## Tree shape

- `source_file` holds `import`s and definitions: `function`,
  `type_definition`, `type_alias` and `constant`. Each definition starts with
  any `attribute`s (`@external(erlang, "m", "f")`) and an optional
  `visibility` (`pub`); a `type_definition` may also be `opaque`.
- An `import` has a `module` (its `identifier`s, split at `/`), any
  `unqualified_import`s and an optional `alias`. An unqualified import of a
  type keeps its `type` keyword.
- A `function` without a `body` is an external function. A `parameter` has an
  optional `label`, a `name` and an optional `type`.
- A `type_definition` has `variants`; a `variant` has a `name` and optional
  `variant_fields`, each with an optional `label`.
- Types are `type` (with an optional `module` and `type_arguments`),
  `type_variable`, `type_hole` (`_`), `tuple_type` and `function_type`.
- A `block` holds statements: expressions, `let`, `let_assert`, `use` and
  `assert`. `let_assert`, `assert`, `echo`, `todo` and `panic` take an
  optional `message` after `as`.
- A capitalised name in an expression is a `constructor`. `call` has a
  `function` and `arguments`; an `argument` has an optional `label` and an
  optional `value` (so `f(label:)` is a label alone), and a function
  capture's `_` is a `discard` value. `Record(..record, field: value)` is a
  `record_update`. `a.b` is a `field_access`, whether `a` is a record or a
  module; `a.0` is a `tuple_access`.
- `binary_expression` has `left`, `operator` and `right`, with the
  compiler's precedences: `||`, `&&`, `==`, comparisons, `<>`, `|>`, `+`, `*`
  from loosest to tightest, all left-associative.
- A `case` has one or more `subject`s and `case_clause`s. A clause has one
  `case_patterns` per alternative (`a, b | c, d`), an optional `case_guard`
  and a `value`.
- Patterns are `identifier`, `discard`, literals, `tuple_pattern`,
  `list_pattern` (with a `list_pattern_tail` for `..rest`),
  `record_pattern` (with a `spread` for `..`), `bit_array_pattern`,
  `string_prefix_pattern` (`"a" as p <> rest`) and `alias_pattern`
  (`pattern as name`).
- `comment`, `doc_comment` (`///`) and `module_comment` (`////`) are extras.

## Newlines and minus signs

Gleam has no statement separators, and the compiler reads a `-` right before
a digit as part of the number unless it follows a name or number with no
space between. The grammar does the same with the tokens alone:

- `a -1` is `a` followed by `-1`, as in a `case` clause after another
  clause's value.
- `a - 1` and `a-1` are subtractions, and so is `a\n- 1`.
- `a\n-b` is a subtraction too: the compiler joins lines that way.

## Queries

`queries/highlights.scm` captures definitions as `@function`,
`@type.definition` and `@constant`, constructors as `@constructor`, modules
as `@module`, labels as `@label` and bit array options as
`@function.builtin`. `True`, `False` and `Nil` are `@boolean` and
`@constant.builtin`. A lower-case name before `.Name` is a `@module`; before
`.name` it is left alone, since only the type checker knows whether it is a
record or a module. `queries/folds.scm` folds blocks, `case`, lists, tuples,
bit arrays and argument lists, and `queries/tags.scm` tags definitions,
calls, imports and type references.

## Known limitations

- The grammar is more lenient than the compiler in ways that do not change
  the tree for a valid module:
  - Any expression is accepted in a `case` guard, a constant and a bit
    array size, where the compiler allows only some.
  - A `-` right after any token with no space before it is a minus, so
    `f(x)-1` is a subtraction where the compiler reads `f(x)` and `-1`.
  - Reserved words that are not keywords yet (`auto`, `delegate`, `derive`,
    `else`, `implement`, `macro`, `test`) are identifiers.
  - `echo` with no expression is accepted anywhere, not only after `|>`.

Every `.gleam` file in [gleam-lang/gleam](https://github.com/gleam-lang/gleam),
[gleam-lang/stdlib](https://github.com/gleam-lang/stdlib) and 15 other
packages (lustre, wisp, mist, glance, squirrel, pog and more; 613 files in
all), and the 1051 snippets in the compiler's formatter tests, parse without
errors.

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

`script/check-gleam.sh` parses every `.gleam` file under the given
directories and lists the ones with syntax errors:

```bash
script/check-gleam.sh ~/src/gleam ~/src/gleam-stdlib
```

`script/extract-format-tests.py` writes the snippets in the compiler's
formatter tests to files, to check the same way:

```bash
script/extract-format-tests.py ~/src/gleam/format/src /tmp/gleam-format
```

```bash
script/check-gleam.sh /tmp/gleam-format
```

`script/update-corpus-fields.py` rewrites the expected trees in
`test/corpus` with field names, which `tree-sitter test --update` leaves
out. Review the diff: it records what the parser does now, not what it
should do.
