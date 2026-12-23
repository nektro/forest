# tree-sitter-blood

A [tree-sitter](https://tree-sitter.github.io) grammar for
[Blood](https://github.com/anomalyco/blood), with no external scanner.

## Tree shape

- `source_file` holds items: `namespace`, `function`, `struct`, `enum`,
  `constant`, `type_alias`, `test` (also for `prop`), `trait`, `impl`,
  `service`, `layer` and `bundle`. Each starts with any `attribute`s
  (`@derive(Copy)`), `visibility` (`pub`, `priv`) and `pin`s. A
  file can hold statements too, so snippets such as `let x = 1` parse, and so
  does the `Package { .. }` of a `package.blood`.
- The `name` of an item or type is an `identifier` or a `scoped_identifier`
  (`std.Vec`) with a `path` and a `name`.
- A `function` has `parameters`, a `return_type` and a `body`, and between
  those any `from_clause`, `needs_clause`, `fails_clause`, `requires_clause`
  and `ensures_clause`.
- Types are `type` (with optional `type_arguments`), `view_type`,
  `dyn_type`, `tuple_type`, `slice_type`, `array_type`, `closure_type`
  (`A -> B`, `|A| -> B`) and `function_type`.
- A `block` holds expressions, `let_statement`s and `defer_statement`s (also
  for `errdefer`).
- `a.b` is a `member_expression` with an `object` and a `member`, whether `a`
  is a value, a type or a namespace. `f<T>` is a `generic_expression`.
- A `call_expression` has a `function`, `arguments` and a `trailing` `block`,
  `block_closure` or `closure`. An `argument` has an optional `label`.
- `{ x => x + 1 }` is a `block_closure`, and `|x| x + 1` a `closure`.
- `binary_expression` has `left`, `operator` and `right`, with the compiler's
  precedences. `is`, `??`, `=` and `..` have nodes of their own.
- `P { x: 1 }` is a `struct_expression`; its `type` is an `inferred_type` in
  `.{ x: 1 }`. `.Some` is an `implicit_variant`, in patterns too.
- `if`, `match`, `for`, `while`, `loop`, `provide`, `try`, `scope`, `fork`,
  `all`, `race` and `quote` are expressions. The arms of a `match` and a
  `catch` are in a `match_body`.
- Patterns are `identifier`, `wildcard`, literals, `implicit_variant`,
  `scoped_identifier`, `variant_pattern` (`.Some(x)`), `struct_pattern`,
  `tuple_pattern` and `or_pattern`.
- A `string` holds `string_content`, `escape_sequence`s and `interpolation`s
  (`$name`, `${a + b}`).
- `comment` and `doc_comment` (`///`) are extras.

## Newlines

Statements in Blood end at a line break, unless the next line goes on with
the expression. So the same token means different things at the start of a
line:

- `f (x)` is a call; `f` and `(x)` on the next line are two expressions. The
  same goes for `[` and `{`.
- `.name` on a new line is a member of the expression before it, but `.Name`
  is a new expression: a variant.
- `- x` on a new line is a subtraction, and `-x` a new expression.
- `return` and `break` take a value only from the same line.

The grammar does this with tokens alone. A run of spaces is a token of its
own that can come anywhere (the extra `_space`), while line breaks are
skipped. A `(` that has to be on the same line is an immediate token, so it
can follow a `_space` but not a line break.

## Queries

`queries/highlights.scm` captures definitions as `@function`,
`@type.definition` and `@constant`, variants as `@constructor` and the
lower-case parts of a type's path as `@module`. In expressions, only the type
checker knows whether `a` in `a.b` is a namespace or a value, so it is a
`@variable`, or a `@type` if it is capitalised. `queries/folds.scm` folds
blocks, bodies and lists, and `queries/tags.scm` tags definitions, calls and
type references.

## Known limitations

- The grammar is more lenient than the compiler:
  - Statements, fields and match arms need no line break or `;` between them.
    So `a b` on one line is two expressions.
  - The top level of a file accepts statements as well as items.
  - Any expression is accepted as a constant, a guard or a contract.
- `return` followed by spaces and a comment takes the value on the next line,
  if there is one.
- In `{ return }` the `return_expression` includes the space after `return`,
  and a `-` operator on a new line includes the one after it.
- `a < b > (c)` is a call of `a<b>`.
- The old closure type `(A) => B` is not supported; `A -> B`, `(A, B) -> C`
  and `|A| -> B` are.
- Raw strings can have up to 16 hashes (`MAX_RAW_HASHES`).

All 5768 `.blood` files in [Blood's own
repository](https://github.com/anomalyco/blood) parse without errors.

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

`script/check-blood.sh` parses every `.blood` file under the given
directories and lists the ones with syntax errors:

```bash
script/check-blood.sh ~/src/blood
```

`script/update-corpus-fields.py` rewrites the expected trees in
`test/corpus` with field names, which `tree-sitter test --update` leaves
out. Review the diff: it records what the parser does now, not what it
should do.
