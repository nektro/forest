# tree-sitter-kotlin

A [tree-sitter](https://tree-sitter.github.io) grammar for
[Kotlin](https://kotlinlang.org), with no external scanner.

## Tree shape

- `source_file` holds an optional `shebang`, `file_annotation`s,
  `package_header` and `import`s, then declarations and statements in any
  order, so scripts (`.kts`) parse as well.
- `class_declaration` is also used for interfaces and enums. It has a `name`,
  `type_parameters`, a `constructor` (`primary_constructor`), `supertypes`
  (`delegation_specifiers`) and a `body` (`class_body`). Objects are
  `object_declaration`, `companion_object` and, in expressions,
  `object_literal`.
- Annotations, modifiers and `context(...)` are in a `modifiers` node at the
  start of a declaration.
- `function_declaration` has a `receiver`, `name`, `parameters`,
  `return_type` and `body`. The body is a `block`, or an expression after `=`.
- `property_declaration` has a `name` or a `pattern`
  (`multi_variable_declaration`, for `(a, b)`, `[a, b]` and `(val a = b)`), a
  `type`, a `value` or a `delegate`, and a `getter`, `setter` and
  `backing_field`.
- Names of types are `type_identifier`, all others `identifier`, including
  soft keywords such as `value` where they are used as names.
- `binary_expression`, `is_expression` and `as_expression` have an `operator`.
  A call such as `a to b` is an `infix_expression`.
- `call_expression` has a `function`, `type_arguments`, `arguments` and a
  trailing `lambda`. `a.b` and `a?.b` are `navigation_expression`; `a::b` and
  `A::class` are `callable_reference`.
- `if`, `when`, `try`, `return`, `throw`, `break` and `continue` are
  expressions. Assignments and loops are statements.
- Strings are `string_literal` and `multiline_string_literal`, with
  `string_content`, `escape_sequence`, `interpolated_identifier` (`$name`)
  and `interpolation` (`${a + b}`).
- `line_comment` and `block_comment` are extras. Block comments nest.

## Newlines

A newline ends a statement in Kotlin, but only where a statement can end.
Other grammars use an external scanner for this. Here `_nl`, a newline with
the indentation after it, is one token that is both a separator between
statements and an extra. Where a separator can come, the parser takes it as
one, and anywhere else it is whitespace.

Some tokens continue the statement on the line before: `.`, `?.`, `?:`, `&&`,
`||`, `=`, `as`, `{` and `:`. They have a second form that starts with the newline.
It is longer than `_nl`, so it wins. Lines between the two that hold only a
comment become part of the token, which is then a `commented_token`:

```kotlin
items
    // This comment and the dot are one `commented_token`.
    .filter { it.isNotEmpty() }
```

`else`, `catch`, `finally`, `where` and `by` cannot do this, as they would
also match the start of longer names. The parser tries both readings of a
newline there, and does the same for accessors on the lines after a property.

## Known limitations

- The grammar is more lenient than the compiler. For example, any modifier is
  accepted on any declaration, and any expression can be assigned to.
- Type arguments in expressions need a `<` with no space before it, so
  `a <B>(c)` is two comparisons, though Kotlin reads a call. The same goes for
  the `(` of an annotation's arguments: `@Foo (1)` annotates the expression
  `(1)`.
- Soft keywords cannot be the function of an infix call (`a value b`).
- The object after `by` in a list of supertypes can be a name, a call, a
  member, `this`, an `object`, a lambda, a `when` or an expression in
  parentheses. A `{` after a call is the body of the class, never a trailing
  lambda.
- Strings can start with at most three `$` (`$$$"..."`).
- Accessors have to be on a line of their own, or after a `;` or the type or
  value of the property without an annotation.
- Declarations cannot have labels (`a@ val x = 1`).
- The experimental contract syntax (`fun f() contract [...]`) and the `|.`
  operator of rich errors are not supported.

In [Kotlin's own repository](https://github.com/JetBrains/kotlin), all but 3 of
the 18170 `.kt` and `.kts` files outside of test data parse without errors. Two
of those are templates, and the third has the arguments of a supertype on the
next line. Of the compiler's test data, without its markup and the files it
marks as invalid, over 99% does. Most of what is left is invalid as well.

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

`script/check-kotlin.sh` parses every `.kt` and `.kts` file under the given
directories and lists the ones with syntax errors:

```bash
script/check-kotlin.sh ~/src/kotlin/libraries
```

`script/update-corpus-fields.py` rewrites the expected trees in
`test/corpus` with field names, which `tree-sitter test --update` leaves
out. Review the diff: it records what the parser does now, not what it
should do.
