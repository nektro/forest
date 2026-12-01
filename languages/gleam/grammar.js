/**
 * @file Gleam grammar for tree-sitter
 * @license MIT
 */

/// <reference types="tree-sitter-cli/dsl" />
// @ts-check

// Binary operator precedence, from the Gleam compiler's parser. All are
// left-associative.
const PREC = {
  or: 1,
  and: 2,
  equality: 3,
  comparison: 4,
  concat: 5,
  pipe: 6,
  additive: 7,
  multiplicative: 8,
  unary: 9,
  call: 10,
};

const commaSep1 = (rule) => seq(rule, repeat(seq(',', rule)), optional(','));
const commaSep = (rule) => optional(commaSep1(rule));

module.exports = grammar({
  name: 'gleam',

  extras: ($) => [/\s/, $.comment, $.doc_comment, $.module_comment],

  word: ($) => $.identifier,

  supertypes: ($) => [$._expression, $._pattern, $._type, $._definition],

  conflicts: ($) => [[$._pattern, $.string_prefix_pattern]],

  rules: {
    source_file: ($) => repeat(choice($.import, $._definition)),

    // Comments
    // --------

    // `////` documents the module, `///` the definition after it. More slashes
    // than four are still a module comment.
    module_comment: (_) => token(seq('////', /.*/)),
    doc_comment: (_) => token(seq('///', optional(seq(/[^/\n]/, /.*/)))),
    comment: (_) => token(seq('//', optional(seq(/[^/\n]/, /.*/)))),

    // Names
    // -----

    identifier: (_) => /[a-z][a-z0-9_]*/,
    type_identifier: (_) => /[A-Z][a-zA-Z0-9]*/,
    discard: (_) => /_[a-zA-Z0-9_]*/,

    // Imports
    // -------

    import: ($) =>
      seq(
        repeat($.attribute),
        'import',
        field('module', $.module),
        optional(seq('.', '{', commaSep($.unqualified_import), '}')),
        optional(seq('as', field('alias', choice($.identifier, $.discard)))),
      ),

    module: ($) => seq($.identifier, repeat(seq(token.immediate('/'), alias(token.immediate(/[a-z][a-z0-9_]*/), $.identifier)))),

    unqualified_import: ($) =>
      choice(
        seq(field('name', $.identifier), optional(seq('as', field('alias', $.identifier)))),
        seq(field('name', $.type_identifier), optional(seq('as', field('alias', $.type_identifier)))),
        seq('type', field('name', $.type_identifier), optional(seq('as', field('alias', $.type_identifier)))),
      ),

    // Definitions
    // -----------

    _definition: ($) => choice($.function, $.type_definition, $.type_alias, $.constant),

    attribute: ($) =>
      seq('@', field('name', $.identifier), optional(field('arguments', $.attribute_arguments))),

    attribute_arguments: ($) => seq('(', commaSep($._attribute_value), ')'),

    _attribute_value: ($) => choice($.identifier, $.type_identifier, $.string, $.integer, $.float),

    visibility: (_) => 'pub',

    function: ($) =>
      seq(
        repeat($.attribute),
        optional($.visibility),
        'fn',
        field('name', $.identifier),
        field('parameters', $.parameters),
        optional(seq('->', field('return_type', $._type))),
        optional(field('body', $.block)),
      ),

    parameters: ($) => seq('(', commaSep($.parameter), ')'),

    // `label name: Type`, `name: Type`, `name`, `label _`.
    parameter: ($) =>
      seq(
        optional(field('label', $.identifier)),
        field('name', choice($.identifier, $.discard)),
        optional(seq(':', field('type', $._type))),
      ),

    type_definition: ($) =>
      seq(
        repeat($.attribute),
        optional($.visibility),
        optional($.opaque),
        'type',
        field('name', $.type_identifier),
        optional(field('parameters', $.type_parameters)),
        optional(field('body', $.variants)),
      ),

    opaque: (_) => 'opaque',

    type_alias: ($) =>
      seq(
        repeat($.attribute),
        optional($.visibility),
        'type',
        field('name', $.type_identifier),
        optional(field('parameters', $.type_parameters)),
        '=',
        field('type', $._type),
      ),

    type_parameters: ($) => seq('(', commaSep(choice($.identifier, $.discard)), ')'),

    variants: ($) => seq('{', repeat($.variant), '}'),

    variant: ($) =>
      seq(
        repeat($.attribute),
        field('name', $.type_identifier),
        optional(field('fields', $.variant_fields)),
      ),

    variant_fields: ($) => seq('(', commaSep($.variant_field), ')'),

    variant_field: ($) => seq(optional(seq(field('label', $.identifier), ':')), field('type', $._type)),

    constant: ($) =>
      seq(
        repeat($.attribute),
        optional($.visibility),
        'const',
        field('name', $.identifier),
        optional(seq(':', field('type', $._type))),
        '=',
        field('value', $._expression),
      ),

    // Types
    // -----

    _type: ($) =>
      choice(
        $.type,
        alias($.identifier, $.type_variable),
        alias($.discard, $.type_hole),
        $.tuple_type,
        $.function_type,
      ),

    // `Int`, `List(a)`, `dict.Dict(k, v)`.
    type: ($) =>
      seq(
        optional(seq(field('module', $.identifier), '.')),
        field('name', $.type_identifier),
        optional(field('arguments', $.type_arguments)),
      ),

    type_arguments: ($) => seq('(', commaSep($._type), ')'),

    tuple_type: ($) => seq('#(', commaSep($._type), ')'),

    function_type: ($) =>
      prec.right(seq('fn', '(', commaSep($._type), ')', '->', field('return_type', $._type))),

    // Statements
    // ----------

    block: ($) => seq('{', repeat($._statement), '}'),

    _statement: ($) => choice($._expression, $.let, $.let_assert, $.use, $.assert),

    let: ($) =>
      seq(
        'let',
        field('pattern', $._pattern),
        optional(seq(':', field('type', $._type))),
        '=',
        field('value', $._expression),
      ),

    let_assert: ($) =>
      prec.right(
        seq(
          'let',
          'assert',
          field('pattern', $._pattern),
          optional(seq(':', field('type', $._type))),
          '=',
          field('value', $._expression),
          optional(seq('as', field('message', $._expression))),
        ),
      ),

    use: ($) =>
      seq(
        'use',
        commaSep($.use_pattern),
        '<-',
        field('value', $._expression),
      ),

    use_pattern: ($) => seq(field('pattern', $._pattern), optional(seq(':', field('type', $._type)))),

    assert: ($) =>
      prec.right(
        seq('assert', field('value', $._expression), optional(seq('as', field('message', $._expression)))),
      ),

    // Expressions
    // -----------

    _expression: ($) => choice($._expression_unit, $.binary_expression, $.unary_expression, $.echo),

    // Everything that binds tighter than an operator.
    _expression_unit: ($) =>
      choice(
        $.identifier,
        alias($.type_identifier, $.constructor),
        $.integer,
        $.float,
        $.string,
        $.tuple,
        $.list,
        $.bit_array,
        $.block,
        $.case,
        $.anonymous_function,
        $.call,
        $.record_update,
        $.field_access,
        $.tuple_access,
        $.todo,
        $.panic,
      ),

    binary_expression: ($) => {
      const table = [
        [PREC.or, '||'],
        [PREC.and, '&&'],
        [PREC.equality, choice('==', '!=')],
        [PREC.comparison, choice('<', '<=', '>', '>=', '<.', '<=.', '>.', '>=.')],
        [PREC.concat, '<>'],
        [PREC.pipe, '|>'],
        [PREC.additive, choice('+', '-', $._immediate_minus, '+.', '-.')],
        [PREC.multiplicative, choice('*', '/', '%', '*.', '/.')],
      ];
      return choice(
        ...table.map(([p, op]) =>
          prec.left(
            /** @type {number} */ (p),
            seq(
              field('left', $._expression),
              field('operator', /** @type {RuleOrLiteral} */ (op)),
              field('right', $._expression),
            ),
          ),
        ),
      );
    },

    unary_expression: ($) =>
      prec(PREC.unary, seq(field('operator', choice('!', '-')), field('operand', $._expression))),

    // `echo` on its own is a pipeline step: `x |> echo`.
    echo: ($) =>
      prec.right(
        seq(
          'echo',
          optional(field('value', $._expression)),
          optional(seq('as', field('message', $._expression))),
        ),
      ),

    todo: ($) => prec.right(seq('todo', optional(seq('as', field('message', $._expression))))),

    panic: ($) => prec.right(seq('panic', optional(seq('as', field('message', $._expression))))),

    call: ($) =>
      prec(PREC.call, seq(field('function', $._expression_unit), field('arguments', $.arguments))),

    arguments: ($) => seq('(', commaSep($.argument), ')'),

    // `value`, `label: value`, `label:` and the `_` of a function capture.
    argument: ($) =>
      choice(
        field('value', choice($._expression, $.discard)),
        seq(field('label', $.identifier), ':', optional(field('value', choice($._expression, $.discard)))),
      ),

    // `Record(..record, field: value)`
    record_update: ($) =>
      prec(
        PREC.call,
        seq(
          field('constructor', $._expression_unit),
          '(',
          '..',
          field('spread', $._expression),
          repeat(seq(',', $.argument)),
          optional(','),
          ')',
        ),
      ),

    // Record fields and module members: `user.name`, `list.map`, `option.Some`.
    field_access: ($) =>
      prec(
        PREC.call,
        seq(field('record', $._expression_unit), '.', field('field', choice($.identifier, alias($.type_identifier, $.constructor)))),
      ),

    tuple_access: ($) =>
      prec(
        PREC.call,
        seq(field('tuple', $._expression_unit), '.', field('index', alias(token.immediate(/\d+/), $.integer))),
      ),

    tuple: ($) => seq('#(', commaSep($._expression), ')'),

    list: ($) =>
      seq(
        '[',
        optional(
          choice(
            seq(commaSep1($._expression), optional(seq('..', field('spread', $._expression), optional(',')))),
            seq('..', field('spread', $._expression), optional(',')),
          ),
        ),
        ']',
      ),

    bit_array: ($) => seq('<<', commaSep($.bit_array_segment), '>>'),

    bit_array_segment: ($) =>
      seq(
        field('value', choice($._expression_unit, $.unary_expression)),
        optional(seq(':', field('options', $.bit_array_options))),
      ),

    bit_array_options: ($) => seq($._bit_array_option, repeat(seq('-', $._bit_array_option))),

    _bit_array_option: ($) => choice($.bit_array_option, $.integer),

    // `big`, `utf8`, `size(8)`, `unit(16)`.
    bit_array_option: ($) =>
      seq(
        field('name', $.identifier),
        optional(seq('(', field('value', $._expression), ')')),
      ),

    case: ($) =>
      seq('case', field('subject', $._expression), repeat(seq(',', field('subject', $._expression))), '{', repeat($.case_clause), '}'),

    case_clause: ($) =>
      seq(
        field('patterns', $.case_patterns),
        repeat(seq('|', field('patterns', $.case_patterns))),
        optional(field('guard', $.case_guard)),
        '->',
        field('value', $._expression),
      ),

    case_patterns: ($) => commaSep1($._pattern),

    case_guard: ($) => seq('if', $._expression),

    anonymous_function: ($) =>
      seq(
        'fn',
        field('parameters', $.parameters),
        optional(seq('->', field('return_type', $._type))),
        field('body', $.block),
      ),

    // Patterns
    // --------

    _pattern: ($) =>
      choice(
        $.identifier,
        $.discard,
        $.integer,
        $.float,
        $.string,
        $.tuple_pattern,
        $.list_pattern,
        $.bit_array_pattern,
        $.record_pattern,
        $.string_prefix_pattern,
        $.alias_pattern,
      ),

    // `pattern as name`
    alias_pattern: ($) => prec.left(seq(field('pattern', $._pattern), 'as', field('name', $.identifier))),

    // `"prefix" <> rest`, `"prefix" as p <> rest`
    string_prefix_pattern: ($) =>
      seq(
        field('prefix', $.string),
        optional(seq('as', field('alias', $.identifier))),
        '<>',
        field('rest', choice($.identifier, $.discard)),
      ),

    tuple_pattern: ($) => seq('#(', commaSep($._pattern), ')'),

    list_pattern: ($) =>
      seq(
        '[',
        optional(
          choice(
            seq(commaSep1($._pattern), optional(seq($.list_pattern_tail, optional(',')))),
            seq($.list_pattern_tail, optional(',')),
          ),
        ),
        ']',
      ),

    list_pattern_tail: ($) => seq('..', optional(field('name', choice($.identifier, $.discard)))),

    // `None`, `Some(x)`, `option.Some(x)`, `User(name:, ..)`.
    record_pattern: ($) =>
      seq(
        optional(seq(field('module', $.identifier), '.')),
        field('name', $.type_identifier),
        optional(field('arguments', $.record_pattern_arguments)),
      ),

    record_pattern_arguments: ($) =>
      seq(
        '(',
        optional(
          choice(
            seq(commaSep1($.record_pattern_argument), optional(seq($.spread, optional(',')))),
            seq($.spread, optional(',')),
          ),
        ),
        ')',
      ),

    spread: (_) => '..',

    record_pattern_argument: ($) =>
      choice(
        field('value', $._pattern),
        seq(field('label', $.identifier), ':', optional(field('value', $._pattern))),
      ),

    bit_array_pattern: ($) => seq('<<', commaSep($.bit_array_pattern_segment), '>>'),

    bit_array_pattern_segment: ($) =>
      seq(field('value', $._pattern), optional(seq(':', field('options', $.bit_array_options)))),

    // Literals
    // --------

    // As in the Gleam lexer, a `-` right before a digit is part of the
    // number, so `x -1` is two expressions and `x - 1` one. Right after the
    // previous token (`x-1`) it is a minus again; see `_immediate_minus`.
    integer: (_) =>
      token(
        seq(
          optional('-'),
          choice(/0[xX][0-9a-fA-F_]+/, /0[oO][0-7_]+/, /0[bB][01_]+/, /[0-9][0-9_]*/),
        ),
      ),

    float: (_) => token(/-?[0-9][0-9_]*\.([0-9][0-9_]*)?([eE]-?[0-9][0-9_]*)?/),

    // A `-` with no space before it is a minus even before a digit: `x-1`.
    // The higher precedence makes the lexer stop here rather than read `-1`.
    _immediate_minus: (_) => alias(token.immediate(prec(1, '-')), '-'),

    string: ($) => seq('"', repeat(choice($.string_content, $.escape_sequence)), token.immediate('"')),

    string_content: (_) => token.immediate(prec(1, /[^"\\]+/)),

    escape_sequence: (_) => token.immediate(seq('\\', choice(/[\\"fnrte]/, /u\{[0-9a-fA-F]{1,6}\}/))),
  },
});
