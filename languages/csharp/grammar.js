/**
 * @file C# grammar for tree-sitter
 * @license MIT
 *
 * C# 14, following the C# language specification and the Roslyn parser.
 * Every token is regular, so there is no external scanner:
 *
 * - Interpolated and raw strings are a run of immediate tokens, so comments
 *   and whitespace inside them are never skipped. Raw strings take three to
 *   six quotes, and raw interpolated strings one to three `$`.
 * - `>>` and `>>>` are a `>` followed by immediate `>` tokens, so
 *   `List<List<int>>` closes two type argument lists.
 * - Preprocessor directives are one-line extras.
 *
 * C# is not LR(1): a name can start a type or an expression (`A<B> c` against
 * `a < b`, `A[] b` against `a[i]`, `(A) b` against `(a) - b`, `A? b` against
 * `a ? b : c`). Those spots are declared conflicts and the GLR parser keeps
 * both readings until one fails. When both succeed, dynamic precedence picks
 * what Roslyn picks: a declaration over an expression statement, a cast when
 * what follows cannot go on after `(a)`, a generic name over a comparison.
 *
 * Contextual keywords (`from`, `record`, `file`, ...) are lexed as keywords
 * wherever one is possible, so names go through `_identifier`, which takes them
 * too and aliases them back to `identifier`.
 */

/// <reference types="tree-sitter-cli/dsl" />
// @ts-check

const PREC = {
  lambda: -1,
  assignment: 1,
  conditional: 2,
  coalesce: 3,
  or: 4,
  and: 5,
  bit_or: 6,
  bit_xor: 7,
  bit_and: 8,
  equality: 9,
  relational: 10,
  shift: 11,
  additive: 12,
  multiplicative: 13,
  switch: 14,
  range: 15,
  unary: 16,
  cast: 17,
  postfix: 18,
  primary: 19,
};

// Dynamic precedences: how much a reading is preferred when the GLR parser
// finishes with more than one.
const DYN = {
  // A declaration over an expression statement.
  declaration: 1,
  // `(a)(b)`, `(a)b`: a cast. An operand that starts with `+ - & * ++ --` or
  // `[` cancels it, so `(a) - b` is a subtraction and `(a)[0]` an index.
  cast: 1,
  prefix_after_cast: -2,
};

const MODIFIERS = [
  'abstract', 'async', 'const', 'extern', 'file', 'fixed', 'internal', 'new',
  'override', 'partial', 'private', 'protected', 'public', 'readonly',
  'required', 'sealed', 'static', 'unsafe', 'virtual', 'volatile', 'ref',
  'scoped',
  // C# 15: closed classes, and members marked safe.
  'closed', 'safe',
];

const PREDEFINED_TYPES = [
  'bool', 'byte', 'char', 'decimal', 'double', 'float', 'int', 'long',
  'object', 'sbyte', 'short', 'string', 'uint', 'ulong', 'ushort', 'void',
];

// Digits with the underscores C# allows between them.
const dec = /[0-9]([0-9_]*[0-9])?/;
const hex = /[0-9a-fA-F_]*[0-9a-fA-F]/;
const bin = /[01_]*[01]/;

module.exports = grammar({
  name: 'csharp',

  extras: $ => [/[\s\uFEFF\p{Zs}]/, $.comment, $.preprocessor_directive],

  word: $ => $.identifier,

  supertypes: $ => [
    $._expression,
    $._statement,
    $._type,
    $._pattern,
    $._literal,
    $._declaration,
  ],

  inline: $ => [
    $._type_identifier,
    $._identifier,
    $._var,
    $._name,
    $._function_body,
    $._variable_initializer,
  ],

  // Each with an input where the readings part. All of them are a name that can
  // be a type or an expression, a keyword that can be a name, or a `(` or `[`
  // that can open more than one thing.
  conflicts: $ => [
    // extern • extern …
    [$.modifier, $._local_modifier],
    // unsafe • ( …
    [$._local_modifier, $.checked_expression],
    // async • ( …
    [$._local_modifier, $._expression],
    // ref • extern …
    [$.modifier, $.ref_expression],
    // ref • readonly …
    [$.modifier, $.ref_type, $.ref_expression],
    // var • ( …
    [$._name_type, $._deconstruction],
    // from • ( …
    [$._expression, $.from_clause],
    // identifier • [ …
    [$._name_type, $._expression],
    // identifier • < …
    [$.generic_type, $._expression, $.generic_name],
    // using static • global …
    [$.using_directive, $._local_modifier],
    // using identifier • . …
    [$._name_type, $.qualified_name],
    // [ name_type • ( …
    [$.attribute, $._type],
    // ( global • = …
    [$.parameter, $._expression],
    // ( readonly • global …
    [$._local_modifier, $._parameter_modifier],
    // ( ref • global …
    [$._parameter_modifier, $.ref_type, $.ref_expression],
    // ( ref • assembly …
    [$._parameter_modifier, $.ref_expression],
    // ( scoped • ( …
    [$._local_modifier, $._parameter_modifier, $._expression],
    // ( this • ( …
    [$._parameter_modifier, $.this],
    // ( identifier • , …
    [$.parameter, $._name_type, $._expression],
    // ( type • global …
    [$.parameter, $._ref_or_type, $.tuple_element],
    // ref readonly • extern …
    [$._local_modifier, $.ref_expression],
    // ref readonly • global …
    [$._local_modifier, $.ref_type, $.ref_expression],
    // ref type • ( …
    [$._ref_or_type, $.ref_type],
    // identifier type_argument_list • [ …
    [$.generic_type, $.generic_name],
    // modifier ref • readonly …
    [$.modifier, $.ref_type],
    // global :: identifier • < …
    [$._simple_name, $.generic_name],
    // using ( type • global …
    [$._ref_or_type, $.tuple_element],
    // ( type global • , …
    [$.parameter, $.tuple_element],
    // ( modifier ref • global …
    [$._parameter_modifier, $.ref_type],
    // new type sized_rank_specifier • [ …
    [$._sized_array_type],
    // delegate ( identifier • , …
    [$.parameter, $._name_type],
    // foreach ( var • ( …
    [$.foreach_statement, $._name_type, $._deconstruction],
    // expression is var • < …
    [$._name_type, $.generic_type],
    // expression is identifier • < …
    [$._name_type, $.generic_type, $._expression, $.generic_name],
    // expression is type • ; …
    [$.type_pattern, $._relational_type],
    // expression is type • ? …
    [$.nullable_type, $.type_pattern, $._relational_type],
    // expression as type • ? …
    [$.nullable_type, $._relational_type],
    // async • ( …
    [$.modifier, $.constructor_declaration],
    // new ( ref expression • , …
    [$.ref_expression, $.argument],
    // new type [ , • , …
    [$.array_rank_specifier, $._sized_rank_specifier],
    // expression switch { global • => …
    [$._expression, $._lambda_parameter],
    // expression switch { identifier • => …
    [$._name_type, $._expression, $._lambda_parameter],
    // expression is [ ] • ; …
    [$.list_pattern, $.collection_expression],
    // expression is ( global • : …
    [$._expression, $._tuple_argument],
    // expression is ( type • global …
    [$.parameter, $._ref_or_type, $.tuple_element, $.declaration_pattern],
    // expression is ( type • , …
    [$.tuple_element, $.type_pattern],
    // expression is ( pattern • ) …
    [$.subpattern, $.parenthesized_pattern],
    // expression is ( deconstruction • , …
    [$.declaration_pattern, $._declaration_expression],
    // expression is not type • ? …
    [$.nullable_type, $.type_pattern],
    // event type • global …
    [$.event_declaration, $._ref_or_type],
    // expression switch { ( ) • => …
    [$.parameter_list, $.positional_pattern_clause],
    // expression is ( type global • , …
    [$.parameter, $.tuple_element, $.declaration_pattern],
    // expression is ( type global • ) …
    [$.parameter, $.declaration_pattern],
    // from_clause where expression is type • from …
    [$.declaration_pattern, $.type_pattern, $._relational_type],
    // extension ( ) • { …
    [$._unnamed_parameter_list, $.parameter_list],
    // extension ( parameter • , …
    [$._unnamed_parameter_list, $._parameter],
    // ref_or_type name_type . • identi
    [$.explicit_interface_specifier, $.qualified_type],
    // from_clause where expression is not type • from …
    [$.declaration_pattern, $.type_pattern],
    // ref_or_type identifier < identifie
    [$.type_parameter, $._name_type],
  ],

  rules: {
    // *** Compilation units ***
    //
    // Top-level statements, namespaces, types and directives may come in any
    // order; the order C# requires is not checked.

    compilation_unit: $ => repeat($._top_level_item),

    _top_level_item: $ => choice(
      $.extern_alias_directive,
      $.using_directive,
      alias($._global_attribute_list, $.attribute_list),
      $.namespace_declaration,
      $.file_scoped_namespace_declaration,
      $._type_declaration,
      $._statement,
    ),

    extern_alias_directive: $ => seq('extern', 'alias', field('name', $.identifier), ';'),

    using_directive: $ => seq(
      optional('global'),
      'using',
      choice(
        seq('static', optional('unsafe'), field('name', $._type)),
        seq(optional('unsafe'), field('alias', $.identifier), '=', field('name', $._type)),
        field('name', $._name),
      ),
      ';',
    ),

    namespace_declaration: $ => prec.right(seq(
      'namespace',
      field('name', $._name),
      field('body', $.declaration_list),
      optional(';'),
    )),

    file_scoped_namespace_declaration: $ => seq(
      'namespace',
      field('name', $._name),
      ';',
    ),

    // The body of a namespace or a type. Members, nested types, namespaces
    // and using directives are all accepted in either.
    declaration_list: $ => seq(
      '{',
      repeat(choice(
        $.extern_alias_directive,
        $.using_directive,
        $._declaration,
      )),
      '}',
    ),

    // *** Attributes ***

    // `[assembly: A]`, which stands alone.
    _global_attribute_list: $ => prec.dynamic(1, seq(
      '[',
      field('target', alias(choice('assembly', 'module'), $.identifier)),
      ':',
      commaSep1($.attribute),
      optional(','),
      ']',
    )),

    attribute_list: $ => seq(
      '[',
      optional(seq(field('target', choice($.identifier, 'return', 'event')), ':')),
      commaSep1($.attribute),
      optional(','),
      ']',
    ),

    attribute: $ => seq(
      field('name', $._name_type),
      optional(field('arguments', $.attribute_argument_list)),
    ),

    attribute_argument_list: $ => seq('(', commaSep($.attribute_argument), ')'),

    // `Name = value` is an assignment expression.
    attribute_argument: $ => seq(
      optional(seq(field('name', $.identifier), ':')),
      field('value', $._expression),
    ),

    modifier: _ => choice(...MODIFIERS),

    // Modifiers in a statement or a lambda.
    _local_modifier: _ => choice('async', 'const', 'extern', 'scoped', 'static', 'unsafe', 'readonly'),

    // *** Type declarations ***

    _declaration: $ => choice(
      $._type_declaration,
      $.namespace_declaration,
      $.file_scoped_namespace_declaration,
      $.field_declaration,
      $.event_field_declaration,
      $.event_declaration,
      $.method_declaration,
      $.constructor_declaration,
      $.destructor_declaration,
      $.property_declaration,
      $.indexer_declaration,
      $.operator_declaration,
      $.conversion_operator_declaration,
      $.extension_declaration,
      $.empty_declaration,
    ),

    empty_declaration: _ => ';',

    _type_declaration: $ => choice(
      $.class_declaration,
      $.struct_declaration,
      $.interface_declaration,
      $.record_declaration,
      $.union_declaration,
      $.enum_declaration,
      $.delegate_declaration,
    ),

    class_declaration: $ => typeDeclaration($, 'class'),
    struct_declaration: $ => typeDeclaration($, 'struct'),
    interface_declaration: $ => typeDeclaration($, 'interface'),
    record_declaration: $ => typeDeclaration($, seq('record', optional(choice('class', 'struct')))),
    // C# 15: `union Pet(Cat, Dog);`
    union_declaration: $ => typeDeclaration($, 'union', alias($._unnamed_parameter_list, $.parameter_list)),

    enum_declaration: $ => prec.right(seq(
      repeat($.attribute_list),
      repeat($.modifier),
      'enum',
      field('name', $.identifier),
      optional(field('bases', $.base_list)),
      choice(seq(field('body', $.enum_member_declaration_list), optional(';')), ';'),
    )),

    enum_member_declaration_list: $ => seq(
      '{',
      commaSep($.enum_member_declaration),
      optional(','),
      '}',
    ),

    enum_member_declaration: $ => seq(
      repeat($.attribute_list),
      field('name', $.identifier),
      optional(seq('=', field('value', $._expression))),
    ),

    delegate_declaration: $ => seq(
      repeat($.attribute_list),
      repeat($.modifier),
      'delegate',
      field('type', $._ref_or_type),
      field('name', $.identifier),
      optional(field('type_parameters', $.type_parameter_list)),
      field('parameters', $.parameter_list),
      repeat($.type_parameter_constraints_clause),
      ';',
    ),

    // C# 14: `extension<T>(IEnumerable<T> source) where T : … { members }`.
    extension_declaration: $ => seq(
      repeat($.attribute_list),
      repeat($.modifier),
      'extension',
      optional(field('type_parameters', $.type_parameter_list)),
      field('parameters', alias($._unnamed_parameter_list, $.parameter_list)),
      repeat($.type_parameter_constraints_clause),
      field('body', $.declaration_list),
    ),

    // The receiver of an extension block and the cases of a union may be a
    // type alone.
    _unnamed_parameter_list: $ => seq(
      '(',
      commaSep(choice($.parameter, alias($._unnamed_parameter, $.parameter))),
      ')',
    ),

    _unnamed_parameter: $ => prec.dynamic(1, seq(
      repeat($.attribute_list),
      repeat(field('modifier', alias($._parameter_modifier, $.modifier))),
      field('type', $._type),
    )),

    // `: Base(args), IFoo, IBar<T>`. Arguments are a primary constructor's
    // call to the base constructor.
    base_list: $ => seq(':', commaSep1(choice(
      $._type,
      $.primary_constructor_base_type,
    ))),

    primary_constructor_base_type: $ => seq(
      field('type', $._type),
      field('arguments', $.argument_list),
    ),

    type_parameter_list: $ => seq('<', commaSep1($.type_parameter), '>'),

    type_parameter: $ => seq(
      repeat($.attribute_list),
      optional(field('variance', choice('in', 'out'))),
      field('name', $.identifier),
    ),

    type_parameter_constraints_clause: $ => seq(
      'where',
      field('target', $.identifier),
      ':',
      commaSep1($.type_parameter_constraint),
    ),

    type_parameter_constraint: $ => choice(
      seq('class', optional('?')),
      'struct',
      'unmanaged',
      'notnull',
      'default',
      $.constructor_constraint,
      seq('allows', 'ref', 'struct'),
      field('type', $._type),
    ),

    constructor_constraint: _ => seq('new', '(', ')'),

    // *** Members ***

    field_declaration: $ => seq(
      repeat($.attribute_list),
      repeat($.modifier),
      $.variable_declaration,
      ';',
    ),

    event_field_declaration: $ => seq(
      repeat($.attribute_list),
      repeat($.modifier),
      'event',
      $.variable_declaration,
      ';',
    ),

    event_declaration: $ => seq(
      repeat($.attribute_list),
      repeat($.modifier),
      'event',
      field('type', $._type),
      optional(field('interface', $.explicit_interface_specifier)),
      field('name', $._identifier),
      field('accessors', $.accessor_list),
    ),

    method_declaration: $ => seq(
      repeat($.attribute_list),
      repeat($.modifier),
      field('returns', $._ref_or_type),
      optional(field('interface', $.explicit_interface_specifier)),
      field('name', $._identifier),
      optional(field('type_parameters', $.type_parameter_list)),
      field('parameters', $.parameter_list),
      repeat($.type_parameter_constraints_clause),
      $._function_body,
    ),

    constructor_declaration: $ => seq(
      repeat($.attribute_list),
      repeat($.modifier),
      field('name', $._identifier),
      field('parameters', $.parameter_list),
      optional(field('initializer', $.constructor_initializer)),
      $._function_body,
    ),

    constructor_initializer: $ => seq(
      ':',
      choice($.base, $.this),
      field('arguments', $.argument_list),
    ),

    destructor_declaration: $ => seq(
      repeat($.attribute_list),
      repeat($.modifier),
      '~',
      field('name', $.identifier),
      field('parameters', $.parameter_list),
      $._function_body,
    ),

    property_declaration: $ => seq(
      repeat($.attribute_list),
      repeat($.modifier),
      field('type', $._ref_or_type),
      optional(field('interface', $.explicit_interface_specifier)),
      field('name', $._identifier),
      choice(
        seq(
          field('accessors', $.accessor_list),
          optional(seq('=', field('value', $._variable_initializer), ';')),
        ),
        seq(field('value', $.arrow_expression_clause), ';'),
      ),
    ),

    indexer_declaration: $ => seq(
      repeat($.attribute_list),
      repeat($.modifier),
      field('type', $._ref_or_type),
      optional(field('interface', $.explicit_interface_specifier)),
      $.this,
      field('parameters', $.bracketed_parameter_list),
      choice(
        field('accessors', $.accessor_list),
        seq(field('value', $.arrow_expression_clause), ';'),
      ),
    ),

    accessor_list: $ => seq('{', repeat($.accessor_declaration), '}'),

    accessor_declaration: $ => seq(
      repeat($.attribute_list),
      repeat($.modifier),
      field('name', choice('get', 'set', 'init', 'add', 'remove')),
      $._function_body,
    ),

    operator_declaration: $ => seq(
      repeat($.attribute_list),
      repeat($.modifier),
      field('type', $._ref_or_type),
      optional(field('interface', $.explicit_interface_specifier)),
      'operator',
      optional('checked'),
      field('operator', choice(
        '+', '-', '!', '~', '++', '--', '*', '/', '%', '^', '|', '&', '<<',
        $._right_shift, $._unsigned_right_shift,
        '==', '!=', '>', '<', '>=', '<=', 'true', 'false',
        // C# 14 compound assignment operators.
        '+=', '-=', '*=', '/=', '%=', '&=', '|=', '^=', '<<=',
        '>>=', '>>>=',
      )),
      field('parameters', $.parameter_list),
      $._function_body,
    ),

    conversion_operator_declaration: $ => seq(
      repeat($.attribute_list),
      repeat($.modifier),
      choice('implicit', 'explicit'),
      optional(field('interface', $.explicit_interface_specifier)),
      'operator',
      optional('checked'),
      field('type', $._type),
      field('parameters', $.parameter_list),
      $._function_body,
    ),

    // `IFoo<T>.` before an explicitly implemented member's name.
    // The precedence of `qualified_type`: whether a name goes on after the
    // `.` is only known later.
    explicit_interface_specifier: $ => prec.dynamic(1, prec(1, seq($._name_type, '.'))),

    _function_body: $ => choice(
      field('body', $.block),
      seq(field('body', $.arrow_expression_clause), ';'),
      ';',
    ),

    arrow_expression_clause: $ => seq('=>', $._expression),

    parameter_list: $ => seq('(', commaSep($._parameter), ')'),

    bracketed_parameter_list: $ => seq('[', commaSep1($._parameter), ']'),

    _parameter: $ => choice($.parameter, $.arglist),

    // The type is optional for lambda parameters.
    parameter: $ => seq(
      repeat($.attribute_list),
      repeat(field('modifier', alias($._parameter_modifier, $.modifier))),
      optional(field('type', $._type)),
      field('name', $._identifier),
      optional(seq('=', field('default', $._expression))),
    ),

    _parameter_modifier: _ => choice('ref', 'out', 'in', 'this', 'params', 'scoped', 'readonly'),

    arglist: _ => '__arglist',

    // *** Statements ***

    _statement: $ => choice(
      $.block,
      $.break_statement,
      $.checked_statement,
      $.continue_statement,
      $.do_statement,
      $.empty_statement,
      $.expression_statement,
      $.fixed_statement,
      $.for_statement,
      $.foreach_statement,
      $.goto_statement,
      $.if_statement,
      $.labeled_statement,
      $.local_declaration_statement,
      $.local_function_statement,
      $.lock_statement,
      $.return_statement,
      $.switch_statement,
      $.throw_statement,
      $.try_statement,
      $.unsafe_statement,
      $.using_statement,
      $.while_statement,
      $.yield_statement,
    ),

    block: $ => seq('{', repeat($._statement), '}'),

    empty_statement: _ => ';',

    break_statement: _ => seq('break', ';'),

    continue_statement: _ => seq('continue', ';'),

    checked_statement: $ => seq(choice('checked', 'unchecked'), $.block),

    unsafe_statement: $ => seq('unsafe', $.block),

    do_statement: $ => seq(
      'do',
      field('body', $._statement),
      'while',
      '(',
      field('condition', $._expression),
      ')',
      ';',
    ),

    // Roslyn only allows assignments, calls, increments, `await` and object
    // creation here. Any expression is accepted, which keeps half-written
    // code in one piece; declarations win when both readings parse.
    expression_statement: $ => seq($._expression, ';'),

    fixed_statement: $ => seq(
      'fixed',
      '(',
      $.variable_declaration,
      ')',
      field('body', $._statement),
    ),

    for_statement: $ => seq(
      'for',
      '(',
      optional(field('initializer', choice(
        $.variable_declaration,
        commaSep1($._expression),
      ))),
      ';',
      optional(field('condition', $._expression)),
      ';',
      commaSep(field('update', $._expression)),
      ')',
      field('body', $._statement),
    ),

    // `foreach (var x in xs)`, `foreach (var (a, b) in xs)` and
    // `foreach ((a, b) in xs)`.
    foreach_statement: $ => seq(
      optional('await'),
      'foreach',
      '(',
      choice(
        prec.dynamic(DYN.declaration, seq(
          field('type', $._ref_or_type),
          field('left', $._identifier),
        )),
        seq(field('type', $._var), field('left', $.parenthesized_variable_designation)),
        field('left', $._expression),
      ),
      'in',
      field('right', $._expression),
      ')',
      field('body', $._statement),
    ),

    goto_statement: $ => seq(
      'goto',
      choice(
        field('label', $.identifier),
        seq('case', field('value', $._expression)),
        'default',
      ),
      ';',
    ),

    if_statement: $ => prec.right(seq(
      'if',
      '(',
      field('condition', $._expression),
      ')',
      field('consequence', $._statement),
      optional(seq('else', field('alternative', $._statement))),
    )),

    labeled_statement: $ => seq(field('label', $.identifier), ':', $._statement),

    // `using var x = …;`, `const int X = 1;`, `ref int r = ref a[0];`
    local_declaration_statement: $ => prec.dynamic(DYN.declaration, seq(
      optional(seq(optional('await'), 'using')),
      repeat(alias($._local_modifier, $.modifier)),
      $.variable_declaration,
      ';',
    )),

    local_function_statement: $ => seq(
      repeat($.attribute_list),
      repeat(alias($._local_modifier, $.modifier)),
      field('returns', $._ref_or_type),
      field('name', $._identifier),
      optional(field('type_parameters', $.type_parameter_list)),
      field('parameters', $.parameter_list),
      repeat($.type_parameter_constraints_clause),
      $._function_body,
    ),

    lock_statement: $ => seq(
      'lock',
      '(',
      field('value', $._expression),
      ')',
      field('body', $._statement),
    ),

    return_statement: $ => seq('return', optional($._expression), ';'),

    switch_statement: $ => seq(
      'switch',
      choice(
        seq('(', field('value', $._expression), ')'),
        field('value', $.tuple_expression),
      ),
      field('body', $.switch_body),
    ),

    switch_body: $ => seq('{', repeat($.switch_section), '}'),

    switch_section: $ => prec.left(seq(
      repeat1($.switch_label),
      repeat($._statement),
    )),

    switch_label: $ => seq(
      choice(
        seq(
          'case',
          field('pattern', $._pattern),
          optional(field('guard', $.when_clause)),
        ),
        'default',
      ),
      ':',
    ),

    when_clause: $ => seq('when', $._expression),

    throw_statement: $ => seq('throw', optional($._expression), ';'),

    try_statement: $ => seq(
      'try',
      field('body', $.block),
      repeat($.catch_clause),
      optional($.finally_clause),
    ),

    catch_clause: $ => seq(
      'catch',
      optional($.catch_declaration),
      optional(field('filter', $.catch_filter_clause)),
      field('body', $.block),
    ),

    catch_declaration: $ => seq(
      '(',
      field('type', $._type),
      optional(field('name', $._identifier)),
      ')',
    ),

    catch_filter_clause: $ => seq('when', '(', $._expression, ')'),

    finally_clause: $ => seq('finally', field('body', $.block)),

    using_statement: $ => seq(
      optional('await'),
      'using',
      '(',
      choice($.variable_declaration, $._expression),
      ')',
      field('body', $._statement),
    ),

    while_statement: $ => seq(
      'while',
      '(',
      field('condition', $._expression),
      ')',
      field('body', $._statement),
    ),

    yield_statement: $ => seq(
      'yield',
      choice(seq('return', $._expression), 'break'),
      ';',
    ),

    // *** Variables ***

    variable_declaration: $ => seq(
      field('type', $._ref_or_type),
      commaSep1($.variable_declarator),
    ),

    // `buffer[16]` declares a fixed-size buffer.
    variable_declarator: $ => seq(
      field('name', $._identifier),
      optional(field('size', $.bracketed_argument_list)),
      optional(seq('=', field('value', $._variable_initializer))),
    ),

    _variable_initializer: $ => choice($._expression, $.initializer_expression),

    _variable_designation: $ => choice(
      $._identifier,
      $.parenthesized_variable_designation,
    ),

    parenthesized_variable_designation: $ => seq(
      '(',
      commaSep($._variable_designation),
      ')',
    ),

    // *** Types ***
    //
    // A `.`, `[` or `*` after a type always goes on with it: `x is A.B` never
    // ends at `A`. So these types are above 0, as is `recursive_pattern`.

    _type: $ => choice(
      $.predefined_type,
      $._name_type,
      $.nullable_type,
      $.array_type,
      $.pointer_type,
      $.function_pointer_type,
      $.tuple_type,
    ),

    // A type that can be a name: the target of `using static`, attributes,
    // base types and explicit interface specifiers.
    _name_type: $ => choice(
      $._type_identifier,
      $.generic_type,
      $.qualified_type,
      $.alias_qualified_name,
    ),

    // A return, local or field type may be `ref T` or `ref readonly T`.
    _ref_or_type: $ => choice($._type, $.ref_type),

    ref_type: $ => seq('ref', optional('readonly'), field('type', $._type)),

    predefined_type: _ => choice(...PREDEFINED_TYPES),

    _type_identifier: $ => choice(
      alias($.identifier, $.type_identifier),
      $._var,
    ),

    // A keyword only so that `var (a, b)` is not read as a call or as a type
    // with a positional pattern.
    _var: $ => alias('var', $.type_identifier),

    // Above `generic_name`, so that `x is A<B>` and `case A<B>:` are types.
    generic_type: $ => prec.dynamic(3, seq(
      field('name', $._type_identifier),
      field('type_arguments', $.type_argument_list),
    )),

    qualified_type: $ => prec(1, seq(
      field('scope', $._name_type),
      '.',
      field('name', choice($._type_identifier, $.generic_type)),
    )),

    // `global::System`, `alias::Name`. Shared by types and expressions.
    alias_qualified_name: $ => seq(
      field('alias', choice($.identifier, 'global')),
      '::',
      field('name', $._simple_name),
    ),

    // `List<int>`, and `Dictionary<,>` without arguments in `typeof`.
    type_argument_list: $ => seq(
      '<',
      choice(commaSep1($._type), repeat(',')),
      '>',
    ),

    nullable_type: $ => seq(field('type', $._type), '?'),

    // In `T?[]`, `?[` is one token, as in `a?[i]`, so the `?` is part of the
    // rank.
    array_type: $ => prec(1, seq(
      field('type', $._type),
      field('rank', $.array_rank_specifier),
    )),

    array_rank_specifier: _ => seq(choice('[', '?['), repeat(','), ']'),

    pointer_type: $ => prec(1, seq(field('type', $._type), '*')),

    // `delegate* unmanaged[Cdecl]<int, void>`
    function_pointer_type: $ => seq(
      'delegate',
      '*',
      optional($.calling_convention),
      '<',
      commaSep1($.function_pointer_parameter),
      '>',
    ),

    calling_convention: $ => choice(
      'managed',
      seq('unmanaged', optional(seq('[', commaSep1($.identifier), ']'))),
    ),

    function_pointer_parameter: $ => seq(
      repeat(alias(choice('ref', 'out', 'in', 'readonly'), $.modifier)),
      field('type', $._type),
    ),

    tuple_type: $ => seq(
      '(',
      $.tuple_element,
      repeat1(seq(',', $.tuple_element)),
      ')',
    ),

    tuple_element: $ => seq(
      field('type', $._type),
      optional(field('name', $._identifier)),
    ),

    // *** Patterns ***

    _pattern: $ => choice(
      $.constant_pattern,
      $.declaration_pattern,
      $.recursive_pattern,
      $.relational_pattern,
      $.binary_pattern,
      $.negated_pattern,
      $.parenthesized_pattern,
      $.list_pattern,
      $.type_pattern,
    ),

    // A constant (`1`, `null`, `Color.Red`); `_` is a discard. Below the
    // relational operators, so `x is 1 == y` compares the `is`.
    constant_pattern: $ => prec.left(PREC.relational, $._expression),

    // `int x`, `var (a, b)`
    declaration_pattern: $ => choice(
      prec.dynamic(1, seq(field('type', $._type), field('name', $._identifier))),
      $._deconstruction,
    ),

    // `Point(var x, 0) { Y: > 1 } p`
    recursive_pattern: $ => prec.right(1, seq(
      optional(field('type', $._type)),
      choice(
        seq(
          field('positional', $.positional_pattern_clause),
          optional(field('properties', $.property_pattern_clause)),
        ),
        field('properties', $.property_pattern_clause),
      ),
      optional(field('name', $._identifier)),
    )),

    // `(A a, _)` in a pattern is this, not a constant tuple.
    positional_pattern_clause: $ => prec.dynamic(1, seq('(', commaSep($.subpattern), ')')),

    property_pattern_clause: $ => seq(
      '{',
      commaSep($.subpattern),
      optional(','),
      '}',
    ),

    // `X: 1` in a property pattern, `x: 1` in a positional one. The name
    // may be a member path (`A.B: 1`).
    subpattern: $ => seq(
      optional(seq(field('name', $._expression), ':')),
      field('pattern', $._pattern),
    ),

    relational_pattern: $ => prec.left(PREC.relational, seq(
      field('operator', choice('<', '<=', '>', '>=')),
      field('value', $._expression),
    )),

    binary_pattern: $ => choice(
      prec.left(PREC.and, seq(
        field('left', $._pattern),
        field('operator', 'and'),
        field('right', $._pattern),
      )),
      prec.left(PREC.or, seq(
        field('left', $._pattern),
        field('operator', 'or'),
        field('right', $._pattern),
      )),
    ),

    negated_pattern: $ => prec(PREC.unary, seq('not', field('pattern', $._pattern))),

    parenthesized_pattern: $ => prec.dynamic(2, seq('(', $._pattern, ')')),

    list_pattern: $ => prec.right(seq(
      '[',
      commaSep(choice($._pattern, $.slice_pattern)),
      optional(','),
      ']',
      optional(field('name', $._identifier)),
    )),

    slice_pattern: $ => prec.right(seq(alias($._element_dots, '..'), optional($._pattern))),

    // A type alone. A name that could be a constant is read as one.
    type_pattern: $ => prec.dynamic(-1, field('type', $._type)),

    // *** Expressions ***

    _expression: $ => choice(
      $.anonymous_method_expression,
      $.anonymous_object_creation_expression,
      $.array_creation_expression,
      $.as_expression,
      $.assignment_expression,
      $.await_expression,
      $.binary_expression,
      $.cast_expression,
      $.checked_expression,
      $.collection_expression,
      $.conditional_expression,
      $.default_expression,
      $.element_access_expression,
      $.generic_name,
      $.alias_qualified_name,
      $._identifier,
      $.implicit_array_creation_expression,
      $.implicit_object_creation_expression,
      $.interpolated_string_expression,
      $.invocation_expression,
      $.is_expression,
      $.is_pattern_expression,
      $.lambda_expression,
      $._literal,
      $.member_access_expression,
      $.object_creation_expression,
      $.parenthesized_expression,
      $.postfix_unary_expression,
      $.prefix_unary_expression,
      $.query_expression,
      $.range_expression,
      $.ref_expression,
      $.sizeof_expression,
      $.stackalloc_expression,
      $.switch_expression,
      $.this,
      $.base,
      $.throw_expression,
      $.tuple_expression,
      $.typeof_expression,
      $.with_expression,
      $.makeref_expression,
    ),

    // Not inlined: in `a.F<T>()` the name is reduced on its own, before
    // member access, so both `a.F<T>` and `a.F < b` are tried.
    _simple_name: $ => choice($.identifier, $.generic_name),

    // Namespace names: `System.Collections.Generic`, `global::System`.
    _name: $ => choice($.identifier, $.qualified_name, $.alias_qualified_name),

    qualified_name: $ => seq(field('scope', $._name), '.', field('name', $.identifier)),

    generic_name: $ => prec.dynamic(1, seq(
      field('name', $.identifier),
      field('type_arguments', $.type_argument_list),
    )),

    parenthesized_expression: $ => seq('(', $._expression, ')'),

    tuple_expression: $ => seq(
      '(',
      alias($._tuple_argument, $.argument),
      repeat1(seq(',', alias($._tuple_argument, $.argument))),
      ')',
    ),

    this: _ => 'this',
    base: _ => 'base',

    assignment_expression: $ => prec.right(PREC.assignment, seq(
      field('left', choice($._expression, alias($._deconstruction, $.declaration_expression))),
      field('operator', choice(
        '=', '+=', '-=', '*=', '/=', '%=', '&=', '|=', '^=', '<<=', '??=',
        '>>=', '>>>=',
      )),
      field('right', $._variable_initializer),
    )),

    // `int x` and `var (a, b)` in arguments, tuples and deconstructions.
    declaration_expression: $ => prec.dynamic(DYN.declaration, seq(
      field('type', $._ref_or_type),
      field('name', $._identifier),
    )),

    // `var (a, b) = t;`
    _deconstruction: $ => prec.dynamic(DYN.declaration + 1, seq(
      field('type', $._var),
      field('name', $.parenthesized_variable_designation),
    )),

    binary_expression: $ => choice(
      ...[
        [PREC.or, '||'],
        [PREC.and, '&&'],
        [PREC.bit_or, '|'],
        [PREC.bit_xor, '^'],
        [PREC.bit_and, '&'],
        [PREC.equality, choice('==', '!=')],
        [PREC.relational, choice('<', '<=', '>', '>=')],
        [PREC.shift, choice(
          '<<',
          alias($._right_shift, '>>'),
          alias($._unsigned_right_shift, '>>>'),
        )],
        [PREC.additive, choice('+', '-')],
        [PREC.multiplicative, choice('*', '/', '%')],
      ].map(([p, op]) => prec.left(/** @type {number} */ (p), seq(
        field('left', $._expression),
        // @ts-ignore
        field('operator', op),
        field('right', $._expression),
      ))),
      prec.right(PREC.coalesce, seq(
        field('left', $._expression),
        field('operator', '??'),
        field('right', $._expression),
      )),
    ),

    _right_shift: _ => seq('>', token.immediate('>')),
    _unsigned_right_shift: _ => seq('>', token.immediate('>'), token.immediate('>')),

    conditional_expression: $ => prec.right(PREC.conditional, seq(
      field('condition', $._expression),
      '?',
      field('consequence', $._expression),
      ':',
      field('alternative', $._expression),
    )),

    prefix_unary_expression: $ => choice(
      prec(PREC.unary, seq(
        field('operator', choice('!', '~', '^')),
        field('operand', $._expression),
      )),
      prec.dynamic(DYN.prefix_after_cast, prec(PREC.unary, seq(
        field('operator', choice('+', '-', '&', '*', '++', '--')),
        field('operand', $._expression),
      ))),
    ),

    postfix_unary_expression: $ => prec(PREC.postfix, seq(
      field('operand', $._expression),
      field('operator', choice('++', '--', '!')),
    )),

    await_expression: $ => prec.right(PREC.unary, seq('await', $._expression)),

    // No precedence of its own: in `(ref int x) =>`, `ref` must stay open to
    // being a parameter modifier.
    ref_expression: $ => prec.dynamic(-1, seq('ref', optional('readonly'), $._expression)),

    throw_expression: $ => prec.right(PREC.lambda, seq('throw', $._expression)),

    cast_expression: $ => prec.dynamic(DYN.cast, prec.right(PREC.cast, seq(
      '(',
      field('type', $._type),
      ')',
      field('value', $._expression),
    ))),

    range_expression: $ => prec.right(PREC.range, seq(
      optional(field('start', $._expression)),
      '..',
      optional(field('end', $._expression)),
    )),

    is_expression: $ => prec.dynamic(1, prec.left(PREC.relational, seq(
      field('left', $._expression),
      'is',
      field('right', $._relational_type),
    ))),

    is_pattern_expression: $ => prec.left(PREC.relational, seq(
      field('expression', $._expression),
      'is',
      field('pattern', $._pattern),
    )),

    as_expression: $ => prec.left(PREC.relational, seq(
      field('left', $._expression),
      'as',
      field('right', $._relational_type),
    )),

    // The type after `is` or `as`. A rule of its own without the precedence of
    // the expression, so that both readings of `x is T ? a : b` are tried.
    _relational_type: $ => $._type,

    switch_expression: $ => prec.left(PREC.switch, seq(
      field('value', $._expression),
      'switch',
      '{',
      commaSep($.switch_expression_arm),
      optional(','),
      '}',
    )),

    switch_expression_arm: $ => seq(
      field('pattern', $._pattern),
      optional(field('guard', $.when_clause)),
      '=>',
      field('value', $._expression),
    ),

    with_expression: $ => prec.left(PREC.switch, seq(
      field('value', $._expression),
      'with',
      field('initializer', $.initializer_expression),
    )),

    member_access_expression: $ => prec(PREC.primary, seq(
      field('expression', choice($._expression, $.predefined_type)),
      // `a?.b` may have a line break before the `.`.
      field('operator', choice('.', alias(/\?[ \t\r\n]*\./, '?.'), '->')),
      field('name', $._simple_name),
    )),

    // `a?[i]` takes `?[` as one token, so `c ? [x] : y` needs the space.
    element_access_expression: $ => prec(PREC.primary, seq(
      field('expression', $._expression),
      field('arguments', choice(
        $.bracketed_argument_list,
        alias($._conditional_bracketed_argument_list, $.bracketed_argument_list),
      )),
    )),

    _conditional_bracketed_argument_list: $ => seq('?[', commaSep1($.argument), ']'),

    invocation_expression: $ => prec(PREC.primary, seq(
      field('function', $._expression),
      field('arguments', $.argument_list),
    )),

    argument_list: $ => seq('(', commaSep($.argument), ')'),

    bracketed_argument_list: $ => seq('[', commaSep1($.argument), ']'),

    argument: $ => seq(
      optional(seq(field('name', $._identifier), ':')),
      choice(
        $._expression,
        seq(
          field('modifier', alias(choice('ref', 'out', 'in'), $.modifier)),
          choice($._expression, $._declaration_expression),
        ),
      ),
    ),

    _tuple_argument: $ => seq(
      optional(seq(field('name', $._identifier), ':')),
      choice($._expression, $._declaration_expression),
    ),

    _declaration_expression: $ => choice(
      $.declaration_expression,
      alias($._deconstruction, $.declaration_expression),
    ),

    object_creation_expression: $ => prec.right(PREC.primary, seq(
      'new',
      field('type', $._type),
      choice(
        seq(
          field('arguments', $.argument_list),
          optional(field('initializer', $.initializer_expression)),
        ),
        field('initializer', $.initializer_expression),
      ),
    )),

    // Target-typed `new(…)`.
    implicit_object_creation_expression: $ => prec.right(PREC.primary, seq(
      'new',
      field('arguments', $.argument_list),
      optional(field('initializer', $.initializer_expression)),
    )),

    anonymous_object_creation_expression: $ => seq(
      'new',
      '{',
      commaSep($._expression),
      optional(','),
      '}',
    ),

    // `new int[n]`, `new int[] { 1 }`, `new int[2, 3][]`
    array_creation_expression: $ => prec.right(PREC.primary, seq(
      'new',
      $._sized_array_type,
      optional(field('initializer', $.initializer_expression)),
    )),

    _sized_array_type: $ => seq(
      field('type', $._type),
      field('rank', alias($._sized_rank_specifier, $.array_rank_specifier)),
      repeat(field('rank', $.array_rank_specifier)),
    ),

    _sized_rank_specifier: $ => seq(
      choice('[', '?['),
      optional($._expression),
      repeat(seq(',', optional($._expression))),
      ']',
    ),

    implicit_array_creation_expression: $ => seq(
      'new',
      '[',
      repeat(','),
      ']',
      field('initializer', $.initializer_expression),
    ),

    stackalloc_expression: $ => prec.right(PREC.primary, seq(
      'stackalloc',
      choice(
        $._sized_array_type,
        seq('[', ']'),
      ),
      optional(field('initializer', $.initializer_expression)),
    )),

    // Object, collection and array initializers. `[i] = x` is an assignment
    // to a collection expression.
    initializer_expression: $ => seq(
      '{',
      commaSep($._variable_initializer),
      optional(','),
      '}',
    ),

    // `[1, 2, ..rest]`
    // A cast's operand only if it cannot be an index: `(a)[0]` against
    // `(int[])[1, 2]`.
    collection_expression: $ => prec.dynamic(DYN.prefix_after_cast, seq(
      '[',
      commaSep(choice($._expression, $.spread_element)),
      optional(','),
      ']',
    )),

    spread_element: $ => seq(alias($._element_dots, '..'), $._expression),

    // `..` where an element starts. It is lexed over the one of a range, so
    // `[..a]` is a spread or a slice.
    _element_dots: _ => token(prec(1, '..')),

    anonymous_method_expression: $ => seq(
      repeat(alias($._local_modifier, $.modifier)),
      'delegate',
      optional(field('parameters', $.parameter_list)),
      field('body', $.block),
    ),

    lambda_expression: $ => prec.right(PREC.lambda, seq(
      repeat($.attribute_list),
      repeat(alias($._local_modifier, $.modifier)),
      choice(
        seq(optional(field('type', $._ref_or_type)), field('parameters', $.parameter_list)),
        field('parameters', alias($._lambda_parameter, $.parameter)),
      ),
      '=>',
      field('body', choice($.block, $._expression)),
    )),

    _lambda_parameter: $ => field('name', $._identifier),

    typeof_expression: $ => seq('typeof', '(', field('type', $._type), ')'),

    sizeof_expression: $ => seq('sizeof', '(', field('type', $._type), ')'),

    default_expression: $ => prec.right(seq(
      'default',
      optional(seq('(', field('type', $._type), ')')),
    )),

    checked_expression: $ => seq(
      choice('checked', 'unchecked', 'unsafe'),
      '(',
      $._expression,
      ')',
    ),

    makeref_expression: $ => seq(
      choice('__makeref', '__reftype', '__refvalue'),
      '(',
      commaSep1(choice($._expression, $._type)),
      ')',
    ),

    // *** Query expressions ***

    query_expression: $ => prec.right(PREC.lambda, seq($.from_clause, $._query_body)),

    _query_body: $ => prec.right(seq(
      repeat($._query_clause),
      choice($.select_clause, $.group_clause),
      optional($.query_continuation),
    )),

    _query_clause: $ => choice(
      $.from_clause,
      $.let_clause,
      $.where_clause,
      $.join_clause,
      $.orderby_clause,
    ),

    from_clause: $ => seq(
      'from',
      optional(field('type', $._type)),
      field('name', $._identifier),
      'in',
      field('value', $._expression),
    ),

    let_clause: $ => seq('let', field('name', $.identifier), '=', field('value', $._expression)),

    where_clause: $ => seq('where', $._expression),

    join_clause: $ => seq(
      'join',
      optional(field('type', $._type)),
      field('name', $._identifier),
      'in',
      field('value', $._expression),
      'on',
      field('left', $._expression),
      'equals',
      field('right', $._expression),
      optional(seq('into', field('into', $.identifier))),
    ),

    orderby_clause: $ => seq('orderby', commaSep1($.ordering)),

    ordering: $ => seq($._expression, optional(choice('ascending', 'descending'))),

    select_clause: $ => seq('select', $._expression),

    group_clause: $ => seq('group', $._expression, 'by', $._expression),

    query_continuation: $ => seq('into', field('name', $.identifier), $._query_body),

    // Words that are keywords only in some places. Where one is lexed as a
    // keyword but used as a name (`from.Length`, `global: true`), it is
    // aliased back to an identifier.
    _identifier: $ => choice(
      $.identifier,
      alias(choice(
        'assembly', 'async', 'await', 'by', 'closed', 'equals', 'extension', 'file', 'from', 'global', 'module', 'on', 'partial', 'record',
        'required', 'safe', 'scoped', 'union', 'yield',
      ), $.identifier),
    ),

    // *** Literals ***

    _literal: $ => choice(
      $.null_literal,
      $.boolean_literal,
      $.integer_literal,
      $.real_literal,
      $.character_literal,
      $.string_literal,
      $.verbatim_string_literal,
      $.raw_string_literal,
    ),

    null_literal: _ => 'null',

    boolean_literal: _ => choice('true', 'false'),

    integer_literal: _ => token(seq(
      choice(
        dec,
        seq(/0[xX]/, hex),
        seq(/0[bB]/, bin),
      ),
      optional(/[uU][lL]?|[lL][uU]?/),
    )),

    real_literal: _ => {
      const exponent = seq(/[eE][+-]?/, dec);
      const suffix = /[fFdDmM]/;
      return token(choice(
        seq(dec, '.', dec, optional(exponent), optional(suffix)),
        seq('.', dec, optional(exponent), optional(suffix)),
        seq(dec, exponent, optional(suffix)),
        seq(dec, suffix),
      ));
    },

    character_literal: _ => token(seq(
      '\'',
      choice(
        /[^'\\\r\n]/,
        /\\(x[0-9a-fA-F]{1,4}|u[0-9a-fA-F]{4}|U[0-9a-fA-F]{8}|[^xuU\r\n])/,
      ),
      '\'',
    )),

    string_literal: $ => seq(
      '"',
      repeat(choice($.string_content, $.escape_sequence)),
      token.immediate('"'),
      optional($._utf8_suffix),
    ),

    _utf8_suffix: _ => token.immediate(/[uU]8/),

    string_content: _ => token.immediate(prec(1, /[^"\\\r\n]+/)),

    escape_sequence: _ => token.immediate(seq(
      '\\',
      choice(
        /x[0-9a-fA-F]{1,4}/,
        /u[0-9a-fA-F]{4}/,
        /U[0-9a-fA-F]{8}/,
        /[^xuU\r\n]/,
      ),
    )),

    verbatim_string_literal: $ => seq(
      token(/@"([^"]|"")*"/),
      optional($._utf8_suffix),
    ),

    // `"""…"""` with three to six quotes. Content is any run of fewer quotes
    // than the delimiter.
    raw_string_literal: $ => seq(
      token(choice(...[3, 4, 5, 6].map(n => {
        const content = n === 3 ? '([^"]|""?[^"])*' : `([^"]|"{1,${n - 1}}[^"])*`;
        return new RegExp(`"{${n}}${content}"{${n}}`);
      }))),
      optional($._utf8_suffix),
    ),

    // Interpolated strings: `$"…"`, `$@"…"` and raw `$"""…"""` with one to
    // three `$`. Each form has its own content tokens.
    interpolated_string_expression: $ => choice(
      seq(
        '$"',
        repeat(choice(
          alias($._interpolated_content, $.string_content),
          $.escape_sequence,
          alias(token.immediate(choice('{{', '}}')), $.escape_sequence),
          $.interpolation,
        )),
        token.immediate('"'),
      ),
      seq(
        choice('$@"', '@$"'),
        repeat(choice(
          alias($._verbatim_interpolated_content, $.string_content),
          alias(token.immediate(choice('""', '{{', '}}')), $.escape_sequence),
          $.interpolation,
        )),
        token.immediate('"'),
      ),
      ...rawInterpolatedStrings($),
    ),

    _interpolated_content: _ => token.immediate(prec(1, /[^{}"\\\r\n]+/)),

    _verbatim_interpolated_content: _ => token.immediate(prec(1, /[^{}"]+/)),

    interpolation: $ => seq(
      token.immediate('{'),
      $._interpolation_body,
      '}',
    ),

    // In `$$"""…"""` and `$$$"""…"""`. Of more braces than it takes, the first
    // are content: `{{{x}}}` is `x` in braces. They are part of the token here.
    _interpolation_2: $ => seq(
      alias(token.immediate(/\{{2,3}/), '{{'), $._interpolation_body, '}}',
    ),
    _interpolation_3: $ => seq(
      alias(token.immediate(/\{{3,5}/), '{{{'), $._interpolation_body, '}}}',
    ),

    _interpolation_body: $ => seq(
      field('value', $._expression),
      optional(seq(',', field('alignment', $._expression))),
      optional(seq(':', field('format', $.interpolation_format))),
    ),

    interpolation_format: _ => token.immediate(/[^}"\r\n]+/),

    // *** Lexical structure ***

    identifier: _ => /@?[\p{L}\p{Nl}_][\p{L}\p{Nl}\p{Mn}\p{Mc}\p{Nd}\p{Pc}\p{Cf}]*/,

    comment: _ => token(choice(
      seq('//', /[^\r\n]*/),
      seq('/*', /[^*]*\*+([^/*][^*]*\*+)*/, '/'),
    )),

    // `#if`, `#region`, `#pragma` and the rest, one line each. Code in
    // every branch of an `#if` is parsed.
    preprocessor_directive: _ => token(prec(-1, seq('#', /[^\r\n]*/))),
  },
});

/**
 * A class, struct, interface, record or union declaration.
 * @param {GrammarSymbols<string>} $
 * @param {RuleOrLiteral} keyword
 * @param {RuleOrLiteral} parameters
 */
function typeDeclaration($, keyword, parameters = $.parameter_list) {
  return prec.right(seq(
    repeat($.attribute_list),
    repeat($.modifier),
    keyword,
    field('name', $.identifier),
    optional(field('type_parameters', $.type_parameter_list)),
    optional(field('parameters', parameters)),
    optional(field('bases', $.base_list)),
    repeat($.type_parameter_constraints_clause),
    choice(seq(field('body', $.declaration_list), optional(';')), ';'),
  ));
}

/**
 * Raw interpolated strings: `$"""…{x}…"""`, `$$"""…{{x}}…"""`. With n `$`,
 * an interpolation is n braces and fewer braces are content.
 * @param {GrammarSymbols<string>} $
 */
function rawInterpolatedStrings($) {
  const forms = [];
  for (const dollars of [1, 2, 3]) {
    for (const quotes of [3, 4]) {
      const content = [token.immediate(prec(1, /[^{}"]+/))];
      if (dollars > 1) {
        content.push(token.immediate(new RegExp(`\\{{1,${dollars - 1}}`)));
        content.push(token.immediate(new RegExp(`\\}{1,${dollars - 1}}`)));
      } else {
        content.push(token.immediate('}'));
      }
      content.push(token.immediate(new RegExp(`"{1,${quotes - 1}}`)));
      forms.push(seq(
        '$'.repeat(dollars) + '"'.repeat(quotes),
        repeat(choice(
          ...content.map(c => alias(c, $.string_content)),
          dollars === 1 ? $.interpolation : alias($[`_interpolation_${dollars}`], $.interpolation),
        )),
        token.immediate('"'.repeat(quotes)),
      ));
    }
  }
  return forms;
}

/**
 * One or more `rule`s separated by commas.
 * @param {RuleOrLiteral} rule
 */
function commaSep1(rule) {
  return seq(rule, repeat(seq(',', rule)));
}

/**
 * Zero or more `rule`s separated by commas.
 * @param {RuleOrLiteral} rule
 */
function commaSep(rule) {
  return optional(commaSep1(rule));
}
