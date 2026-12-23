/**
 * @file PowerShell grammar for tree-sitter
 * @license MIT
 *
 * PowerShell 7, with no external scanner:
 *
 * - PowerShell reads a statement in one of two modes. A statement that starts
 *   with a value (`$x`, `1`, `"s"`, `(`, `[int]`, `-not`) is an expression;
 *   one that starts with a bare word is a command, whose arguments are read in
 *   argument mode, where `-Name` is a parameter, `a,b` an array and anything
 *   else a word. The two modes are different parse states here, so each has
 *   its own tokens: `-eq` is an operator after a value and a parameter after a
 *   command.
 * - Keywords are keywords only where a keyword may be: `if` at the start of
 *   a statement, a word in arguments. Operators (`-eq`, `-AND`) are
 *   case-insensitive; keywords are their common spellings (see `kw`).
 * - Newlines end statements only where a statement may end. Elsewhere (after
 *   `|`, `,`, an operator, `(` or `{`) they are whitespace.
 * - `else`, `elseif`, `catch` and `finally` may start the line after a `}`,
 *   where a newline would end the `if` or `try`. The clauses may start with a
 *   newline, and the parser follows both readings until the next token
 *   settles it: `else` continues the `if`, anything else starts a statement.
 * - A here-string's body ends at a line that starts with `"@` (or `'@`). The
 *   newline before it is part of the closing token.
 * - Arguments are pieces with nothing between them: `$dir\bin`, `-D$x=1` and
 *   `"a"b` are each one argument. Every piece after the first is an immediate
 *   token.
 */

/// <reference types="tree-sitter-cli/dsl" />
// @ts-check

function escapeRegExp(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// A case-insensitive pattern for a fixed word.
function ci(word) {
  return word.split('').map(c => /[a-z]/i.test(c) ? `[${c.toLowerCase()}${c.toUpperCase()}]` : escapeRegExp(c)).join('');
}

// Keywords are found through the `word` token, which tree-sitter does only
// for keywords it can tell apart from every other token. In this grammar it
// drops case-insensitive patterns, so each keyword is its common spellings:
// `if`, `If`, `IF`, and `ForEach` for compound words.
const PASCAL_CASE = {foreach: 'ForEach', elseif: 'ElseIf', dynamicparam: 'DynamicParam'};
const kw = word => {
  const spellings = new Set([
    word,
    word[0].toUpperCase() + word.slice(1),
    word.toUpperCase(),
    PASCAL_CASE[word] ?? word,
  ]);
  return alias(choice(...spellings), word);
};

// An operator such as `-eq`, case-insensitive.
const op = word => alias(token(new RegExp(ci(word))), word);

// Comparison operators, each with case-insensitive `-i` and case-sensitive
// `-c` forms.
const COMPARISON = [
  'eq', 'ne', 'gt', 'ge', 'lt', 'le',
  'like', 'notlike', 'match', 'notmatch', 'replace',
  'contains', 'notcontains', 'in', 'notin', 'split',
];
const COMPARISON_OPS = COMPARISON.flatMap(o => [`-${o}`, `-i${o}`, `-c${o}`]);
// The other operators at the same precedence.
const OTHER_COMPARISON_OPS = ['-is', '-isnot', '-as', '-band', '-bor', '-bxor', '-shl', '-shr', '-join'];

// Backtick escapes the next character. \x60 is the backtick.
const ESC = String.raw`\x60[^\r\n]`;

// Characters that end an argument word.
const ARG_SPECIAL = String.raw`\s{}();,|&"'\x60$<>`;
const ARG_UNIT = `[^${ARG_SPECIAL}]|${ESC}`;
// An argument word. It does not start with `#` (a comment), `@` (a splat or
// `@(`) or a parameter (`-` and a letter).
const ARG_WORD = [
  `([^${ARG_SPECIAL}@#-]|${ESC})(${ARG_UNIT})*`,
  `-([^${ARG_SPECIAL}A-Za-z_?]|${ESC})(${ARG_UNIT})*`,
  '-',
].map(re => `(${re})`).join('|');

// `-Name`, `-?`. A colon ends it: `-Name:value`.
const PARAMETER = String.raw`-[A-Za-z_?]([^${ARG_SPECIAL}:]|${ESC})*`;

// A bare word in command position: a command name, a function name, a
// hashtable key. It is the grammar's `word`, so keywords are found in it.
const BARE_SPECIAL = String.raw`\s\uFEFF{}()\[\];,|&"'\x60$<>#=`;
const BAREWORD = [
  `[^${BARE_SPECIAL}@0-9.+!*:\\-][^${BARE_SPECIAL}]*`,
  // `.\build.ps1`, `..\x`, but not `.5` or the dot-source operator `.`
  `\\.[^${BARE_SPECIAL}0-9][^${BARE_SPECIAL}]*`,
].map(re => `(${re})`).join('|');

// $name, $env:PATH, $script:x, $_, $$, $?, $^, ${any name}
const VARIABLE = String.raw`\$([A-Za-z_][A-Za-z0-9_]*:)?[A-Za-z0-9_?]+|\$[$^]|\$\{([^}\x60]|\x60[^\r\n])+\}`;

const NUMBER = String.raw`(0[xX][0-9a-fA-F]+|0[bB][01]+|([0-9]+(\.[0-9]+)?|\.[0-9]+)([eE][+-]?[0-9]+)?)([lLdDnNyYsS]|[uU][lLyYsS]?)?([kKmMgGtTpP][bB])?`;

const IDENT = '[A-Za-z_][A-Za-z0-9_]*';

const PREC = {
  chain: 1,
  ternary: 2,
  coalesce: 3,
  logical: 4,
  comparison: 5,
  additive: 6,
  multiplicative: 7,
  format: 8,
  range: 9,
  unary: 10,
  cast: 11,
  postfix: 12,
};

// Immediate tokens: an argument word's continuation outranks a comment, and
// the tokens that end a value (`.`, `[`, `::`, `(`, `:`) outrank a word.
const IMM_PREC = 1;
const POSTFIX_TOKEN_PREC = 2;
const imm = s => token.immediate(prec(POSTFIX_TOKEN_PREC, s));

const commaSep1 = rule => seq(rule, repeat(seq(',', rule)));

module.exports = grammar({
  name: 'powershell',

  word: $ => $._bareword,

  extras: $ => [$.comment, /\s/, /\uFEFF/, $._line_continuation],

  conflicts: $ => [
    // `Name[` starts an array type (`Name[]`) or a generic one (`Name[T]`).
    [$._type, $.generic_type],
    // `else`, `elseif`, `catch` and `finally` may start the line after a `}`.
    // The newline before them either ends the statement or belongs to the
    // clause; the parser follows both until the next token settles it.
    [$.if_statement],
    [$.try_statement],
  ],

  rules: {
    program: $ => optional($._statements),


    // Statements, the last of which needs no terminator.
    // A `param` block needs no terminator: `{ param($x) $x * 2 }`.
    _statements: $ => choice(
      seq(
        repeat1(choice(
          seq($._statement, $._terminator),
          seq($.param_block, optional($._terminator)),
        )),
        optional($._statement),
      ),
      $._statement,
    ),

    _terminator: $ => choice(';', '&', $._newline),

    _newline: _ => /\r?\n/,

    _statement: $ => choice(
      $._pipeline_statement,
      $.if_statement,
      $.switch_statement,
      $.foreach_statement,
      $.for_statement,
      $.while_statement,
      $.do_statement,
      $.try_statement,
      $.trap_statement,
      $.labeled_statement,
      $.function_definition,
      $.class_definition,
      $.enum_definition,
      $.named_block,
      $.return_statement,
      $.throw_statement,
      $.exit_statement,
      $.break_statement,
      $.continue_statement,
      $.using_statement,
    ),

    // Pipelines
    // ---------

    _pipeline_statement: $ => choice(
      $.assignment_expression,
      $.pipeline_chain,
      $._pipeline,
    ),

    // a && b || c
    pipeline_chain: $ => prec.left(PREC.chain, seq(
      field('left', choice($.pipeline_chain, $._pipeline)),
      field('operator', choice('&&', '||')),
      field('right', $._pipeline),
    )),

    _pipeline: $ => choice($.pipeline, $._pipeline_element),

    // Only the first element may be an expression.
    pipeline: $ => seq(
      $._pipeline_element,
      repeat1(seq('|', $.command)),
    ),

    _pipeline_element: $ => choice(
      $._expression,
      $.redirected_expression,
      $.command,
    ),

    // "text" > file.txt
    redirected_expression: $ => prec.left(seq(
      field('expression', $._expression),
      repeat1(field('redirect', $.redirection)),
    )),

    assignment_expression: $ => prec.right(seq(
      field('left', $._expression),
      field('operator', choice('=', '+=', '-=', '*=', '/=', '%=', '??=')),
      field('right', $._statement),
    )),

    // Commands
    // --------

    command: $ => prec.left(seq(
      choice(
        field('name', $.command_name),
        // & $exe args, . .\script.ps1
        seq(field('invocation', choice('&', '.')), field('name', $._argument_value)),
      ),
      repeat($._command_element),
    )),

    command_name: $ => $._bareword,

    _command_element: $ => choice(
      field('argument', $._argument),
      field('argument', $.command_parameter),
      // -Name:value
      seq(field('argument', $.command_parameter), imm(':'), field('argument', $._argument_value)),
      field('argument', $.splat_variable),
      field('argument', $.stop_parsing),
      field('redirect', $.redirection),
    ),

    command_parameter: _ => new RegExp(PARAMETER),

    // --% passes the rest of the line as it is.
    stop_parsing: _ => token(prec(1, /--%[^\r\n]*/)),

    // An argument, or a list of them: `a, b, c`.
    _argument: $ => choice(
      $._argument_value,
      alias($._argument_list, $.array_literal),
    ),

    _argument_list: $ => prec.left(seq(
      $._argument_value,
      repeat1(seq(',', $._argument_value)),
    )),

    _argument_value: $ => choice($._argument_piece, $.concatenation),

    _argument_piece: $ => choice(
      alias($._argument_word, $.word),
      $.number,
      $._postfix_operand,
    ),

    // Pieces with nothing between them: `$dir\bin`, `"a"b`, `-D$x=1`.
    concatenation: $ => prec.left(seq(
      choice($._argument_piece, $.command_parameter),
      repeat1($._immediate_piece),
    )),

    _immediate_piece: $ => choice(
      alias($._immediate_argument_word, $.word),
      alias(token.immediate(prec(IMM_PREC, '$')), $.word),
      alias($._immediate_variable, $.variable),
      alias($._immediate_expandable_string, $.expandable_string),
      alias($._immediate_verbatim_string, $.verbatim_string),
      alias($._immediate_sub_expression, $.sub_expression),
    ),

    // Declared before the word tokens, so that a number of the same length
    // is a number.
    number: _ => new RegExp(NUMBER),

    _argument_word: _ => new RegExp(ARG_WORD),
    _immediate_argument_word: _ => token.immediate(prec(IMM_PREC, new RegExp(`(${ARG_UNIT})+`))),

    _bareword: _ => new RegExp(BAREWORD),

    redirection: $ => choice(
      seq(
        field('operator', alias(/[1-6*]?>>?|</, $.redirection_operator)),
        field('target', $._argument_value),
      ),
      // 2>&1
      field('operator', alias(/[1-6*]?>&[1-6]/, $.redirection_operator)),
    ),

    // Expressions
    // -----------

    // A list, `1, 2, 3`, is an expression only where a statement or an index
    // may be; elsewhere a comma separates arguments.
    _expression: $ => choice($._nc_expression, $.array_literal),

    array_literal: $ => prec.left(seq(
      $._nc_expression,
      repeat1(seq(',', $._nc_expression)),
    )),

    _nc_expression: $ => choice(
      $.ternary_expression,
      $.binary_expression,
      $._unary_expression,
    ),

    ternary_expression: $ => prec.right(PREC.ternary, seq(
      field('condition', $._nc_expression),
      '?',
      field('consequence', $._nc_expression),
      ':',
      field('alternative', $._nc_expression),
    )),

    binary_expression: $ => {
      const table = [
        [prec.right, PREC.coalesce, '??'],
        [prec.left, PREC.logical, choice(op('-and'), op('-or'), op('-xor'))],
        [prec.left, PREC.comparison, choice(...[...COMPARISON_OPS, ...OTHER_COMPARISON_OPS].map(op))],
        [prec.left, PREC.additive, choice('+', '-')],
        [prec.left, PREC.multiplicative, choice('*', '/', '%')],
        [prec.left, PREC.format, op('-f')],
        [prec.left, PREC.range, '..'],
      ];
      return choice(...table.map(([fn, p, operator]) => fn(p, seq(
        field('left', $._nc_expression),
        field('operator', operator),
        field('right', $._nc_expression),
      ))));
    },

    _unary_expression: $ => choice(
      $.unary_expression,
      $.cast_expression,
      $._primary_expression,
    ),

    unary_expression: $ => prec(PREC.unary, seq(
      field('operator', choice(
        '!', '-', '+', '++', '--', ',',
        op('-not'), op('-bnot'), op('-split'), op('-join'),
      )),
      field('argument', $._unary_expression),
    )),

    // [int]$x, [string[]]@()
    cast_expression: $ => prec(PREC.cast, seq(
      field('type', $.type_literal),
      field('value', $._unary_expression),
    )),

    _primary_expression: $ => choice(
      $._postfix_operand,
      $.number,
      $.postfix_expression,
    ),

    // $i++, $i--
    postfix_expression: $ => prec(PREC.postfix, seq(
      field('argument', $._postfix_operand),
      field('operator', choice(imm('++'), imm('--'))),
    )),

    _postfix_operand: $ => choice(
      $.variable,
      $.expandable_string,
      $.verbatim_string,
      $.expandable_here_string,
      $.verbatim_here_string,
      $.parenthesized_expression,
      $.sub_expression,
      $.array_expression,
      $.hash_table,
      $.script_block,
      $.type_literal,
      $.member_access,
      $.invocation_expression,
      $.element_access,
    ),

    // $x.Name, $x?.Name, [Math]::PI, $x.'name', $x.$name, $x.(expr)
    member_access: $ => prec(PREC.postfix, seq(
      field('object', $._postfix_operand),
      field('operator', choice(imm('.'), imm('?.'), imm('::'))),
      field('member', choice(
        // Digits may start it: `$groups.1` is a member too.
        alias(token.immediate(/[A-Za-z0-9_]+/), $.member_name),
        $.variable,
        $.expandable_string,
        $.verbatim_string,
        $.parenthesized_expression,
      )),
    )),

    // $x.Method(a, b), $list.Where{ $_ -gt 1 }
    invocation_expression: $ => prec(PREC.postfix, seq(
      field('function', $.member_access),
      field('arguments', choice(
        $.argument_list,
        alias($._immediate_script_block, $.script_block),
      )),
    )),

    argument_list: $ => seq(
      imm('('),
      optional(seq(commaSep1($._nc_expression), optional(','))),
      ')',
    ),

    // $x[0], $x?[0]
    element_access: $ => prec(PREC.postfix, seq(
      field('object', $._postfix_operand),
      choice(imm('['), imm('?[')),
      field('index', $._expression),
      ']',
    )),

    // ( pipeline ). Newlines before `)` are allowed.
    parenthesized_expression: $ => seq(
      '(',
      $._pipeline_statement,
      repeat($._newline),
      ')',
    ),

    // $( statements )
    sub_expression: $ => seq('$(', optional($._statements), ')'),
    _immediate_sub_expression: $ => seq(token.immediate(prec(IMM_PREC, '$(')), optional($._statements), ')'),

    // @( statements )
    array_expression: $ => seq('@(', optional($._statements), ')'),

    // @{ key = value; key = value }
    // Entries are separated by `;` or a newline: a command's arguments end
    // only there.
    hash_table: $ => seq(
      '@{',
      repeat($._hash_separator),
      optional(seq(
        $.hash_entry,
        repeat(seq(repeat1($._hash_separator), $.hash_entry)),
        repeat($._hash_separator),
      )),
      '}',
    ),

    _hash_separator: $ => choice(';', $._newline),

    hash_entry: $ => seq(
      // A key is a bare word or any value: `[IO.Path]::GetFullPath($x)`.
      field('key', choice(
        alias($._bareword, $.key),
        $._unary_expression,
      )),
      '=',
      field('value', $._statement),
    ),

    // { param(...) statements }
    script_block: $ => seq('{', optional($._statements), '}'),
    _immediate_script_block: $ => seq(imm('{'), optional($._statements), '}'),

    // Types and attributes
    // --------------------

    // [int], [System.Collections.Generic.List[string]], [byte[]]
    type_literal: $ => seq('[', $._type, ']'),

    _type: $ => choice($.type_name, $.array_type, $.generic_type),

    // A name with its namespace and the arity of a generic type:
    // System.Func`2. A leading digit is accepted but never valid.
    type_name: _ => /[A-Za-z0-9_][A-Za-z0-9_.+]*(\x60[0-9]+)?/,

    array_type: $ => prec.left(seq(
      field('element', $._type),
      imm('['),
      repeat(','),
      ']',
    )),

    generic_type: $ => seq(
      field('name', $.type_name),
      imm('['),
      commaSep1(field('argument', choice($._type, seq('[', $._type, ']')))),
      ']',
    ),

    // [Parameter(Mandatory = $true, Position = 0)], [CmdletBinding()]
    attribute: $ => seq(
      '[',
      field('name', $.type_name),
      '(',
      optional(seq(commaSep1($._attribute_argument), optional(','))),
      ')',
      ']',
    ),

    _attribute_argument: $ => choice(
      $.attribute_argument,
      $._nc_expression,
    ),

    attribute_argument: $ => seq(
      field('name', alias($._bareword, $.argument_name)),
      optional(seq('=', field('value', $._nc_expression))),
    ),

    // Statements
    // ----------

    statement_block: $ => seq('{', optional($._statements), '}'),

    // The condition of `if`, `while`, `switch`: a pipeline in parentheses.
    _condition: $ => seq('(', $._pipeline_statement, repeat($._newline), ')'),

    if_statement: $ => seq(
      kw('if'),
      field('condition', alias($._condition, $.condition)),
      field('consequence', $.statement_block),
      repeat(field('alternative', $.elseif_clause)),
      optional(field('alternative', $.else_clause)),
    ),

    elseif_clause: $ => prec.dynamic(1, seq(
      optional($._newline),
      kw('elseif'),
      field('condition', alias($._condition, $.condition)),
      field('consequence', $.statement_block),
    )),

    else_clause: $ => prec.dynamic(1, seq(
      optional($._newline),
      kw('else'),
      field('body', $.statement_block),
    )),

    // switch -Regex ($x) { 'a' { ... } default { ... } }
    switch_statement: $ => seq(
      kw('switch'),
      repeat(field('flag', $.switch_parameter)),
      choice(
        field('value', alias($._condition, $.condition)),
        // switch -File $path { ... }
        field('value', choice($.variable, $.expandable_string, $.verbatim_string, alias($._argument_word, $.word))),
      ),
      field('body', $.switch_body),
    ),

    switch_parameter: _ => /-[A-Za-z]+/,

    switch_body: $ => seq(
      '{',
      repeat(choice($.switch_clause, ';', $._newline)),
      '}',
    ),

    switch_clause: $ => seq(
      field('pattern', choice(
        kw('default'),
        alias($._bareword, $.word),
        $.number,
        $.variable,
        $.expandable_string,
        $.verbatim_string,
        $.script_block,
        $.parenthesized_expression,
        $.member_access,
        $.type_literal,
      )),
      field('body', $.statement_block),
    ),

    // foreach ($x in $list) { ... }
    foreach_statement: $ => seq(
      kw('foreach'),
      optional(field('flag', $.switch_parameter)),
      '(',
      field('variable', $.variable),
      kw('in'),
      field('value', $._pipeline_statement),
      ')',
      field('body', $.statement_block),
    ),

    // for ($i = 0; $i -lt 10; $i++) { ... }
    for_statement: $ => seq(
      kw('for'),
      '(',
      optional(field('initializer', $._pipeline_statement)),
      ';',
      optional(field('condition', $._pipeline_statement)),
      ';',
      optional(field('update', $._pipeline_statement)),
      ')',
      field('body', $.statement_block),
    ),

    while_statement: $ => seq(
      kw('while'),
      field('condition', alias($._condition, $.condition)),
      field('body', $.statement_block),
    ),

    // do { ... } while ($x), do { ... } until ($x)
    do_statement: $ => seq(
      kw('do'),
      field('body', $.statement_block),
      choice(kw('while'), kw('until')),
      field('condition', alias($._condition, $.condition)),
    ),

    try_statement: $ => seq(
      kw('try'),
      field('body', $.statement_block),
      choice(
        seq(repeat1($.catch_clause), optional($.finally_clause)),
        $.finally_clause,
      ),
    ),

    // catch [System.IO.IOException], [System.Net.WebException] { ... }
    catch_clause: $ => prec.dynamic(1, seq(
      optional($._newline),
      kw('catch'),
      optional(commaSep1(field('type', $.type_literal))),
      field('body', $.statement_block),
    )),

    finally_clause: $ => prec.dynamic(1, seq(
      optional($._newline),
      kw('finally'),
      field('body', $.statement_block),
    )),

    trap_statement: $ => seq(
      kw('trap'),
      optional(field('type', $.type_literal)),
      field('body', $.statement_block),
    ),

    // :outer foreach (...) { ... }
    labeled_statement: $ => seq(
      field('label', $.label),
      field('body', choice(
        $.foreach_statement,
        $.for_statement,
        $.while_statement,
        $.do_statement,
        $.switch_statement,
      )),
    ),

    label: _ => new RegExp(`:${IDENT}`),

    return_statement: $ => prec.right(seq(kw('return'), optional(field('value', $._pipeline_statement)))),
    throw_statement: $ => prec.right(seq(kw('throw'), optional(field('value', $._pipeline_statement)))),
    exit_statement: $ => prec.right(seq(kw('exit'), optional(field('value', $._pipeline_statement)))),

    break_statement: $ => prec.right(seq(kw('break'), optional(field('label', $._loop_label)))),
    continue_statement: $ => prec.right(seq(kw('continue'), optional(field('label', $._loop_label)))),

    _loop_label: $ => choice(alias($._bareword, $.label), $.variable),

    // using namespace System.Text
    using_statement: $ => seq(
      kw('using'),
      field('kind', choice(kw('namespace'), kw('module'), kw('assembly'))),
      field('name', choice(
        alias($._bareword, $.word),
        $.expandable_string,
        $.verbatim_string,
        $.hash_table,
      )),
    ),

    // Functions
    // ---------

    // function Get-Thing([string]$Name) { ... }
    function_definition: $ => seq(
      choice(kw('function'), kw('filter'), kw('workflow')),
      field('name', alias($._bareword, $.function_name)),
      optional(field('parameters', $.parameter_list)),
      field('body', $.script_block),
    ),

    // [CmdletBinding()] param(...)
    param_block: $ => seq(
      repeat(field('attribute', $.attribute)),
      kw('param'),
      field('parameters', $.parameter_list),
    ),

    parameter_list: $ => seq(
      '(',
      optional(seq(commaSep1($.parameter), optional(','))),
      ')',
    ),

    parameter: $ => seq(
      repeat(choice(field('attribute', $.attribute), field('type', $.type_literal))),
      field('name', $.variable),
      optional(seq('=', field('default', $._nc_expression))),
    ),

    // begin { ... } process { ... } end { ... }
    named_block: $ => seq(
      field('name', choice(kw('begin'), kw('process'), kw('end'), kw('dynamicparam'), kw('clean'))),
      field('body', $.statement_block),
    ),

    // Classes and enums
    // -----------------

    class_definition: $ => seq(
      repeat(field('attribute', $.attribute)),
      kw('class'),
      field('name', $.type_name),
      optional(seq(':', commaSep1(field('base', $.type_name)))),
      field('body', $.class_body),
    ),

    class_body: $ => seq(
      '{',
      repeat(choice($.class_property, $.class_method, ';', $._newline)),
      '}',
    ),

    _class_member_prefix: $ => repeat1(choice(
      field('attribute', $.attribute),
      field('type', $.type_literal),
      field('modifier', choice(kw('hidden'), kw('static'))),
    )),

    // [string] $Name = 'x'
    class_property: $ => seq(
      optional($._class_member_prefix),
      field('name', $.variable),
      optional(seq('=', field('value', $._expression))),
    ),

    // [void] Method([int]$x) { ... }, Ctor($x) : base($x) { ... }
    class_method: $ => seq(
      optional($._class_member_prefix),
      field('name', alias($._bareword, $.member_name)),
      field('parameters', $.parameter_list),
      optional(seq(':', kw('base'), field('base_arguments', alias($._base_arguments, $.argument_list)))),
      field('body', $.script_block),
    ),

    _base_arguments: $ => seq(
      '(',
      optional(commaSep1($._nc_expression)),
      ')',
    ),

    enum_definition: $ => seq(
      repeat(field('attribute', $.attribute)),
      kw('enum'),
      field('name', $.type_name),
      optional(seq(':', field('base', $.type_name))),
      field('body', $.enum_body),
    ),

    enum_body: $ => seq(
      '{',
      repeat(choice($.enum_member, ';', $._newline)),
      '}',
    ),

    enum_member: $ => seq(
      field('name', alias($._bareword, $.member_name)),
      optional(seq('=', field('value', $._nc_expression))),
    ),

    // Variables
    // ---------

    variable: _ => new RegExp(VARIABLE),
    _immediate_variable: _ => token.immediate(prec(IMM_PREC, new RegExp(VARIABLE))),

    // @params
    splat_variable: _ => /@[A-Za-z0-9_?]+/,

    // Strings
    // -------

    // "text $var $(expr) `n"
    expandable_string: $ => seq('"', repeat($._expandable_part), token.immediate('"')),
    _immediate_expandable_string: $ => seq(token.immediate('"'), repeat($._expandable_part), token.immediate('"')),

    _expandable_part: $ => choice(
      alias(token.immediate(prec(IMM_PREC, /([^"$\x60]|"")+/)), $.string_content),
      alias(token.immediate(prec(IMM_PREC, '$')), $.string_content),
      $.escape_sequence,
      alias($._immediate_variable, $.variable),
      alias($._immediate_sub_expression, $.sub_expression),
    ),

    escape_sequence: _ => token.immediate(prec(IMM_PREC, /\x60(u\{[0-9a-fA-F]+\}|[^\r\n]|\r?\n)/)),

    // 'text', with '' for a quote
    verbatim_string: _ => /'([^']|'')*'/,
    _immediate_verbatim_string: _ => token.immediate(/'([^']|'')*'/),

    // @"
    // text $var
    // "@
    expandable_here_string: $ => seq(
      /@"[ \t]*/,
      repeat(choice(
        alias(token.immediate(prec(IMM_PREC, /[^$\x60\r\n]+/)), $.string_content),
        alias(token.immediate(prec(IMM_PREC, '$')), $.string_content),
        $.escape_sequence,
        alias($._immediate_variable, $.variable),
        alias($._immediate_sub_expression, $.sub_expression),
        token.immediate(/\r?\n/),
      )),
      // Outranks the newline above, which would otherwise end the token.
      token.immediate(prec(POSTFIX_TOKEN_PREC, /\r?\n"@/)),
    ),

    // @'
    // text
    // '@
    verbatim_here_string: _ => /@'[ \t]*\r?\n(([^'\r\n][^\r\n]*|'([^@\r\n][^\r\n]*)?)?\r?\n)*'@/,

    // Comments
    // --------

    comment: _ => token(prec(-1, choice(
      /#[^\r\n]*/,
      /<#([^#]|#+[^#>])*#+>/,
    ))),

    // A backtick at the end of a line continues it.
    _line_continuation: _ => token(/\x60\r?\n/),
  },
});
