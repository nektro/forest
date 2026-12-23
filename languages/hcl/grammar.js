/**
 * @file HCL grammar for tree-sitter
 * @license MIT
 *
 * The HCL native syntax (https://github.com/hashicorp/hcl, hclsyntax/spec.md),
 * as used by Terraform, OpenTofu, Packer, Nomad and others, with no external
 * scanner.
 *
 * - Newlines are whitespace. HCL ends an attribute at a newline, but after a
 *   complete expression the next attribute or block starts with an
 *   identifier, which cannot continue the expression, so the tree comes out
 *   the same. Object elements may be separated by newlines alone; there a
 *   `(`, `[` or `-` at the start of the next line continues the value before
 *   it (`a = b` then `(k) = v` is the call `b(k)`).
 *
 * - Templates (quoted strings and heredocs) are lexed with immediate tokens of
 *   a higher precedence than comments, so `#`, `//` and `/*` in them are text.
 *
 * - A heredoc body ends at a line that is its delimiter. Matching the end to
 *   the start needs memory a lexer does not have without a scanner, so the
 *   delimiters in HEREDOC_WORDS have tokens of their own, and other delimiters
 *   fall into two families whose bodies end at the first line shaped like a
 *   delimiter of the family; see README.md.
 */

/// <reference types="tree-sitter-cli/dsl" />
// @ts-check

const PREC = {
  conditional: 0,
  or: 1,
  and: 2,
  equal: 3,
  compare: 4,
  add: 5,
  multiply: 6,
  unary: 7,
  postfix: 8,
};

// Template text outranks comments (and so `#`, `//` and `/*` in a string are
// text, not comments).
//
// That holds only while every prefix of a text token is a text token too: if
// the lexer could pass through a state where text is incomplete but a comment
// is complete, it would take the comment. So `$` and `%`, which may start
// `${` or `%{`, are tokens of their own, and a `template_literal` is a run of
// text and `$`/`%` tokens.
const TEXT_PREC = 1;

// Heredoc delimiters that are matched exactly: the body ends only at a line
// that is the delimiter. Ordered by how often they appear in Terraform and
// Nomad configurations. Each word costs about 70 parser states.
const HEREDOC_WORDS = ['EOT', 'EOF', 'EOH', 'EOS', 'EOM', 'END'];
const HEREDOC_FAMILIES = [...HEREDOC_WORDS.map((_, i) => i), 'lower', 'other'];

const IDENT_CONTINUE = String.raw`[\p{XID_Continue}-]`;
// A lower-case delimiter, and a line that ends its body.
const HEREDOC_LOWER = String.raw`[a-z_][a-z0-9_\-]*`;
// Any other delimiter; its body ends at a line that is a word with an
// upper-case letter and no lower-case ones (`END_HELP`), or with at least two
// upper-case letters (`EoHEADER`).
const HEREDOC_OTHER_END = [
  String.raw`[A-Z0-9_\-]*[A-Z][A-Z0-9_\-]*`,
  String.raw`[A-Za-z0-9_\-]*[A-Z][A-Za-z0-9_\-]*[A-Z][A-Za-z0-9_\-]*`,
].join('|');

function escapeRegExp(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * `item, item, …` with an optional trailing comma.
 * @param {RuleOrLiteral} rule
 */
function commaSep1(rule) {
  return seq(rule, repeat(seq(',', rule)), optional(','));
}

// Opening and closing a template sequence, with optional strip markers. Inline
// choices rather than rules, so that a directive's body can end at `%{`
// without deciding first whether a nested directive or `else`/`endif` follows.
const interpolationOpen = () => choice(token.immediate(prec(TEXT_PREC, '${')), token.immediate(prec(TEXT_PREC, '${~')));
const directiveOpen = () => choice(token.immediate(prec(TEXT_PREC, '%{')), token.immediate(prec(TEXT_PREC, '%{~')));
const sequenceClose = () => choice('}', '~}');

/**
 * The template rules for one kind of template, `quoted` or `heredoc`: the
 * pieces of its text, and `if` and `for` directives whose bodies are made of
 * the same pieces.
 * @param {'quoted' | 'heredoc'} kind
 */
function templateRules(kind) {
  const piece = `_${kind}_piece`;
  return {
    // Longest run: a literal ends only where an escape, interpolation or
    // directive starts.
    [`_${kind}_literal`]: $ => prec.right(repeat1(choice(
      $[`_${kind}_text`],
      ...(kind === 'heredoc' ? [$._heredoc_line] : []),
      $._template_lone_char,
    ))),

    [piece]: $ => choice(
      alias($[`_${kind}_literal`], $.template_literal),
      ...(kind === 'quoted' ? [$.escape_sequence] : []),
      alias($._template_escape, $.escape_sequence),
      $.template_interpolation,
      alias($[`_${kind}_template_if`], $.template_if),
      alias($[`_${kind}_template_for`], $.template_for),
    ),

    [`_${kind}_template_if`]: $ => seq(
      directiveOpen(), 'if', field('condition', $._expression), sequenceClose(),
      repeat($[piece]),
      optional(seq(
        directiveOpen(), 'else', sequenceClose(),
        repeat($[piece]),
      )),
      directiveOpen(), 'endif', sequenceClose(),
    ),

    [`_${kind}_template_for`]: $ => seq(
      directiveOpen(), 'for',
      optional(seq(field('key', $.identifier), ',')),
      field('value', $.identifier),
      'in',
      field('collection', $._expression),
      sequenceClose(),
      repeat($[piece]),
      directiveOpen(), 'endfor', sequenceClose(),
    ),
  };
}

module.exports = grammar({
  name: 'hcl',

  extras: $ => [/\s/, $.comment],

  word: $ => $.identifier,

  supertypes: $ => [$._expression],

  rules: {
    config_file: $ => repeat($._body_item),

    _body_item: $ => choice($.attribute, $.block),

    // A quoted name (`"key" = value`) is HCL 1 syntax that HCL 2 rejects, but
    // Nomad's agent configuration still uses it.
    attribute: $ => seq(
      field('name', choice($.identifier, $.string)),
      '=',
      field('value', $._expression),
    ),

    block: $ => seq(
      field('type', $.identifier),
      repeat(field('label', choice($.string, $.identifier))),
      field('body', $.body),
    ),

    body: $ => seq('{', repeat($._body_item), '}'),

    // Expressions
    // -----------

    _expression: $ => choice(
      $.conditional_expression,
      $.binary_expression,
      $.unary_expression,
      $._term,
    ),

    _term: $ => choice(
      $.number,
      $.boolean,
      $.null,
      $.string,
      ...HEREDOC_FAMILIES.map(family => alias($[`_heredoc_${family}`], $.heredoc)),
      $.identifier,
      $.function_call,
      $.tuple,
      $.object,
      $.for_tuple_expression,
      $.for_object_expression,
      $.attribute_access,
      $.index_access,
      $.splat,
      $.parenthesized_expression,
    ),

    number: _ => /[0-9]+(\.[0-9]+)?([eE][+-]?[0-9]+)?/,

    boolean: _ => choice('true', 'false'),

    null: _ => 'null',

    identifier: _ => new RegExp(`[\\p{XID_Start}_]${IDENT_CONTINUE}*`),

    parenthesized_expression: $ => seq('(', $._expression, ')'),

    // `name(…)`, and provider functions: `provider::aws::arn_parse(…)`.
    function_call: $ => prec(PREC.postfix, seq(
      repeat(seq(field('namespace', $.identifier), '::')),
      field('function', $.identifier),
      field('arguments', $.arguments),
    )),

    arguments: $ => seq(
      '(',
      optional(seq(
        $._expression,
        repeat(seq(',', $._expression)),
        optional(choice(',', '...')),
      )),
      ')',
    ),

    attribute_access: $ => prec(PREC.postfix, seq(
      field('object', $._term),
      '.',
      field('attribute', $.identifier),
    )),

    // `list[0]`, and the legacy `list.0`.
    index_access: $ => prec(PREC.postfix, seq(
      field('object', $._term),
      choice(
        seq('[', field('index', $._expression), ']'),
        seq('.', field('index', alias(token.immediate(/[0-9]+/), $.number))),
      ),
    )),

    // `list.*` and `list[*]`. What follows is an attribute access or index of
    // the splat.
    splat: $ => prec(PREC.postfix, seq(
      field('object', $._term),
      choice(seq('.', '*'), seq('[', '*', ']')),
    )),

    unary_expression: $ => prec(PREC.unary, seq(
      field('operator', choice('-', '!')),
      field('operand', $._expression),
    )),

    binary_expression: $ => choice(
      ...[
        [PREC.or, '||'],
        [PREC.and, '&&'],
        [PREC.equal, choice('==', '!=')],
        [PREC.compare, choice('<', '>', '<=', '>=')],
        [PREC.add, choice('+', '-')],
        [PREC.multiply, choice('*', '/', '%')],
      ].map(([p, op]) => prec.left(/** @type {number} */ (p), seq(
        field('left', $._expression),
        field('operator', /** @type {RuleOrLiteral} */ (op)),
        field('right', $._expression),
      ))),
    ),

    conditional_expression: $ => prec.right(PREC.conditional, seq(
      field('condition', $._expression),
      '?',
      field('consequence', $._expression),
      ':',
      field('alternative', $._expression),
    )),

    // Collections
    // -----------

    tuple: $ => seq('[', optional(commaSep1($._expression)), ']'),

    // Elements are separated by commas or newlines.
    object: $ => seq(
      '{',
      optional(seq(
        $.object_element,
        repeat(seq(optional(','), $.object_element)),
        optional(','),
      )),
      '}',
    ),

    object_element: $ => prec.right(seq(
      field('key', $._expression),
      choice('=', ':'),
      field('value', $._expression),
    )),

    // `for k, v in coll :`
    for_intro: $ => seq(
      'for',
      optional(seq(field('key', $.identifier), ',')),
      field('value', $.identifier),
      'in',
      field('collection', $._expression),
      ':',
    ),

    for_tuple_expression: $ => seq(
      '[',
      field('intro', $.for_intro),
      field('result', $._expression),
      optional($._for_condition),
      ']',
    ),

    for_object_expression: $ => seq(
      '{',
      field('intro', $.for_intro),
      field('key', $._expression),
      '=>',
      field('value', $._expression),
      optional(field('grouping', '...')),
      optional($._for_condition),
      '}',
    ),

    _for_condition: $ => seq('if', field('condition', $._expression)),

    // Templates
    // ---------

    string: $ => seq(
      '"',
      repeat($._quoted_piece),
      token.immediate('"'),
    ),

    template_interpolation: $ => seq(
      interpolationOpen(),
      $._expression,
      sequenceClose(),
    ),

    ...templateRules('quoted'),
    ...templateRules('heredoc'),

    _quoted_text: _ => token.immediate(prec(TEXT_PREC, /[^$%"\\\r\n]+/)),

    // A `$` or `%` that does not start `${`, `%{`, `$${` or `%%{`.
    _template_lone_char: _ => token.immediate(prec(TEXT_PREC, /[$%]/)),

    // `$${` and `%%{` stand for a literal `${` and `%{`.
    _template_escape: _ => token.immediate(prec(TEXT_PREC, choice('$${', '%%{'))),

    escape_sequence: _ => token.immediate(prec(TEXT_PREC,
      /\\(u[0-9A-Fa-f]{4}|U[0-9A-Fa-f]{8}|[^\r\n])/,
    )),

    // <<EOF and <<-EOF
    //
    // Each family of delimiters has a rule of its own, aliased to `heredoc`.

    ...Object.fromEntries(HEREDOC_FAMILIES.map(family => [`_heredoc_${family}`, $ => seq(
      field('operator', choice('<<', '<<-')),
      field('delimiter', alias($[`_heredoc_start_${family}`], $.heredoc_identifier)),
      optional($._heredoc_body),
      field('end', alias($[`_heredoc_end_${family}`], $.heredoc_end)),
    )])),

    // The pieces are the same rule for every delimiter, so only a few parser
    // states depend on it.
    _heredoc_body: $ => repeat1($._heredoc_piece),

    // Delimiters, declared in order of preference for a word more than one
    // matches: a word in HEREDOC_WORDS, then a lower-case word, then anything.
    ...Object.fromEntries(HEREDOC_WORDS.map((word, i) => [
      `_heredoc_start_${i}`, _ => token.immediate(new RegExp(escapeRegExp(word))),
    ])),
    _heredoc_start_lower: _ => token.immediate(new RegExp(HEREDOC_LOWER)),
    _heredoc_start_other: _ => token.immediate(new RegExp(`[\\p{XID_Start}_]${IDENT_CONTINUE}*`)),

    // Ends: a newline, then a line that is the delimiter, or for the general
    // families a line shaped like one, with spaces around it.
    //
    // The newline that ends a line of the body starts the next line's text
    // token, or the end token, so an end can only be lexed at the start of a
    // line, not after a `$` or an interpolation. The ends are declared before
    // the text tokens, so that a line both match is an end while a longer line
    // (`EOF2`) is text.
    ...Object.fromEntries(HEREDOC_FAMILIES.map(family => {
      const end = typeof family === 'number' ? escapeRegExp(HEREDOC_WORDS[family])
        : family === 'lower' ? HEREDOC_LOWER : HEREDOC_OTHER_END;
      return [`_heredoc_end_${family}`, _ => token.immediate(prec(TEXT_PREC, new RegExp(`\\r?\\n[ \\t]*(${end})[ \\t]*`)))];
    })),

    // A newline and the text of the line after it, up to a `$` or `%`.
    _heredoc_line: _ => token.immediate(prec(TEXT_PREC, /\r?\n[^$%\r\n]*/)),

    // Text after a `$` or `%`, an escape, an interpolation or a directive, up
    // to the end of the line.
    _heredoc_text: _ => token.immediate(prec(TEXT_PREC, /[^$%\r\n]+/)),

    comment: _ => token(choice(
      seq('#', /[^\r\n]*/),
      seq('//', /[^\r\n]*/),
      seq('/*', /[^*]*\*+([^/*][^*]*\*+)*/, '/'),
    )),
  },
});
