# tree-sitter-php

A [tree-sitter](https://tree-sitter.github.io) grammar for
[PHP](https://www.php.net) 8.5 (and 8.6's partial application, `f(?, 1)`),
with no external scanner.

Everything is in `grammar.js`, including the parts of PHP's syntax that
other grammars hand to a scanner:

- **Text outside `<?php ... ?>`** is valid only at the start of the file and
  after `?>`. It runs up to the next `<?php` or `<?=`; `<?xml` and a bare
  `<?` are text. `?>` ends a statement the way `;` does.
- **The end of the file** after a `?>` has rules of its own
  (`_last_statement`). If a `?>` without a following `<?php` could end any
  statement, code could follow the text, and the lexer would take the
  apostrophes in `<p>It's` for a string.
- **Keywords** are case-insensitive, and are keywords only where one is
  valid: `$x->class`, `Foo::new()` and `f(array: 1)` use them as names.
- **Strings, backticks and heredocs** are lexed a piece at a time, with
  escapes, `$var`, `$var[key]`, `$var->prop`, `{$expr}` and `${expr}`. Blanks,
  `#` and `/` at the start of a piece are pieces of their own: otherwise the
  lexer, having followed both the text and a comment from there, would end
  with the comment once the text stops at a `$` or `{`.
- **Heredocs and nowdocs** end at a line that starts with their delimiter,
  after any indentation, and code may follow it (`SQL, $ids);`). A grammar
  cannot compare the end with the start, so there are three cases:
  - The 80-odd delimiters in `HEREDOC_WORDS` (`EOT`, `EOF`, `SQL`, `HTML`,
    `JSON`, ...) each have their own start and end tokens. These are exact.
  - Other upper-case delimiters end at the first line that starts with an
    upper-case word and looks like an end: nothing but the word, or `;`,
    `,`, `)`, `]` or `.` after it.
  - The rest end at the first such line with any word.

  To make another delimiter exact, add it to `HEREDOC_WORDS`. Each costs
  about 20 parser states.

## Tree shape

Node names mostly follow the
[tree-sitter-php](https://github.com/tree-sitter/tree-sitter-php) grammar:

- `program` holds `text`, `php_tag` and statements. `?>`, the text and the
  next `php_tag` are a `text_interpolation`, which is a child of the
  statement it ends, or stands on its own after a `;` or `}`.
- `<?= $a, $b ?>` is an `expression_statement` after a `php_tag`.
- Strings: `string` (single-quoted, one token), `encapsed_string`,
  `shell_command_expression`, `heredoc` (`heredoc_start`, `heredoc_body`,
  `heredoc_end`) and `nowdoc`. Contents may be split into several
  `string_content` nodes. A `heredoc_start` includes the newline and the
  first line's indentation.
- `{$expr}` in a string is a `complex_interpolation`; `${expr}` and `$$a`
  are `dynamic_variable_name`s. `variable_name` is a single token with its
  `$`.
- `f(...)` has a `variadic_placeholder` argument and `f(?)` an
  `argument_placeholder`.
- `self` and `parent` are `name`s; `static` is a `relative_scope`.
- Alternative syntax (`if (...): ... endif`) has a `colon_block` body.

## Queries

- `highlights.scm`: the last matching pattern wins, so general patterns come
  first.
- `injections.scm`: the text around the code as one `html` document,
  comments as `comment`, backticks as `bash`, and heredocs and nowdocs by
  delimiter: SQL, HTML, XML, JS, CSS, JSON, YAML, LUA, SH and PHP (nowdoc
  only), also with `EO` in front. Interpolations are left out, except that
  in SQL the variable they start with stays, as a parameter, so that
  `FROM {$table} WHERE` still has a table.
- `tags.scm`: namespaces, classes, interfaces, traits, enums, functions,
  methods, properties and constants, and references to them.
- `folds.scm`: blocks, lists, arguments, heredocs and comments.

## Validation

`script/check-php-files.sh <dir>...` parses every `.php` and `.phtml` file
under the given directories and lists the ones with syntax errors. On
2026-12-23:

| Checkout | Files | Parse without errors |
| --- | --- | --- |
| [laravel/framework](https://github.com/laravel/framework) `8ea2470` | 3203 | 3202 |
| [symfony/symfony](https://github.com/symfony/symfony) `bd43e3ac` | 13154 | 13150 |
| [WordPress/WordPress](https://github.com/WordPress/WordPress) `0826878` | 2075 | 2075 |
| [nikic/PHP-Parser](https://github.com/nikic/PHP-Parser) `de4244d` | 342 | 342 |
| [php/php-src](https://github.com/php/php-src) `e709ba40`, `.php` files | 201 | 199 |
| php-src, `--FILE--` sections of `.phpt` tests that expect no syntax error | 23618 | 23587 |

- laravel: `bad-syntax-strategy.php` is invalid on purpose.
- symfony: `ParseError.php` is invalid on purpose, `ValueWrapper.php` has a
  class name that is not UTF-8, and `HttpClientTraitTest.php` and
  `RequestTest.php` have a NUL byte in a string.
- php-src: `zend_vm_gen.php` and `registersyslog.php` have heredocs with
  delimiters of their own (`ENDNAMES`, `REG`), whose bodies have a line that
  looks like an end. The tests that fail have such heredocs too, are not
  UTF-8, or are code that PHP rejects after parsing (`foo() = 1`).

`script/check-heredocs.py <file>...` compares the end of each heredoc with
its start. Of the 1790 in the checkouts above, 2 end at the wrong word, the
ones in php-src.

Parsing runs at 15 to 20 MB/s. The wasm that `web/build.ts` makes is about
760 KB (140 KB gzipped), and `tree-sitter generate` takes 3 seconds.

## Limits

- Heredocs with a delimiter that is not in `HEREDOC_WORDS` can end early, or
  late if the end is followed by something else than listed above. One
  inside an interpolation of another can fail as well.
- Short tags (`<?` without `php` or `=`) are text.
- A NUL byte in a string, and files that are not UTF-8, are errors.
- `$a{0}`, removed in PHP 8, is an error.
- Code that PHP's parser takes and its compiler then rejects may be an
  error, and some that PHP rejects is accepted: any expression statement may
  have several expressions, as after `<?=`.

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
script/check-php-files.sh ~/src/laravel ~/src/symfony ~/src/php-src
```

`tree-sitter test --update` writes corpus trees without field names. To
record them with fields, run `script/update-corpus-fields.py` instead, then
review the diff: it records what the parser does now, not what it should do.
