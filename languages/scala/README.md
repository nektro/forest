# tree-sitter-scala

A [tree-sitter](https://tree-sitter.github.io) grammar for
[Scala](https://www.scala-lang.org) 3, and for the Scala 2 syntax still in
common use, with no external scanner. Also for `.sbt` files and scripts.

## Tree shape

- `compilation_unit` holds statements in any order: definitions, imports,
  `package_clause`s and expressions.
- `class_definition`, `trait_definition`, `object_definition` and
  `enum_definition` have a `name`, `type_parameters`, `class_parameters`,
  `extend` (`extends_clause`), `derive` (`derives_clause`) and a `body`
  (`template_body`, in braces or indented). The cases of an enum are in
  `enum_case_definitions`.
- `function_definition`, `val_definition` and `var_definition` have a `body` or
  `value`. Without one they are `function_declaration`, `val_declaration` and
  `var_declaration`. `given_definition`, `extension_definition` and
  `type_definition` are the others.
- Annotations and modifiers are in a `modifiers` node at the start of a
  definition.
- An indented block is an `indented_block`, one in braces a `block`. The cases
  of a `match`, a `catch` or a partial function are in a `case_block`, in
  braces or not. `f:` with an indented block, cases or a lambda after it is a
  `call_expression` with a `colon_argument`.
- `infix_expression` has a `left`, `operator` and `right`, with the precedence
  of the operator. The operator is an `operator_identifier`, or an
  `identifier` as in `a max b`.
- Names of types are `type_identifier`, others `identifier`. In a definition
  the name is an `identifier`, or an `operator_identifier`.
- Strings are `string`, and `interpolated_string_expression` with an
  `interpolator` and an `interpolated_string`.
- `comment` (`// ...`) and `block_comment` are extras. Block comments nest. A
  `comment` on a line of its own, and a `block_comment` that also goes on after
  that line, start with the line break before them.

## Newlines and indentation

Scala ends statements at line breaks, and Scala 3 delimits blocks by
indentation. Other grammars use an external scanner for both. Here a line
break is a different token for each indentation, up to 20 levels of two spaces
(or a tab), and an indented block is a run of statements separated by line
breaks of one width. The comment at the top of `grammar.js` describes this, and
what keeps the parse table from growing out of hand.

`SCALA_MAX_INDENT=2 tree-sitter generate` makes a parser for two levels, which
has the same conflicts and a much smaller table, for trying out changes.

## Known limitations

- **A `.` or an operator at the start of a line goes on with the innermost
  expression before it**, whatever its indentation. After an indented block,
  Scala reads this as `xs.map(...).filter(...)`. Here `filter` is called on
  `x + 1`:

  ```scala
  xs
    .map: x =>
      x + 1
    .filter: y =>
      y > 1
  ```

- Operators at the start of a line all have the same, lowest precedence.
- Indentation is counted in steps of two spaces, and an odd space is ignored.
  Lines that differ by a single space are in the same block, and lines past
  level 20 are all in one block.
- A `match` on a line of its own cannot follow an indented block.
- A `{` on a line of its own does not start the body of a class or function
  (`class A` and then `{`).
- `(` at the start of a line is a new expression, except for parameters of a
  definition. Scala 3 also allows arguments there if they are indented.
- `if (a) -b then c` reads `-b` as the body, as in `if (a) -b`.
- In `f(x :: xs*)`, the `*` is part of the last operand.
- XML literals, cases inside a case (`case a if b match` with no `=>`),
  refinements in a context bound and applied constructor types are not
  supported.

In [Scala 3's own repository](https://github.com/scala/scala3), all but 23 of
the 1617 files of the compiler and the standard library, with the compiler's
tests, parse without errors. Of the 6379 files in `tests/pos` and `tests/run`,
which hold the most obscure valid code, 86 do not (December 2026, commit
`a98892d4`). Most of the rest is experimental syntax, XML, or indented by an
odd number of spaces.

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

`script/check-scala.sh` parses every `.scala`, `.sc`, `.sbt` and `.mill` file
under the given directories and lists the ones with syntax errors:

```bash
script/check-scala.sh ~/src/scala3/library/src
```

`script/update-corpus-fields.py` rewrites the expected trees in
`test/corpus` with field names, which `tree-sitter test --update` leaves
out. Review the diff: it records what the parser does now, not what it
should do.
