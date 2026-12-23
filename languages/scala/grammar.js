/**
 * @file Scala grammar for tree-sitter
 * @license MIT
 *
 * Scala 3, and the Scala 2 syntax still in common use, with no external
 * scanner.
 *
 * Scala separates statements by line breaks, and Scala 3 delimits blocks by
 * indentation. Other grammars track both in an external scanner. Here the
 * line breaks carry the indentation instead, as in this repository's Python
 * grammar:
 *
 * - **A line break is one token per indentation width.** `_nl_2` is a line
 *   break (with any blank lines before it) followed by an indentation of two
 *   levels. A level is a tab or two spaces, and an odd space is not counted.
 *   Every width from MAX_INDENT levels on shares `_nl_deep`. The lexer takes
 *   the longest match, so the token says how far the next line is indented.
 * - **An indented block is a run of statements separated by line breaks of
 *   one width.** `_block_2` is `_nl_2 statement (_nl_2 statement)*`. Every
 *   place where Scala 3 may open an indentation region (after `=`, `=>`,
 *   `then`, a `:` at the end of a line, ...) takes a block of any width. The
 *   block goes on while the line breaks have its width and ends at any other,
 *   which then belongs to an enclosing block or braces.
 * - **Inside braces and at the top level, any line break separates two
 *   statements.**
 * - **Where a statement cannot end, a line break is not a token.**
 *   tree-sitter only lexes the tokens the parse state accepts, so after an
 *   infix operator, a `,` or a `(` it is skipped like a space.
 * - **Lines that continue an expression start with a token of their own.** A
 *   `.`, or an operator followed by a space, at the start of a line comes with
 *   the line break before it (`_nl_dot`, `_nl_operator`). It is longer than
 *   the plain line break, so it wins. So do `:`, `=`, `=>`, `extends`, `with`
 *   and `derives`.
 * - **`else`, `then`, `do`, `yield`, `catch` and `finally`** may be followed
 *   by a line break that has to stay a token, so they cannot do that. The
 *   parser tries both readings of the line break before them. It does the same
 *   for parameters on the next line.
 *
 * The parse table needs a state for every set of tokens that can follow an
 * expression. Left alone, that set depends on the widths of all the blocks
 * around it, and the generator runs out of memory. Three things keep it small:
 *
 * - **Every expression, statement and type can be followed by the same
 *   tokens.** `followed` gives those rules an alternative that ends in any
 *   token that can follow them somewhere (`_follower`) and then in a token that
 *   matches nothing (`_never`). It never applies, but the generator now sees
 *   one set instead of thousands. Its precedence is the lowest, so it never
 *   wins from a real rule.
 * - **An expression that ends in an indented block is a `_block_operand`.**
 *   Only a `.` or an operator on a new line can go on after it. As an ordinary
 *   operand, all that can follow an operand could follow the last statement of
 *   the block too.
 * - **Where one line break token is valid, all of them are**
 *   (`_other_line_break`), and where none is, a line break is a token as well
 *   (`_skipped_line_break`). Otherwise the lexer has a copy of its states for
 *   every width.
 *
 * A comment on a line of its own takes the line break before it into its
 * token, as it may have any indentation. Otherwise its line break would end
 * the block it is in. A block comment does so only if it goes on after its
 * first line, since code may follow a shorter one (`/** a *\/ def f`).
 */

/// <reference types="tree-sitter-cli/dsl" />
// @ts-check

// Indentation levels with a line break token of their own. Deeper lines share
// `_nl_deep`.
const MAX_INDENT = Number(process.env.SCALA_MAX_INDENT || 20);
/** @type {(number | 'deep')[]} */
const WIDTHS = [...Array(MAX_INDENT).keys(), 'deep'];

const PREC = {
  control: 1,
  assign: 2,
  ascription: 3,
  match: 5,
  leading: 6,
  // Also postfix operators.
  alpha: 7,
  pipe: 8,
  caret: 9,
  amp: 10,
  eq: 11,
  lt: 12,
  colon: 13,
  plus: 14,
  times: 15,
  other: 16,
  prefix: 17,
  simple: 18,
};

// Lexical precedence. A line break token outranks the others, which could also
// skip the line break; without this the lexer has many times more states, to
// keep track of every token after every indentation width. The tokens that
// include the start of the next line outrank the plain line break. A comment
// outranks the line break tokens; the text of a string or block comment
// outranks a comment, so `"// x"` is a string.
const LEX = {
  OP: 0,
  OP_RIGHT: 1,
  OP_ASSIGN: 2,
  LINE_BREAK: 3,
  LINE_START: 4,
  COMMENT: 5,
  COMMENT_TEXT: 6,
  STRING_TEXT: 7,
};

// Hard keywords. They are never identifiers.
const RESERVED = [
  'abstract', 'case', 'catch', 'class', 'def', 'do', 'else', 'enum', 'export',
  'extends', 'false', 'final', 'finally', 'for', 'given', 'if', 'implicit',
  'import', 'lazy', 'match', 'new', 'null', 'object', 'override', 'package',
  'private', 'protected', 'return', 'sealed', 'super', 'then', 'this',
  'throw', 'trait', 'true', 'try', 'type', 'val', 'var', 'while', 'with',
  'yield', '_',
];

// Characters of symbolic operators, for use in a character class.
// `\p{Sm}` has `<`, `=`, `>`, `+`, `|` and `~` too.
const SYMBOL = '[\\p{Sm}\\p{So}&&[^\\x00-\\x7F]]';
const OPCH = `!#%&*+\\-/:<=>?@\\\\^|~${SYMBOL}`;

// Infix operator classes, by first character, from lowest to highest
// precedence.
/** @type {[string, string, number][]} */
const OP_CLASSES = [
  ['pipe', '\\|', PREC.pipe],
  ['caret', '\\^', PREC.caret],
  ['amp', '&', PREC.amp],
  ['eq', '=!', PREC.eq],
  ['lt', '<>', PREC.lt],
  ['colon', ':', PREC.colon],
  ['plus', '+\\-', PREC.plus],
  ['times', '*/%', PREC.times],
  ['other', `#?@\\\\~${SYMBOL}`, PREC.other],
];

// Single-character operators that are also tokens of their own elsewhere
// (`*` in `xs*`, `|` in patterns, `-` in variance, ...). Where both are valid
// the lexer prefers the string, so the operator rules take them too.
/** @type {Record<string, string[]>} */
const OP_LITERALS = {
  pipe: ['|'],
  caret: ['^'],
  eq: ['!'],
  plus: ['+', '-'],
  times: ['*'],
  other: ['#', '@', '~', '?'],
};

// An operator that may start a line: any but `=`, `=>` and `<-`, which are not
// operators (`def f: T\n  = x`), `@`, `#`, `:`, and `???`, which is a value.
const LEADING_OPERATOR = [
  `[!%&*+\\->\\\\^|~${SYMBOL}][${OPCH}]*`,
  `\\?([!#%&*+\\-/:<=>@\\\\^|~][${OPCH}]*)?`,
  // Not a comment.
  `/([!#%&+\\-:<=>?@\\\\^|~${SYMBOL}][${OPCH}]*)?`,
  `[@#:=<][${OPCH}][${OPCH}]+`,
  '<',
  '`[^`\\r\\n]+`',
  `[@#:][${OPCH}]`,
  `=[!#%&*+\\-/:<=?@\\\\^|~]`,
  `<[!#%&*+/:<=>?@\\\\^|~]`,
].join('|');

const BLANK_LINES = '(\\r?\\n[ \\t\\f]*)*\\r?\\n\\f*';
const LEVEL = '(\\t|  )';

// A regex source for the line break token of one indentation width.
/** @param {number | 'deep'} width */
function lineBreak(width) {
  if (width === 'deep') return `${BLANK_LINES}${LEVEL}{${MAX_INDENT}}[ \\t]*`;
  if (width === 0) return `${BLANK_LINES} ?`;
  return `${BLANK_LINES}${LEVEL}{${width}} ?`;
}

/**
 * @param {RuleOrLiteral} rule
 * @param {RuleOrLiteral} separator
 */
function sep1(rule, separator) {
  return seq(rule, repeat(seq(separator, rule)));
}

/** @param {RuleOrLiteral} rule */
function commaSep1(rule) {
  return sep1(rule, ',');
}

/** One or more, separated by commas, with an optional trailing comma.
 * @param {RuleOrLiteral} rule */
function commaList1(rule) {
  return seq(commaSep1(rule), optional(','));
}

/** What can come between an expression in parentheses and the `,` or `)` after
 * it (a line break is a token after any expression).
 * @param {GrammarSymbols<string>} $ */
function expressionEnd($) {
  return optional(choice(';', $._newline));
}

/** Like `commaList1` for rules that hold expressions, with a line break
 * before a comma or the closing parenthesis.
 * @param {GrammarSymbols<string>} $
 * @param {RuleOrLiteral} rule */
function expressionList1($, rule) {
  return seq(
    rule,
    repeat(seq(expressionEnd($), ',', rule)),
    expressionEnd($),
    optional(','),
  );
}

/** Infix expressions with operands `[left, right]`. The left operand of
 * `atLineStart` ends in an indented block, so the operator is on a new line.
 * @param {GrammarSymbols<string>} $
 * @param {[RuleOrLiteral, RuleOrLiteral]} operands
 * @param {[RuleOrLiteral, RuleOrLiteral]} atLineStart */
function infixRules($, operands, atLineStart) {
  /** @param {string} name */
  const operator = (name) => choice(
    alias($[`_op_${name}`], $.operator_identifier),
    ...(OP_LITERALS[name] || []).map((l) => alias(l, $.operator_identifier)),
  );
  /**
   * @param {RuleOrLiteral} op
   * @param {[RuleOrLiteral, RuleOrLiteral]} operands */
  const infix = (op, [left, right]) => seq(
    field('left', left),
    field('operator', op),
    field('right', right),
  );
  const lineOperator = alias($._nl_operator, $.operator_identifier);
  return choice(
    ...OP_CLASSES.map(([name, , p]) => prec.left(p, infix(operator(name), operands))),
    // An operator that ends in `:` is right-associative.
    ...OP_CLASSES.map(([name, , p]) => prec.right(p, infix(
      alias($[`_op_${name}_right`], $.operator_identifier), operands,
    ))),
    prec.left(PREC.alpha, infix($.identifier, operands)),
    prec.left(PREC.leading, infix(lineOperator, operands)),
    prec.left(PREC.leading, infix(lineOperator, atLineStart)),
  );
}

/** An alternative of `rule` that never matches, for its `_follower`.
 * @param {GrammarSymbols<string>} $
 * @param {RuleOrLiteral} rule */
function followed($, rule) {
  return prec(-100, seq(rule, $._follower));
}

module.exports = grammar({
  name: 'scala',

  extras: $ => [
    /[ \t\f\v\u00A0\uFEFF\u2060\u200B]/,
    $._skipped_line_break,
    $.comment,
    $.block_comment,
  ],

  word: $ => $.identifier,

  reserved: {
    global: _ => RESERVED,
  },

  supertypes: $ => [
    $._definition,
    $._pattern,
  ],

  inline: $ => [
    $._newline,
    $._type_identifier,
    $._condition,
    $._context_function_arrow,
    $._arrow,
  ],

  conflicts: $ => [
    // `f: T`, or `f:` and an indented block.
    [$._operand, $._block_call],
    [$._operand, $.prefix_expression, $._prefix_block_call, $._block_call],
    [$._head_operand, $._annotated_operand],
    [$.instance_expression, $._block_instance],

    // The parameters of a lambda, or an expression: `(a, b) => c`, `a => b`,
    // `a: T => b`.
    [$._simple_expression, $.binding],
    [$._simple_expression, $._typed_binding],
    [$._simple_expression, $._typed_binding, $.binding],
    [$._typed_binding, $._infix_level_type],
    [$._implicit_binding, $._infix_level_type],

    // Soft keywords: `open class A`, `open = 1`, `inline a match`.
    [$._modifier, $._soft_identifier],
    [$._soft_identifier, $.binding],
    [$._soft_modifier, $._inline_match],

    // In braces after a `case`: a clause, or the case of an enum.
    [$.enum_case, $._simple_pattern],
    [$._parameter, $._simple_pattern],

    // `(using a: T)`, `(using T)`.
    [$._parameter, $._simple_type],
    // `given a: T`, `given T`.
    [$.given_definition, $._simple_type],
    // `[a, b] =>> c`, `f[a, b]`.
    [$._simple_type, $.type_parameter],
    // `a.b`, `a.B`, `a.type`: a type, and what comes before a `.` in one.
    [$._simple_type, $._path],
    [$.stable_type_identifier, $.stable_identifier],
    // `A with B`, `given A with` and a body.
    [$._infix_level_type, $.compound_type],
    [$.compound_type, $._pattern_type],
    // `_: _*`, `_ => a`.
    [$.wildcard, $.wildcard_type],
    // `(a = b)`, `(a)`.
    [$._simple_pattern, $.named_pattern],

    // A line break that ends the rule, or goes before the next part of it.
    [$.if_expression],
    [$.try_expression],
    [$.try_expression, $._try_catch],
    [$.return_expression],
    [$._simple_expression, $.do_while_expression],
    [$.enumerators],
    [$.case_clause],
    [$._braced_case_clause],
    [$._braced_case_clause, $._clause_lines],
    [$._function_head],
    [$._class_head],
    ...WIDTHS.map((w) => [$[`_if_${w}`]]),
    ...WIDTHS.map((w) => [$[`_cases_${w}`]]),
    // The last line break of a block may come before a `do` or `then`.
    ...WIDTHS.map((w) => [$[`_block_${w}`], $[`_next_line_${w}`]]),
  ],

  rules: {
    compilation_unit: $ => seq(
      optional($.shebang),
      optional($._stats),
    ),

    // Matches nothing; see `_follower`. Has to be the first token: the generator
    // merges parse states as if the end of the file could be confused with the
    // same tokens as the first token of the grammar.
    _never: _ => token('\uFDD0'),

    shebang: _ => /#![^\r\n]*/,

    // Statements separated by `;` or line breaks of any width.
    _stats: $ => choice(
      $._separators,
      seq(
        optional($._separators),
        $._statement,
        repeat(seq($._separators, $._statement)),
        optional($._separators),
      ),
    ),

    // Any token that can follow an expression or a type somewhere, and then a
    // token that matches nothing (a Unicode noncharacter). It makes the tokens
    // that can follow the same everywhere (see the file comment).
    _follower: $ => choice($._other_line_break, seq(
      choice(
        ')', ']', '}', ',', ';', ':', '=', '=>', '⇒', '?=>', '<-', '<:', '>:',
        'then', 'do', 'yield', 'if', 'else', 'catch', 'finally',
        $._nl_dot, $._nl_operator, $._nl_extends, $._nl_with,
        $._nl_derives, $._nl_colon, $._nl_equals, $._nl_arrow,
      ),
      $._never,
    )),

    _other_line_break: $ => prec(-100, seq($._newline, $._never)),

    _separators: $ => repeat1(choice(';', $._newline)),

    // Line breaks
    // -----------

    ...Object.fromEntries(WIDTHS.map((w) => [
      `_nl_${w}`,
      _ => token(prec(LEX.LINE_BREAK, new RegExp(lineBreak(w)))),
    ])),

    _newline: $ => choice(...WIDTHS.map((w) => $[`_nl_${w}`])),

    // Where no line break token is valid. As a token, and not a blank that can
    // come before any other, it keeps those tokens out of the lexer states for
    // the start of a line.
    _skipped_line_break: _ => /\r?\n/,

    _nl_dot: _ => token(prec(LEX.LINE_START, /(\r?\n[ \t\f]*)+\./)),

    _nl_operator: _ => token(prec(LEX.LINE_START, new RegExp(
      `(\\r?\\n[ \\t\\f]*)+(${LEADING_OPERATOR})[ \\t\\r\\n]`,
    ))),

    // Never before a token that opens an indented block, so the blank after
    // these may be a line break too.
    _nl_extends: _ => token(prec(LEX.LINE_START, /(\r?\n[ \t\f]*)+extends[ \t\r\n]/)),
    _nl_with: _ => token(prec(LEX.LINE_START, /(\r?\n[ \t\f]*)+with[ \t\r\n]/)),
    _nl_derives: _ => token(prec(LEX.LINE_START, /(\r?\n[ \t\f]*)+derives[ \t\r\n]/)),

    _nl_colon: _ => token(prec(LEX.LINE_START, /(\r?\n[ \t\f]*)+:[ \t]/)),
    _nl_arrow: _ => token(prec(LEX.LINE_START, /(\r?\n[ \t\f]*)+=>[ \t]/)),
    _nl_equals: _ => token(prec(LEX.LINE_START, /(\r?\n[ \t\f]*)+=[ \t]/)),

    _colon: $ => choice(':', alias($._nl_colon, ':')),
    _equals: $ => choice('=', alias($._nl_equals, '=')),
    _extends: $ => choice('extends', alias($._nl_extends, 'extends')),
    _with: $ => choice('with', alias($._nl_with, 'with')),
    _derives: $ => choice('derives', alias($._nl_derives, 'derives')),
    _dot: $ => choice('.', alias($._nl_dot, '.')),

    // Indented blocks, one rule per indentation width
    // ------------------------------------------------

    ...Object.fromEntries(WIDTHS.flatMap((w) => {
      /** @param {GrammarSymbols<string>} $ */
      const nl = ($) => $[`_nl_${w}`];
      // Repeated line breaks: a block comment on a line of its own keeps the
      // line break before it. The other widths are only there for the lexer:
      // with a set of valid tokens per width, it would have a copy of all the
      // widths for each.
      /** @param {GrammarSymbols<string>} $ */
      const lead = ($) => seq(nl($), repeat(choice(nl($), $._other_line_break)));
      /** @type {[string, ($: GrammarSymbols<string>) => RuleOrLiteral][]} */
      const rules = [
        // A file may end in indented blanks.
        [`_block_${w}`, $ => prec.right(seq(
          lead($),
          $[`_line_${w}`],
          repeat(choice(nl($), $[`_next_line_${w}`])),
        ))],
        [`_next_line_${w}`, $ => seq(nl($), optional($._other_line_break), $[`_line_${w}`])],
        [`_line_${w}`, $ => choice(
          $[`_statement_${w}`],
          prec(2, seq($[`_line_${w}`], ';', $[`_statement_${w}`])),
          prec(1, seq($[`_line_${w}`], ';')),
        )],
        // An `else` on a line of its own belongs to the `if` at the same
        // indentation, or less.
        [`_statement_${w}`, $ => choice(
          $._plain_statement,
          alias($[`_if_${w}`], $.if_expression),
          followed($, $[`_statement_${w}`]),
        )],
        [`_if_${w}`, $ => choice(
          prec(PREC.control, $._if_then),
          prec(PREC.control + 1, seq($._if_then, $._else)),
          prec(PREC.control, seq(
            $._if_then,
            choice(...WIDTHS.slice(WIDTHS.indexOf(w)).map((deeper) => $[`_nl_${deeper}`])),
            $._else,
          )),
        )],
        [`_template_${w}`, $ => prec.right(seq(
          lead($),
          $.self_type,
          repeat(choice(nl($), $[`_next_line_${w}`])),
        ))],
        // The cases may be indented like the statement they are in, so a line
        // break of their width can also end them.
        [`_cases_${w}`, $ => seq(
          lead($),
          $.case_clause,
          repeat(seq(lead($), $.case_clause)),
        )],
        [`_type_cases_${w}`, $ => prec.right(seq(
          lead($),
          $.type_case_clause,
          repeat(seq(lead($), $.type_case_clause)),
        ))],
        [`_enumerators_${w}`, $ => prec.right(seq(
          lead($),
          $._enumerator_line,
          repeat(seq(lead($), $._enumerator_line)),
        ))],
      ];
      return rules;
    })),

    _indented: $ => choice(...WIDTHS.map((w) => $[`_block_${w}`])),
    _indented_template: $ => choice($._indented, ...WIDTHS.map((w) => $[`_template_${w}`])),
    _indented_cases: $ => choice(...WIDTHS.map((w) => $[`_cases_${w}`])),
    _indented_type_cases: $ => choice(...WIDTHS.map((w) => $[`_type_cases_${w}`])),
    _indented_enumerators: $ => choice(...WIDTHS.map((w) => $[`_enumerators_${w}`])),

    // What may follow `=`, `=>`, `then`, `else`, ...: an expression, or an
    // indented block on the lines after.
    _body: $ => choice($._expression, alias($._indented, $.indented_block)),

    // After the `=` of a definition, also the cases of a partial function.
    _definition_body: $ => choice($._body, alias($._indented_cases, $.case_block)),

    // Statements
    // ----------

    _statement: $ => choice(
      $._plain_statement,
      $.if_expression,
      followed($, $._statement),
    ),

    _plain_statement: $ => choice(
      $._plain_expression,
      $._definition,
      $.import_declaration,
      $.export_declaration,
      $.package_clause,
      $.end_marker,
      $.enum_case_definitions,
    ),

    package_clause: $ => prec.right(seq(
      'package',
      field('name', $.package_identifier),
      optional(field('body', $.template_body)),
    )),

    package_identifier: $ => prec.right(sep1(choice($.identifier, $.operator_identifier), '.')),

    import_declaration: $ => prec.right(seq('import', commaSep1($._import_expression))),

    export_declaration: $ => prec.right(seq('export', commaSep1($._import_expression))),

    _import_expression: $ => prec.right(seq(
      field('path', choice($.identifier, $.operator_identifier, $.this)),
      repeat(seq('.', field('path', choice($.identifier, $.operator_identifier, $.this)))),
      optional(choice(
        seq('.', choice(
          $.namespace_wildcard,
          $.namespace_selectors,
          $.given_selector,
        )),
        seq('as', field('alias', choice($.identifier, $.operator_identifier, $.wildcard))),
      )),
    )),

    namespace_wildcard: _ => prec(1, choice('_', '*')),

    namespace_selectors: $ => seq(
      '{',
      optional(commaList1(choice(
        $.identifier,
        $.operator_identifier,
        $.namespace_wildcard,
        $.given_selector,
        $.arrow_renamed_identifier,
        $.as_renamed_identifier,
      ))),
      '}',
    ),

    given_selector: $ => prec.right(seq('given', optional(field('type', $._narrow_type)))),

    arrow_renamed_identifier: $ => seq(
      field('name', choice($.identifier, $.operator_identifier)),
      '=>',
      field('alias', choice($.identifier, $.operator_identifier, $.wildcard)),
    ),

    as_renamed_identifier: $ => seq(
      field('name', choice($.identifier, $.operator_identifier)),
      'as',
      field('alias', choice($.identifier, $.operator_identifier, $.wildcard)),
    ),

    end_marker: $ => prec(1, seq(
      'end',
      field('name', choice(
        $.identifier,
        $.operator_identifier,
        'if', 'while', 'for', 'match', 'try', 'new', 'this', 'val', 'given',
        'extension',
      )),
    )),

    // Definitions
    // -----------

    _definition: $ => choice(
      $.class_definition,
      $.object_definition,
      $.package_object,
      $.trait_definition,
      $.enum_definition,
      $.function_definition,
      $.function_declaration,
      $.val_definition,
      $.val_declaration,
      $.var_definition,
      $.var_declaration,
      $.type_definition,
      $.given_definition,
      $.extension_definition,
    ),

    modifiers: $ => prec.right(repeat1(choice(
      $.annotation,
      $._modifier,
    ))),

    _modifier: $ => choice(
      $.access_modifier,
      'abstract', 'final', 'sealed', 'implicit', 'lazy', 'override',
      $._soft_modifier,
    ),

    _soft_modifier: _ => choice(
      'open', 'opaque', 'inline', 'into', 'transparent', 'infix', 'erased', 'tracked', 'update',
    ),

    _parameter_modifiers: $ => repeat1(choice(
      $.annotation, $.access_modifier, 'final', 'override', $._soft_modifier,
    )),

    access_modifier: $ => prec.right(seq(
      choice('private', 'protected'),
      optional(seq('[', field('qualifier', choice($.identifier, $.operator_identifier, $.this)), ']')),
    )),

    annotation: $ => prec.right(seq(
      '@',
      field('name', $._simple_type),
      repeat(field('arguments', $.arguments)),
    )),

    _class_head: $ => seq(
      field('name', choice($.identifier, $.operator_identifier)),
      optional(field('type_parameters', $.type_parameters)),
      repeat($.annotation),
      optional($.access_modifier),
      repeat(seq(optional($._newline), field('class_parameters', $.class_parameters))),
      optional($.uses_clause),
    ),

    // Capture checking.
    uses_clause: $ => prec.right(seq(choice('uses', 'uses_init'), commaSep1($._path))),

    _template: $ => prec.right(choice(
      seq(
        field('extend', $.extends_clause),
        optional(field('derive', $.derives_clause)),
        optional(field('body', $.template_body)),
      ),
      seq(
        field('derive', $.derives_clause),
        optional(field('body', $.template_body)),
      ),
      field('body', $.template_body),
    )),

    class_definition: $ => prec.right(seq(
      optional($.modifiers),
      optional('case'),
      'class',
      $._class_head,
      optional($._template),
    )),

    trait_definition: $ => prec.right(seq(
      optional($.modifiers),
      'trait',
      $._class_head,
      optional($._template),
    )),

    enum_definition: $ => prec.right(seq(
      optional($.modifiers),
      'enum',
      $._class_head,
      $._template,
    )),

    object_definition: $ => prec.right(seq(
      optional($.modifiers),
      optional('case'),
      'object',
      field('name', choice($.identifier, $.operator_identifier)),
      optional($._template),
    )),

    package_object: $ => prec.right(seq(
      optional($.modifiers),
      'package',
      'object',
      field('name', $.identifier),
      optional($._template),
    )),

    enum_case_definitions: $ => prec.right(seq(
      optional($.modifiers),
      'case',
      commaSep1($.enum_case),
    )),

    enum_case: $ => prec.right(seq(
      field('name', choice($.identifier, $.operator_identifier)),
      optional(field('type_parameters', $.type_parameters)),
      repeat(field('class_parameters', $.class_parameters)),
      optional(field('extend', $.extends_clause)),
    )),

    extends_clause: $ => prec.right(seq(
      $._extends,
      sep1($._constructor_application, choice(',', $._with)),
      optional($.uses_clause),
    )),

    derives_clause: $ => prec.right(seq(
      $._derives,
      commaSep1(field('type', $._simple_type)),
    )),

    _constructor_application: $ => prec.right(seq(
      field('type', choice(
        $._simple_type,
        $.annotated_type,
      )),
      repeat(field('arguments', $.arguments)),
    )),

    // A class, object or trait body: in braces, or after a `:` at the end of
    // a line, indented.
    template_body: $ => choice(
      $._braced_template,
      $._colon_template,
    ),

    _colon_template: $ => seq(':', $._indented_template),

    _braced_template: $ => seq(
      '{',
      choice(
        seq(optional($._separators), $.self_type, optional($._stats)),
        optional($._stats),
      ),
      '}',
    ),

    self_type: $ => prec(2, seq(
      choice($.identifier, $.this, $.wildcard),
      optional(seq(':', field('type', $._narrow_type))),
      '=>',
    )),

    _function_head: $ => seq(
      optional($.modifiers),
      'def',
      field('name', choice($.identifier, $.operator_identifier, $.this)),
      repeat(choice(
        field('type_parameters', $.type_parameters),
        seq(optional($._newline), field('parameters', $.parameters)),
      )),
      optional(seq($._colon, field('return_type', $._type))),
    ),

    function_definition: $ => prec.right(1, seq(
      $._function_head,
      choice(
        seq($._equals, field('body', $._definition_body)),
        // Scala 2.
        seq($._equals, 'macro', field('body', $._expression)),
        // Procedure syntax (Scala 2).
        field('body', $.block),
      ),
    )),

    function_declaration: $ => $._function_head,

    parameters: $ => choice(
      seq('(', optional('implicit'), optional(expressionList1($, $.parameter)), ')'),
      seq('(', 'using', $._using_parameters, ')'),
    ),

    class_parameters: $ => choice(
      seq(
        '(',
        optional('implicit'),
        optional(expressionList1($, alias($._class_parameter, $.class_parameter))),
        ')',
      ),
      seq('(', 'using', $._using_class_parameters, ')'),
    ),

    // Context parameters may leave out the names: `(using Ord[T])`.
    _using_parameters: $ => choice(
      expressionList1($, alias($._class_parameter, $.parameter)),
      expressionList1($, alias($._anonymous_parameter, $.parameter)),
    ),

    _using_class_parameters: $ => choice(
      expressionList1($, alias($._class_parameter, $.class_parameter)),
      expressionList1($, alias($._anonymous_parameter, $.class_parameter)),
    ),

    _anonymous_parameter: $ => field('type', $._type),

    parameter: $ => seq(
      optional(alias($._parameter_modifiers, $.modifiers)),
      $._parameter,
    ),

    _class_parameter: $ => seq(
      optional(seq(alias($._parameter_modifiers, $.modifiers), optional('implicit'))),
      optional(choice('val', 'var')),
      $._parameter,
    ),

    _parameter: $ => seq(
      field('name', choice($.identifier, alias($._soft_identifier, $.identifier))),
      ':',
      field('type', $._parameter_type),
      optional(seq('=', field('default_value', $._expression))),
    ),

    _val_head: $ => prec.right(seq(
      optional($.modifiers),
      'val',
      commaSep1(field('pattern', choice($._pattern2, $.operator_identifier))),
      optional(seq(':', field('type', $._type))),
    )),

    _var_head: $ => prec.right(seq(
      optional($.modifiers),
      'var',
      commaSep1(field('pattern', choice($._pattern2, $.operator_identifier))),
      optional(seq(':', field('type', $._type))),
    )),

    val_definition: $ => prec.right(1, seq($._val_head, $._equals, field('value', $._definition_body))),

    val_declaration: $ => $._val_head,

    var_definition: $ => prec.right(1, seq($._var_head, $._equals, field('value', $._definition_body))),

    var_declaration: $ => $._var_head,

    type_definition: $ => prec.right(seq(
      optional($.modifiers),
      'type',
      field('name', choice($.identifier, $.operator_identifier)),
      optional(field('type_parameters', $.type_parameters)),
      repeat($._bound),
      repeat(seq(':', field('context_bound', $._simple_type))),
      optional(seq($._equals, field('type', choice($._type, $._indented_type)))),
    )),

    // `type T =` with the type on the next line.
    _indented_type: $ => prec.right(seq($._newline, $._type)),

    _bound: $ => choice(
      seq('>:', field('lower_bound', $._type)),
      seq('<:', field('upper_bound', $._type)),
    ),

    // `given x: T = e`, `given T with { ... }`, `given [A: Ord] => Ord[F[A]]:`
    // and the other forms. The conditions of the newer syntax read as a
    // (polymorphic, dependent) function type.
    given_definition: $ => prec.right(seq(
      optional($.modifiers),
      'given',
      optional(seq(
        optional(field('name', choice($.identifier, $.operator_identifier))),
        optional(field('type_parameters', $.type_parameters)),
        repeat(field('parameters', alias($.tuple_type, $.parameters))),
        ':',
      )),
      field('return_type', $._type),
      repeat(field('arguments', $.arguments)),
      optional(choice(
        seq('=', field('body', $._body)),
        // `with {}` could also be part of the type.
        prec.dynamic(1, seq($._with, field('body', alias($._with_body, $.template_body)))),
        field('body', $.template_body),
      )),
    )),

    _with_body: $ => prec(1, choice($._braced_template, $._indented_template)),

    extension_definition: $ => prec.right(1, seq(
      'extension',
      optional(field('type_parameters', $.type_parameters)),
      repeat1(field('parameters', $.parameters)),
      field('body', choice(
        alias($._with_body, $.template_body),
        $._definition,
      )),
    )),

    // Expressions
    // -----------

    _expression: $ => choice(
      $._plain_expression,
      $.if_expression,
      followed($, $._expression),
    ),

    _plain_expression: $ => choice(
      $.lambda_expression,
      $.while_expression,
      $.do_while_expression,
      $.for_expression,
      $.try_expression,
      $.throw_expression,
      $.return_expression,
      $.assignment_expression,
      alias($._infix_assignment, $.infix_expression),
      $.ascription_expression,
      $.postfix_expression,
      $.eta_expansion,
      alias($._inline_match, $.match_expression),
      prec(-1, $._operand),
      $._block_operand,
    ),

    // Expressions that end in an indented block. Only a new line can go on
    // after it: with a `.` or an operator. Kept apart from the other operands,
    // so that not every token that can follow an operand can follow the
    // statements in the block.
    _block_operand: $ => choice(
      alias($._block_match, $.match_expression),
      alias($._block_infix, $.infix_expression),
      alias($._block_instance, $.instance_expression),
      alias($._block_call, $.call_expression),
      alias($._block_prefix, $.prefix_expression),
      prec(-100, seq($._block_operand, $._other_line_break)),
    ),

    // The condition of an `if`, a guard, ...
    _head_operand: $ => choice(
      $._operand,
      $._block_operand,
      followed($, $._head_operand),
    ),

    // What can be an operand of an infix operator.
    _operand: $ => choice(
      $.match_expression,
      $.infix_expression,
      $.prefix_expression,
      $._simple_expression,
    ),

    _simple_expression: $ => choice(
      $.identifier,
      alias($._soft_identifier, $.identifier),
      $.operator_identifier,
      $._literal,
      $.wildcard,
      $.this,
      $.super,
      $.unit,
      $.parenthesized_expression,
      $.tuple_expression,
      $.block,
      $.case_block,
      $.instance_expression,
      $.field_expression,
      $.generic_function,
      $.call_expression,
      $.quote_expression,
      $.splice_expression,
    ),

    // Soft keywords at the start of a statement, where a name may also be.
    _soft_identifier: $ => choice('end', 'extension', $._soft_modifier),

    _context_function_arrow: $ => choice($._arrow, '?=>'),

    // `⇒` is Scala 2.
    _arrow: _ => choice('=>', alias('⇒', '=>')),

    lambda_expression: $ => prec.right(PREC.control, seq(
      choice(
        field('type_parameters', $.type_parameters),
        field('parameters', $._lambda_parameters),
      ),
      $._context_function_arrow,
      field('body', choice($._body, $._definition)),
    )),

    _lambda_parameters: $ => prec(1, choice(
      $.bindings,
      $.identifier,
      $.wildcard,
      alias($._implicit_binding, $.binding),
      alias($._typed_binding, $.binding),
    )),

    _implicit_binding: $ => seq(
      'implicit',
      field('name', $.identifier),
      optional(seq(':', field('type', $._simple_type))),
    ),

    _typed_binding: $ => prec.dynamic(-1, seq(
      field('name', choice($.identifier, $.wildcard)),
      ':',
      field('type', $._simple_type),
    )),

    bindings: $ => prec(1, seq(
      '(',
      optional(choice('using', 'implicit')),
      optional(expressionList1($, $.binding)),
      ')',
    )),

    binding: $ => seq(
      optional(alias($._parameter_modifiers, $.modifiers)),
      field('name', choice($.identifier, $.wildcard)),
      optional(seq(':', field('type', $._parameter_type))),
    ),

    // The line break after the body may go before an `else` or not, so the
    // parser tries both. The precedences are for that, and to give an `else` to
    // the nearest `if`.
    if_expression: $ => choice(
      prec(PREC.control, $._if_then),
      prec(PREC.control + 1, seq($._if_then, $._else)),
      prec(PREC.control, seq($._if_then, choice(';', $._newline), $._else)),
    ),

    _if_then: $ => prec.right(PREC.control, seq(
      optional('inline'),
      'if',
      choice(
        seq(
          field('condition', alias($._parenthesized_condition, $.parenthesized_expression)),
          optional(seq(optional($._newline), 'then')),
          field('consequence', $._body),
        ),
        seq(
          $._condition,
          optional($._newline),
          'then',
          field('consequence', $._body),
        ),
      ),
    )),

    _else: $ => prec.right(PREC.control, seq('else', field('alternative', $._body))),

    // `if (a) b` against `if (a) && b then c`: after the parenthesis, anything
    // that can start a body does.
    _parenthesized_condition: $ => prec(PREC.simple + 1, seq(
      '(', $._expression, expressionEnd($), ')',
    )),

    _condition: $ => field('condition', choice(
      $._head_operand,
      alias($._indented, $.indented_block),
    )),

    while_expression: $ => prec.right(PREC.control, seq(
      'while',
      choice(
        seq(
          field('condition', alias($._parenthesized_condition, $.parenthesized_expression)),
          optional(seq(optional($._newline), 'do')),
          field('body', $._body),
        ),
        seq(
          $._condition,
          optional($._newline),
          'do',
          field('body', $._body),
        ),
      ),
    )),

    // Scala 2.
    do_while_expression: $ => choice(
      prec(PREC.control, seq('do', field('body', $.block), $._do_while_condition)),
      // Or the end of a `while a do { ... }`.
      seq('do', field('body', $.block), $._newline, $._do_while_condition),
    ),

    _do_while_condition: $ => seq(
      'while',
      field('condition', alias($._parenthesized_condition, $.parenthesized_expression)),
    ),

    for_expression: $ => prec.right(PREC.control, seq(
      'for',
      choice(
        seq(
          field('enumerators', alias($._delimited_enumerators, $.enumerators)),
          choice(
            seq(optional($._newline), choice('yield', 'do'), field('body', $._body)),
            field('body', $._body),
          ),
        ),
        seq(
          field('enumerators', $.enumerators),
          optional($._newline),
          choice('yield', 'do'),
          field('body', $._body),
        ),
      ),
    )),

    _delimited_enumerators: $ => choice(
      seq('(', $._enumerator_lines, ')'),
      seq('{', $._enumerator_lines, '}'),
    ),

    _enumerator_lines: $ => seq(
      optional($._separators),
      $._enumerator_line,
      repeat(seq($._separators, $._enumerator_line)),
      optional($._separators),
    ),

    enumerators: $ => choice(
      seq($._enumerator_line, repeat(seq($._separators, $._enumerator_line))),
      $._indented_enumerators,
    ),

    _enumerator_line: $ => prec.right(choice(
      seq(choice($.generator, $.enumerator_binding), repeat($.guard)),
      repeat1($.guard),
    )),

    generator: $ => prec.right(seq(
      optional('case'),
      field('pattern', $._pattern),
      '<-',
      field('value', $._body),
    )),

    enumerator_binding: $ => prec.right(seq(
      optional('val'),
      field('pattern', $._pattern),
      '=',
      field('value', $._body),
    )),

    guard: $ => prec.right(seq('if', field('condition', $._head_operand))),

    // The precedences are as in `if_expression`.
    try_expression: $ => choice(
      prec(PREC.control, $._try_body),
      prec(PREC.control, $._try_catch),
      prec(PREC.control + 1, seq(choice($._try_body, $._try_catch), $.finally_clause)),
      prec(PREC.control, seq(choice($._try_body, $._try_catch), $._newline, $.finally_clause)),
    ),

    _try_body: $ => prec(PREC.control, seq('try', field('body', $._body))),

    _try_catch: $ => choice(
      prec(PREC.control + 1, seq($._try_body, $.catch_clause)),
      prec(PREC.control, seq($._try_body, $._newline, $.catch_clause)),
    ),

    catch_clause: $ => prec.right(PREC.control, seq(
      'catch',
      choice(
        alias($._indented_cases, $.case_block),
        $.case_clause,
        $._body,
      ),
    )),

    finally_clause: $ => prec.right(PREC.control, seq('finally', $._body)),

    throw_expression: $ => prec.right(PREC.control, seq('throw', $._body)),

    // After a `return` alone, the next line is a statement of its own rather than
    // an indented block, if it can be either.
    return_expression: $ => choice(
      prec.dynamic(1, prec(PREC.control, 'return')),
      prec(PREC.control, seq('return', $._body)),
    ),

    assignment_expression: $ => prec.right(PREC.assign, seq(
      field('left', choice($.prefix_expression, $._simple_expression)),
      '=',
      field('right', choice($._body, $.spread_argument)),
    )),

    ascription_expression: $ => prec.right(PREC.ascription, seq(
      field('expression', $._operand),
      ':',
      choice(
        field('type', $._type),
        // `xs: _*`
        field('type', alias($._wildcard_star, $.repeated_parameter_type)),
        repeat1($.annotation),
      ),
    )),

    _wildcard_star: $ => seq(alias($.wildcard, $.wildcard_type), '*'),

    postfix_expression: $ => prec.right(PREC.alpha, seq(
      field('operand', $._operand),
      field('operator', $.identifier),
    )),

    // `f _`, a method as a function (Scala 2).
    eta_expansion: $ => prec.right(PREC.alpha, seq(field('function', $._operand), '_')),

    match_expression: $ => choice(
      prec.left(PREC.match, seq(
        field('value', choice($._operand, alias($._annotated_operand, $.ascription_expression))),
        'match',
        field('body', $.case_block),
      )),
      // `x.match { ... }`
      prec(PREC.simple, seq(
        field('value', $._simple_expression),
        $._dot,
        'match',
        field('body', $.case_block),
      )),
    ),

    // `x: @unchecked match`
    _annotated_operand: $ => seq(field('expression', $._operand), ':', repeat1($.annotation)),

    _inline_match: $ => seq('inline', $._inlined_match),

    // Above `match_expression`. The precedence is not on the rule with the
    // `inline`, where it would keep that from being a modifier.
    _inlined_match: $ => prec(PREC.match + 1, seq(
      field('value', $._operand),
      'match',
      field('body', choice($.case_block, alias($._indented_cases, $.case_block))),
    )),

    _block_match: $ => choice(
      prec.left(PREC.match, seq(
        field('value', $._operand),
        'match',
        field('body', alias($._indented_cases, $.case_block)),
      )),
      prec(PREC.simple, seq(
        field('value', $._simple_expression),
        $._dot,
        'match',
        field('body', alias($._indented_cases, $.case_block)),
      )),
    ),

    case_block: $ => seq(
      '{',
      optional($._separators),
      alias($._braced_case_clause, $.case_clause),
      repeat(seq(optional($._separators), alias($._braced_case_clause, $.case_clause))),
      optional($._separators),
      '}',
    ),

    _case_head: $ => seq(
      'case',
      field('pattern', $._pattern),
      optional(seq(optional($._newline), $.guard)),
      choice(seq(optional($._newline), $._arrow), alias($._nl_arrow, '=>')),
    ),

    case_clause: $ => seq(
      $._case_head,
      optional(choice(
        field('body', alias($._indented, $.indented_block)),
        $._clause_line,
      )),
    ),

    _clause_line: $ => choice(
      ';',
      field('body', $._statement),
      prec(2, seq($._clause_line, ';', field('body', $._statement))),
      prec(1, seq($._clause_line, ';')),
    ),

    // In braces, statements after the first need no indentation.
    _braced_case_clause: $ => seq(
      $._case_head,
      optional(choice(
        field('body', alias($._indented, $.indented_block)),
        $._clause_lines,
      )),
    ),

    _clause_lines: $ => choice(
      field('body', $._statement),
      seq($._clause_lines, $._separators, field('body', $._statement)),
    ),

    infix_expression: $ => infixRules(
      $,
      [$._operand, choice($._operand, $.spread_argument)],
      [$._block_operand, $._operand],
    ),

    _block_infix: $ => infixRules($, [$._operand, $._block_operand], [$._block_operand, $._block_operand]),

    _infix_assignment: $ => prec.right(PREC.assign, seq(
      field('left', $._operand),
      field('operator', alias($._op_assign, $.operator_identifier)),
      field('right', $._body),
    )),

    ...Object.fromEntries(OP_CLASSES.flatMap(([name, first]) => [
      [`_op_${name}`, _ => token(prec(LEX.OP, new RegExp(`[${first}][${OPCH}]*`)))],
      [`_op_${name}_right`, _ => token(prec(LEX.OP_RIGHT, new RegExp(`[${first}][${OPCH}]*:`)))],
    ])),

    // `+=`, `::=`, ...: an operator ending in `=`, other than `<=`, `>=`, `!=`
    // and those starting with `=`.
    _op_assign: _ => token(prec(LEX.OP_ASSIGN, new RegExp(
      `([#%&*+\\-/:?@\\\\^|~${SYMBOL}][${OPCH}]*|[<>!][${OPCH}]+)=`,
    ))),

    // Any symbolic operator, as a name (`def +`, `a.::(b)`).
    operator_identifier: _ => token(new RegExp(`[${OPCH}]+`)),

    prefix_expression: $ => prec(PREC.prefix, seq(
      field('operator', alias(choice('-', '+', '!', '~'), $.operator_identifier)),
      field('operand', $._simple_expression),
    )),

    // With the precedence of `prefix_expression`, to try both at `!a: `.
    _prefix_block_call: $ => prec(PREC.prefix + 1, seq(
      field('function', $._simple_expression),
      field('arguments', $.colon_argument),
    )),

    _block_prefix: $ => prec(PREC.prefix, seq(
      field('operator', alias(choice('-', '+', '!', '~'), $.operator_identifier)),
      field('operand', alias($._prefix_block_call, $.call_expression)),
    )),

    field_expression: $ => prec(PREC.simple, seq(
      choice(
        seq(field('value', $._simple_expression), $._dot),
        seq(field('value', $._block_operand), alias($._nl_dot, '.')),
      ),
      field('field', choice($.identifier, $.operator_identifier, $.this, $.super)),
    )),

    generic_function: $ => prec(PREC.simple, seq(
      field('function', $._simple_expression),
      field('type_arguments', $.type_arguments),
    )),

    call_expression: $ => prec(PREC.simple, seq(
      field('function', $._simple_expression),
      field('arguments', choice($.arguments, $.block, $.case_block)),
    )),

    _block_call: $ => seq(
      field('function', $._simple_expression),
      field('arguments', $.colon_argument),
    ),

    // Scala 3's `f:` followed by an indented block, cases, or a lambda whose
    // body is indented.
    colon_argument: $ => seq(
      ':',
      choice(
        alias($._indented, $.indented_block),
        alias($._indented_cases, $.case_block),
        alias($._colon_lambda, $.lambda_expression),
      ),
    ),

    _colon_lambda: $ => prec.dynamic(1, seq(
      field('parameters', choice($.bindings, $.identifier, $.wildcard)),
      $._context_function_arrow,
      field('body', choice(
        alias($._indented, $.indented_block),
        alias($._indented_cases, $.case_block),
      )),
    )),

    arguments: $ => seq(
      '(',
      optional('using'),
      optional(expressionList1($, choice($._expression, $.spread_argument))),
      ')',
    ),

    // `f(xs*)`. After an infix operator or a `=` the `*` is read as part of the
    // last operand: `f(x :: xs*)`, `f(a = xs*)`.
    spread_argument: $ => prec.right(PREC.times, seq($._operand, '*')),

    parenthesized_expression: $ => seq('(', $._expression, expressionEnd($), ')'),

    tuple_expression: $ => seq(
      '(',
      $._expression,
      expressionEnd($),
      ',',
      optional(expressionList1($, $._expression)),
      ')',
    ),

    unit: _ => seq('(', ')'),

    block: $ => choice(
      seq('{', optional($._stats), '}'),
      seq('{', alias($._empty_lambda, $.lambda_expression), '}'),
      seq(
        '{',
        optional($._separators),
        alias($._block_lambda, $.lambda_expression),
        repeat(seq($._separators, $._statement)),
        optional($._separators),
        '}',
      ),
    ),

    // `{ x: Int => x }`. Anywhere else that is an ascription with a function
    // type.
    _block_lambda: $ => prec.dynamic(4, prec.right(PREC.control + 1, seq(
      field('parameters', alias($._typed_binding, $.binding)),
      $._context_function_arrow,
      field('body', $._body),
    ))),

    // `{ x => }`
    _empty_lambda: $ => seq(
      field('parameters', $._lambda_parameters),
      $._context_function_arrow,
      optional($._newline),
    ),

    instance_expression: $ => choice(
      prec(PREC.simple, seq('new', $._parents)),
      prec(PREC.simple + 1, seq(
        'new',
        optional($._parents),
        field('body', alias($._braced_template, $.template_body)),
      )),
    ),

    // The precedence is to try both at `new A: `.
    _block_instance: $ => prec(PREC.simple, seq(
      'new',
      optional($._parents),
      field('body', alias($._colon_template, $.template_body)),
    )),

    _parents: $ => prec.right(sep1($._constructor_application, $._with)),

    quote_expression: $ => choice(
      seq('\'{', optional($._stats), '}'),
      seq('\'[', $._type, ']'),
    ),

    splice_expression: $ => seq('${', optional($._stats), '}'),

    wildcard: _ => '_',

    this: _ => 'this',

    super: _ => 'super',

    // Types
    // -----

    _type: $ => choice(
      $.function_type,
      $.match_type,
      $.type_lambda,
      prec(-1, $._infix_level_type),
      followed($, $._type),
    ),

    _parameter_type: $ => choice(
      $._type,
      $.lazy_parameter_type,
      $.repeated_parameter_type,
    ),

    lazy_parameter_type: $ => seq(
      $._type_arrow,
      field('type', choice($._type, $.repeated_parameter_type)),
    ),

    // `->` and the capture set are for capture checking.
    _type_arrow: $ => seq(choice($._arrow, alias($._nl_arrow, '=>'), '?=>', '->', '?->'), optional($.capture_set)),

    repeated_parameter_type: $ => seq(field('type', $._infix_level_type), '*'),

    function_type: $ => prec.right(1, seq(
      choice(
        field('parameter_types', $._infix_level_type),
        field('type_parameters', $.type_parameters),
      ),
      $._type_arrow,
      field('return_type', $._type),
    )),

    type_lambda: $ => prec.right(seq(
      field('type_parameters', $.type_parameters),
      '=>>',
      field('return_type', $._type),
    )),

    match_type: $ => prec.right(1, seq(
      field('value', $._infix_level_type),
      'match',
      field('body', choice(
        $.type_case_block,
        alias($._indented_type_cases, $.type_case_block),
      )),
    )),

    type_case_block: $ => seq(
      '{',
      optional($._separators),
      repeat1(seq($.type_case_clause, optional($._separators))),
      '}',
    ),

    type_case_clause: $ => prec.right(seq(
      'case',
      field('pattern', $._narrow_type),
      '=>',
      field('body', choice($._type, $._indented_type)),
    )),

    // A type that a `=>` cannot be part of.
    _narrow_type: $ => choice(
      $._infix_level_type,
      followed($, $._narrow_type),
    ),

    _infix_level_type: $ => choice(
      $.infix_type,
      $.compound_type,
      $.annotated_type,
      $._simple_type,
      alias($.refinement, $.structural_type),
    ),

    infix_type: $ => {
      /** @param {RuleOrLiteral} op */
      const infix = (op) => seq(
        field('left', $._infix_level_type),
        field('operator', op),
        field('right', $._infix_level_type),
      );
      return choice(
        prec.left(1, infix($.identifier)),
        prec.left(2, infix(choice(
          alias('|', $.operator_identifier),
          alias($._nl_operator, $.operator_identifier),
        ))),
        prec.left(3, infix(alias('&', $.operator_identifier))),
        prec.right(4, infix(choice($.operator_identifier, alias('*', $.operator_identifier)))),
      );
    },

    compound_type: $ => choice(
      seq(
        field('base', choice($.compound_type, $.annotated_type, $._simple_type)),
        $._with,
        field('extra', choice($.annotated_type, $._simple_type, alias($.refinement, $.structural_type))),
      ),
      prec.left(6, seq(
        field('base', choice($.compound_type, $.annotated_type, $._simple_type)),
        field('refinement', $.refinement),
      )),
    ),

    refinement: $ => seq('{', optional($._stats), '}'),

    annotated_type: $ => prec.right(7, seq($._simple_type, repeat1($.annotation))),

    _simple_type: $ => choice(
      $._type_identifier,
      alias($.operator_identifier, $.type_identifier),
      $.stable_type_identifier,
      $.generic_type,
      $.projected_type,
      $.singleton_type,
      $.capturing_type,
      $.tuple_type,
      $.wildcard_type,
      $.literal_type,
      alias($.splice_expression, $.splice_type),
    ),

    _type_identifier: $ => alias($.identifier, $.type_identifier),

    stable_type_identifier: $ => prec(8, seq(
      $._path,
      '.',
      field('name', choice($._type_identifier, alias($.operator_identifier, $.type_identifier))),
    )),

    _path: $ => choice($.identifier, $.operator_identifier, $.this, $.super, $.stable_identifier),

    stable_identifier: $ => prec(8, seq($._path, '.', choice($.identifier, $.this))),

    generic_type: $ => prec(8, seq(
      field('type', $._simple_type),
      field('type_arguments', $.type_arguments),
    )),

    projected_type: $ => prec(8, seq(
      field('type', $._simple_type),
      '#',
      field('selector', $._type_identifier),
    )),

    singleton_type: $ => prec(8, seq($._path, '.', 'type')),

    // Capture checking: `T^`, `T^{a, b}`.
    capturing_type: $ => prec.right(8, seq(
      field('type', $._simple_type),
      '^',
      optional($.capture_set),
    )),

    capture_set: $ => seq(
      token.immediate('{'),
      optional(commaList1(seq($._path, optional($.type_arguments), optional('*')))),
      '}',
    ),

    tuple_type: $ => seq(
      '(',
      optional('using'),
      optional(expressionList1($, choice($._parameter_type, $.named_parameter_type))),
      ')',
    ),

    // `(x: A) => x.T`
    named_parameter_type: $ => prec(1, seq(
      optional('erased'),
      field('name', $.identifier),
      ':',
      field('type', $._parameter_type),
      optional(seq('=', field('default_value', $._expression))),
    )),

    wildcard_type: $ => prec.right(seq(choice('_', '?'), repeat($._bound))),

    literal_type: $ => choice(
      $.integer_literal,
      $.floating_point_literal,
      $.boolean_literal,
      $.character_literal,
      $.string,
      $.null_literal,
      $.negative_literal,
    ),

    type_arguments: $ => seq(
      '[',
      expressionList1($, choice(
        $._type,
        $.named_type_argument,
      )),
      ']',
    ),

    named_type_argument: $ => prec(1, seq(
      field('name', $._type_identifier), '=', field('type', $._type),
    )),

    type_parameters: $ => seq('[', expressionList1($, $.type_parameter), ']'),

    type_parameter: $ => prec.right(seq(
      repeat($.annotation),
      optional(choice('+', '-')),
      field('name', choice($.identifier, $.operator_identifier, $.wildcard)),
      optional(field('type_parameters', $.type_parameters)),
      repeat($._bound),
      repeat(seq(':', $._context_bound)),
    )),

    _context_bound: $ => choice(
      $._named_context_bound,
      seq('{', commaList1($._named_context_bound), '}'),
    ),

    _named_context_bound: $ => prec.right(seq(
      field('context_bound', $._simple_type),
      optional(seq('as', field('evidence', $.identifier))),
    )),

    // Patterns
    // --------

    _pattern: $ => choice(
      $.alternative_pattern,
      $._pattern1,
    ),

    alternative_pattern: $ => prec.left(seq(
      $._pattern,
      choice('|', alias($._nl_operator, '|')),
      $._pattern1,
    )),

    _pattern1: $ => choice($.typed_pattern, $._pattern2),

    typed_pattern: $ => prec.right(seq(
      field('pattern', $._pattern2),
      ':',
      field('type', choice(
        $._pattern_type,
        alias($._wildcard_star, $.repeated_parameter_type),
      )),
    )),

    // Without `|`, which separates patterns.
    _pattern_type: $ => choice(
      $.compound_type,
      $.annotated_type,
      $._simple_type,
      alias($.refinement, $.structural_type),
      alias($._pattern_infix_type, $.infix_type),
      followed($, $._pattern_type),
    ),

    _pattern_infix_type: $ => prec.left(3, seq(
      field('left', $._pattern_type),
      field('operator', alias('&', $.operator_identifier)),
      field('right', $._pattern_type),
    )),

    _pattern2: $ => choice(
      $.capture_pattern,
      $.infix_pattern,
      $._simple_pattern,
    ),

    capture_pattern: $ => prec.right(1, seq(
      field('name', choice($.identifier, $.wildcard)),
      '@',
      field('pattern', $._pattern2),
    )),

    infix_pattern: $ => prec.right(2, seq(
      field('left', $._pattern2),
      field('operator', choice($.operator_identifier, $.identifier)),
      field('right', $._pattern2),
    )),

    _simple_pattern: $ => choice(
      $.identifier,
      $.stable_identifier,
      $.wildcard,
      $._literal,
      $.negative_literal,
      $.tuple_pattern,
      $.case_class_pattern,
      $.repeat_pattern,
      $.given_pattern,
      $.quote_expression,
      $.splice_expression,
    ),

    negative_literal: $ => seq('-', choice($.integer_literal, $.floating_point_literal)),

    tuple_pattern: $ => seq('(', optional(commaList1(choice($._pattern, $.named_pattern))), ')'),

    named_pattern: $ => seq(field('name', $.identifier), '=', field('pattern', $._pattern)),

    case_class_pattern: $ => prec(8, seq(
      field('type', choice(
        $._type_identifier,
        $.stable_type_identifier,
        alias($._generic_pattern_type, $.generic_type),
      )),
      '(',
      optional(commaList1(field('pattern', choice($._pattern, $.named_pattern)))),
      ')',
    )),

    _generic_pattern_type: $ => prec(8, seq(
      field('type', choice($._type_identifier, $.stable_type_identifier)),
      field('type_arguments', $.type_arguments),
    )),

    // `_*`, `xs*`
    repeat_pattern: $ => prec(3, seq(choice($.identifier, $.wildcard), '*')),

    given_pattern: $ => prec.right(seq('given', field('type', $._narrow_type))),

    // Literals
    // --------

    _literal: $ => choice(
      $.integer_literal,
      $.floating_point_literal,
      $.boolean_literal,
      $.character_literal,
      $.symbol_literal,
      $.null_literal,
      $.string,
      $.interpolated_string_expression,
    ),

    integer_literal: _ => token(choice(
      /0[xX][0-9a-fA-F_]*[0-9a-fA-F][lL]?/,
      /0[bB][01_]*[01][lL]?/,
      /[0-9]([0-9_]*[0-9])?[lL]?/,
    )),

    floating_point_literal: _ => token(choice(
      /[0-9]([0-9_]*[0-9])?\.[0-9]([0-9_]*[0-9])?([eE][+-]?[0-9]+)?[fFdD]?/,
      /\.[0-9]([0-9_]*[0-9])?([eE][+-]?[0-9]+)?[fFdD]?/,
      /[0-9]([0-9_]*[0-9])?[eE][+-]?[0-9]+[fFdD]?/,
      /[0-9]([0-9_]*[0-9])?[fFdD]/,
    )),

    boolean_literal: _ => choice('true', 'false'),

    null_literal: _ => 'null',

    character_literal: _ => token(/'([^'\\\r\n]|\\(u+[0-9a-fA-F]{4}|[0-7]{1,3}|[btnfr"'\\]))'/),

    symbol_literal: _ => token(new RegExp(`'([\\p{L}_$][\\p{L}\\p{N}_$]*|[${OPCH}]+)`)),

    string: $ => choice(
      seq(
        '"',
        repeat(choice($._string_text, $.escape_sequence)),
        token.immediate('"'),
      ),
      seq(
        '"""',
        repeat(choice($._multiline_string_text, $._quotes)),
        token.immediate(prec(LEX.STRING_TEXT, /""""*/)),
      ),
      // Without the indentation of the closing quotes.
      seq(
        '\'\'\'',
        repeat(choice($._dedented_string_text, $._single_quotes)),
        token.immediate(prec(LEX.STRING_TEXT, '\'\'\'')),
      ),
    ),

    _dedented_string_text: _ => token.immediate(prec(LEX.STRING_TEXT, /[^']+/)),

    _single_quotes: _ => token.immediate(prec(LEX.STRING_TEXT, /''?/)),

    _string_text: _ => token.immediate(prec(LEX.STRING_TEXT, /[^"\\\r\n]+/)),

    _multiline_string_text: _ => token.immediate(prec(LEX.STRING_TEXT, /[^"]+/)),

    escape_sequence: _ => token.immediate(prec(LEX.STRING_TEXT, /\\(u+[0-9a-fA-F]{4}|[0-7]{1,3}|[^\r\n])/)),

    interpolated_string_expression: $ => seq(
      field('interpolator', $.identifier),
      $.interpolated_string,
    ),

    interpolated_string: $ => choice(
      seq(
        token.immediate('"'),
        repeat(choice(
          $._interpolated_string_text,
          $.escape_sequence,
          $._dollar_escape,
          $.interpolation,
        )),
        token.immediate('"'),
      ),
      seq(
        token.immediate('"""'),
        repeat(choice(
          $._interpolated_multiline_string_text,
          $._quotes,
          $._dollar_escape,
          $.interpolation,
        )),
        token.immediate(prec(LEX.STRING_TEXT, /""""*/)),
      ),
    ),

    _interpolated_string_text: _ => token.immediate(prec(LEX.STRING_TEXT, /[^"\\$\r\n]+/)),

    _interpolated_multiline_string_text: _ => token.immediate(prec(LEX.STRING_TEXT, /[^"$]+/)),

    // Quotes inside a multiline string. Not part of the text: while that reads a
    // `"`, a comment that started in the text would win over it.
    _quotes: _ => token.immediate(prec(LEX.STRING_TEXT, /""?/)),

    _dollar_escape: $ => alias(token.immediate(prec(LEX.STRING_TEXT, /\$[$"]/)), $.escape_sequence),

    interpolation: $ => choice(
      seq(
        alias(token.immediate('$'), '$'),
        alias(token.immediate(/[\p{L}_][\p{L}\p{N}_]*/), $.identifier),
      ),
      seq(
        alias(token.immediate('${'), '${'),
        optional($._stats),
        '}',
      ),
    ),

    identifier: _ => token(choice(
      new RegExp(`[\\p{L}_$][\\p{L}\\p{N}_$]*(_[${OPCH}]+)?`),
      /`[^`\r\n]+`/,
    )),

    // Above the line break tokens, which would otherwise win (a valid token is
    // preferred to a longer extra).
    comment: _ => token(prec(LEX.COMMENT, /(\r?\n[ \t\f]*)*\/\/[^\r\n]*/)),

    block_comment: $ => seq(
      choice(token(prec(LEX.COMMENT_TEXT, '/*')), $._block_comment_first_line),
      repeat(choice($._block_comment_text, alias($._nested_comment, $.block_comment))),
      token(prec(LEX.COMMENT_TEXT, '*/')),
    ),

    // A token of its own, as `/*` also starts an extra.
    _nested_comment: $ => seq(
      token.immediate(prec(LEX.STRING_TEXT, '/*')),
      repeat(choice($._block_comment_text, alias($._nested_comment, $.block_comment))),
      token(prec(LEX.COMMENT_TEXT, '*/')),
    ),

    // The first line of a comment that starts on a line of its own and goes on
    // after it. Like `comment`, with the line break before it.
    _block_comment_first_line: _ => token(prec(LEX.COMMENT,
      /(\r?\n[ \t\f]*)+\/\*([^*\/\r\n]|\*+[^*\/\r\n]|\/+[^*\/\r\n])*(\*+|\/+)?\r?\n/)),

    _block_comment_text: _ => token(prec(LEX.COMMENT_TEXT, choice(/[^*\/]+/, '*', '/'))),
  },
});
