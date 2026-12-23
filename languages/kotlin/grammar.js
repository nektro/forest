/**
 * @file Kotlin grammar for tree-sitter
 * @license MIT
 *
 * A Kotlin grammar with no external scanner. Kotlin ends statements at
 * newlines, but only where a statement can end; everywhere else a newline is
 * whitespace. Here that is done with one token, `_nl`, that is both an extra
 * and a statement separator:
 *
 * - `_nl` (a newline and the next line's indentation) appears in the rules
 *   only between statements, class members and `when` entries. Where it is
 *   valid there, the parser takes it as a separator; everywhere else, as
 *   whitespace. So `a\n-b` is two statements, `return\nfoo()` returns nothing,
 *   and `x -> a\nis T -> b` is two `when` entries, while inside parentheses
 *   or after an operator a newline changes nothing.
 * - Tokens that may continue a statement on the next line (`.`, `?.`, `?:`,
 *   `&&`, `||`, `=`, `as`, a `{` body or trailing lambda and the `:` before a
 *   type) also come in a variant that starts with the newline, which is longer
 *   than `_nl` and so wins. Comments between the lines are part of that token.
 * - `else`, `catch`, `finally`, `where` and a property's `by` are keywords, so
 *   they cannot have such a variant without breaking names that start with
 *   them. The rules allow a separator before them instead, and the parser
 *   tries both readings.
 * - Property accessors on the lines after a property (`val x: Int` then
 *   `get() = 1`) are parsed both ways, as accessors and as a new member or
 *   statement; the one that fails is dropped, and accessors win ties.
 *
 * Block comments nest: `block_comment` is a rule, not a token.
 */

/// <reference types="tree-sitter-cli/dsl" />
// @ts-check

const PREC = {
  assignment: 1,
  disjunction: 2,
  conjunction: 3,
  equality: 4,
  comparison: 5,
  named_check: 6,
  elvis: 7,
  infix: 8,
  range: 9,
  additive: 10,
  multiplicative: 11,
  as: 12,
  prefix: 13,
  postfix: 14,
};

// Lexical precedence of `_nl`, and of the tokens inside strings and comments,
// which must outrank it there. Where one of those is the start of another, the
// longer one is one higher still.
const NL_PREC = 10;
const STR_PREC = 11;

const IDENT = '[\\p{L}_][\\p{L}\\p{Nd}_]*';

const NEWLINES = '(\\r?\\n[ \\t\\r\\f]*)+';

// A comment and the newline after it. A nested block comment does not match.
const COMMENT_LINE = `(//[^\\r\\n]*|/[*]([^*]|[*]+[^*/])*[*]+/[ \\t]*)${NEWLINES}`;

const escapeRegExp = (/** @type {string} */ s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * `s`, or `s` at the start of a line that continues the previous one. Lines
 * between them that hold only a comment become part of the token, which is
 * then a `commented_token`.
 *
 * @param {GrammarSymbols<string>} $
 * @param {string} s
 * @param {string} [after] A pattern for what must follow, when `s` is the start
 *   of another token. It becomes part of the token too.
 */
const nl = ($, s, after = '') => choice(
  s,
  alias(token(prec(NL_PREC + 1, new RegExp(NEWLINES + escapeRegExp(s) + after))), s),
  alias(
    token(prec(NL_PREC + 1, new RegExp(`${NEWLINES}(${COMMENT_LINE})+${escapeRegExp(s)}${after}`))),
    $.commented_token,
  ),
);

// Modifiers, all of them soft keywords.
const MODIFIERS = [
  // visibility
  'public', 'private', 'internal', 'protected',
  // class
  'enum', 'sealed', 'annotation', 'data', 'inner', 'value', 'error',
  // member
  'override', 'lateinit',
  // inheritance
  'abstract', 'final', 'open',
  // function
  'tailrec', 'operator', 'infix', 'inline', 'external', 'suspend',
  // property
  'const',
  // parameter
  'vararg', 'noinline', 'crossinline',
  // platform
  'expect', 'actual',
];

// Soft keywords that are ordinary identifiers outside the places they mean
// something.
const SOFT_KEYWORDS = [
  ...MODIFIERS,
  'by', 'constructor', 'delegate', 'field', 'file', 'get', 'init', 'param', 'property', 'receiver', 'set', 'setparam',
  'where', 'companion', 'out', 'reified', 'context', 'all',
];

// Never identifiers, unless in backquotes.
const HARD_KEYWORDS = [
  'as', 'break', 'class', 'continue', 'do', 'else', 'false', 'for', 'fun', 'if', 'in', 'interface', 'is', 'null',
  'object', 'package', 'return', 'super', 'this', 'throw', 'true', 'try', 'typealias', 'val', 'var', 'when', 'while',
];

const USE_SITE_TARGETS = [
  'field', 'property', 'get', 'set', 'receiver', 'param', 'setparam',
  'delegate', 'file', 'all',
];

const commaSep = (/** @type {RuleOrLiteral} */ rule) => optional(commaSep1(rule));
const commaSep1 = (/** @type {RuleOrLiteral} */ rule) => seq(rule, repeat(seq(',', rule)));
// Items separated by `_semis`, with an optional one at the end.
const semiSep1 = (/** @type {GrammarSymbols<string>} */ $, /** @type {RuleOrLiteral} */ rule) =>
  seq(rule, repeat(seq($._semis, rule)), optional($._semis));

/**
 * What can be in a string besides its text: `$name` and `${expression}`. In a
 * string that starts with `$$`, they take two dollar signs, and one is text.
 *
 * @param {GrammarSymbols<string>} $
 * @param {number} dollars
 */
const interpolations = ($, dollars) => [
  alias(token.immediate(prec(STR_PREC, '$')), $.string_content),
  alias(
    token.immediate(prec(STR_PREC + 1, new RegExp(`\\${'$'}{${dollars}}(${IDENT}|\`[^\`\\r\\n]+\`)`))),
    $.interpolated_identifier,
  ),
  dollars === 1 ? $.interpolation : alias($[`_interpolation_${dollars}`], $.interpolation),
];

const interpolation = (/** @type {GrammarSymbols<string>} */ $, /** @type {number} */ dollars) => seq(
  alias(token.immediate(prec(STR_PREC + 1, '$'.repeat(dollars) + '{')), '${'),
  $._expression,
  '}',
);

const string = (/** @type {GrammarSymbols<string>} */ $, /** @type {number} */ dollars) => seq(
  dollars > 1 ? '$'.repeat(dollars) + '"' : choice('"', '$"'),
  repeat(choice(
    alias(token.immediate(prec(STR_PREC, /[^"\\$\r\n]+/)), $.string_content),
    $.escape_sequence,
    ...interpolations($, dollars),
  )),
  token.immediate('"'),
);

const multilineString = (/** @type {GrammarSymbols<string>} */ $, /** @type {number} */ dollars) => seq(
  token(prec(1, dollars > 1 ? '$'.repeat(dollars) + '"""' : choice('"""', '$"""'))),
  repeat(choice(
    alias(token.immediate(prec(STR_PREC, /[^"$]+/)), $.string_content),
    alias(token.immediate(prec(STR_PREC, '"')), $.string_content),
    ...interpolations($, dollars),
  )),
  token.immediate(prec(STR_PREC + 1, '"""')),
  // `""""a""""`: extra quotes at the end belong to the string.
  optional(token.immediate(prec(1, /"+/))),
);

module.exports = grammar({
  name: 'kotlin',

  // Newlines are only in `_nl`. If they were whitespace as well, a comment on a
  // line of its own could be lexed together with the newline before it.
  extras: $ => [/[^\S\r\n]|\r|\uFEFF/, $.line_comment, $.block_comment, $._nl],

  word: $ => $.identifier,

  reserved: {
    global: _ => HARD_KEYWORDS,
  },

  supertypes: $ => [
    $._expression,
    $._type,
  ],

  conflicts: $ => [
    [$.while_statement, $.do_while_statement],
    [$._annotated_delegation_specifier],
    [$._type_identifier, $._annotated_delegation_specifier],
    [$._unary_expression, $.call_expression, $.navigation_expression, $.callable_reference],
    [$.modifiers, $.anonymous_function],
    [$.modifier, $.companion_object],
    [$.explicit_delegation, $._delegate_reference],
    [$.explicit_delegation, $._delegate_as],
    [$._identifier, $.companion_block],
    [$._type_identifier, $.context_parameters],
    [$._destructured_variable, $._full_variable],
    [$._annotated_receiver_type, $._destructured_variable, $.annotated_type],
    [$.modifiers, $.annotated_type],
    [$._destructured_variable, $.annotated_expression],
    [$._destructured_variable, $._primary_expression],
    [$.explicit_delegation, $._delegate_navigation],
    [$.explicit_delegation, $._delegate_call],
    [$._function_signature],
    [$._class_header],
    [$._catch_blocks],
    [$.try_expression],
    [$._property_signature],
    [$._annotated_loop, $.modifiers, $._variable_declaration, $.annotated_expression],
    [$._annotated_loop, $.modifiers, $.annotated_expression],
    [$._if_bodies],
    [$._call_suffix],
    [$.annotated_expression, $.when_subject],
    [$.modifiers, $._variable_declaration, $.annotated_expression],
    [$._variable_declaration, $.annotated_expression],
    [$.modifiers, $.annotated_expression],
    [$._type_identifier, $.annotated_type],
    [$._identifier, $._type_identifier],
    [$.user_type],
    [$.property_declaration],
    [$.parenthesized_expression, $.if_expression],
    [$.parenthesized_type, $.function_type_parameters],
    [$._identifier, $.modifier],
    [$._annotated_delegation_specifier, $._annotated_receiver_type],
    [$._receiver_type, $._type],
    [$._variable_declaration],
    [$.file_annotation, $.annotation],
    [$.annotated_type],
    [$._identifier, $.anonymous_initializer],
    [$._identifier, $.secondary_constructor],
    [$._delegation_specifier, $.constructor_invocation],
    [$._delegation_specifier, $._receiver_type],
    [$._annotated_receiver_type],
    [$.type_parameter_modifiers],
    [$.block, $._lambda_body],
    [$.modifiers],
    [$._annotated_receiver_type, $.annotated_type],
    [$.modifiers, $._annotated_receiver_type, $.annotated_type],
    [$.modifier, $.annotated_type],
    [$._identifier, $.context_parameters],
  ],

  rules: {
    source_file: $ => seq(
      optional($.shebang),
      repeat($.file_annotation),
      optional($.package_header),
      repeat($.import),
      optional($._top_statements),
    ),

    _top_statements: $ => semiSep1($, $._top_statement),

    _statements: $ => semiSep1($, $._statement),

    // A newline and the next line's indentation. See the comment at the top.
    _nl: _ => token(prec(NL_PREC, /(\r?\n[ \t\r\f]*)+/)),

    _semis: $ => repeat1(choice(';', $._nl)),

    // `{` that may also start on the line after what it belongs to.
    _lbrace: $ => nl($, '{'),

    shebang: _ => token(prec(1, /#![^\r\n]*/)),

    // *** Lexical ***

    line_comment: _ => token(seq('//', /[^\r\n]*/)),

    // The delimiters outrank the text, and the text outranks `//` and `_nl`.
    block_comment: $ => seq(
      token(prec(1, '/*')),
      repeat($._block_comment_part),
      token.immediate(prec(STR_PREC + 1, '*/')),
    ),

    // A comment inside a comment starts and ends with tokens of its own. The
    // first makes it part of the outer comment, not an extra; and after the
    // last there can only be more comment, while after the outer comment there
    // can be anything.
    _nested_block_comment: $ => seq(
      token.immediate(prec(STR_PREC + 1, '/*')),
      repeat($._block_comment_part),
      token.immediate(prec(STR_PREC + 2, '*/')),
    ),

    _block_comment_part: $ => choice(
      alias($._nested_block_comment, $.block_comment),
      token.immediate(prec(STR_PREC, /[^*\/]+/)),
      token.immediate(prec(STR_PREC, /[*\/]/)),
    ),

    identifier: _ => token(choice(
      new RegExp(IDENT),
      /`[^`\r\n]+`/,
    )),

    _identifier: $ => choice(
      $.identifier,
      ...SOFT_KEYWORDS.map(k => alias(k, $.identifier)),
    ),

    _type_identifier: $ => choice(
      alias($.identifier, $.type_identifier),
      ...SOFT_KEYWORDS.map(k => alias(k, $.type_identifier)),
    ),

    // `<` right after the previous token. Type arguments in expressions need
    // it (`listOf<Int>()`), so that `a < b` is always a comparison. `<=` has
    // the same lexical precedence, so that `a<=b` is still one operator.
    _immediate_lt: _ => token.immediate(prec(1, '<')),

    // `name@` before an expression or loop.
    label: _ => token(new RegExp(`(${IDENT}|\`[^\`\\r\\n]+\`)@`)),

    // The name after `return@`, `break@`, `continue@`, `this@` or `super@`.
    // Those are tokens of their own, which win over `label`.
    _label_reference: $ => alias(token.immediate(new RegExp(`${IDENT}|\`[^\`\\r\\n]+\``)), $.label),

    // *** File header ***

    file_annotation: $ => seq(
      '@',
      'file',
      token.immediate(':'),
      choice(
        $._unescaped_annotation,
        seq('[', repeat1($._unescaped_annotation), ']'),
      ),
    ),

    package_header: $ => seq('package', field('name', $.qualified_identifier), optional(';')),

    import: $ => seq(
      'import',
      field('name', $.qualified_identifier),
      optional(choice(
        alias('.*', $.wildcard_import),
        seq('as', field('alias', $._identifier)),
      )),
      optional(';'),
    ),

    qualified_identifier: $ => prec.right(seq($._identifier, repeat(seq('.', $._identifier)))),

    // *** Statements ***

    _top_statement: $ => choice(
      $._declaration,
      $._statement_not_declaration,
    ),

    _statement: $ => choice(
      $._local_declaration,
      $._statement_not_declaration,
    ),

    _statement_not_declaration: $ => choice(
      $.assignment,
      $.for_statement,
      $.while_statement,
      $.do_while_statement,
      $.labeled_statement,
      alias($._annotated_loop, $.annotated_expression),
      $._expression,
    ),

    block: $ => seq('{', optional($._statements), '}'),

    // `if (x) { a }` has a block, not a lambda.
    _control_structure_body: $ => choice(prec.dynamic(1, $.block), $._statement),

    assignment: $ => prec.right(PREC.assignment, seq(
      field('left', $._unary_expression),
      field('operator', choice('=', '+=', '-=', '*=', '/=', '%=')),
      field('right', $._expression),
    )),

    for_statement: $ => prec.right(seq(
      'for',
      '(',
      repeat($.annotation),
      choice($._variable_declaration, field('pattern', $.multi_variable_declaration)),
      'in',
      field('collection', $._expression),
      ')',
      optional(field('body', $._control_structure_body)),
    )),

    while_statement: $ => seq(
      'while',
      '(',
      field('condition', $._expression),
      ')',
      choice(field('body', $._control_structure_body), ';'),
    ),

    do_while_statement: $ => seq(
      'do',
      optional(field('body', $._control_structure_body)),
      'while',
      '(',
      field('condition', $._expression),
      ')',
    ),

    _annotated_loop: $ => seq(
      $.annotation,
      field('expression', choice(
        $.for_statement,
        $.while_statement,
        $.do_while_statement,
        $.labeled_statement,
        alias($._annotated_loop, $.annotated_expression),
      )),
    ),

    labeled_statement: $ => seq(
      field('label', $.label),
      field('statement', choice($.for_statement, $.while_statement, $.do_while_statement)),
    ),

    // *** Declarations ***

    _declaration: $ => choice(
      $.class_declaration,
      $.object_declaration,
      $.function_declaration,
      $.property_declaration,
      alias($._destructuring_declaration, $.property_declaration),
      $.type_alias,
    ),

    _local_declaration: $ => choice(
      $.class_declaration,
      $.object_declaration,
      $.function_declaration,
      alias($._local_property_declaration, $.property_declaration),
      alias($._destructuring_declaration, $.property_declaration),
      $.type_alias,
    ),

    _class_member: $ => choice(
      $._declaration,
      $.companion_object,
      $.companion_block,
      $.anonymous_initializer,
      $.secondary_constructor,
    ),

    modifiers: $ => repeat1(choice($.annotation, $.modifier, $.context_parameters)),

    // `companion fun Foo.bar()`
    modifier: _ => choice(...MODIFIERS, 'companion'),

    // context(Foo, Bar), context(foo: Foo, _: Bar)
    context_parameters: $ => seq(
      'context',
      '(',
      commaSep1(choice($._type, $.parameter)),
      optional(','),
      ')',
    ),

    annotation: $ => seq(
      '@',
      optional(seq(
        field('target', alias(choice(...USE_SITE_TARGETS), $.use_site_target)),
        token.immediate(':'),
      )),
      choice(
        $._unescaped_annotation,
        seq('[', repeat1($._unescaped_annotation), ']'),
      ),
    ),

    _unescaped_annotation: $ => choice(
      alias($._annotation_with_arguments, $.constructor_invocation),
      $.user_type,
    ),

    // The `(` has to touch the name, so that `@Foo () -> Unit` is a type. Kotlin
    // allows a space outside of types; here `@Foo (a)` is an expression.
    _annotation_with_arguments: $ => seq(
      field('type', $.user_type),
      field('arguments', alias($._immediate_value_arguments, $.value_arguments)),
    ),

    _immediate_value_arguments: $ => seq(
      alias(token.immediate(prec(1, '(')), '('),
      commaSep($.value_argument),
      optional(','),
      ')',
    ),

    class_declaration: $ => prec.right(seq(
      optional($.modifiers),
      $._class_header,
      optional(field('body', $.class_body)),
    )),

    _class_header: $ => seq(
      choice('class', seq(optional('fun'), 'interface')),
      field('name', $._type_identifier),
      optional(field('type_parameters', $.type_parameters)),
      optional(field('constructor', $.primary_constructor)),
      optional($._supertypes),
      optional($.type_constraints),
    ),

    _supertypes: $ => seq(nl($, ':', '[ \\t]'), field('supertypes', $.delegation_specifiers)),

    primary_constructor: $ => seq(
      optional(choice(
        seq(optional($.modifiers), 'constructor'),
        // On the next line, it could also be a member of an outer class.
        prec.dynamic(1, seq($._nl, optional($.modifiers), 'constructor')),
      )),
      '(',
      commaSep($.class_parameter),
      optional(','),
      ')',
    ),

    class_parameter: $ => seq(
      optional($.modifiers),
      optional(choice('val', 'var')),
      field('name', $._identifier),
      ':',
      field('type', $._type),
      optional(seq('=', field('default_value', $._expression))),
    ),

    delegation_specifiers: $ => prec.right(commaSep1($._delegation_specifier)),

    _delegation_specifier: $ => choice(
      $.user_type,
      $.function_type,
      $.parenthesized_type,
      $.constructor_invocation,
      $.explicit_delegation,
      alias($._annotated_delegation_specifier, $.annotated_type),
    ),

    _annotated_delegation_specifier: $ => seq(
      repeat1(choice($.annotation, alias('suspend', $.modifier), $.context_parameters)),
      $._delegation_specifier,
    ),

    constructor_invocation: $ => seq(
      field('type', $.user_type),
      field('arguments', $.value_arguments),
    ),

    explicit_delegation: $ => seq(
      field('type', choice($.user_type, $.function_type)),
      'by',
      field('delegate', choice($._delegate, $.lambda_literal, $.when_expression)),
    ),

    // The object a class delegates to. A `{` after it is the class body, so
    // calls have no trailing lambda, and anything else needs parentheses.
    _delegate: $ => choice(
      $._identifier,
      $.this_expression,
      $.super_expression,
      $.parenthesized_expression,
      $.object_literal,
      alias($._delegate_call, $.call_expression),
      alias($._delegate_navigation, $.navigation_expression),
      alias($._delegate_reference, $.callable_reference),
      alias($._delegate_as, $.as_expression),
    ),

    _delegate_reference: $ => seq(field('receiver', $._delegate), '::', $._callable_name),

    _delegate_as: $ => seq(
      field('left', $._delegate),
      field('operator', choice('as', 'as?')),
      field('type', $._type),
    ),

    _delegate_call: $ => seq(
      field('function', $._delegate),
      optional(field('type_arguments', alias($._expression_type_arguments, $.type_arguments))),
      field('arguments', $.value_arguments),
    ),

    _delegate_navigation: $ => seq(
      field('receiver', $._delegate),
      field('operator', choice(nl($, '.'), nl($, '?.'))),
      field('name', $._identifier),
    ),

    type_parameters: $ => seq('<', commaSep1($.type_parameter), optional(','), '>'),

    type_parameter: $ => seq(
      optional($.type_parameter_modifiers),
      field('name', $._type_identifier),
      optional(seq(':', field('bound', $._type))),
    ),

    type_parameter_modifiers: $ => repeat1(choice(
      $.annotation,
      alias(choice('in', 'out', 'reified'), $.modifier),
    )),

    type_constraints: $ => prec.right(seq(optional($._nl), 'where', commaSep1($.type_constraint))),

    type_constraint: $ => seq(
      repeat($.annotation),
      field('name', $._type_identifier),
      ':',
      field('bound', $._type),
    ),

    class_body: $ => seq(
      $._lbrace,
      optional(choice(
        $._class_members,
        seq(
          optional($._enum_entries),
          ';',
          optional($._class_members),
        ),
        $._enum_entries,
      )),
      '}',
    ),

    _class_members: $ => semiSep1($, $._class_member),

    _enum_entries: $ => seq(commaSep1($.enum_entry), optional(',')),

    enum_entry: $ => seq(
      optional($.modifiers),
      field('name', $._identifier),
      optional(field('arguments', $.value_arguments)),
      optional(field('body', $.class_body)),
    ),

    object_declaration: $ => prec.right(seq(
      optional($.modifiers),
      'object',
      field('name', $._type_identifier),
      optional($._supertypes),
      optional(field('body', $.class_body)),
    )),

    companion_object: $ => prec.dynamic(1, prec.right(seq(
      optional($.modifiers),
      'companion',
      optional($.modifiers),
      'object',
      optional(field('name', $._type_identifier)),
      optional($._supertypes),
      optional(field('body', $.class_body)),
    ))),

    // companion { val x = 1 }
    companion_block: $ => seq(optional($.modifiers), 'companion', field('body', $.class_body)),

    anonymous_initializer: $ => seq(optional($.modifiers), 'init', field('body', $.block)),

    secondary_constructor: $ => prec.right(seq(
      optional($.modifiers),
      'constructor',
      field('parameters', $.function_value_parameters),
      optional(seq(nl($, ':', '[ \\t]'), field('delegation', $.constructor_delegation_call))),
      optional(field('body', alias($._function_block, $.block))),
    )),

    constructor_delegation_call: $ => seq(
      field('kind', choice('this', 'super')),
      field('arguments', $.value_arguments),
    ),

    // `fun Foo.bar()`, `val Foo?.baz`. The `?.` of a nullable receiver is
    // one token.
    _receiver: $ => seq(field('receiver', $._receiver_type), choice('.', '?.')),

    _receiver_type: $ => choice(
      $.user_type,
      $.parenthesized_type,
      $.nullable_type,
      alias($._annotated_receiver_type, $.annotated_type),
    ),

    _annotated_receiver_type: $ => seq(repeat1($.annotation), $._receiver_type),

    function_declaration: $ => prec.right(seq(
      optional($.modifiers),
      $._function_signature,
      optional($._function_body),
    )),

    _function_signature: $ => seq(
      'fun',
      optional(field('type_parameters', $.type_parameters)),
      optional($._receiver),
      field('name', $._identifier),
      field('parameters', $.function_value_parameters),
      optional($._return_type),
      optional($.type_constraints),
    ),

    _return_type: $ => seq(nl($, ':', '[ \\t]'), field('return_type', $._type)),

    _function_body: $ => choice(
      field('body', alias($._function_block, $.block)),
      seq(nl($, '='), field('body', $._expression)),
    ),

    _function_block: $ => seq($._lbrace, optional($._statements), '}'),

    function_value_parameters: $ => seq('(', commaSep($.parameter), optional(','), ')'),

    parameter: $ => seq(
      optional($.modifiers),
      field('name', $._identifier),
      ':',
      field('type', $._type),
      optional(seq('=', field('default_value', $._expression))),
    ),

    // The optional parts are in rules of their own: tree-sitter expands each
    // `optional` into separate productions, and their product made a table
    // of thousands of states.
    //
    // A newline after a property may come before an accessor or the next
    // member; both are tried.
    property_declaration: $ => seq(
      optional($.modifiers),
      $._property_signature,
      optional($._property_value),
      optional($._property_accessors),
    ),

    // A local property has no type parameters, receiver, constraints or
    // accessors.
    _local_property_declaration: $ => prec.right(seq(
      optional($.modifiers),
      choice('val', 'var'),
      $._property_binding,
      optional(choice(
        seq(nl($, '='), field('value', $._expression)),
        field('delegate', $.property_delegate),
      )),
    )),

    _property_signature: $ => seq(
      choice('val', 'var'),
      optional(field('type_parameters', $.type_parameters)),
      optional($._receiver),
      $._property_binding,
      optional($.type_constraints),
    ),

    _property_binding: $ => choice(
      seq(field('name', $._identifier), optional(seq(':', field('type', $._type)))),
      field('pattern', $.multi_variable_declaration),
    ),

    _property_value: $ => choice(
      seq(nl($, '='), field('value', $._expression)),
      field('delegate', $.property_delegate),
      // Rather than a call of an infix function, `by lazy { }`.
      prec.dynamic(1, seq($._nl, field('delegate', $.property_delegate))),
    ),

    _property_accessors: $ => repeat1($._property_accessor),

    _property_accessor: $ => seq(
      optional($._semis),
      choice(
        field('getter', $.getter),
        field('setter', $.setter),
        field('backing_field', $.backing_field),
      ),
    ),

    property_delegate: $ => seq('by', field('value', $._expression)),

    // `get`, `get() = x`, `get(): Int { }`. Accessors win over a new statement
    // that calls `get`.
    getter: $ => prec.dynamic(1, prec.right(seq(
      optional($.modifiers),
      'get',
      optional(seq(
        '(',
        ')',
        optional(seq(':', field('type', $._type))),
        $._function_body,
      )),
    ))),

    setter: $ => prec.dynamic(1, prec.right(seq(
      optional($.modifiers),
      'set',
      optional(seq(
        '(',
        field('parameter', alias($._untyped_parameter, $.parameter)),
        optional(','),
        ')',
        optional(seq(':', field('type', $._type))),
        $._function_body,
      )),
    ))),

    // val a: List<Int>
    //     field = mutableListOf()
    backing_field: $ => prec.dynamic(1, seq(
      optional($.modifiers),
      'field',
      choice(
        seq(':', field('type', $._type)),
        seq(optional(seq(':', field('type', $._type))), nl($, '='), field('value', $._expression)),
      ),
    )),

    _untyped_parameter: $ => seq(
      optional($.modifiers),
      field('name', $._identifier),
      optional(seq(':', field('type', $._type))),
    ),

    type_alias: $ => seq(
      optional($.modifiers),
      'typealias',
      field('name', $._type_identifier),
      optional(field('type_parameters', $.type_parameters)),
      '=',
      field('type', $._type),
    ),

    _variable_declaration: $ => seq(
      repeat($.annotation),
      field('name', $._identifier),
      optional(seq(':', field('type', $._type))),
    ),

    variable_declaration: $ => $._variable_declaration,

    // By position, `val [a, b] = pair`, or by name, `val (a, b = other) = foo`.
    // (`val (a, b) = pair` is the older form of the first.) Without a `val`
    // before it, each name has its own: `(val a, val b) = foo`.
    multi_variable_declaration: $ => choice(
      seq('(', commaSep1(alias($._destructured_variable, $.variable_declaration)), optional(','), ')'),
      seq('[', commaSep1(alias($._destructured_variable, $.variable_declaration)), optional(','), ']'),
    ),

    _destructured_variable: $ => seq(
      repeat($.annotation),
      optional(choice('val', 'var')),
      field('name', $._identifier),
      optional(seq(':', field('type', $._type))),
      optional(seq('=', field('property', $._identifier))),
    ),

    _destructuring_declaration: $ => seq(
      optional($.modifiers),
      field('pattern', alias($._full_multi_variable_declaration, $.multi_variable_declaration)),
      '=',
      field('value', $._expression),
    ),

    _full_multi_variable_declaration: $ => choice(
      seq('(', commaSep1(alias($._full_variable, $.variable_declaration)), optional(','), ')'),
      seq('[', commaSep1(alias($._full_variable, $.variable_declaration)), optional(','), ']'),
    ),

    _full_variable: $ => seq(
      choice('val', 'var'),
      field('name', $._identifier),
      optional(seq(':', field('type', $._type))),
      optional(seq('=', field('property', $._identifier))),
    ),

    // *** Expressions ***

    _expression: $ => choice(
      $.binary_expression,
      $.infix_expression,
      $.is_expression,
      $.as_expression,
      $._unary_expression,
    ),

    _unary_expression: $ => choice(
      $.prefix_expression,
      $.annotated_expression,
      $.labeled_expression,
      $.return_expression,
      $.throw_expression,
      $.break_expression,
      $.continue_expression,
      $._postfix_expression,
    ),

    _postfix_expression: $ => choice(
      $.postfix_expression,
      $.call_expression,
      $.index_expression,
      $.navigation_expression,
      $.callable_reference,
      $._primary_expression,
    ),

    binary_expression: $ => choice(
      ...[
        [PREC.disjunction, nl($, '||')],
        [PREC.conjunction, nl($, '&&')],
        [PREC.equality, choice('==', '!=', '===', '!==')],
        [PREC.comparison, choice('<', alias($._immediate_lt, '<'), '>', token(prec(1, '<=')), '>=')],
        [PREC.named_check, choice('in', $._not_in)],
        [PREC.elvis, nl($, '?:')],
        [PREC.range, choice('..', '..<')],
        [PREC.additive, choice('+', '-')],
        [PREC.multiplicative, choice('*', '/', '%')],
      ].map(([precedence, operator]) => prec.left(/** @type {number} */ (precedence), seq(
        field('left', $._expression),
        field('operator', /** @type {RuleOrLiteral} */ (operator)),
        field('right', $._expression),
      ))),
    ),

    // `!in` and `!is` need whitespace after them, so that `!isEmpty()` is a
    // negation.
    _not_in: _ => alias(token(prec(1, /!in[ \t\r\n]/)), '!in'),
    _not_is: _ => alias(token(prec(1, /!is[ \t\r\n]/)), '!is'),

    infix_expression: $ => prec.left(PREC.infix, seq(
      field('left', $._expression),
      field('function', $.identifier),
      field('right', $._expression),
    )),

    is_expression: $ => prec.left(PREC.named_check, seq(
      field('left', $._expression),
      field('operator', choice('is', $._not_is)),
      field('type', $._type),
    )),

    as_expression: $ => prec.left(PREC.as, seq(
      field('left', $._expression),
      field('operator', choice('as', 'as?', $._nl_as, $._nl_as_safe)),
      field('type', $._type),
    )),

    // At the start of a line. What follows `as` keeps `assert()` apart.
    _nl_as: _ => alias(token(prec(NL_PREC + 1, new RegExp(NEWLINES + 'as[ \\t]'))), 'as'),
    _nl_as_safe: _ => alias(token(prec(NL_PREC + 1, new RegExp(NEWLINES + 'as\\?'))), 'as?'),

    prefix_expression: $ => prec(PREC.prefix, seq(
      field('operator', choice('-', '+', '++', '--', '!')),
      field('operand', $._unary_expression),
    )),

    annotated_expression: $ => seq(
      $.annotation,
      field('expression', $._unary_expression),
    ),

    labeled_expression: $ => prec(PREC.prefix, seq(
      field('label', $.label),
      field('expression', $._unary_expression),
    )),

    postfix_expression: $ => prec(PREC.postfix, seq(
      field('operand', $._postfix_expression),
      field('operator', choice('++', '--', '!!')),
    )),

    // `foo<T>(x)` may also read as comparisons; the call wins.
    call_expression: $ => choice(
      prec(PREC.postfix, seq(field('function', $._postfix_expression), $._call_suffix)),
      seq(
        field('function', $._postfix_expression),
        field('type_arguments', prec.dynamic(1, alias($._expression_type_arguments, $.type_arguments))),
        $._call_suffix,
      ),
    ),

    _call_suffix: $ => choice(
      seq(field('arguments', $.value_arguments), optional(field('lambda', $._trailing_lambda))),
      field('lambda', $._trailing_lambda),
    ),

    _trailing_lambda: $ => choice(
      alias($._trailing_lambda_literal, $.lambda_literal),
      alias($._labeled_trailing_lambda, $.labeled_expression),
      alias($._annotated_trailing_lambda, $.annotated_expression),
    ),

    _annotated_trailing_lambda: $ => seq(
      $.annotation,
      field('expression', choice(
        $.lambda_literal,
        alias($._labeled_trailing_lambda, $.labeled_expression),
        alias($._annotated_trailing_lambda, $.annotated_expression),
      )),
    ),

    _trailing_lambda_literal: $ => seq($._lbrace, $._lambda_body),

    _labeled_trailing_lambda: $ => seq(field('label', $.label), field('expression', $.lambda_literal)),

    value_arguments: $ => seq(
      '(',
      commaSep($.value_argument),
      optional(','),
      ')',
    ),

    value_argument: $ => seq(
      optional(seq(field('name', $._identifier), '=')),
      optional(field('spread', '*')),
      field('value', $._expression),
    ),

    index_expression: $ => prec(PREC.postfix, seq(
      field('receiver', $._postfix_expression),
      '[',
      commaSep1(field('index', $._expression)),
      optional(','),
      ']',
    )),

    navigation_expression: $ => choice(
      prec(PREC.postfix, seq(field('receiver', $._postfix_expression), $._navigation_suffix)),
      // Outer<Int>.Inner::class
      seq(
        field('receiver', $._postfix_expression),
        field('type_arguments', alias($._expression_type_arguments, $.type_arguments)),
        $._navigation_suffix,
      ),
    ),

    _navigation_suffix: $ => seq(
      field('operator', choice(nl($, '.'), nl($, '?.'))),
      // `a.(b)()` calls the function `b` on `a`.
      field('name', choice($._identifier, alias('class', $.identifier), $.parenthesized_expression)),
    ),

    // ::foo, Foo::bar, foo::bar, Foo::class, List<Int>::size, String?::length
    callable_reference: $ => choice(
      seq('::', $._callable_name),
      prec(PREC.postfix, seq(
        field('receiver', $._postfix_expression),
        choice('::', $._nullable_colons),
        $._callable_name,
      )),
      seq(
        field('receiver', $._postfix_expression),
        field('type_arguments', alias($._expression_type_arguments, $.type_arguments)),
        choice('::', $._nullable_colons),
        $._callable_name,
      ),
    ),

    _nullable_colons: _ => alias(token(/[?]+::/), '?::'),

    _callable_name: $ => field('name', choice($._identifier, alias('class', $.identifier))),

    _primary_expression: $ => choice(
      $.parenthesized_expression,
      $._identifier,
      $.integer_literal,
      $.float_literal,
      $.boolean_literal,
      $.null_literal,
      $.character_literal,
      $.string_literal,
      $.multiline_string_literal,
      $.lambda_literal,
      $.anonymous_function,
      $.object_literal,
      $.collection_literal,
      $.this_expression,
      $.super_expression,
      $.if_expression,
      $.when_expression,
      $.try_expression,
    ),

    parenthesized_expression: $ => seq('(', $._expression, ')'),

    this_expression: $ => choice('this', seq('this@', field('label', $._label_reference))),

    super_expression: $ => prec.right(seq(
      choice(
        seq('super', optional(seq($._super_type, optional(seq(token.immediate('@'), field('label', $._label_reference)))))),
        seq('super@', field('label', $._label_reference)),
      ),
    )),

    _super_type: $ => seq(alias($._immediate_lt, '<'), field('type', $._type), '>'),

    return_expression: $ => prec.right(seq(
      choice('return', seq('return@', field('label', $._label_reference))),
      optional(field('value', $._expression)),
    )),

    throw_expression: $ => prec.right(seq('throw', field('value', $._expression))),

    break_expression: $ => choice('break', seq('break@', field('label', $._label_reference))),

    continue_expression: $ => choice('continue', seq('continue@', field('label', $._label_reference))),

    if_expression: $ => prec.right(seq(
      'if',
      '(',
      field('condition', $._expression),
      ')',
      $._if_bodies,
    )),

    // `else` may be on the next line, but a newline there may also end the
    // statement, or a `when` entry before an `else ->`: both are tried.
    // Without a newline, `else` belongs to the nearest `if`.
    _if_bodies: $ => choice(
      field('consequence', $._control_structure_body),
      prec(1, seq(
        optional(field('consequence', $._control_structure_body)),
        'else',
        choice(field('alternative', $._control_structure_body), ';'),
      )),
      seq(
        field('consequence', $._control_structure_body),
        $._semis,
        'else',
        field('alternative', $._control_structure_body),
      ),
      seq(';', 'else', field('alternative', $._control_structure_body)),
    ),

    when_expression: $ => seq(
      'when',
      optional(field('subject', $.when_subject)),
      '{',
      optional(semiSep1($, $.when_entry)),
      '}',
    ),

    when_subject: $ => seq(
      '(',
      optional(seq(
        repeat($.annotation),
        'val',
        field('name', $._identifier),
        optional(seq(':', field('type', $._type))),
        '=',
      )),
      field('value', $._expression),
      ')',
    ),

    when_entry: $ => seq(
      choice(
        seq(commaSep1(field('condition', $._when_condition)), optional(',')),
        'else',
      ),
      optional(field('guard', $.when_guard)),
      '->',
      field('body', $._control_structure_body),
    ),

    _when_condition: $ => choice($._expression, $.range_test, $.type_test),

    range_test: $ => seq(field('operator', choice('in', $._not_in)), field('value', $._expression)),

    type_test: $ => seq(field('operator', choice('is', $._not_is)), field('type', $._type)),

    when_guard: $ => seq('if', field('condition', $._expression)),

    try_expression: $ => seq(
      'try',
      field('body', $.block),
      choice(
        seq($._catch_blocks, optional(choice($.finally_block, seq($._semis, $.finally_block)))),
        $.finally_block,
        // In parentheses, where the newline after the last block ends nothing.
        prec.dynamic(-1, seq($._catch_blocks, $._semis)),
      ),
    ),

    // Like `else`, `catch` and `finally` may be on the next line, where a
    // newline may also end the statement.
    _catch_blocks: $ => seq($.catch_block, repeat(choice($.catch_block, seq($._semis, $.catch_block)))),

    catch_block: $ => seq(
      'catch',
      '(',
      repeat($.annotation),
      field('name', $._identifier),
      ':',
      field('type', $._type),
      optional(','),
      ')',
      field('body', $.block),
    ),

    finally_block: $ => seq('finally', field('body', $.block)),

    lambda_literal: $ => seq('{', $._lambda_body),

    _lambda_body: $ => seq(
      optional(seq(optional(field('parameters', $.lambda_parameters)), '->')),
      optional($._statements),
      '}',
    ),

    lambda_parameters: $ => seq(commaSep1($._lambda_parameter), optional(',')),

    _lambda_parameter: $ => choice(
      $.variable_declaration,
      seq($.multi_variable_declaration, optional(seq(':', field('type', $._type)))),
    ),

    anonymous_function: $ => prec.right(seq(
      optional(alias($._anonymous_function_modifiers, $.modifiers)),
      'fun',
      optional($._receiver),
      field('parameters', alias($._anonymous_function_parameters, $.function_value_parameters)),
      optional(seq(':', field('return_type', $._type))),
      optional($._function_body),
    )),

    _anonymous_function_modifiers: $ => repeat1(choice($.modifier, $.context_parameters)),

    // The types may be left out.
    _anonymous_function_parameters: $ => seq(
      '(',
      commaSep(alias($._untyped_parameter, $.parameter)),
      optional(','),
      ')',
    ),

    object_literal: $ => prec.right(seq(
      'object',
      // One is required, so that `@Foo object A { }` is not an infix call.
      choice(
        seq(':', field('supertypes', $.delegation_specifiers), optional(field('body', $.class_body))),
        field('body', $.class_body),
      ),
    )),

    collection_literal: $ => seq('[', commaSep($._expression), optional(','), ']'),

    // *** Literals ***

    integer_literal: _ => token(seq(
      choice(
        /[0-9]([0-9_]*[0-9])?/,
        /0[xX][0-9a-fA-F]([0-9a-fA-F_]*[0-9a-fA-F])?/,
        /0[bB][01]([01_]*[01])?/,
      ),
      optional(choice(/[uU][lL]?/, /[lL]/)),
    )),

    float_literal: _ => token(choice(
      /[0-9][0-9_]*\.[0-9][0-9_]*([eE][+-]?[0-9][0-9_]*)?[fF]?/,
      /\.[0-9][0-9_]*([eE][+-]?[0-9][0-9_]*)?[fF]?/,
      /[0-9][0-9_]*[eE][+-]?[0-9][0-9_]*[fF]?/,
      /[0-9][0-9_]*[fF]/,
    )),

    boolean_literal: _ => choice('true', 'false'),

    null_literal: _ => 'null',

    character_literal: _ => token(seq(
      "'",
      choice(/[^'\\\r\n]/, /\\[tbnr'"\\$]/, /\\u[0-9a-fA-F]{4}/),
      "'",
    )),

    string_literal: $ => choice(string($, 1), string($, 2), string($, 3)),

    multiline_string_literal: $ => choice(
      multilineString($, 1),
      multilineString($, 2),
      multilineString($, 3),
    ),

    escape_sequence: _ => token.immediate(prec(STR_PREC, /\\([tbnr'"\\$]|u[0-9a-fA-F]{4})/)),

    interpolation: $ => interpolation($, 1),
    _interpolation_2: $ => interpolation($, 2),
    _interpolation_3: $ => interpolation($, 3),

    // *** Types ***

    _type: $ => choice(
      $.user_type,
      $.nullable_type,
      $.parenthesized_type,
      $.function_type,
      $.definitely_non_nullable_type,
      $.union_type,
      $.annotated_type,
    ),

    // a.b.C<D>.E
    user_type: $ => seq(
      $._simple_user_type,
      repeat(seq('.', $._simple_user_type)),
    ),

    _simple_user_type: $ => prec.right(seq(
      $._type_identifier,
      optional($.type_arguments),
    )),

    type_arguments: $ => seq(
      choice('<', alias($._immediate_lt, '<')),
      $._type_argument_list,
    ),

    _expression_type_arguments: $ => seq(alias($._immediate_lt, '<'), $._type_argument_list),

    _type_argument_list: $ => seq(
      commaSep1(choice($._type, $.type_projection, alias('*', $.star_projection))),
      optional(','),
      '>',
    ),

    type_projection: $ => seq(alias(choice('in', 'out'), $.modifier), field('type', $._type)),

    nullable_type: $ => seq(
      field('type', choice($.user_type, $.parenthesized_type)),
      repeat1('?'),
    ),

    parenthesized_type: $ => seq('(', $._type, ')'),

    function_type: $ => prec.right(seq(
      optional(seq(field('receiver', $._receiver_type), choice('.', '?.'))),
      field('parameters', $.function_type_parameters),
      '->',
      field('return_type', $._type),
    )),

    function_type_parameters: $ => seq(
      '(',
      commaSep(choice($._type, $.parameter)),
      optional(','),
      ')',
    ),

    // T & Any
    definitely_non_nullable_type: $ => seq(
      field('left', choice($.user_type, $.parenthesized_type)),
      '&',
      field('right', choice($.user_type, $.parenthesized_type)),
    ),

    // String | NotFound
    union_type: $ => prec.left(seq(field('left', $._type), '|', field('right', $._type))),

    // @Composable () -> Unit, suspend () -> Unit, context(A) () -> Unit
    annotated_type: $ => prec.right(seq(
      repeat1(choice($.annotation, alias('suspend', $.modifier), $.context_parameters)),
      field('type', $._type),
    )),
  },
});
