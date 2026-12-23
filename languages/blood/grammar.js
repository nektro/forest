/**
 * @file Blood grammar for tree-sitter
 * @license MIT
 *
 * Follows the parser in Blood's own compiler (compiler/syntax/parse).
 *
 * Statements, match arms, arguments and fields end at a line break, but an
 * operator or a `.name` on the next line goes on with the expression. So what
 * a `(`, `[`, `{`, `.` or `-` means depends on whether a line break is before
 * it:
 *
 *     f(x) { y }    a call with a trailing block
 *
 *     f(x)          a call
 *     { y }         and a block
 *
 * The tokens carry that difference, without an external scanner:
 *
 * - Line breaks are skipped, like in most grammars, but a run of spaces is a
 *   token of its own, the extra `_space`. The lexer always takes it if there
 *   is one, so whatever comes after it starts right where the lexer is.
 * - `sameLine('(')` is an immediate token: nothing can be skipped before it.
 *   It matches after nothing or after a `_space`, but not after a line break.
 * - The plain `'('` can come after a line break. Where both are possible
 *   `sameLine` has the higher precedence, so the plain one is only found on a
 *   new line.
 *
 * No separator is needed between statements: after a complete expression only
 * a token on a new line can start another one.
 */

/// <reference types="tree-sitter-cli/dsl" />
// @ts-check

// Binding strength of the operators. `is` and the ones above it are
// `pratt_binop_info` in the compiler's parser.
const PREC = {
  prefix: 0, // `return`, `fail`, `assert`, closures: as much as possible
  assign: 1,
  range: 2,
  coalesce: 3,
  catch: 4,
  try: 5,
  or: 6,
  and: 7,
  is: 8,
  equality: 9,
  comparison: 10,
  bit_or: 11,
  bit_xor: 12,
  bit_and: 13,
  shift: 14,
  add: 15,
  multiply: 16,
  unary: 17,
  postfix: 18,
};

// Precedences of tokens. A token can only be followed by a longer one that has
// at least the same.
const LEX = {
  sameLine: 1,
  // Above every token that could otherwise skip the spaces.
  space: 10,
  // Above `_space` and comments, which are extras inside strings as well.
  string: 11,
};

const MAX_RAW_HASHES = 16;

/** `text`, but not after a line break. */
const sameLine = (text, precedence = LEX.sameLine) => alias(token.immediate(prec(precedence, text)), text);

/** The minus of `-x`: the second one is for `return -x`, which could also end after `return`. */
const prefixMinus = choice('-', sameLine('-'));

/** Items that are separated by commas or line breaks. */
const list = (item) => repeat(seq(item, optional(',')));

/** `item`s that need commas between them. */
const commaSep1 = (item) => seq(item, repeat(seq(',', item)), optional(','));

/**
 * The raw string with `n` hashes: it ends at the first quote that has as many
 * after it.
 */
function rawString(n) {
  const hashes = '#'.repeat(n);
  if (n === 0) return /r"[^"]*"/;
  // A quote with too few hashes.
  const partial = `"#{0,${n - 1}}`;
  return new RegExp(`r${hashes}"([^"]|(${partial})+[^"#])*(${partial})*"${hashes}`);
}

/**
 * The expression rules exist twice. An expression right before the `{` of a
 * body (`if x {`, `match x {`) cannot take that brace itself, so in the rules
 * that start with `_head` there are no literals like `Point { x: 1 }` and no
 * trailing blocks. Inside parentheses and the like everything is allowed again.
 */
function expressions(head) {
  const name = (rule) => (head ? `_head${rule.startsWith('_') ? '' : '_'}${rule}` : rule);
  // The rule for this kind of expression, under the same name in the tree.
  const rule = ($, r) => (head && !r.startsWith('_') ? alias($[name(r)], $[r]) : $[name(r)]);
  const expr = ($) => $[name('_expression')];
  const postfix = ($) => $[name('_postfix')];
  // `f<T>` only is one of these if something follows it.
  const target = ($) => choice(postfix($), rule($, 'generic_expression'));

  // The value of `return x`. What is on the next line is another statement or
  // match arm, so there has to be a `_space`.
  const sameLineValue = ($) =>
    choice(seq($._space, optional(field('value', expr($)))), field('value', alias($._attached_parentheses, $.parenthesized_expression)));

  const rules = {
    _expression: ($) =>
      choice(
        postfix($),
        ...[
          'assignment',
          'range_expression',
          'coalesce_expression',
          'catch_expression',
          'binary_expression',
          'is_expression',
          'unary_expression',
          'move_expression',
          'try_expression',
          'assert_expression',
          'fail_expression',
          'return_expression',
          'break_expression',
          'closure',
        ].map((r) => rule($, r)),
        $[name('_lone_generic')],
        // `[pass, fail]`
        alias($._fail_name, $.identifier),
      ),

    assignment: ($) =>
      prec.right(
        PREC.assign,
        seq(
          field('left', expr($)),
          field('operator', choice('=', '+=', $._minus_assign, '*=', '/=', '%=', '&=', '|=', '^=', '<<=', '>>=')),
          field('right', expr($)),
        ),
      ),

    range_expression: ($) =>
      prec.left(
        PREC.range,
        seq(
          field('start', expr($)),
          field('operator', choice(sameLine('..', 2), sameLine('..=', 2))),
          field('end', expr($)),
        ),
      ),

    coalesce_expression: ($) =>
      prec.right(PREC.coalesce, seq(field('left', expr($)), field('operator', $._coalesce), field('right', expr($)))),

    catch_expression: ($) =>
      prec.left(PREC.catch, seq(field('value', expr($)), 'catch', field('body', $.match_body))),

    binary_expression: ($) => {
      const minus = choice(
        sameLine('-'),
        // On a new line `- x` is a subtraction, and `-x` a new statement.
        alias(/-[ \t\r\n]/, '-'),
      );
      const table = [
        [PREC.or, '||'],
        [PREC.and, '&&'],
        [PREC.equality, choice('==', '!=')],
        [PREC.comparison, choice('<', '<=', '>', '>=')],
        [PREC.bit_or, '|'],
        [PREC.bit_xor, '^'],
        [PREC.bit_and, '&'],
        [PREC.shift, choice('<<', '>>')],
        [PREC.add, choice('+', minus)],
        [PREC.multiply, choice('*', '/', '%')],
      ];
      return choice(
        ...table.map(([p, operator]) =>
          // @ts-ignore
          prec.left(p, seq(field('left', expr($)), field('operator', operator), field('right', expr($)))),
        ),
      );
    },

    is_expression: ($) =>
      prec.left(
        PREC.is,
        seq(field('value', expr($)), 'is', field('pattern', head ? $._head_pattern : $._pattern)),
      ),

    unary_expression: ($) =>
      prec(PREC.unary, seq(field('operator', choice('!', '~', prefixMinus)), field('operand', expr($)))),

    move_expression: ($) => prec(PREC.postfix - 1, seq('move', field('value', expr($)))),

    // `try f()` makes the failure a value. `try { .. }` is `_try_block`.
    try_expression: ($) => prec.right(PREC.try, seq('try', field('value', expr($)))),

    assert_expression: ($) => prec.right(PREC.prefix, seq('assert', field('condition', expr($)))),

    fail_expression: ($) => prec.right(PREC.prefix, seq('fail', field('value', expr($)))),

    return_expression: ($) => prec.right(PREC.prefix, seq('return', optional(sameLineValue($)))),

    break_expression: ($) => prec.right(PREC.prefix, seq('break', optional(sameLineValue($)))),

    closure: ($) =>
      prec.right(
        PREC.prefix,
        seq(
          field('parameters', $.closure_parameters),
          optional(seq($._arrow, field('return_type', $._type))),
          field('body', expr($)),
        ),
      ),

    // Everything that a `.`, `(`, `[` or `?` can follow. Calls are apart,
    // since only they take a block without parameters.
    _postfix: ($) =>
      choice(
        rule($, 'call_expression'),
        ...(head ? [] : [alias($._call_with_closure, $.call_expression)]),
        $[name('_callee')],
      ),

    _callee: ($) =>
      choice(
        $._name,
        $.self,
        $.self_type,
        $._literal,
        $.implicit_variant,
        $.parenthesized_expression,
        $.tuple_expression,
        $.unit,
        $.list,
        $.repeat_list,
        $.comprehension,
        $.splice,
        $.hole,
        $.if_expression,
        $.match_expression,
        $.for_expression,
        $.while_expression,
        $.loop_expression,
        $.continue_expression,
        $.provide_expression,
        $.block,
        $.block_closure,
        alias($._try_block, $.try_expression),
        // `-1.abs()` is `(-1).abs()`.
        alias($._negative_number, $.unary_expression),
        rule($, 'member_expression'),
        rule($, 'index_expression'),
        rule($, 'propagate_expression'),
        ...(head
          ? []
          : [
              $.struct_expression,
              $.tagged_string,
              $.scope_expression,
              $.fork_expression,
              $.all_expression,
              $.race_expression,
              $.quote_expression,
            ]),
      ),

    member_expression: ($) =>
      choice(
        prec(
          PREC.postfix,
          seq(
            field('object', target($)),
            sameLine('.'),
            field('member', choice($._member, alias($._index, $.number), $.splice)),
          ),
        ),
        // On a new line `.Name` is a new expression.
        seq(
          field('object', target($)),
          '.',
          field('member', choice($._lower_name, alias($._lower_keyword, $.identifier))),
        ),
      ),

    // `f(a < b, c > d)` has two comparisons.
    _lone_generic: ($) => prec.dynamic(-3, rule($, 'generic_expression')),

    index_expression: ($) =>
      prec(
        PREC.postfix,
        seq(
          field('value', postfix($)),
          sameLine('['),
          field('index', choice($._expression, alias($._open_range, $.range_expression))),
          ']',
        ),
      ),

    propagate_expression: ($) => prec(PREC.postfix, seq(postfix($), sameLine('?'))),

    generic_expression: ($) =>
      prec.dynamic(1, seq(field('value', postfix($)), optional('::'), field('type_arguments', $.type_arguments))),

    call_expression: ($) => {
      const call = [field('function', target($)), field('arguments', $.arguments)];
      if (head) return prec(PREC.postfix, seq(...call));
      return prec(
        PREC.postfix,
        choice(
          seq(...call, optional(field('trailing', $._trailing_block))),
          seq(
            field('function', choice($._callee, $.generic_expression)),
            field('trailing', alias($._trailing_block_closure, $.block_closure)),
          ),
        ),
      );
    },
  };

  return Object.fromEntries(Object.entries(rules).map(([key, body]) => [name(key), body]));
}

module.exports = grammar({
  name: 'blood',

  extras: ($) => [/\s/, $._space, $.comment, $.doc_comment],

  word: ($) => $._lower_identifier,

  supertypes: ($) => [$._expression, $._pattern, $._type, $._item, $._literal],

  // Words that never are names, except where the rules say so.
  reserved: {
    global: (_) => [
      'break', 'const', 'continue', 'else', 'ensures', 'enum', 'false', 'fn', 'for', 'if', 'let', 'loop', 'match',
      'move', 'mut', 'namespace', 'priv', 'requires', 'return', 'self', 'struct', 'test', 'true', 'while',
    ],
  },

  inline: ($) => [$._binder],

  conflicts: ($) => [
    // `f(x) | a` or `f(x) |a: u8| a`
    [$.call_expression, $._call_with_closure],
    // `a < b` or `a<b>(c)`: only what follows tells.
    [$._expression, $.generic_expression],
    [$._head_expression, $._head_generic_expression],
    // A dot on a new line: `.name` goes on, `.Name` starts something new.
    [$._expression, $.member_expression],
    // `Point { x, y }` or `each { x, y => .. }`, and after a colon a value or a type
    [$.closure_parameter, $.field_initializer],
    [$._scoped_name, $._callee],
    [$._type_atom, $._callee],
    [$._scoped_name, $.closure_parameter],
    [$._pipe_type_inputs, $.closure_parameters],
    [$.tuple_type, $.unit],
    // `{ (a, b) }` or `{ (a, b) -> u8 => .. }`
    [$._callee, $.closure_parameter],
    // `if x is Some { value } {` or `if x is None { .. }`
    [$._simple_pattern, $.struct_pattern],
    // `a<b>` and a dot on a new line
    [$.member_expression, $._lone_generic],
    [$._head_expression, $._head_member_expression],
    [$._head_member_expression, $._head_lone_generic],
    // At the top level, the first word of an item or a name
    ...['bundle', 'enum', 'impl', 'layer', 'service', 'struct', 'test', 'trait', 'type_alias'].map((item) => [
      $._contextual,
      $[item],
    ]),
  ],

  rules: {
    source_file: ($) =>
      seq(
        optional($.shebang),
        repeat(choice($._item, $.let_statement, $.defer_statement, $._loose_expression, $.splice_list)),
      ),

    shebang: (_) => /#![^\r\n]*/,

    _space: (_) => token.immediate(prec(LEX.space, /[ \t]+/)),

    comment: (_) => token(seq('//', optional(/[^\/\r\n][^\r\n]*/))),

    doc_comment: (_) => token(seq('///', /[^\r\n]*/)),

    // Names
    // -----

    // Upper and lower case are different tokens, because only a lower-case
    // name continues an expression after a line break and a dot. In the tree
    // both are an `identifier`.
    _lower_identifier: (_) => /[a-z_][A-Za-z0-9_]*/,
    _upper_identifier: (_) => /[A-Z][A-Za-z0-9_]*/,
    _raw_identifier: (_) => /r#[A-Za-z_][A-Za-z0-9_]*/,

    // Words that are only keywords in some places.
    _contextual: (_) =>
      choice(
        'all', 'as', 'bundle', 'catch', 'default', 'dyn', 'extern', 'fails', 'fork', 'from',
        'impl', 'in', 'is', 'layer', 'linear', 'needs', 'prop', 'pub', 'quote', 'race', 'race_ok', 'scope', 'service',
        'shareable', 'trait', 'type', 'view', 'where',
      ),

    _fail_name: (_) => prec(-1, 'fail'),

    // Keywords that still are names after a dot.
    _lower_keyword: (_) =>
      choice(
        'assert', 'break', 'const', 'continue', 'defer', 'else', 'ensures', 'enum', 'errdefer', 'fail', 'false', 'fn', 'for', 'if', 'let',
        'loop', 'match', 'namespace', 'priv', 'provide', 'requires', 'return', 'self', 'struct', 'test', 'true', 'try',
        'while',
      ),

    _lower_name: ($) =>
      choice(
        alias($._lower_identifier, $.identifier),
        alias($._raw_identifier, $.identifier),
        alias($._contextual, $.identifier),
      ),

    _name: ($) => choice($._lower_name, alias($._upper_identifier, $.identifier)),

    _member: ($) => choice($._name, alias($._lower_keyword, $.identifier)),

    // `std.Vec`, in types, patterns and the names of definitions.
    scoped_identifier: ($) =>
      prec(1, seq(field('path', $._scoped_name), sameLine('.'), field('name', choice($._member, $.splice)))),

    _scoped_name: ($) => choice($._name, $.scoped_identifier),

    self: (_) => 'self',
    self_type: (_) => 'Self',
    wildcard: (_) => '_',

    // Items
    // -----

    // A `package.blood` is an expression, `Package { .. }`, and so are many
    // snippets. An item is preferred: `linear struct S {}` is not `linear` and
    // a struct.
    _loose_expression: ($) => prec.dynamic(-5, seq($._expression, optional(';'))),

    _item: ($) =>
      choice(
        $.namespace,
        $.function,
        $.struct,
        $.enum,
        $.constant,
        $.type_alias,
        $.test,
        $.trait,
        $.impl,
        $.service,
        $.layer,
        $.bundle,
      ),

    namespace: ($) => seq('namespace', field('name', $._scoped_name), optional(';')),

    _modifiers: ($) => repeat1(choice($.attribute, $.visibility, $.pin)),

    visibility: (_) => prec(1, choice('pub', 'priv')),

    attribute: ($) =>
      prec.right(
        seq('@', field('name', $._scoped_name), optional(field('arguments', $.attribute_arguments))),
      ),

    attribute_arguments: ($) => seq(sameLine('('), list($.argument), ')'),

    pin: (_) => /@#[0-9a-f]+/,

    function: ($) =>
      prec.right(
        seq(
          optional($._modifiers),
          'fn',
          field('name', $._scoped_name),
          optional(field('type_parameters', $.type_parameters)),
          field('parameters', $.parameters),
          optional(seq($._arrow, field('return_type', $._type))),
          repeat(choice($.from_clause, $.needs_clause, $.fails_clause, $.requires_clause, $.ensures_clause)),
          optional(
            choice(
              field('body', $.block),
              // A C symbol, or an intrinsic of the runtime.
              seq('=', field('value', choice($.string, $.attribute)), optional(';')),
              ';',
            ),
          ),
        ),
      ),

    parameters: ($) => seq('(', list($.parameter), ')'),

    parameter: ($) =>
      seq(
        // Where the variadic part of a C function starts.
        optional('...'),
        repeat($.attribute),
        optional($._binder),
        field('name', choice($._name, $.wildcard)),
        ':',
        field('type', $._type),
        optional(seq('=', field('default', $._expression))),
      ),

    _binder: (_) => choice('mut', 'move'),

    from_clause: ($) =>
      prec.right(seq('from', choice($._braced_names, seq($._name, repeat(seq(',', $._name)))))),

    _braced_names: ($) => seq('{', list($._name), '}'),

    needs_clause: ($) => seq('needs', '{', list($._type), '}'),

    fails_clause: ($) => seq('fails', choice(seq('{', list($._type), '}'), $._type_name)),

    _type_name: ($) => alias($._plain_type, $.type),
    _plain_type: ($) => field('name', $._scoped_name),

    requires_clause: ($) => seq('requires', field('condition', $._head_expression)),

    ensures_clause: ($) => seq('ensures', field('condition', $._head_expression)),

    type_parameters: ($) => seq('<', list($.type_parameter), $._close_angle),

    type_parameter: ($) =>
      seq(
        field('name', $._name),
        optional(seq(':', field('bound', $._bound), repeat(seq('+', field('bound', $._bound))))),
        optional(seq('=', field('default', $._type))),
      ),

    _bound: ($) => choice($._type, $.relaxed_bound),

    relaxed_bound: ($) => seq('?', $._type),

    struct: ($) =>
      seq(
        optional($._modifiers),
        optional('linear'),
        'struct',
        field('name', $._scoped_name),
        optional(field('type_parameters', $.type_parameters)),
        field('fields', $.fields),
      ),

    fields: ($) => seq('{', list($.field), '}'),

    field: ($) =>
      seq(
        optional($._modifiers),
        field('name', $._name),
        ':',
        field('type', $._type),
        optional(seq('=', field('default', $._expression))),
      ),

    enum: ($) =>
      seq(
        optional($._modifiers),
        optional('linear'),
        'enum',
        field('name', $._scoped_name),
        optional(field('type_parameters', $.type_parameters)),
        field('variants', $.variants),
      ),

    variants: ($) => seq('{', list($.variant), '}'),

    variant: ($) =>
      seq(optional($._modifiers), field('name', $._name), optional(field('fields', choice($.fields, $.tuple_fields)))),

    tuple_fields: ($) => seq('(', list($._type), ')'),

    constant: ($) =>
      seq(
        optional($._modifiers),
        'const',
        field('name', $._scoped_name),
        ':',
        field('type', $._type),
        '=',
        field('value', $._expression),
        optional(';'),
      ),

    type_alias: ($) =>
      prec.right(seq(
        optional($._modifiers),
        'type',
        field('name', $._scoped_name),
        optional(field('type_parameters', $.type_parameters)),
        '=',
        field('type', $._type),
        optional(seq('where', field('condition', $._expression))),
        optional(';'),
      )),

    test: ($) =>
      seq(
        optional($._modifiers),
        choice('test', 'prop'),
        field('name', alias($._test_name, $.string)),
        optional(field('parameters', $.parameters)),
        optional(seq('where', field('condition', $._head_expression))),
        field('body', choice($.block, $.provide_expression)),
      ),

    // `$` has no meaning in the name of a test.
    _test_name: ($) =>
      seq(
        // The second one is where `prop` could also be the tag of a string.
        choice('"', sameLine('"')),
        repeat(
          choice(alias(token.immediate(prec(LEX.string, /[^"\\]+/)), $.string_content), $.escape_sequence),
        ),
        token.immediate(prec(LEX.string, '"')),
      ),

    trait: ($) =>
      seq(
        optional($._modifiers),
        'trait',
        field('name', $._scoped_name),
        optional(field('type_parameters', $.type_parameters)),
        field('body', $.members),
      ),

    members: ($) => seq('{', repeat($.function), '}'),

    impl: ($) =>
      seq(
        optional($._modifiers),
        'impl',
        optional(field('type_parameters', $.type_parameters)),
        field('trait', $._type),
        'for',
        field('type', $._type),
        choice(field('body', $.members), ';'),
      ),

    service: ($) =>
      seq(
        optional($._modifiers),
        optional('shareable'),
        optional('extern'),
        'service',
        field('name', $._scoped_name),
        optional(field('type_parameters', $.type_parameters)),
        optional(seq('default', field('default', $._type))),
        field('body', $.members),
      ),

    layer: ($) =>
      seq(
        optional($._modifiers),
        'layer',
        field('name', $._scoped_name),
        choice(
          seq(
            optional(field('parameters', $.parameters)),
            ':',
            field('service', $._type),
            repeat(seq(',', field('service', $._type))),
            optional($.needs_clause),
            optional($.fails_clause),
            field('body', $.layer_body),
          ),
          $._bundle_layers,
        ),
      ),

    layer_body: ($) =>
      seq('{', repeat(choice($.function, $.let_statement, $.defer_statement, $.forward)), '}'),

    // `..` at the end of a layer forwards the other operations.
    forward: (_) => '..',

    bundle: ($) => seq(optional($._modifiers), 'bundle', field('name', $._scoped_name), $._bundle_layers),

    _bundle_layers: ($) => seq('=', '{', list(field('layer', $._type)), '}', optional(';')),

    // Types
    // -----

    _type: ($) => choice($._type_atom, $.closure_type, $.function_type),

    // The types that can be the parameter of `A -> B` without parentheses.
    _type_atom: ($) =>
      choice(
        $.type,
        $.self_type,
        $.view_type,
        $.dyn_type,
        $.tuple_type,
        $.slice_type,
        $.array_type,
        $.splice,
      ),

    type: ($) =>
      prec.right(seq(field('name', $._scoped_name), optional(field('type_arguments', $.type_arguments)))),

    type_arguments: ($) =>
      seq('<', commaSep1(choice($._type, $.number)), $._close_angle),

    // Closes one list of `Vec<Vec<u8>>`: it is preferred to `>>`.
    _close_angle: (_) => alias(token(prec(1, '>')), '>'),

    // `view A -> B` takes a `view A`.
    view_type: ($) =>
      prec.right(1,
        seq('view', choice($._type_atom, $.function_type, alias($._explicit_closure_type, $.closure_type))),
      ),

    dyn_type: ($) => prec(1, seq('dyn', choice($.type, $.self_type))),

    tuple_type: ($) => seq('(', list($._type_input), ')'),

    slice_type: ($) => seq('[', field('element', $._type), ']'),

    array_type: ($) => seq('[', field('element', $._type), ';', field('length', $._expression), ']'),

    closure_type: ($) =>
      choice(
        $._explicit_closure_type,
        prec.right(1, seq(field('parameters', $._type_atom), $._arrow, $._closure_result)),
      ),

    _explicit_closure_type: ($) =>
      prec.right(
        choice(
          seq(field('parameters', $.type_inputs), $._arrow, $._closure_result),
          seq(
            field('parameters', alias($._pipe_type_inputs, $.type_inputs)),
            optional(choice(seq($._arrow, $._closure_result), $._closure_clauses)),
          ),
        ),
      ),

    _closure_result: ($) => prec.right(seq(field('return_type', $._type), optional($._closure_clauses))),

    _closure_clauses: ($) =>
      prec.right(
        choice(
          seq(
            alias($._closure_from_clause, $.from_clause),
            optional(alias($._closure_fails_clause, $.fails_clause)),
          ),
          alias($._closure_fails_clause, $.fails_clause),
        ),
      ),

    _closure_from_clause: ($) => seq('from', $._braced_names),
    _closure_fails_clause: ($) => seq('fails', $._type_name),

    function_type: ($) =>
      prec.right(seq('fn', field('parameters', $.type_inputs), optional(seq($._arrow, field('return_type', $._type))))),

    type_inputs: ($) => prec(1, seq('(', list($._type_input), ')')),

    _pipe_type_inputs: ($) => choice('||', seq('|', $._type_input, repeat(seq(',', $._type_input)), '|')),

    _type_input: ($) => seq(optional($._binder), $._type),

    // Statements
    // ----------

    block: ($) => seq('{', repeat($._statement), '}'),

    _statement: ($) =>
      choice(
        $.let_statement,
        $.defer_statement,
        seq($._expression, optional(';')),
        seq($.splice_list, optional(';')),
      ),

    let_statement: ($) =>
      prec.right(
        seq(
          'let',
          optional('assert'),
          field('pattern', $._pattern),
          optional(seq(':', field('type', $._type))),
          '=',
          field('value', $._expression),
          optional(seq('else', field('else', $.block))),
          optional(';'),
        ),
      ),

    defer_statement: ($) =>
      prec(1, seq(choice('defer', 'errdefer'), field('action', $._expression), optional(';'))),

    // Expressions
    // -----------

    ...expressions(false),
    ...expressions(true),

    // `->` and `-=`, which have to win over a `sameLine('-')`.
    _arrow: (_) => alias(token(prec(LEX.sameLine, '->')), '->'),
    _minus_assign: (_) => alias(token(prec(LEX.sameLine, '-=')), '-='),

    // `??`, the same for `sameLine('?')`.
    _coalesce: (_) => alias(token(prec(LEX.sameLine, '??')), '??'),

    _index: (_) => token.immediate(/[0-9]+/),

    _open_range: ($) =>
      choice(
        seq(field('start', $._expression), field('operator', sameLine('..', 2))),
        prec.right(
          seq(field('operator', choice('..', '..=')), optional(field('end', $._expression))),
        ),
      ),

    _negative_number: ($) => prec(PREC.unary + 1, seq(field('operator', prefixMinus), field('operand', $.number))),

    arguments: ($) => seq(sameLine('('), list(choice($.argument, $.splice_list)), ')'),

    argument: ($) =>
      choice(
        field('value', $._expression),
        prec(PREC.postfix, seq($._binder, field('value', $._expression))),
        seq(field('label', $._name), ':', field('value', $._expression)),
      ),

    _trailing_block: ($) =>
      choice(alias($._same_line_block, $.block), alias($._trailing_block_closure, $.block_closure)),

    _same_line_block: ($) => seq(sameLine('{'), repeat($._statement), '}'),

    _trailing_block_closure: ($) => seq(sameLine('{'), $._block_closure_rest),

    // `f(x) |a: u8| a + 1`: the first parameter needs a type here.
    _call_with_closure: ($) =>
      prec(
        PREC.postfix,
        seq(
          field('function', choice($._postfix, $.generic_expression)),
          field('arguments', $.arguments),
          field('trailing', alias($._trailing_closure, $.closure)),
        ),
      ),

    _trailing_closure: ($) =>
      prec.right(
        PREC.prefix,
        seq(
          field('parameters', alias($._typed_closure_parameters, $.closure_parameters)),
          optional(seq($._arrow, field('return_type', $._type))),
          field('body', $._expression),
        ),
      ),

    _typed_closure_parameters: ($) =>
      seq('|', alias($._typed_closure_parameter, $.closure_parameter), optional(','), list($.closure_parameter), '|'),

    _typed_closure_parameter: ($) =>
      seq(optional($._binder), field('name', choice($._name, $.wildcard)), ':', field('type', $._type)),

    closure_parameters: ($) => choice('||', seq('|', list($.closure_parameter), '|')),

    closure_parameter: ($) =>
      seq(
        optional($._binder),
        field('name', choice($._name, $.wildcard)),
        optional(seq(':', field('type', $._type))),
      ),

    // `{ x, y => x + y }` or `{ (x: u8) -> u8 => x + 1 }`
    block_closure: ($) => seq('{', $._block_closure_rest),

    _block_closure_rest: ($) =>
      seq(
        optional(
          choice(
            field('parameters', alias($._bare_closure_parameters, $.closure_parameters)),
            seq(
              field('parameters', alias($._paren_closure_parameters, $.closure_parameters)),
              $._arrow,
              field('return_type', $._type),
            ),
          ),
        ),
        '=>',
        repeat($._statement),
        '}',
      ),

    _bare_closure_parameters: ($) =>
      seq($.closure_parameter, repeat(seq(',', $.closure_parameter)), optional(',')),

    _paren_closure_parameters: ($) => seq('(', optional($._bare_closure_parameters), ')'),

    struct_expression: ($) =>
      seq(
        field('type', choice($._callee, $.generic_expression, alias('.', $.inferred_type))),
        field('fields', $.field_initializers),
      ),

    field_initializers: ($) =>
      seq(sameLine('{'), list(choice($.field_initializer, $.base)), '}'),

    field_initializer: ($) =>
      choice(field('name', $._name), seq(field('name', $._name), ':', field('value', $._expression))),

    // `..old` takes the other fields from `old`. In a quote it can also be a list
    // of fields.
    base: ($) => seq('..', $._expression),

    tagged_string: ($) =>
      seq(field('tag', $._callee), field('string', alias($._tagged_string_literal, $.string))),

    implicit_variant: ($) => prec.right(seq('.', field('name', $._member))),

    parenthesized_expression: ($) => seq('(', $._expression, ')'),

    // `return(x)`
    _attached_parentheses: ($) => seq(sameLine('('), $._expression, ')'),

    tuple_expression: ($) => seq('(', $._expression, ',', list($._expression), ')'),

    unit: (_) => seq('(', ')'),

    list: ($) => seq('[', list(choice($._expression, $.splice_list)), ']'),

    repeat_list: ($) => seq('[', field('value', $._expression), ';', field('length', $._expression), ']'),

    comprehension: ($) =>
      prec(1, seq(
        '[',
        field('value', $._expression),
        'for',
        field('pattern', $._pattern),
        optional(seq(':', field('type', $._type))),
        'in',
        field('iterable', $._expression),
        optional(seq('if', field('condition', $._expression))),
        ']',
      )),

    if_expression: ($) =>
      prec.right(
        seq(
          'if',
          field('condition', $._head_expression),
          field('consequence', $.block),
          optional(seq('else', field('alternative', choice($.if_expression, $.block)))),
        ),
      ),

    match_expression: ($) => seq('match', field('value', $._head_expression), field('body', $.match_body)),

    match_body: ($) => seq('{', repeat(seq(choice($.match_arm, $.splice_list), optional(','))), '}'),

    match_arm: ($) =>
      seq(
        field('pattern', $._pattern),
        optional(seq('if', field('guard', $._expression))),
        '=>',
        field('value', choice($._expression, $.pass_on)),
      ),

    // In a `catch`, `_ => ?` passes on the other failures.
    pass_on: (_) => '?',

    for_expression: ($) =>
      prec.right(
        seq(
          'for',
          field('pattern', $._pattern),
          optional(seq(':', field('type', $._type))),
          'in',
          optional($._binder),
          field('iterable', $._head_expression),
          field('body', $.block),
          optional(seq('else', field('else', $.block))),
        ),
      ),

    while_expression: ($) =>
      seq('while', field('condition', $._head_expression), field('body', $.block)),

    loop_expression: ($) =>
      seq('loop', optional(field('state', $.loop_state)), field('body', $.block)),

    loop_state: ($) => seq('(', list($.loop_variable), ')'),

    loop_variable: ($) =>
      seq(
        field('name', $._name),
        optional(seq(':', field('type', $._type))),
        '=',
        field('value', $._expression),
      ),

    continue_expression: ($) => prec.right(seq('continue', optional(field('arguments', $.arguments)))),

    provide_expression: ($) => seq('provide', field('layers', $.provided), field('body', $.block)),

    provided: ($) => seq('{', list($.argument), '}'),

    // `try { .. } catch { .. }.name` is a member of the whole.
    _try_block: ($) =>
      prec.right(
        PREC.postfix,
        seq('try', field('value', $.block), optional(seq('catch', field('body', $.match_body)))),
      ),

    scope_expression: ($) => prec(1, seq('scope', field('body', alias($._same_line_block, $.block)))),

    fork_expression: ($) => prec(1, seq('fork', field('body', alias($._same_line_block, $.block)))),

    all_expression: ($) => prec(1, seq('all', $._concurrent_arms)),

    race_expression: ($) => prec(1, seq(choice('race', 'race_ok'), $._concurrent_arms)),

    _concurrent_arms: ($) => seq(sameLine('{'), list(field('arm', $._expression)), '}'),

    // Macros
    // ------

    quote_expression: ($) => prec(1, seq('quote', field('body', alias($._same_line_block, $.block)))),

    // `$name` or `$(expression)`: a part of a template that is filled in.
    splice: ($) => prec.right(seq('$', choice($._name, seq(choice('(', sameLine('(')), $._expression, ')')))),

    splice_list: ($) => seq('..', $.splice),

    // A hole that the compiler reports the type of.
    hole: ($) => seq(alias(/\?[0-9]+/, $.hole_name), ':', field('type', $._type)),

    // Patterns
    // --------

    _pattern: ($) => choice($._simple_pattern, $.struct_pattern, $.or_pattern),

    or_pattern: ($) => prec.left(PREC.unary, seq($._pattern, '|', $._pattern)),

    // Before a body, `is Some { .. }` can be a pattern with fields or not.
    _head_pattern: ($) =>
      choice($._simple_pattern, $.struct_pattern, alias($._head_or_pattern, $.or_pattern)),

    _head_or_pattern: ($) => prec.left(PREC.unary, seq($._head_pattern, '|', $._head_pattern)),

    _simple_pattern: ($) =>
      choice(
        $._pattern_path,
        $.wildcard,
        $._literal,
        alias($._negative_number, $.unary_expression),
        alias($._unit_pattern, $.unit),
        $.tuple_pattern,
        $.variant_pattern,
      ),

    _pattern_path: ($) => choice($._scoped_name, $.implicit_variant, $.self_type, $._scoped_self, $.splice, $._scoped_splice),

    _scoped_self: ($) => alias($._scoped_self_name, $.scoped_identifier),
    _scoped_self_name: ($) =>
      prec(1, seq(field('path', $.self_type), sameLine('.'), field('name', $._member))),
    _scoped_splice: ($) => alias($._scoped_splice_name, $.scoped_identifier),
    _scoped_splice_name: ($) =>
      prec(1, seq(field('path', $.splice), sameLine('.'), field('name', choice($._member, $.splice)))),

    _unit_pattern: (_) => seq('(', ')'),

    tuple_pattern: ($) => seq('(', repeat1(seq($._pattern, optional(','))), ')'),

    // `.Some(x)`
    variant_pattern: ($) =>
      prec(1, seq(field('name', $._pattern_path), sameLine('('), list($._pattern), ')')),

    // `.Rect { width, height: h, .. }`
    struct_pattern: ($) => prec.dynamic(1, seq(field('name', $._pattern_path), field('fields', $.field_patterns))),

    field_patterns: ($) => seq('{', list(choice($.field_pattern, $.rest_pattern)), '}'),

    field_pattern: ($) =>
      choice(field('name', $._name), seq(field('name', $._name), ':', field('pattern', $._pattern))),

    rest_pattern: (_) => '..',

    // Literals
    // --------

    _literal: ($) =>
      choice($.number, $.string, $.raw_string, $.byte_string, $.c_string, $.character, $.boolean),

    boolean: (_) => choice('true', 'false'),

    number: (_) => {
      const digits = /[0-9][0-9_]*/;
      const exponent = seq(/[eE][+-]?/, digits);
      // Any suffix is read as part of the number, as in the compiler.
      const suffix = /[a-zA-Z_][a-zA-Z0-9_]*/;
      return token(
        choice(
          /0[xXoObB][0-9a-zA-Z_]+/,
          seq(digits, optional(seq('.', digits)), optional(exponent), optional(suffix)),
        ),
      );
    },

    string: ($) =>
      choice(
        seq('"', repeat($._string_part), token.immediate(prec(LEX.string, '"'))),
        seq(token(prec(LEX.sameLine, '"""')), $._block_string_rest),
      ),

    _tagged_string_literal: ($) =>
      choice(
        seq(sameLine('"'), repeat($._string_part), token.immediate(prec(LEX.string, '"'))),
        seq(sameLine('"""'), $._block_string_rest),
      ),

    _block_string_rest: ($) =>
      seq(
        repeat(
          choice($._string_part, alias(token.immediate(prec(LEX.string, /""?/)), $.string_content)),
        ),
        token.immediate(prec(LEX.string, '"""')),
      ),

    _string_part: ($) =>
      choice(
        $.string_content,
        alias($._dollar, $.string_content),
        $.escape_sequence,
        $.interpolation,
      ),

    string_content: (_) => token.immediate(prec(LEX.string, /[^"\\$]+/)),

    // `$$` is a dollar sign.
    escape_sequence: (_) =>
      token.immediate(
        prec(LEX.string, choice(/\\[^xu\r\n]/, /\\x[0-9a-fA-F]{2}/, /\\u\{\+?[0-9a-fA-F]+\}/, '$$')),
      ),

    interpolation: ($) =>
      choice(
        seq(alias($._dollar, '$'), alias($._interpolation_name, $.identifier)),
        seq(token.immediate(prec(LEX.string, '${')), $._expression, '}'),
      ),

    _dollar: (_) => token.immediate(prec(LEX.string, '$')),
    _interpolation_name: (_) => token.immediate(prec(LEX.string + 1, /[A-Za-z_][A-Za-z0-9_]*/)),

    raw_string: (_) => token(choice(...Array.from({ length: MAX_RAW_HASHES + 1 }, (_, n) => rawString(n)))),

    byte_string: ($) =>
      seq('b"', repeat(choice(alias($._byte_content, $.string_content), $.escape_sequence)), token.immediate(prec(LEX.string, '"'))),

    c_string: ($) =>
      seq('c"', repeat(choice(alias($._byte_content, $.string_content), $.escape_sequence)), token.immediate(prec(LEX.string, '"'))),

    _byte_content: (_) => token.immediate(prec(LEX.string, /[^"\\]+/)),

    character: ($) =>
      seq(
        "'",
        choice(token.immediate(prec(LEX.string, /[^'\\\r\n]/)), $.escape_sequence),
        token.immediate("'"),
      ),
  },
});
