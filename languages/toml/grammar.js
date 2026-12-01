/**
 * @file TOML grammar for tree-sitter
 * @license MIT
 *
 * TOML 1.0 (https://toml.io/en/v1.0.0), and the additions of TOML 1.1:
 * newlines and a trailing comma in inline tables, the `\e` and `\xHH`
 * escapes, and times without seconds. No external scanner.
 *
 * Newlines end key/value pairs and table headers, so they are tokens rather
 * than extras. Without a scanner there is no end-of-file token, so the last
 * line of the document may go without one: each run of lines ends in an
 * optional pair, and the last table in the document is a rule of its own
 * that may end there. Every other table ends with a newline, so a header on
 * the same line as the pair before it is an error.
 */

/// <reference types="tree-sitter-cli/dsl" />
// @ts-check

// A control character other than a tab may not appear literally in a
// comment or a string; a multi-line string allows newlines, but not a bare
// carriage return.
const CONTROL = '\\x00-\\x08\\x0a-\\x1f\\x7f';
const ML_CONTROL = '\\x00-\\x08\\x0b-\\x1f\\x7f';

const DIGITS = /[0-9](_?[0-9])*/.source;
const DEC_INT = `[+-]?(0|[1-9](_?[0-9])*)`;

const DATE = /[0-9]{4}-[0-9]{2}-[0-9]{2}/.source;
// TOML 1.1 makes the seconds optional.
const TIME = /[0-9]{2}:[0-9]{2}(:[0-9]{2}(\.[0-9]+)?)?/.source;
const OFFSET = /([zZ]|[+-][0-9]{2}:[0-9]{2})/.source;
// A space may stand in for the `T`, so a date-time is one token, space and
// all. The lexer backs off to a bare date when no time follows the space.
const DATE_TIME = `${DATE}[tT ]${TIME}`;

module.exports = grammar({
  name: 'toml',

  extras: $ => [
    $._whitespace,
    $.comment,
  ],

  supertypes: $ => [$._value, $._key],

  rules: {
    document: $ => seq(
      optional($._lines),
      optional(choice(
        $.pair,
        seq(
          repeat(choice($.table, $.table_array_element)),
          choice(
            alias($._last_table, $.table),
            alias($._last_table_array_element, $.table_array_element),
          ),
        ),
      )),
    ),

    // Blank lines and newline-terminated pairs. The pair on the last line of
    // a document, with no newline after it, comes after these.
    _lines: $ => repeat1(choice($._newline, seq($.pair, $._newline))),

    // `[name]` and its pairs, when another table follows.
    table: $ => seq(
      '[',
      field('name', $._key),
      ']',
      $._newline,
      optional($._lines),
    ),

    // The last table of the document, which may end without a newline.
    _last_table: $ => seq(
      '[',
      field('name', $._key),
      ']',
      optional(seq($._newline, optional($._lines), optional($.pair))),
    ),

    table_array_element: $ => seq(
      '[[',
      field('name', $._key),
      ']]',
      $._newline,
      optional($._lines),
    ),

    _last_table_array_element: $ => seq(
      '[[',
      field('name', $._key),
      ']]',
      optional(seq($._newline, optional($._lines), optional($.pair))),
    ),

    pair: $ => seq(
      field('key', $._key),
      '=',
      field('value', $._value),
    ),

    // Keys
    // ----

    _key: $ => choice(
      $.bare_key,
      $.quoted_key,
      $.dotted_key,
    ),

    _simple_key: $ => choice($.bare_key, $.quoted_key),

    dotted_key: $ => seq(
      $._simple_key,
      repeat1(seq('.', $._simple_key)),
    ),

    // Only valid where a key is, so `1234`, `true` and `inf` are bare keys
    // there.
    bare_key: _ => /[A-Za-z0-9_-]+/,

    quoted_key: $ => choice(
      $._basic_string,
      $._literal_string,
    ),

    // Values
    // ------

    _value: $ => choice(
      $.string,
      $.literal_string,
      $.integer,
      $.float,
      $.boolean,
      $.offset_date_time,
      $.local_date_time,
      $.local_date,
      $.local_time,
      $.array,
      $.inline_table,
    ),

    string: $ => choice(
      $._basic_string,
      $._multi_line_basic_string,
    ),

    _basic_string: $ => seq(
      '"',
      repeat(choice(
        alias($._basic_string_content, $.string_content),
        $.escape_sequence,
      )),
      token.immediate('"'),
    ),

    // Content may hold one or two quotes in a row, and up to two more may
    // come right before the closing `"""`, so the closing token takes up to
    // five.
    _multi_line_basic_string: $ => seq(
      '"""',
      repeat(choice(
        alias($._multi_line_basic_string_content, $.string_content),
        alias($._multi_line_basic_string_quotes, $.string_content),
        $.escape_sequence,
        alias($._line_ending_backslash, $.escape_sequence),
      )),
      token.immediate(/"{3,5}/),
    ),

    // A raw newline is not allowed in a single-line string, so an
    // unterminated one ends at the end of its line.
    _basic_string_content: _ => token.immediate(prec(1, new RegExp(`[^"\\\\${CONTROL}]+`))),

    // Any run without `\` or `"""`. Quotes right before a `\` are a token of
    // their own.
    _multi_line_basic_string_content: _ => token.immediate(prec(1, new RegExp(`("{0,2}(\\r\\n|[^"\\\\${ML_CONTROL}]))+`))),
    _multi_line_basic_string_quotes: _ => token.immediate(/""?/),

    escape_sequence: _ => token.immediate(prec(1, seq(
      '\\',
      choice(
        /[btnfre"\\]/,
        /x[0-9a-fA-F]{2}/,
        /u[0-9a-fA-F]{4}/,
        /U[0-9a-fA-F]{8}/,
      ),
    ))),

    // A `\` at the end of a line drops the newline and the whitespace and
    // newlines after it.
    _line_ending_backslash: _ => token.immediate(prec(1, /\\[ \t]*\r?\n[ \t\r\n]*/)),

    literal_string: $ => choice(
      $._literal_string,
      $._multi_line_literal_string,
    ),

    _literal_string: _ => token(new RegExp(`'[^'${CONTROL}]*'`)),

    // As with `"""`, the closing `'''` may come after up to two quotes of
    // content.
    _multi_line_literal_string: _ => token(new RegExp(`'''('{0,2}(\\r\\n|[^'${ML_CONTROL}]))*'{3,5}`)),

    integer: _ => token(choice(
      new RegExp(DEC_INT),
      /0x[0-9a-fA-F](_?[0-9a-fA-F])*/,
      /0o[0-7](_?[0-7])*/,
      /0b[01](_?[01])*/,
    )),

    float: _ => token(choice(
      new RegExp(`${DEC_INT}(\\.${DIGITS}([eE][+-]?${DIGITS})?|[eE][+-]?${DIGITS})`),
      /[+-]?(inf|nan)/,
    )),

    boolean: _ => choice('true', 'false'),

    offset_date_time: _ => token(new RegExp(`${DATE_TIME}${OFFSET}`)),

    local_date_time: _ => token(new RegExp(DATE_TIME)),

    local_date: _ => token(new RegExp(DATE)),

    local_time: _ => token(new RegExp(TIME)),

    // Newlines and comments may come anywhere between the elements.
    array: $ => seq('[', commaList($, $._value), ']'),

    // TOML 1.0 keeps an inline table on one line, with no trailing comma;
    // TOML 1.1 allows both.
    inline_table: $ => seq('{', commaList($, $.pair), '}'),

    // Tokens
    // ------

    comment: _ => token(new RegExp(`#[^${CONTROL}]*`)),

    _newline: _ => /\r?\n/,

    _newlines: $ => repeat1($._newline),

    _whitespace: _ => /[ \t\uFEFF]+/,
  },
});

/**
 * Items separated by commas, with an optional trailing comma, and newlines
 * before and after each of them.
 * @param {GrammarSymbols<string>} $
 * @param {RuleOrLiteral} item
 */
function commaList($, item) {
  const nl = optional($._newlines);
  return seq(
    nl,
    optional(seq(
      item,
      nl,
      repeat(seq(',', nl, item, nl)),
      optional(seq(',', nl)),
    )),
  );
}
