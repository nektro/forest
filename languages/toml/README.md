# tree-sitter-toml

A [tree-sitter](https://tree-sitter.github.io) grammar for
[TOML](https://toml.io) 1.0, with no external scanner.

## TOML 1.1

TOML 1.1's additions parse too:

- inline tables may span lines and end with a trailing comma
- the `\e` and `\xHH` escapes
- times and date-times without seconds (`07:32`)

## Tree shape

- `document` holds the `pair`s before the first header, then `table`s
  (`[name]`) and `table_array_element`s (`[[name]]`), each holding the
  `pair`s under its header. A header's key is its `name` field.
- `pair` has `key` and `value` fields. `_key` is a supertype covering
  `bare_key`, `quoted_key` and `dotted_key`; a `dotted_key` holds the
  `bare_key`s and `quoted_key`s between its dots.
- `_value` is a supertype covering `string`, `literal_string`, `integer`,
  `float`, `boolean`, `offset_date_time`, `local_date_time`, `local_date`,
  `local_time`, `array` and `inline_table`. An `inline_table` holds `pair`s.
- A `string` (`"…"` or `"""…"""`) and a double-quoted `quoted_key` contain
  `string_content` and `escape_sequence` children; a `\` at the end of a line
  in a multi-line string is an `escape_sequence` too, along with the
  whitespace it drops. A `literal_string` (`'…'` or `'''…'''`) is one token.
- `inf` and `nan` are `float`s in value position; in key position, as with
  `true` or `1234`, they are `bare_key`s.
- `comment` is an extra. A newline is a hidden token: newlines end pairs and
  headers, and may come anywhere inside arrays and inline tables.

## How it works without a scanner

A pair or header has to end with a newline, or with the end of the file,
and a grammar has no end-of-file token. So a run of pairs may end with one
that has no newline after it, as long as nothing follows, and the last table
of the document is a rule of its own (aliased to `table` or
`table_array_element`) that may end there. Every other table must end with a newline before the
next header starts, so `a = 1 [b]` and `a = 1 b = 2` are errors.

A space between a date and a time is part of the date-time token; when no
time follows the space, the lexer backs off to a `local_date`.

## Queries

`queries/highlights.scm` captures keys as `@property`, the keys of a table
header as `@type`, dates and times as `@string.special`, and integers and
floats as `@number`. `queries/folds.scm` folds tables, arrays, inline tables
and multi-line strings.

## Known limitations

- A table's node runs to the start of the next header, so it holds the
  blank lines and comments before it.
- Two headers on one line (`[a] [b]`) are an error, but the parser recovers
  by inserting the hidden newline, which `tree-sitter parse` does not show;
  `hasError` is still true.
- The grammar does not check what a parser checks after parsing: keys and
  tables defined twice, tables extended after being defined inline, dates
  that do not exist (`2021-02-30`), or `\u` escapes naming surrogates.
- In `"""""a"""""`, the two quotes before the closing `"""` are part of the
  closing token, not `string_content`.

Of the 14 valid inputs in CPython's `tomllib` test data, all parse without
errors; of its 50 invalid inputs, 30 are errors, and the other 20 are among
the checks above.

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

`script/check-files.ts` parses every `.toml` file under the directories it
is given and lists the ones with errors:

```bash
bun script/check-files.ts ~/src/rust ~/src/cpython/Lib/test/test_tomllib/data/valid
```

`script/update-corpus-fields.py` rewrites the expected trees in
`test/corpus` with field names, which `tree-sitter test --update` leaves
out.
