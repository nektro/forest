/**
 * @file PHP grammar for tree-sitter
 * @license MIT
 *
 * PHP 8.5 (and 8.6's partial application), with no external scanner:
 *
 * - Text outside `<?php ... ?>` is a `text` token, valid only at the start
 *   of the file and right after `?>`. `?>` ends a statement the way `;`
 *   does, so a statement may end with a `text_interpolation` (`?>`, the text
 *   and the next `<?php`).
 * - Keywords are case-insensitive, and are lexed as keywords only where one
 *   is valid: `$x->class`, `Foo::new()` and `function list()` use them as
 *   names.
 * - Strings, heredocs and backticks are lexed a piece at a time, with
 *   `$var`, `$var[key]`, `$var->prop`, `{$expr}` and `${expr}` parsed.
 * - Heredocs: a regular grammar cannot match the closing delimiter to its
 *   opener, so common delimiters (`EOT`, `EOF`, `SQL`, ...) each get their
 *   own tokens and end only at themselves; a body with any other delimiter
 *   ends at the first line shaped like one. See README.md.
 */

/// <reference types="tree-sitter-cli/dsl" />
// @ts-check

// The order of zend_language_parser.y's precedence table.
const PREC = {
  THROW: 0,
  ARROW: 0,
  INCLUDE: 0,
  OR_KW: 1,
  XOR_KW: 2,
  AND_KW: 3,
  PRINT: 4,
  YIELD: 5,
  ASSIGN: 7,
  TERNARY: 8,
  COALESCE: 9,
  OR: 10,
  AND: 11,
  BIT_OR: 12,
  BIT_XOR: 13,
  BIT_AND: 14,
  EQUALITY: 15,
  RELATIONAL: 16,
  PIPE: 17,
  CONCAT: 18,
  SHIFT: 19,
  PLUS: 20,
  TIMES: 21,
  NOT: 22,
  INSTANCEOF: 23,
  UNARY: 24,
  POW: 25,
  CLONE: 26,
  NEW: 27,
  CALL: 28,
  MEMBER: 29,
  // Lexical precedence of the pieces of strings and heredocs, above comments.
  PIECE: 2,
  // Lexical precedence of `[`, `->` and `?->` after a variable in a string,
  // above the text they would otherwise start.
  STRING_OP: 3,
};

// Heredoc delimiters that are matched exactly: the body ends at a line that
// starts with the delimiter. Other delimiters fall into two families whose
// bodies end at the first line shaped like a delimiter of the family; see
// README.md. Each word costs about 20 parser states.
const HEREDOC_WORDS = [
  'EOT', 'EOF', 'EOD', 'EOL', 'EOS', 'EOM', 'EOB', 'EOC', 'EOE', 'EOH', 'EOI',
  'EOP', 'EOQ', 'END', 'HTML', 'EOHTML', 'XML', 'EOXML', 'XLIFF', 'SVG',
  'TWIG', 'CSS', 'JS', 'EOJS', 'JAVASCRIPT', 'JSON', 'EOJSON', 'YAML',
  'EOYAML', 'INI', 'ENV', 'CSV', 'SQL', 'EOSQL', 'GRAPHQL', 'QUERY', 'PHP',
  'EOPHP', 'PHPDOC', 'CODE', 'CPP', 'LUA', 'EOLUA', 'SH', 'SHELL', 'BASH',
  'SCRIPT', 'COMMAND', 'TEXT', 'Text', 'TXT', 'EOTXT', 'STR', 'STRING',
  'BODY', 'EOBODY', 'MSG', 'MESSAGE', 'MARKDOWN', 'MD', 'HEADER', 'FOOTER',
  'TEMPLATE', 'TABLE', 'TREE', 'DOC', 'HELP', 'USAGE', 'OUTPUT', 'OUT',
  'DUMP', 'EODUMP', 'DATA', 'VALUE', 'EXPECTED', 'ERROR', 'TEST', 'HERE',
  'HEREDOC', 'NOWDOC', 'REGEX', 'PATTERN', 'ICU', 'MERMAID', 'PROMPT',
];
const HEREDOC_FAMILIES = [...HEREDOC_WORDS.map((_, i) => i), 'upper', 'other'];

// ASCII letters, `_` and anything outside ASCII, as in PHP.
const ID_START = String.raw`[^\x00-@\[-^\x60{-\x7f]`;
const ID_CONTINUE = String.raw`[^\x00-/:-@\[-^\x60{-\x7f]`;
const IDENT = `${ID_START}${ID_CONTINUE}*`;

// Heredoc text: anything but `$`, `\`, a `{` before `$`, and newlines.
const HEREDOC_TEXT = String.raw`([^$\\{\r\n]|\{+[^$\\{\r\n])`;
// A newline in a heredoc, and the next line's indentation.
const NEWLINE = String.raw`\r?\n[ \t]*`;

// Text outside PHP code: a character that can start it, and `<` and what
// tells that it does not start `<?php` or `<?=`.
const HTML_TEXT_START = String.raw`[^\s<#/]`;
const HTML_TAG_TEXT = String.raw`<+([^<?]|\?([^pP=<]|[pP]([^hH<]|[hH][^pP<])))`;

function escapeRegExp(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function caseInsensitive(word) {
  return word.replace(/[a-z]/g, c => `[${c}${c.toUpperCase()}]`);
}

// Keywords are case-insensitive; their nodes are named in lower case.
function kw(word) {
  return alias(new RegExp(caseInsensitive(word)), word);
}

function commaSep1(rule) {
  return seq(rule, repeat(seq(',', rule)));
}

// A comma-separated list that may end with a comma.
function commaSepTrailing(rule) {
  return optional(seq(commaSep1(rule), optional(',')));
}

const CAST_TYPES = ['int', 'integer', 'bool', 'boolean', 'float', 'double', 'real', 'string', 'binary', 'array', 'object', 'unset', 'void'];

// `private(set)` and the like are one token.
function setVisibility(word) {
  return alias(new RegExp(`${caseInsensitive(word)}\\(${caseInsensitive('set')}\\)`), `${word}(set)`);
}

// Statements that may end with the last `?>` of a file.
const LAST_STATEMENTS = [
  'expression_statement', 'echo_statement', 'unset_statement', 'return_statement',
  'if_statement', 'while_statement', 'for_statement', 'foreach_statement',
];

// Adds a variant of each rule in LAST_STATEMENTS, `_last_name`, that ends
// with the last `?>` of the file instead of `;`.
function withLastStatements(rules) {
  const variants = {};
  for (const name of LAST_STATEMENTS) {
    variants[`_last_${name}`] = $ => {
      const end = alias($._last_text_interpolation, $.text_interpolation);
      return lastVariant(rules[name]($), end);
    };
  }
  return { ...rules, ...variants };
}

// The rule with its final `_semicolon` replaced, or null if it has none.
function lastVariant(rule, end) {
  switch (rule.type) {
    case 'SYMBOL':
      return rule.name === '_semicolon' ? end : null;
    case 'SEQ': {
      const last = lastVariant(rule.members[rule.members.length - 1], end);
      return last && { ...rule, members: [...rule.members.slice(0, -1), last] };
    }
    case 'CHOICE': {
      const members = rule.members.map(m => lastVariant(m, end)).filter(Boolean);
      return members.length ? { ...rule, members } : null;
    }
    default: {
      const content = rule.content && lastVariant(rule.content, end);
      return content && { ...rule, content };
    }
  }
}

const PIECE = PREC.PIECE;
const piece = re => token.immediate(prec(PIECE, re));

module.exports = grammar({
  name: 'php',

  extras: $ => [$.comment, /\s/],

  word: $ => $.name,

  supertypes: $ => [
    $.statement,
    $.expression,
    $.primary_expression,
    $.type,
    $.literal,
  ],

  inline: $ => [
    $._member_name,
    $._variable,
    $._class_name,
  ],

  conflicts: $ => [
    // `A & $x` is a by-reference parameter of type A, and `A & B $x` a
    // parameter of the intersection type A & B.
    [$.type, $.intersection_type],
  ],

  rules: withLastStatements({
    program: $ => seq(
      optional($.text),
      optional(seq($.php_tag, repeat($.statement), optional($._last_statement))),
    ),

    // Only the end of the file may follow a `?>` that no `<?php` does. If any
    // statement could, the lexer would look for code along with the text, and
    // take a string for `'...'` in it. So the file's last statement has a
    // rule of its own.
    _last_statement: $ => choice(
      alias($._last_text_interpolation, $.text_interpolation),
      ...LAST_STATEMENTS.map(name => alias($[`_last_${name}`], $[name])),
    ),

    _last_text_interpolation: $ => seq('?>', optional($.text)),

    // <?php, <?= (an expression statement follows) and <?PHP.
    // The precedence is that of the text `<?`, which would win otherwise.
    php_tag: _ => token(prec(PIECE, /<\?([pP][hH][pP]|=)/)),

    // Text outside PHP code: anything up to `<?php` or `<?=`. `<?xml` and
    // other `<?` are text. Whitespace, `#` and `/` start no longer token, so
    // that the lexer does not take a comment along; see `_string_text`.
    text: _ => repeat1(choice(
      piece(/\s+/),
      piece(/[#\/]/),
      piece(new RegExp(`(${HTML_TEXT_START}|${HTML_TAG_TEXT})(${HTML_TEXT_START}|[\\s#/]|${HTML_TAG_TEXT})*`)),
      // A `<` right before `<?php`, or an unfinished `<?php` at the end.
      piece(/<\??/),
    )),

    // ?> then the text up to the next <?php. `?>` ends a statement.
    text_interpolation: $ => seq('?>', optional($.text), $.php_tag),

    // `//` and `#` comments end at the end of the line or before `?>`. A `?`
    // at the end of a line takes the newline with it.
    comment: _ => token(choice(
      seq(
        choice(
          seq('//', /([^?\r\n]|\?+[^?>\r\n])*/),
          // Not `#[`, which starts an attribute.
          seq('#', optional(seq(/[^\[?\r\n]|\?+[^?>\r\n]/, /([^?\r\n]|\?+[^?>\r\n])*/))),
        ),
        optional(/\?+\r?\n/),
      ),
      seq('/*', /[^*]*\*+([^/*][^*]*\*+)*/, '/'),
    )),

    // Statements
    // ----------

    _semicolon: $ => choice(';', $.text_interpolation),

    statement: $ => choice(
      $.empty_statement,
      $.compound_statement,
      $.expression_statement,
      $.echo_statement,
      $.unset_statement,
      $.global_declaration,
      $.function_static_declaration,
      $.if_statement,
      $.while_statement,
      $.do_statement,
      $.for_statement,
      $.foreach_statement,
      $.switch_statement,
      $.break_statement,
      $.continue_statement,
      $.return_statement,
      $.try_statement,
      $.goto_statement,
      $.named_label_statement,
      $.declare_statement,
      $.namespace_definition,
      $.namespace_use_declaration,
      $.const_declaration,
      $.function_definition,
      $.class_declaration,
      $.interface_declaration,
      $.trait_declaration,
      $.enum_declaration,
      $.halt_compiler,
      $.text_interpolation,
    ),

    empty_statement: _ => prec(-1, ';'),

    compound_statement: $ => seq('{', repeat($.statement), '}'),

    // `<?= $a, $b ?>` is the only place for several expressions, but a tag
    // does not tell the statement after it which one it was.
    expression_statement: $ => seq(commaSep1($.expression), $._semicolon),

    echo_statement: $ => seq(kw('echo'), commaSep1($.expression), $._semicolon),

    unset_statement: $ => seq(kw('unset'), '(', commaSepTrailing($.expression), ')', $._semicolon),

    global_declaration: $ => seq(kw('global'), commaSep1($._simple_variable), $._semicolon),

    function_static_declaration: $ => seq(kw('static'), commaSep1($.static_variable_declaration), $._semicolon),

    static_variable_declaration: $ => seq(
      field('name', $.variable_name),
      optional(seq('=', field('value', $.expression))),
    ),

    // if (a) b; elseif (c) d; else e;   if (a): ... elseif (c): ... else: ... endif;
    if_statement: $ => choice(
      prec.right(seq(
        kw('if'),
        field('condition', $.parenthesized_expression),
        field('body', $.statement),
        repeat(field('alternative', $.else_if_clause)),
        optional(field('alternative', $.else_clause)),
      )),
      seq(
        kw('if'),
        field('condition', $.parenthesized_expression),
        field('body', $.colon_block),
        repeat(field('alternative', alias($._colon_else_if_clause, $.else_if_clause))),
        optional(field('alternative', alias($._colon_else_clause, $.else_clause))),
        kw('endif'),
        $._semicolon,
      ),
    ),

    else_if_clause: $ => prec.right(seq(
      kw('elseif'),
      field('condition', $.parenthesized_expression),
      field('body', $.statement),
    )),

    else_clause: $ => prec.right(seq(kw('else'), field('body', $.statement))),

    _colon_else_if_clause: $ => seq(
      kw('elseif'),
      field('condition', $.parenthesized_expression),
      field('body', $.colon_block),
    ),

    _colon_else_clause: $ => seq(kw('else'), field('body', $.colon_block)),

    colon_block: $ => seq(':', repeat($.statement)),

    while_statement: $ => seq(
      kw('while'),
      field('condition', $.parenthesized_expression),
      choice(
        field('body', $.statement),
        seq(field('body', $.colon_block), kw('endwhile'), $._semicolon),
      ),
    ),

    do_statement: $ => seq(
      kw('do'),
      field('body', $.statement),
      kw('while'),
      field('condition', $.parenthesized_expression),
      $._semicolon,
    ),

    for_statement: $ => seq(
      kw('for'),
      '(',
      field('initialize', optional($.sequence_expression)), ';',
      field('condition', optional($.sequence_expression)), ';',
      field('update', optional($.sequence_expression)),
      ')',
      choice(
        field('body', $.statement),
        seq(field('body', $.colon_block), kw('endfor'), $._semicolon),
      ),
    ),

    sequence_expression: $ => commaSep1($.expression),

    foreach_statement: $ => seq(
      kw('foreach'),
      '(',
      field('collection', $.expression),
      kw('as'),
      choice(
        field('value', $._foreach_value),
        seq(field('key', $.expression), '=>', field('value', $._foreach_value)),
      ),
      ')',
      choice(
        field('body', $.statement),
        seq(field('body', $.colon_block), kw('endforeach'), $._semicolon),
      ),
    ),

    _foreach_value: $ => choice($.expression, $.by_ref),

    by_ref: $ => seq('&', $.expression),

    switch_statement: $ => seq(
      kw('switch'),
      field('condition', $.parenthesized_expression),
      field('body', $.switch_block),
    ),

    switch_block: $ => choice(
      seq('{', optional($._semicolon), repeat(choice($.case_statement, $.default_statement)), '}'),
      seq(':', optional($._semicolon), repeat(choice($.case_statement, $.default_statement)), kw('endswitch'), $._semicolon),
    ),

    case_statement: $ => prec.right(seq(
      kw('case'),
      field('value', $.expression),
      choice(':', ';'),
      repeat($.statement),
    )),

    default_statement: $ => prec.right(seq(
      kw('default'),
      choice(':', ';'),
      repeat($.statement),
    )),

    break_statement: $ => seq(kw('break'), optional($.expression), $._semicolon),

    continue_statement: $ => seq(kw('continue'), optional($.expression), $._semicolon),

    return_statement: $ => seq(kw('return'), optional($.expression), $._semicolon),

    try_statement: $ => seq(
      kw('try'),
      field('body', $.compound_statement),
      repeat1(choice($.catch_clause, $.finally_clause)),
    ),

    catch_clause: $ => seq(
      kw('catch'),
      '(',
      field('type', $.type_list),
      optional(field('name', $.variable_name)),
      ')',
      field('body', $.compound_statement),
    ),

    type_list: $ => seq($.named_type, repeat(seq('|', $.named_type))),

    finally_clause: $ => seq(kw('finally'), field('body', $.compound_statement)),

    goto_statement: $ => seq(kw('goto'), field('label', $.name), $._semicolon),

    named_label_statement: $ => seq(field('label', $.name), ':'),

    declare_statement: $ => seq(
      kw('declare'),
      '(',
      commaSep1($.declare_directive),
      ')',
      choice(
        field('body', $.statement),
        seq(field('body', $.colon_block), kw('enddeclare'), $._semicolon),
      ),
    ),

    declare_directive: $ => seq(field('name', $.name), '=', field('value', $.expression)),

    namespace_definition: $ => choice(
      seq(kw('namespace'), field('name', $._namespace_name), $._semicolon),
      seq(kw('namespace'), optional(field('name', $._namespace_name)), field('body', $.compound_statement)),
    ),

    _namespace_name: $ => choice($.name, $.qualified_name),

    // use A\B as C, D;   use function a\b;   use A\{B, function c, const D};
    namespace_use_declaration: $ => seq(
      kw('use'),
      optional(field('type', choice(kw('function'), kw('const')))),
      choice(
        commaSep1($.namespace_use_clause),
        seq(
          field('prefix', alias($._namespace_prefix, $.namespace_name)),
          field('body', $.namespace_use_group),
        ),
      ),
      $._semicolon,
    ),

    namespace_use_clause: $ => seq(
      field('name', $._namespace_name),
      optional(seq(kw('as'), field('alias', $.name))),
    ),

    namespace_use_group: $ => seq('{', commaSepTrailing(alias($._namespace_use_group_clause, $.namespace_use_clause)), '}'),

    _namespace_use_group_clause: $ => seq(
      optional(field('type', choice(kw('function'), kw('const')))),
      field('name', $._namespace_name),
      optional(seq(kw('as'), field('alias', $.name))),
    ),

    const_declaration: $ => seq(
      optional(field('attributes', $.attribute_list)),
      kw('const'),
      commaSep1($.const_element),
      $._semicolon,
    ),

    // In a class, constants have modifiers and may have a type.
    _class_const_declaration: $ => seq(
      optional(field('attributes', $.attribute_list)),
      repeat($._modifier),
      kw('const'),
      optional(field('type', $.type)),
      commaSep1($.const_element),
      $._semicolon,
    ),

    const_element: $ => seq(
      field('name', choice($.name, alias(choice(kw('array'), kw('callable'), kw('static')), $.name))),
      '=',       field('value', $.expression),
    ),

    // __halt_compiler(); and the data after it.
    halt_compiler: $ => seq(
      kw('__halt_compiler'),
      '(', ')',
      choice(';', '?>'),
      optional(alias(/[\s\S]+/, $.text)),
    ),

    // Functions
    // ---------

    function_definition: $ => seq(
      optional(field('attributes', $.attribute_list)),
      kw('function'),
      optional(field('reference_modifier', $.reference_modifier)),
      field('name', $.name),
      field('parameters', $.formal_parameters),
      optional($._return_type),
      field('body', $.compound_statement),
    ),

    reference_modifier: _ => '&',

    _return_type: $ => seq(':', field('return_type', $.type)),

    formal_parameters: $ => seq('(', commaSepTrailing(choice(
      $.simple_parameter,
      $.variadic_parameter,
      $.property_promotion_parameter,
    )), ')'),

    simple_parameter: $ => seq(
      optional(field('attributes', $.attribute_list)),
      optional(field('type', $.type)),
      optional(field('reference_modifier', $.reference_modifier)),
      field('name', $.variable_name),
      optional(seq('=', field('default_value', $.expression))),
    ),

    variadic_parameter: $ => seq(
      optional(field('attributes', $.attribute_list)),
      optional(field('type', $.type)),
      optional(field('reference_modifier', $.reference_modifier)),
      '...',
      field('name', $.variable_name),
    ),

    property_promotion_parameter: $ => seq(
      optional(field('attributes', $.attribute_list)),
      repeat1(choice($.visibility_modifier, $.readonly_modifier, $.final_modifier)),
      optional(field('type', $.type)),
      optional(field('reference_modifier', $.reference_modifier)),
      field('name', $.variable_name),
      optional(seq('=', field('default_value', $.expression))),
      optional(field('hooks', $.property_hook_list)),
    ),

    // Types
    // -----

    type: $ => choice(
      $.optional_type,
      $.union_type,
      $.intersection_type,
      $._type_atom,
    ),

    _type_atom: $ => choice($.named_type, $.primitive_type),

    named_type: $ => choice($.name, $.qualified_name),

    // The keywords that are types. `int`, `string`, `void`, `mixed`, ... are
    // names, as they are to PHP.
    primitive_type: _ => choice(kw('array'), kw('callable'), kw('static'), kw('null'), kw('false'), kw('true')),

    optional_type: $ => seq('?', $._type_atom),

    union_type: $ => prec.left(seq(
      choice($._type_atom, $._parenthesized_type),
      repeat1(seq('|', choice($._type_atom, $._parenthesized_type))),
    )),

    _parenthesized_type: $ => seq('(', $.intersection_type, ')'),

    intersection_type: $ => seq(choice($._type_atom, $.intersection_type), '&', $._type_atom),

    // Classes
    // -------

    class_declaration: $ => seq(
      optional(field('attributes', $.attribute_list)),
      repeat($._class_modifier),
      kw('class'),
      field('name', $.name),
      optional(field('base', $.base_clause)),
      optional(field('interfaces', $.class_interface_clause)),
      field('body', $.declaration_list),
    ),

    _class_modifier: $ => choice($.abstract_modifier, $.final_modifier, $.readonly_modifier),

    base_clause: $ => seq(kw('extends'), commaSep1($._class_name)),

    class_interface_clause: $ => seq(kw('implements'), commaSep1($._class_name)),

    _class_name: $ => choice($.name, $.qualified_name),

    interface_declaration: $ => seq(
      optional(field('attributes', $.attribute_list)),
      kw('interface'),
      field('name', $.name),
      optional(field('base', $.base_clause)),
      field('body', $.declaration_list),
    ),

    trait_declaration: $ => seq(
      optional(field('attributes', $.attribute_list)),
      kw('trait'),
      field('name', $.name),
      field('body', $.declaration_list),
    ),

    enum_declaration: $ => seq(
      optional(field('attributes', $.attribute_list)),
      kw('enum'),
      field('name', $.name),
      optional(seq(':', field('backing_type', $.type))),
      optional(field('interfaces', $.class_interface_clause)),
      field('body', $.declaration_list),
    ),

    declaration_list: $ => seq('{', repeat($._member_declaration), '}'),

    _member_declaration: $ => choice(
      alias($._class_const_declaration, $.const_declaration),
      $.property_declaration,
      $.method_declaration,
      $.use_declaration,
      $.enum_case,
    ),

    _modifier: $ => choice(
      $.visibility_modifier,
      $.static_modifier,
      $.abstract_modifier,
      $.final_modifier,
      $.readonly_modifier,
      $.var_modifier,
    ),

    visibility_modifier: _ => choice(
      kw('public'), kw('protected'), kw('private'),
      // public(set), protected(set), private(set)
      setVisibility('public'),
      setVisibility('protected'),
      setVisibility('private'),
    ),

    static_modifier: _ => prec(1, kw('static')),
    abstract_modifier: _ => kw('abstract'),
    final_modifier: _ => kw('final'),
    readonly_modifier: _ => kw('readonly'),
    var_modifier: _ => kw('var'),

    property_declaration: $ => seq(
      optional(field('attributes', $.attribute_list)),
      repeat1($._modifier),
      optional(field('type', $.type)),
      choice(
        seq(commaSep1($.property_element), $._semicolon),
        seq($.property_element, field('hooks', $.property_hook_list)),
      ),
    ),

    property_element: $ => seq(
      field('name', $.variable_name),
      optional(seq('=', field('default_value', $.expression))),
    ),

    // { get => $this->x; set(int $v) { ... } }
    property_hook_list: $ => seq('{', repeat($.property_hook), '}'),

    property_hook: $ => seq(
      optional(field('attributes', $.attribute_list)),
      optional($.final_modifier),
      optional(field('reference_modifier', $.reference_modifier)),
      field('name', $.name),
      optional(field('parameters', $.formal_parameters)),
      choice(
        seq('=>', field('body', $.expression), $._semicolon),
        field('body', $.compound_statement),
        $._semicolon,
      ),
    ),

    method_declaration: $ => seq(
      optional(field('attributes', $.attribute_list)),
      repeat($._modifier),
      kw('function'),
      optional(field('reference_modifier', $.reference_modifier)),
      field('name', $.name),
      field('parameters', $.formal_parameters),
      optional($._return_type),
      choice(field('body', $.compound_statement), $._semicolon),
    ),

    // use A, B { A::x insteadof B; B::y as protected z; }
    use_declaration: $ => seq(
      kw('use'),
      commaSep1($._class_name),
      choice($._semicolon, field('body', $.use_list)),
    ),

    use_list: $ => seq('{', repeat(seq(choice($.use_instead_of_clause, $.use_as_clause), $._semicolon)), '}'),

    use_instead_of_clause: $ => seq(
      alias($._trait_member, $.class_constant_access_expression),
      kw('insteadof'),
      commaSep1($._class_name),
    ),

    use_as_clause: $ => seq(
      choice(alias($._trait_member, $.class_constant_access_expression), $.name),
      kw('as'),
      choice(
        seq(optional($.visibility_modifier), $.name),
        $.visibility_modifier,
      ),
    ),

    _trait_member: $ => seq(field('scope', $._class_name), '::', field('name', $.name)),

    enum_case: $ => seq(
      optional(field('attributes', $.attribute_list)),
      kw('case'),
      field('name', $.name),
      optional(seq('=', field('value', $.expression))),
      $._semicolon,
    ),

    // #[A, B(1)]
    attribute_list: $ => repeat1($.attribute_group),

    attribute_group: $ => seq('#[', commaSepTrailing($.attribute), ']'),

    attribute: $ => seq(
      field('name', choice($.name, $.qualified_name)),
      optional(field('arguments', $.arguments)),
    ),

    // Expressions
    // -----------

    expression: $ => choice(
      $.primary_expression,
      $.assignment_expression,
      $.reference_assignment_expression,
      $.augmented_assignment_expression,
      $.conditional_expression,
      $.binary_expression,
      $.unary_op_expression,
      $.cast_expression,
      $.update_expression,
      $.clone_expression,
      $.include_expression,
      $.include_once_expression,
      $.require_expression,
      $.require_once_expression,
      $.print_intrinsic,
      $.yield_expression,
      $.throw_expression,
      $.arrow_function,
      $.error_suppression_expression,
    ),

    primary_expression: $ => choice(
      $._variable,
      $.literal,
      $.name,
      $.qualified_name,
      $.class_constant_access_expression,
      $.function_call_expression,
      $.member_call_expression,
      $.nullsafe_member_call_expression,
      $.scoped_call_expression,
      $.array_creation_expression,
      $.list_literal,
      $.object_creation_expression,
      $.anonymous_function,
      $.match_expression,
      $.parenthesized_expression,
      $.shell_command_expression,
      $.isset_expression,
      $.empty_expression,
      $.eval_expression,
      $.exit_expression,
      // `enum` and `readonly` are only keywords before a declaration.
      alias(choice(kw('enum'), kw('readonly')), $.name),
    ),

    _variable: $ => choice(
      $.variable_name,
      $.dynamic_variable_name,
      $.member_access_expression,
      $.nullsafe_member_access_expression,
      $.scoped_property_access_expression,
      $.subscript_expression,
    ),

    _simple_variable: $ => choice($.variable_name, $.dynamic_variable_name),

    variable_name: _ => new RegExp(`\\$${IDENT}`),

    // $$a, ${'a'}
    dynamic_variable_name: $ => choice(
      seq('$', $._simple_variable),
      seq('${', $.expression, '}'),
    ),

    // Foo\Bar, \Foo, namespace\Foo
    qualified_name: $ => seq(
      field('prefix', alias($._namespace_prefix, $.namespace_name)),
      $.name,
    ),

    _namespace_prefix: _ => token(new RegExp(`\\\\(${IDENT}\\\\)*|(${IDENT}\\\\)+`)),

    parenthesized_expression: $ => seq('(', $.expression, ')'),

    assignment_expression: $ => prec.right(PREC.ASSIGN, seq(
      field('left', $._assignment_target),
      '=',
      field('right', $.expression),
    )),

    _assignment_target: $ => choice($._variable, $.list_literal, $.array_creation_expression),

    reference_assignment_expression: $ => prec.right(PREC.ASSIGN, seq(
      field('left', $._assignment_target),
      '=',
      '&',
      field('right', $.expression),
    )),

    augmented_assignment_expression: $ => prec.right(PREC.ASSIGN, seq(
      field('left', $._variable),
      field('operator', choice('+=', '-=', '*=', '/=', '.=', '%=', '**=', '&=', '|=', '^=', '<<=', '>>=', '??=')),
      field('right', $.expression),
    )),

    conditional_expression: $ => prec.left(PREC.TERNARY, seq(
      field('condition', $.expression),
      '?',
      optional(field('body', $.expression)),
      ':',
      field('alternative', $.expression),
    )),

    binary_expression: $ => choice(
      ...[
        [kw('or'), PREC.OR_KW],
        [kw('xor'), PREC.XOR_KW],
        [kw('and'), PREC.AND_KW],
        ['||', PREC.OR],
        ['&&', PREC.AND],
        ['|', PREC.BIT_OR],
        ['^', PREC.BIT_XOR],
        ['&', PREC.BIT_AND],
        ['==', PREC.EQUALITY],
        ['!=', PREC.EQUALITY],
        ['<>', PREC.EQUALITY],
        ['===', PREC.EQUALITY],
        ['!==', PREC.EQUALITY],
        ['<=>', PREC.EQUALITY],
        ['<', PREC.RELATIONAL],
        ['>', PREC.RELATIONAL],
        ['<=', PREC.RELATIONAL],
        ['>=', PREC.RELATIONAL],
        ['|>', PREC.PIPE],
        ['.', PREC.CONCAT],
        ['<<', PREC.SHIFT],
        ['>>', PREC.SHIFT],
        ['+', PREC.PLUS],
        ['-', PREC.PLUS],
        ['*', PREC.TIMES],
        ['/', PREC.TIMES],
        ['%', PREC.TIMES],
      ].map(([op, p]) => prec.left(p, seq(
        field('left', $.expression),
        field('operator', op),
        field('right', $.expression),
      ))),
      prec.left(PREC.INSTANCEOF, seq(
        field('left', $.expression),
        field('operator', kw('instanceof')),
        field('right', choice($.expression, $.relative_scope)),
      )),
      prec.right(PREC.COALESCE, seq(field('left', $.expression), field('operator', '??'), field('right', $.expression))),
      prec.right(PREC.POW, seq(field('left', $.expression), field('operator', '**'), field('right', $.expression))),
    ),

    unary_op_expression: $ => choice(
      prec(PREC.NOT, seq(field('operator', '!'), field('argument', $.expression))),
      prec(PREC.UNARY, seq(field('operator', choice('-', '+', '~')), field('argument', $.expression))),
    ),

    error_suppression_expression: $ => prec(PREC.UNARY, seq('@', $.expression)),

    // (int) $x. The parentheses are part of the cast_type token.
    cast_expression: $ => prec(PREC.UNARY, seq(
      field('type', $.cast_type),
      field('value', $.expression),
    )),

    cast_type: _ => token(new RegExp(`\\([ \\t]*(${CAST_TYPES.map(caseInsensitive).join('|')})[ \\t]*\\)`)),

    update_expression: $ => choice(
      prec(PREC.UNARY, seq(field('operator', choice('++', '--')), field('argument', $.primary_expression))),
      prec(PREC.CALL, seq(field('argument', $.primary_expression), field('operator', choice('++', '--')))),
    ),

    // clone $a, clone($a, ['b' => 1]). `clone($a)` is the former.
    clone_expression: $ => prec(PREC.CLONE, seq(kw('clone'), choice(
      $.expression,
      field('arguments', alias($._clone_arguments, $.arguments)),
    ))),

    _clone_arguments: $ => seq('(', choice(
      seq($.argument, ',', commaSepTrailing($.argument)),
      alias($._named_argument, $.argument),
      alias($._unpacking_argument, $.argument),
      alias($._placeholder, $.argument),
    ), ')'),

    include_expression: $ => prec.right(PREC.INCLUDE, seq(kw('include'), $.expression)),
    include_once_expression: $ => prec.right(PREC.INCLUDE, seq(kw('include_once'), $.expression)),
    require_expression: $ => prec.right(PREC.INCLUDE, seq(kw('require'), $.expression)),
    require_once_expression: $ => prec.right(PREC.INCLUDE, seq(kw('require_once'), $.expression)),

    print_intrinsic: $ => prec.right(PREC.PRINT, seq(kw('print'), $.expression)),

    // yield, yield $v, yield $k => $v, yield from $gen
    yield_expression: $ => prec.right(PREC.YIELD, choice(
      seq(kw('yield'), optional(choice(
        $.expression,
        seq(field('key', $.expression), '=>', field('value', $.expression)),
      ))),
      seq(kw('yield'), kw('from'), $.expression),
    )),

    throw_expression: $ => prec.right(PREC.THROW, seq(kw('throw'), $.expression)),

    isset_expression: $ => seq(kw('isset'), '(', commaSepTrailing($.expression), ')'),
    empty_expression: $ => seq(kw('empty'), '(', $.expression, ')'),
    eval_expression: $ => seq(kw('eval'), '(', $.expression, ')'),

    exit_expression: $ => prec.right(seq(
      choice(kw('exit'), kw('die')),
      optional(field('arguments', $.arguments)),
    )),

    // Calls and member access
    // -----------------------

    function_call_expression: $ => prec(PREC.CALL, seq(
      field('function', $.primary_expression),
      field('arguments', $.arguments),
    )),

    member_access_expression: $ => prec(PREC.MEMBER, seq(
      field('object', $.primary_expression),
      '->',
      field('name', $._member_name),
    )),

    nullsafe_member_access_expression: $ => prec(PREC.MEMBER, seq(
      field('object', $.primary_expression),
      '?->',
      field('name', $._member_name),
    )),

    member_call_expression: $ => prec(PREC.MEMBER + 1, seq(
      field('object', $.primary_expression),
      '->',
      field('name', $._member_name),
      field('arguments', $.arguments),
    )),

    nullsafe_member_call_expression: $ => prec(PREC.MEMBER + 1, seq(
      field('object', $.primary_expression),
      '?->',
      field('name', $._member_name),
      field('arguments', $.arguments),
    )),

    _member_name: $ => choice($.name, $._simple_variable, seq('{', $.expression, '}')),

    _scope: $ => choice($.primary_expression, $.relative_scope),

    relative_scope: _ => kw('static'),

    scoped_call_expression: $ => prec(PREC.MEMBER + 1, seq(
      field('scope', $._scope),
      '::',
      field('name', $._member_name),
      field('arguments', $.arguments),
    )),

    scoped_property_access_expression: $ => prec(PREC.MEMBER, seq(
      field('scope', $._scope),
      '::',
      field('name', $._simple_variable),
    )),

    // A::B, A::class, A::{$name}
    class_constant_access_expression: $ => prec(PREC.MEMBER, seq(
      field('scope', $._scope),
      '::',
      field('name', choice($.name, alias(kw('class'), $.name), seq('{', $.expression, '}'))),
    )),

    subscript_expression: $ => prec(PREC.MEMBER, seq(
      field('object', $.primary_expression),
      '[', optional(field('index', $.expression)), ']',
    )),

    arguments: $ => seq('(', commaSepTrailing($.argument), ')'),

    argument: $ => choice($._positional_argument, $._named_argument),

    _positional_argument: $ => choice(
      $.expression,
      $._unpacking_argument,
      $._placeholder,
    ),

    _unpacking_argument: $ => seq(alias('...', $.variadic_unpacking), $.expression),

    _named_argument: $ => seq(
      field('name', choice($.name, alias($._reserved_argument_name, $.name))),
      ':',
      choice($.expression, alias('?', $.argument_placeholder)),
    ),

    // foo(...) and, since PHP 8.6, foo(?, 1, ...)
    _placeholder: $ => choice(
      alias('...', $.variadic_placeholder),
      alias('?', $.argument_placeholder),
    ),

    // Keywords that start an expression and are used to name arguments.
    _reserved_argument_name: _ => choice(...[
      'array', 'list', 'null', 'true', 'false', 'static', 'throw', 'function',
      'fn', 'new', 'clone', 'match', 'print', 'include', 'require', 'exit',
      'empty', 'isset', 'yield', 'enum', 'readonly',
    ].map(kw)),

    // new Foo(1), new class {}, new $cls, new (expr)
    object_creation_expression: $ => choice(
      prec.right(PREC.NEW, seq(
        kw('new'),
        field('class', $._new_class),
        optional(field('arguments', $.arguments)),
      )),
      prec.right(PREC.NEW, seq(
        kw('new'),
        optional(field('attributes', $.attribute_list)),
        repeat($._class_modifier),
        kw('class'),
        optional(field('arguments', $.arguments)),
        optional(field('base', $.base_clause)),
        optional(field('interfaces', $.class_interface_clause)),
        field('body', $.declaration_list),
      )),
    ),

    _new_class: $ => choice(
      $.name,
      $.qualified_name,
      $.relative_scope,
      $.parenthesized_expression,
      $._new_variable,
    ),

    // The variables `new` takes a class name from: `new $a->b['c']()`
    // creates an instance of the class `$a->b['c']` names.
    _new_variable: $ => choice(
      $.variable_name,
      $.dynamic_variable_name,
      alias($._new_member_access, $.member_access_expression),
      alias($._new_nullsafe_member_access, $.nullsafe_member_access_expression),
      alias($._new_subscript, $.subscript_expression),
      alias($._new_scoped_property_access, $.scoped_property_access_expression),
    ),

    _new_member_access: $ => prec(PREC.MEMBER, seq(field('object', $._new_variable), '->', field('name', $._member_name))),
    _new_nullsafe_member_access: $ => prec(PREC.MEMBER, seq(field('object', $._new_variable), '?->', field('name', $._member_name))),
    _new_subscript: $ => prec(PREC.MEMBER, seq(field('object', $._new_variable), '[', optional(field('index', $.expression)), ']')),
    _new_scoped_property_access: $ => prec(PREC.MEMBER, seq(field('scope', $._new_scope), '::', field('name', $._simple_variable))),
    _new_scope: $ => choice(prec(1, $.name), prec(1, $.qualified_name), prec(1, $.relative_scope), prec(1, $._new_variable)),

    anonymous_function: $ => seq(
      optional(field('attributes', $.attribute_list)),
      optional($.static_modifier),
      kw('function'),
      optional(field('reference_modifier', $.reference_modifier)),
      field('parameters', $.formal_parameters),
      optional($.anonymous_function_use_clause),
      optional($._return_type),
      field('body', $.compound_statement),
    ),

    anonymous_function_use_clause: $ => seq(
      kw('use'),
      '(',
      commaSepTrailing(choice($.variable_name, $.by_ref)),
      ')',
    ),

    arrow_function: $ => prec.right(PREC.ARROW, seq(
      optional(field('attributes', $.attribute_list)),
      optional($.static_modifier),
      kw('fn'),
      optional(field('reference_modifier', $.reference_modifier)),
      field('parameters', $.formal_parameters),
      optional($._return_type),
      '=>',
      field('body', $.expression),
    )),

    match_expression: $ => seq(
      kw('match'),
      field('condition', $.parenthesized_expression),
      field('body', $.match_block),
    ),

    match_block: $ => seq('{', commaSepTrailing(choice($.match_conditional_expression, $.match_default_expression)), '}'),

    match_conditional_expression: $ => seq(
      field('conditional_expressions', $.match_condition_list),
      '=>',
      field('return_expression', $.expression),
    ),

    match_condition_list: $ => seq(commaSep1($.expression), optional(',')),

    match_default_expression: $ => seq(
      kw('default'),
      optional(','),
      '=>',
      field('return_expression', $.expression),
    ),

    // [1, 'a' => 2, ...$x, &$y], array(...), and destructuring with holes:
    // [, $b] = $pair.
    array_creation_expression: $ => choice(
      seq(kw('array'), '(', optional($._array_elements), ')'),
      seq('[', optional($._array_elements), ']'),
    ),

    list_literal: $ => seq(kw('list'), '(', optional($._array_elements), ')'),

    _array_elements: $ => choice(
      seq($.array_element_initializer, repeat(seq(',', optional($.array_element_initializer)))),
      repeat1(seq(',', optional($.array_element_initializer))),
    ),

    array_element_initializer: $ => choice(
      field('value', choice($.expression, $.by_ref)),
      seq(field('key', $.expression), '=>', field('value', choice($.expression, $.by_ref))),
      seq('...', field('value', $.expression)),
    ),

    // Literals
    // --------

    literal: $ => choice(
      $.integer,
      $.float,
      $.string,
      $.encapsed_string,
      $.heredoc,
      $.nowdoc,
      $.boolean,
      $.null,
    ),

    boolean: _ => choice(kw('true'), kw('false')),

    null: _ => kw('null'),

    integer: _ => token(choice(
      /0[xX][0-9a-fA-F]+(_[0-9a-fA-F]+)*/,
      /0[bB][01]+(_[01]+)*/,
      /0([oO]|_)?[0-7]+(_[0-7]+)*/,
      /0|[1-9][0-9]*(_[0-9]+)*/,
    )),

    float: _ => token(choice(
      /[0-9]+(_[0-9]+)*\.([0-9]+(_[0-9]+)*)?([eE][+-]?[0-9]+(_[0-9]+)*)?/,
      /\.[0-9]+(_[0-9]+)*([eE][+-]?[0-9]+(_[0-9]+)*)?/,
      /[0-9]+(_[0-9]+)*[eE][+-]?[0-9]+(_[0-9]+)*/,
    )),

    // 'single quoted'
    string: _ => token(seq(optional(/[bB]/), "'", /([^'\\]|\\[\s\S])*/, "'")),

    // "double quoted, with $interpolation"
    encapsed_string: $ => seq(
      alias(/[bB]?"/, '"'),
      repeat(choice($._interpolated_piece, alias(choice($._string_text, $._string_space), $.string_content))),
      alias(token.immediate('"'), '"'),
    ),

    // No text starts with `#`, `/` or whitespace: the lexer follows a comment
    // along with the text, and would take it once the text stops at a `$` or
    // `{`. Those characters have tokens of their own.
    _string_text: _ => piece(/([^"$\\{#/\s]|\{+[^"$\\{])([^"$\\{]|\{+[^"$\\{])*/),

    // `command`
    shell_command_expression: $ => seq(
      '`',
      repeat(choice($._interpolated_piece, alias(choice($._shell_text, $._string_space), $.string_content))),
      alias(token.immediate('`'), '`'),
    ),

    _shell_text: _ => piece(/([^`$\\{#/\s]|\{+[^`$\\{])([^`$\\{]|\{+[^`$\\{])*/),

    // The pieces of a string other than its text.
    _interpolated_piece: $ => choice(
      $.escape_sequence,
      alias($._comment_character, $.string_content),
      alias($._lone_backslash, $.string_content),
      alias($._lone_dollar, $.string_content),
      prec(-1, alias($._lone_brace, $.string_content)),
      $._simple_interpolation,
      $.complex_interpolation,
      alias($._dollar_brace_interpolation, $.dynamic_variable_name),
    ),

    escape_sequence: _ => token.immediate(prec(PIECE + 1, /\\([nrtvef\\$"]|[0-7]{1,3}|x[0-9a-fA-F]{1,2}|u\{[0-9a-fA-F]+\})/)),
    _string_space: _ => piece(/\s+/),
    _comment_character: _ => piece(/[#\/]/),
    _lone_backslash: _ => piece(/\\[^\r\n]?/),
    _lone_dollar: _ => token.immediate('$'),
    _lone_brace: _ => piece('{'),

    // $a, $a[0], $a[key], $a[$i], $a->b, $a?->b
    _simple_interpolation: $ => choice(
      $.variable_name,
      alias($._interpolated_subscript, $.subscript_expression),
      alias($._interpolated_member_access, $.member_access_expression),
      alias($._interpolated_nullsafe_member_access, $.nullsafe_member_access_expression),
    ),

    _interpolated_subscript: $ => seq(
      field('object', $.variable_name),
      alias(token.immediate(prec(PREC.STRING_OP, '[')), '['),
      field('index', choice(
        alias(token.immediate(/-?([0-9]+|0[xX][0-9a-fA-F]+|0[bB][01]+)/), $.integer),
        $.name,
        $.variable_name,
      )),
      alias(token.immediate(']'), ']'),
    ),

    _interpolated_member_access: $ => seq(
      field('object', $.variable_name),
      alias(token.immediate(prec(PREC.STRING_OP, '->')), '->'),
      field('name', $.name),
    ),

    _interpolated_nullsafe_member_access: $ => seq(
      field('object', $.variable_name),
      alias(token.immediate(prec(PREC.STRING_OP, '?->')), '?->'),
      field('name', $.name),
    ),

    // {$a->b['c']->d()}
    complex_interpolation: $ => prec(1, seq(
      alias($._lone_brace, '{'),
      $._interpolated_variable,
      '}',
    )),

    // The variables PHP accepts in {$...}: a variable and what follows it.
    _interpolated_variable: $ => choice(
      $.variable_name,
      alias($._iv_member_access, $.member_access_expression),
      alias($._iv_nullsafe_member_access, $.nullsafe_member_access_expression),
      alias($._iv_member_call, $.member_call_expression),
      alias($._iv_nullsafe_member_call, $.nullsafe_member_call_expression),
      alias($._iv_subscript, $.subscript_expression),
      alias($._iv_call, $.function_call_expression),
      alias($._iv_scoped_property_access, $.scoped_property_access_expression),
      alias($._iv_scoped_call, $.scoped_call_expression),
    ),

    _iv_member_access: $ => prec(PREC.MEMBER, seq(field('object', $._interpolated_variable), '->', field('name', $._member_name))),
    _iv_nullsafe_member_access: $ => prec(PREC.MEMBER, seq(field('object', $._interpolated_variable), '?->', field('name', $._member_name))),
    _iv_member_call: $ => prec(PREC.MEMBER + 1, seq(field('object', $._interpolated_variable), '->', field('name', $._member_name), field('arguments', $.arguments))),
    _iv_nullsafe_member_call: $ => prec(PREC.MEMBER + 1, seq(field('object', $._interpolated_variable), '?->', field('name', $._member_name), field('arguments', $.arguments))),
    _iv_subscript: $ => prec(PREC.MEMBER, seq(field('object', $._interpolated_variable), '[', optional(field('index', $.expression)), ']')),
    _iv_call: $ => prec(PREC.CALL, seq(field('function', $._interpolated_variable), field('arguments', $.arguments))),
    _iv_scoped_property_access: $ => prec(PREC.MEMBER, seq(field('scope', $._interpolated_variable), '::', field('name', $._simple_variable))),
    _iv_scoped_call: $ => prec(PREC.MEMBER + 1, seq(field('scope', $._interpolated_variable), '::', field('name', $._member_name), field('arguments', $.arguments))),

    // ${name}, ${expr}
    _dollar_brace_interpolation: $ => seq(
      alias(token.immediate(prec(PIECE, '${')), '${'),
      $.expression,
      '}',
    ),

    // Heredocs and nowdocs
    // --------------------

    heredoc: $ => choice(...HEREDOC_FAMILIES.map(f => $[`_heredoc_${f}`])),
    nowdoc: $ => choice(...HEREDOC_FAMILIES.map(f => $[`_nowdoc_${f}`])),

    // Starts: `<<<EOT`, `<<<"EOT"` or `<<<'EOT'`, the newline and the first
    // line's indentation. A word in HEREDOC_WORDS takes its own start; other
    // upper-case delimiters the `upper` start, and the rest the `other`
    // start.
    ...Object.fromEntries(HEREDOC_FAMILIES.flatMap(f => {
      const word = typeof f === 'number' ? escapeRegExp(HEREDOC_WORDS[f])
        : f === 'upper' ? '[A-Z_][A-Z0-9_]*' : IDENT;
      const p = typeof f === 'number' ? 3 : f === 'upper' ? 2 : 1;
      return [
        [`_heredoc_start_${f}`, _ => token(prec(p, new RegExp(`[bB]?<<<[ \\t]*(${word}|"${word}")${NEWLINE}`)))],
        [`_nowdoc_start_${f}`, _ => token(prec(p, new RegExp(`[bB]?<<<[ \\t]*'${word}'${NEWLINE}`)))],
      ];
    })),

    // Ends, lexed at the start of a line, after its indentation. Declared
    // before `_heredoc_word`, which wins over an end only when it is longer.
    ...Object.fromEntries(HEREDOC_FAMILIES.map(f => {
      const word = typeof f === 'number' ? escapeRegExp(HEREDOC_WORDS[f])
        : f === 'upper' ? '[A-Z_][A-Z0-9_]*' : IDENT;
      return [`_heredoc_end_${f}`, _ => piece(new RegExp(word))];
    })),

    // A word at the start of a body line. When the end is a word of
    // HEREDOC_WORDS it is exact: PHP too ends a body at the first line that
    // starts with the delimiter as a whole word. For the other ends any word
    // would do, so there this token takes the next character along where
    // that shows the line is text (`foo bar`, `foo: 1`, `foo.bar`), and is
    // then the longer match. Closing delimiters are followed by `;`, `,`,
    // `)`, `]`, `.` or nothing.
    _heredoc_word: _ => piece(new RegExp(IDENT)),
    _heredoc_loose_word: _ => piece(new RegExp(String.raw`${IDENT}([^;,)\].\r\n$\\{]|[.;][a-z]|\{+[^$\\{\r\n])?`)),

    // The start of a body line that does not start with a letter.
    _heredoc_line_start: _ => piece(new RegExp(String.raw`([\x00-\x08\x0b\x0c\x0e-\x1f!"%-.0-@\[\]^\x60|-\x7f]|\{+[^$\\{\r\n])${HEREDOC_TEXT}*`)),
    _nowdoc_line_start: _ => piece(/[\x00-\x08\x0b\x0c\x0e-\x1f!"$-.0-@\[-^\x60{-\x7f][^\r\n]*/),

    _heredoc_text: _ => piece(new RegExp(String.raw`([^$\\{\r\n#/ \t]|\{+[^$\\{\r\n])${HEREDOC_TEXT}*`)),
    _heredoc_space: _ => piece(/[ \t]+/),
    _nowdoc_text: _ => piece(/[^\s#/][^\r\n]*/),
    // A newline in a body takes the next line's indentation with it, so that
    // no token at the start of a line starts with whitespace.
    _heredoc_newline: _ => piece(new RegExp(NEWLINE)),

    // Lines of a body: a start, then any pieces.
    ...Object.fromEntries(['', '_loose'].flatMap(loose => [
      [`_heredoc${loose}_line`, $ => seq(
        optional(choice(
          seq(
            alias(choice($[`_heredoc${loose}_word`], $._heredoc_line_start), $.string_content),
            repeat($._heredoc_piece),
          ),
          seq($._interpolated_piece, repeat($._heredoc_piece)),
        )),
        alias($._heredoc_newline, $.string_content),
      )],
      [`_nowdoc${loose}_line`, $ => seq(
        optional(seq(
          alias(choice($[`_heredoc${loose}_word`], $._nowdoc_line_start, $._comment_character), $.string_content),
          repeat(alias(choice($._nowdoc_text, $._heredoc_space, $._comment_character), $.string_content)),
        )),
        alias($._heredoc_newline, $.string_content),
      )],
    ])),

    _heredoc_piece: $ => choice(
      $._interpolated_piece,
      alias(choice($._heredoc_text, $._heredoc_space), $.string_content),
    ),

    ...Object.fromEntries(HEREDOC_FAMILIES.flatMap(f => {
      const loose = typeof f === 'number' ? '' : '_loose';
      return [
        [`_heredoc_${f}`, $ => seq(
          alias($[`_heredoc_start_${f}`], $.heredoc_start),
          optional(alias(repeat1($[`_heredoc${loose}_line`]), $.heredoc_body)),
          alias($[`_heredoc_end_${f}`], $.heredoc_end),
        )],
        [`_nowdoc_${f}`, $ => seq(
          alias($[`_nowdoc_start_${f}`], $.heredoc_start),
          optional(alias(repeat1($[`_nowdoc${loose}_line`]), $.nowdoc_body)),
          alias($[`_heredoc_end_${f}`], $.heredoc_end),
        )],
      ];
    })),

    // Last, so that a keyword wins over a name of the same length where both
    // are valid.
    name: _ => new RegExp(IDENT),
  }),
});
