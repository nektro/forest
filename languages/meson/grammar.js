/**
 * @file Meson build definition grammar for tree-sitter
 * @license MIT
 *
 * Follows meson.build (and meson.options / meson_options.txt) as Meson's own
 * lexer and parser read them (mesonbuild/mparser.py), with no external
 * scanner.
 *
 * Meson ends a statement at a line break, except inside `()`, `[]` and `{}`,
 * where its lexer counts brackets and turns line breaks into whitespace. Here
 * the line break is a token and also an extra: tree-sitter treats an extra as
 * a regular token wherever the grammar accepts it, and no line break is valid
 * inside brackets, so there it is skipped like a space.
 */

/// <reference types="tree-sitter-cli/dsl" />
// @ts-check

const PREC = {
  conditional: 1,
  or: 2,
  and: 3,
  comparison: 4,
  additive: 5,
  multiplicative: 6,
  unary: 7,
  postfix: 8,
};

/**
 * @param {RuleOrLiteral} rule
 * @param {RuleOrLiteral} sep
 */
function sepTrailing(rule, sep) {
  return optional(seq(rule, repeat(seq(sep, rule)), optional(sep)));
}

module.exports = grammar({
  name: 'meson',

  word: $ => $.identifier,

  extras: $ => [
    /[ \t\f\r﻿]/,
    $._newline,
    $._line_continuation,
    $.comment,
  ],

  supertypes: $ => [
    $._statement,
    $._expression,
  ],

  rules: {
    // Like Meson's codeblock: lines, any of them empty, between line breaks.
    source_file: $ => seq(
      optional($._statement),
      repeat(seq($._newline, optional($._statement))),
    ),

    // A block starts with a statement and ends with a line break, so blank
    // lines and comments before its first statement belong to the clause.
    block: $ => repeat1(seq($._statement, repeat1($._newline))),

    _statement: $ => choice(
      $.assignment,
      $.if_statement,
      $.foreach_statement,
      $.testcase_statement,
      $.break_statement,
      $.continue_statement,
      $._expression,
    ),

    assignment: $ => seq(
      field('left', $.identifier),
      field('operator', choice('=', '+=')),
      field('right', $._expression),
    ),

    if_statement: $ => seq(
      'if',
      field('condition', $._expression),
      repeat1($._newline),
      optional(field('consequence', $.block)),
      repeat(field('alternative', $.elif_clause)),
      optional(field('alternative', $.else_clause)),
      'endif',
    ),

    elif_clause: $ => seq(
      'elif',
      field('condition', $._expression),
      repeat1($._newline),
      optional(field('consequence', $.block)),
    ),

    else_clause: $ => seq(
      'else',
      repeat1($._newline),
      optional(field('body', $.block)),
    ),

    foreach_statement: $ => seq(
      'foreach',
      field('variable', $.identifier),
      optional(seq(',', field('variable', $.identifier))),
      ':',
      field('items', $._expression),
      repeat1($._newline),
      optional(field('body', $.block)),
      'endforeach',
    ),

    // Only a keyword in Meson's own project tests.
    testcase_statement: $ => seq(
      'testcase',
      field('condition', $._expression),
      repeat1($._newline),
      optional(field('body', $.block)),
      'endtestcase',
    ),

    break_statement: _ => 'break',

    continue_statement: _ => 'continue',

    _expression: $ => choice(
      $.conditional_expression,
      $.binary_expression,
      $.unary_expression,
      $._primary_expression,
    ),

    _primary_expression: $ => choice(
      $.call_expression,
      $.method_call,
      $.subscript_expression,
      $.parenthesized_expression,
      $.array,
      $.dictionary,
      $.identifier,
      $.integer,
      $.boolean,
      $.string,
      $.format_string,
    ),

    conditional_expression: $ => prec.right(PREC.conditional, seq(
      field('condition', $._expression),
      '?',
      field('consequence', $._expression),
      ':',
      field('alternative', $._expression),
    )),

    binary_expression: $ => choice(
      ...[
        ['or', PREC.or],
        ['and', PREC.and],
        ['+', PREC.additive],
        ['-', PREC.additive],
        ['*', PREC.multiplicative],
        ['/', PREC.multiplicative],
        ['%', PREC.multiplicative],
      ].map(([operator, precedence]) => prec.left(/** @type {number} */ (precedence), seq(
        field('left', $._expression),
        field('operator', /** @type {string} */ (operator)),
        field('right', $._expression),
      ))),
      // Meson's comparisons do not chain: `a == b == c` is an error there.
      prec.left(PREC.comparison, seq(
        field('left', $._expression),
        field('operator', choice('==', '!=', '<', '<=', '>', '>=', 'in', seq('not', 'in'))),
        field('right', $._expression),
      )),
    ),

    // `not` and `-` apply to a postfix expression: `not a == b` is
    // `(not a) == b`, as in Meson.
    unary_expression: $ => prec(PREC.unary, seq(
      field('operator', choice('not', '-')),
      field('operand', $._expression),
    )),

    call_expression: $ => seq(
      field('function', $.identifier),
      field('arguments', $.argument_list),
    ),

    method_call: $ => prec(PREC.postfix, seq(
      field('object', $._primary_expression),
      '.',
      field('method', $.identifier),
      field('arguments', $.argument_list),
    )),

    subscript_expression: $ => prec(PREC.postfix, seq(
      field('object', $._primary_expression),
      '[',
      field('index', $._expression),
      ']',
    )),

    argument_list: $ => seq(
      '(',
      sepTrailing(choice($._expression, $.keyword_argument), ','),
      ')',
    ),

    keyword_argument: $ => seq(
      field('name', $.identifier),
      ':',
      field('value', $._expression),
    ),

    parenthesized_expression: $ => seq('(', $._expression, ')'),

    array: $ => seq('[', sepTrailing($._expression, ','), ']'),

    dictionary: $ => seq('{', sepTrailing($.pair, ','), '}'),

    pair: $ => seq(
      field('key', $._expression),
      ':',
      field('value', $._expression),
    ),

    identifier: _ => /[_a-zA-Z][_0-9a-zA-Z]*/,

    integer: _ => /0[bB][01]+|0[oO][0-7]+|0[xX][0-9a-fA-F]+|0|[1-9][0-9]*/,

    boolean: _ => choice('true', 'false'),

    // '...' takes escapes; '''...''' is raw. Meson accepts (with a warning) a
    // line break in a single-quoted string.
    string: $ => choice(
      seq("'", repeat(choice($._string_content, $.escape_sequence)), token.immediate("'")),
      seq("'''", repeat($._multiline_content), token.immediate(prec(1, "'''"))),
    ),

    // f'...@name@...' and f'''...@name@...'''.
    format_string: $ => choice(
      seq("f'", repeat(choice($._fstring_content, $.escape_sequence, $.interpolation)), token.immediate("'")),
      seq("f'''", repeat(choice($._multiline_fstring_content, $.interpolation)), token.immediate(prec(1, "'''"))),
    ),

    // Text in a string outranks a comment, which would be the longer match at
    // a `#`. A backslash that does not start an escape sequence is kept as is.
    _string_content: _ => token.immediate(prec(1, /[^'\\]+|\\[^\n]/)),

    _fstring_content: _ => token.immediate(prec(1, /[^'\\@]+|@|\\[^\n]/)),

    // Runs of text, and quotes that do not close the string. The closing `'''`
    // has the same precedence, so the lexer prefers it as the longer match. A
    // single pattern for "anything up to `'''`" would not do: the lexer would
    // follow it past a quote and fall back to a comment started at a `#`.
    _multiline_content: _ => token.immediate(prec(1, choice(/[^']+/, "'", "''"))),

    _multiline_fstring_content: _ => token.immediate(prec(1, choice(/[^'@]+/, '@', "'", "''"))),

    escape_sequence: _ => token.immediate(prec(2, choice(
      /\\U[0-9a-fA-F]{8}/,
      /\\u[0-9a-fA-F]{4}/,
      /\\x[0-9a-fA-F]{2}/,
      /\\[0-7]{1,3}/,
      /\\N\{[^}]+\}/,
      /\\[\\'abfnrtv]/,
    ))),

    interpolation: _ => token.immediate(prec(2, /@[_a-zA-Z][_0-9a-zA-Z]*@/)),

    comment: _ => token(seq('#', /[^\n]*/)),

    _newline: _ => /\r?\n/,

    // A backslash at the end of a line, optionally followed by a comment,
    // joins it with the next.
    _line_continuation: _ => /\\[ \t]*(#[^\n]*)?\r?\n/,
  },
});
