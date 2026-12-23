# tree-sitter-hcl

A [tree-sitter](https://tree-sitter.github.io) grammar for the
[HCL](https://github.com/hashicorp/hcl) native syntax (HCL 2), as used by
Terraform, OpenTofu, Packer, Nomad and Terragrunt, with no external scanner.

## Tree shape

- `config_file` and a block's `body` hold `attribute`s and `block`s. An
  `attribute` has a `name` and a `value`; a `block` has a `type`, any number
  of `label`s (`string`s or `identifier`s) and a `body`.
- `_expression` is a supertype. Terms are `number`, `boolean`, `null`,
  `string`, `heredoc`, `identifier` (a variable), `function_call`, `tuple`,
  `object`, `for_tuple_expression`, `for_object_expression`,
  `attribute_access`, `index_access` (also the legacy `list.0`), `splat`
  (`.*` and `[*]`) and `parenthesized_expression`. Operations are
  `unary_expression`, `binary_expression` (with HCL's six precedence levels)
  and `conditional_expression`.
- `function_call` has `namespace`s for provider functions
  (`provider::aws::arn_parse(…)`), a `function` and `arguments`; a trailing
  `...` spreads the last argument.
- `object` holds `object_element`s with a `key` and a `value`, separated by
  `=` or `:`, and by commas or newlines.
- `for_tuple_expression` and `for_object_expression` start with a
  `for_intro` (`key`, `value`, `collection`), then a `result` (or `key`,
  `value` and an optional `grouping` `...`) and an optional `condition`.
- A `string` or `heredoc` holds `template_literal`s, `escape_sequence`s
  (`\n`, `é`, and `$${` and `%%{`), `template_interpolation`s, and
  `template_if` and `template_for` directives, whose bodies hold the same
  pieces. A `heredoc` also has an `operator` (`<<` or `<<-`), a `delimiter`
  (`heredoc_identifier`) and an `end` (`heredoc_end`, which starts at the
  newline before the closing line).
- `comment` (`#`, `//` and `/* */`) is an extra.

## Heredocs

A heredoc body ends at a line that is its delimiter, with spaces or tabs
around it. Matching the end to the start needs memory a lexer does not have
without a scanner, so:

- The delimiters `EOT`, `EOF`, `EOH`, `EOS`, `EOM` and `END` have tokens of
  their own, and their bodies end only at that delimiter: an `EOT` heredoc
  can hold lines that are `EOF` or `EOT2`.
- Any other delimiter falls into one of two families, and the body ends at
  the first line shaped like a delimiter of the family:
  - lower-case words (`<<json`): the first line that is a single lower-case
    word;
  - everything else (`<<POLICY`, `<<SCRIPT`): the first line that is a single
    word with an upper-case letter and no lower-case ones, or with at least
    two upper-case letters.

  So a `<<SCRIPT` body with an `EOF` line (a shell heredoc inside) ends
  early, and a delimiter such as `Eof` never ends. Adding a word to
  `HEREDOC_WORDS` in `grammar.js` makes its bodies exact; each one costs
  about 70 parser states.
- An end can only start a line: the newline before each line belongs to that
  line's text, so `echo $SCRIPT` or `${x}SCRIPT` in a `<<SCRIPT` body is
  text. A line that is the delimiter followed by spaces and a `$` or `%` is
  an end.
- An end inside an `if` or `for` directive is text.

## Leniency and limits

- **Newlines are whitespace.** HCL ends an attribute at a newline, but the
  next attribute or block starts with an identifier, which cannot continue an
  expression, so valid files get the same tree. Object elements may be
  separated by newlines alone, though, and there a `(`, `[` or `-` at the
  start of a line continues the value before it: `{ a = b` then `(k) = v }`
  is an error, where HCL reads two elements.
- **Quoted attribute names** (`"key" = value`) parse. They are HCL 1 syntax
  that HCL 2 rejects, but Nomad's agent configuration still uses them. Other
  HCL 1 syntax (dotted keys like `dm.thinpooldev = 1`, quoted block types,
  commas between block items) is an error.
- **Some invalid input parses:** a newline is not required after a heredoc's
  delimiter, a quoted block label may hold interpolations, unknown escapes
  (`\q`) are escapes, and `foo.0.1` is two legacy indexes.
- `template_literal`s run up to the next escape, interpolation or directive,
  across lines in a heredoc.

## Validation

`script/check-files.sh <dir>...` parses every `.hcl`, `.tf`, `.tfvars`,
`.nomad` and `.tofu` file under the given directories and lists the ones with
errors. On shallow clones of these repositories:

| Repository | Files | Errors |
| --- | --- | --- |
| hashicorp/terraform | 2381 | 5 |
| hashicorp/nomad | 463 | 8 |
| hashicorp/packer | 245 | 4 |
| hashicorp/hcl (less `fuzz/testdata`) | 17 | 3 |
| gruntwork-io/terragrunt | 3739 | 14 |
| terraform-aws-modules/terraform-aws-eks | 90 | 0 |
| terraform-aws-modules/terraform-aws-vpc | 77 | 0 |
| terraform-aws-modules/terraform-aws-rds | 104 | 0 |
| terraform-google-modules/terraform-google-network | 255 | 0 |

The errors are:

- invalid on purpose: Terraform's `invalid-files` and syntax-error fixtures,
  the HCL spec suite's `*_invalid`, `*_unclosed` and `*_bad` cases, and
  Terragrunt's `syntax-error`, `semantic-error`, `hclfmt-errors` and similar
  fixtures;
- not HCL: Go format strings (`%q`) in Packer's fixtures, Go templates
  (`{{ … }}`) in Terragrunt's boilerplate fixtures, and an Upstart job named
  `upstart.nomad`;
- HCL 1 in Nomad (4 files);
- heredocs that end early (3 Nomad files): an `EOF` line in a `<<CMD` body
  (twice) and an `ENV` line in a `<<EXEC` body.

## Queries

`queries/highlights.scm` captures block types as `@type`, identifier labels
as `@label`, attribute and object keys and attribute accesses as
`@property`, functions as `@function`, `for` variables as
`@variable.parameter`, heredoc delimiters as `@label`, and template
sequences (`${ }`, `%{ }`) as `@punctuation.special`. `queries/folds.scm`
folds bodies, collections, argument lists, heredocs, directives and
comments.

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
script/check-files.sh ~/src/terraform
```

`script/update-corpus-fields.py` rewrites the expected trees in
`test/corpus` with field names, which `tree-sitter test --update` leaves
out.
