# tree-sitter-csharp

A [tree-sitter](https://tree-sitter.github.io) grammar for
[C#](https://learn.microsoft.com/dotnet/csharp/), with no external scanner.

It covers C# 14, and unions, `closed` classes, `safe` and `unsafe(...)` from
C# 15.

## Tree shape

- `compilation_unit` holds directives, `attribute_list`s for the assembly,
  namespaces, types and top-level statements, in any order.
- Types are `class_declaration`, `struct_declaration`, `interface_declaration`,
  `record_declaration` (also `record struct`), `union_declaration`,
  `enum_declaration` and `delegate_declaration`. They have a `name`,
  `type_parameters`, `parameters` (a primary constructor), `bases` and a
  `body`. An `extension` block is an `extension_declaration`.
- Attributes and `modifier`s are direct children of what they belong to.
- `method_declaration` and `local_function_statement` have `returns`, `name`,
  `type_parameters`, `parameters` and a `body`: a `block`, or an
  `arrow_expression_clause` for `=> x`. `void I.F()` has an `interface`.
- A property or indexer has `accessors`, or a `value` for `=> x`. After
  `accessors`, `value` is the initializer.
- Names of types are `type_identifier`, all others `identifier`, also when
  they are contextual keywords such as `record`, `from` or `file`. The name in
  a type's own declaration is an `identifier`. `var` is a `type_identifier`,
  and the highlight query colours it as a keyword.
- `a.b`, `a?.b` and `a->b` are `member_access_expression` with an `operator`,
  and `a[b]` and `a?[b]` are `element_access_expression`.
- `x is T` is an `is_expression`, and `is` with any other pattern an
  `is_pattern_expression`.
- `out var x`, and `var (a, b)` and `int a` in a deconstruction, are
  `declaration_expression`.
- Strings are `string_literal`, `verbatim_string_literal`,
  `raw_string_literal` and `interpolated_string_expression`, which has
  `interpolation` with a `value`, `alignment` and `format`. A run of text in a
  raw interpolated string can be several `string_content`.
- `comment` and `preprocessor_directive` are extras. A directive is a whole
  line, and the code in every branch of an `#if` is parsed.

## Ambiguities

C# needs lookahead of any length to tell a cast from parentheses, a type
argument list from comparisons, or a nullable type from a conditional. The
grammar declares these as conflicts, so the parser follows both readings until
one fails. If both succeed, dynamic precedence picks the one the compiler does:

| Code | Parsed as |
| --- | --- |
| `a * b;` | declaration of a pointer |
| `a < b > c;` | declaration of a generic type |
| `(a) - b` | subtraction |
| `(a)(b)`, `(a)b` | cast |
| `(a)[0]` | element access |
| `F(a < b, c > d)` | two arguments |
| `F(a<b, c>(d))` | one generic call |

## Known limitations

- An `#if` whose branches split a construct is an error, for example when each
  branch has its own `if (...) {` for one shared `}`. So is text that is not C#
  in a branch that is never compiled.
- Some contextual keywords cannot be used as names everywhere:
  - `var` is only ever a type.
  - `await`, `by`, `equals`, `extension`, `from`, `global`, `on` and `yield`
    cannot be the return type of a method.
  - `and`, `or`, `when` and `with` cannot name the variable of a pattern
    (`x is { } when`).
- `await` is an operator in every method, async or not, so `await(x)` is never
  a call.
- `x is A or B` has names where the compiler may find types. They are
  `constant_pattern`, as only the compiler can tell. `x is _` is an
  `is_expression`.
- A raw string can have at most six quotes on each side. A raw interpolated
  string can have at most four quotes and three `$`.
- The grammar is more lenient than the compiler. For example, any modifier is
  accepted on any declaration.

## Validation

| Repository | `.cs` files | With errors |
| --- | --- | --- |
| dotnet/roslyn (`3d56c95`, partial) | 3,000 | 22 |
| dotnet/runtime (`39af09b`, partial) | 2,496 | 35 |

53 of the 57 are due to `#if`: they parse once one branch of each is picked.
Of the other four, two have a pattern variable called `when` or `with`, one has
a stray byte order mark in its first line of code, and one has tests that
`#if false` turns off.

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

`script/check-cs-files.sh` parses every `.cs` file under the given directories
and lists the ones with syntax errors:

```bash
script/check-cs-files.sh ~/src/roslyn/src
```

`script/update-corpus-fields.py` rewrites the expected trees in `test/corpus`
with field names, which `tree-sitter test --update` leaves out. Review the
diff: it records what the parser does now, not what it should do.
