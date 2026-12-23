/**
 * @file Haskell grammar for tree-sitter
 * @license MIT
 *
 * Haskell 2010 and most of GHC's extensions, with no external scanner.
 *
 * Haskell delimits blocks by the column of their first token. Other grammars
 * track the open blocks in an external scanner. Here the line breaks carry
 * the indentation instead, as in this repository's Python and Lean grammars:
 *
 * - **A line break is one token per indentation width.** `_nl_4` is a line
 *   break, with any blank lines before it, then 4 columns of indentation.
 *   Every width from MAX_INDENT on shares `_nl_deep`. Where the parser has no
 *   use for a line break, it is an extra.
 * - **A block is a run of items separated by line breaks of one width.** The
 *   rules for blocks exist once per width (`_do_items_4`). A block goes on
 *   while the line breaks have its width and ends at any other, which then
 *   belongs to a block around it.
 * - **A block that starts in the middle of a line** (`let a = 1`) has an
 *   unknown width, as a parser cannot see columns. The first line break that
 *   may separate two items sets it.
 * - **Punctuation and operators hold the line break before them** (`onLine`),
 *   and so do `where`, `then`, `else`, `in` and `deriving`. None of them can
 *   start an item, so such a line goes on with the one before it.
 * - **Any other line may start an item or hold more arguments.** The parser
 *   tries both, and `DYN` says what it prefers when both work: an item of the
 *   innermost block with that width, then an item that sets the width of a
 *   block, then an argument.
 *
 * An LR parser has a copy of the states of an expression for every set of
 * tokens that may follow it, and with a rule per width there would be far too
 * many. `closed` makes those sets the same everywhere: an expression may be
 * followed by any token in `follow`, and then by one that never matches. When
 * adding a token that may follow an expression or a type, add it there.
 *
 * Patterns are parsed with the rules for expressions, as in GHC: up to the
 * `=`, `<-` or `->` after it, a pattern looks like an expression.
 */

/// <reference types="tree-sitter-cli/dsl" />
// @ts-check

const MAX_INDENT = Number(process.env.HASKELL_MAX_INDENT || 40);
/** @typedef {number | 'deep'} Width */
/** @type {Width[]} */
const WIDTHS = [...Array(MAX_INDENT).keys(), 'deep'];
// Only the top level has items at column 0.
const NESTED = WIDTHS.slice(1);

// Dynamic precedence of the readings of a line break, or of a `where`.
//
// Each belongs to a rule that ends before the line break. Readings that meet
// again share a stack in the parser, which keeps eight at most, and drops the
// last ones. The parser sorts them by the precedence of what they have so far,
// so a penalty that came later would lose the good readings of a long block.
const DYN = {
  // A `where` that could belong to a declaration around this one.
  INNER_WHERE: -1,
  // The second line of a block that started mid-line.
  SET_WIDTH: -1,
  // More arguments for the line before.
  ARGUMENT: -2,
};

const PREC = {
  ANNOTATION: 1,
  INFIX: 2,
  NEGATE: 3,
  APPLY: 4,
  RECORD: 5,
};

// Lexical precedence.
const LEX = { COMMENT: 1, HADDOCK: 2, PRAGMA: 3, CPP: 4 };

const RESERVED = [
  'case', 'class', 'data', 'default', 'deriving', 'do', 'else', 'foreign',
  'if', 'import', 'in', 'infix', 'infixl', 'infixr', 'instance', 'let',
  'module', 'newtype', 'of', 'then', 'type', 'where', '_',
];

const { raw } = String;

const ID_REST = raw`[\p{L}\p{M}\p{N}_']*#*`;
const VARID = raw`[\p{Ll}\p{Lo}_]${ID_REST}`;
const CONID = raw`[\p{Lu}\p{Lt}]${ID_REST}`;

// Symbols of operators. The ASCII ones without `-` and `:`, for use in a
// character class.
const UNICODE_SYMBOL = raw`¡-©«¬®-±´¶-¸»¿×÷‐-‧‰-⁞₠-⃀℀-ℂ←-⯿`;
const SYMBOL = raw`!#$%&*+./<=>?@\\^|~${UNICODE_SYMBOL}`;
const OP = `[${SYMBOL}:\\-]`;
// An operator of any length, but not one of two or more dashes only.
const VARSYM = `([${SYMBOL}]${OP}*|-+[${SYMBOL}:]${OP}*)`;
// An operator that cannot also be the start of an argument or an item, as
// `!`, `~`, `$`, `-`, `@`, `%` and `\` can.
const LINE_VARSYM = `([${SYMBOL}]${OP}+|-+[${SYMBOL}:]${OP}*|[#&*+./<>?^${UNICODE_SYMBOL}])`;

const BLANK_LINES = raw`(\r?\n[ \t\f]*)*`;
const OWN_LINE = raw`(\r?\n[ \t\f]*)+`;

// Comments
// --------
//
// A comment on a line of its own takes the line break before it, as it may
// have any indentation. Nested comments are matched up to a depth of
// COMMENT_DEPTH.
const COMMENT_DEPTH = 4;
// A piece of a comment that does not open or close one.
const COMMENT_TEXT = raw`[^{\-]|-+[^{}\-]|-*\{+[^{\-]`;
/** @param {string} open */
function blockComment(open) {
  let comment = '';
  for (let depth = 1; depth <= COMMENT_DEPTH; depth++) {
    const start = depth === COMMENT_DEPTH ? open : raw`\{-`;
    const nested = comment && raw`|-*\{*${comment}`;
    comment = raw`${start}(${COMMENT_TEXT}${nested})*-+\}`;
  }
  return comment;
}
const LINE_COMMENT = raw`--+([^${SYMBOL}:\-\r\n][^\r\n]*)?`;
const LINE_HADDOCK = raw`--+[ \t]+[|^][^\r\n]*`;

/** @param {Width} width */
function lineBreak(width) {
  const start = raw`${BLANK_LINES}\r?\n`;
  // (Written as `{n}` then `*`: `{n,}` did not match more than n characters.)
  if (width === 'deep') return raw`${start}[ \t]{${MAX_INDENT}}[ \t]*`;
  return width === 0 ? start : raw`${start}[ \t]{${width}}`;
}

/** @param {string} text */
function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\\/]/g, '\\$&');
}

/**
 * Punctuation, after line breaks if there are any.
 * @param {string} text
 * @param {string} [unicode] what UnicodeSyntax has for it
 */
function onLine(text, unicode) {
  const pattern = unicode ? `(${escapeRegex(text)}|${unicode})` : escapeRegex(text);
  return alias(token(new RegExp(BLANK_LINES + pattern)), text);
}

const COMMA = onLine(',');
// At the start of a line, a `;` ends the blocks without braces before it.
const LINE_SEMI = alias(token(new RegExp(`${OWN_LINE};`)), ';');
const SEMI = choice(';', LINE_SEMI);
const EQUALS = onLine('=');
const BAR = onLine('|');
const ARROW = onLine('->', '→');
const LEFT_ARROW = onLine('<-', '←');
const DOUBLE_ARROW = onLine('=>', '⇒');
const COLONS = onLine('::', '∷');
const DOTS = onLine('..');
const BACKTICK = onLine('`');
const OPEN_BRACE = onLine('{');
const CLOSE_BRACE = onLine('}');
const CLOSE_PAREN = onLine(')');
const CLOSE_BRACKET = onLine(']');
const CLOSE_UNBOXED = onLine('#)');
const CLOSE_QUOTE = onLine('|]');
const CLOSE_TYPED_QUOTE = onLine('||]');

/**
 * @param {RuleOrLiteral} rule
 * @param {RuleOrLiteral} separator
 */
const sep1 = (rule, separator) => seq(rule, repeat(seq(separator, rule)));
/** @param {RuleOrLiteral} rule */
const commaSep1 = (rule) => sep1(rule, COMMA);
/** @param {RuleOrLiteral} rule */
const commaSep = (rule) => optional(commaSep1(rule));

/**
 * A rule followed by anything that may follow an expression. See the top of
 * this file.
 * @param {GrammarSymbols<string>} $
 * @param {RuleOrLiteral} rule
 */
const closed = ($, rule) => choice(
  rule,
  prec(-1, seq(rule, $._end)),
  prec(-1, seq(rule, $._end_line)),
);

// Tokens that may follow an expression or a type, besides line breaks and
// arguments.
/** @param {GrammarSymbols<string>} $ */
const follow = ($) => [
  COMMA, SEMI, EQUALS, BAR, ARROW, LEFT_ARROW, DOUBLE_ARROW, COLONS, DOTS,
  CLOSE_BRACE, CLOSE_PAREN, CLOSE_BRACKET, CLOSE_UNBOXED, CLOSE_QUOTE, CLOSE_TYPED_QUOTE,
  $._then, $._else, $._in, $._of, $._where, $._deriving,
];

// The kinds of blocks: the rule of an item, and the name of the node.
/** @type {Record<string, [string, string]>} */
const BLOCKS = {
  top: ['_top_item', 'declarations'],
  decl: ['_declaration', 'declarations'],
  let: ['_let_item', 'declarations'],
  do: ['_statement', 'statements'],
  alt: ['alternative', 'alternatives'],
  eqn: ['type_equation', 'equations'],
};

module.exports = grammar({
  name: 'haskell',

  extras: $ => [
    /[ \t\f\r\uFEFF\u00A0]/,
    $.comment,
    $.haddock,
    $.pragma,
    $.cpp,
    ...WIDTHS.map((w) => $[`_nl_${w}`]),
  ],

  word: $ => $._varid,

  reserved: {
    global: _ => RESERVED,
  },

  conflicts: $ => [
    // The line break after the first item of a block that starts mid-line sets
    // its width, or ends it.
    ...Object.keys(BLOCKS).map((kind) => [$[`_${kind}_inline`], $[`_${kind}_first_line`]]),
    // A line break after an argument may come before another one.
    [$._operand, $._unfinished_apply],
    [$.apply, $._unfinished_apply],
    [$._type_operand, $._unfinished_type_apply],
    [$.type_apply, $._unfinished_type_apply],
    // So may a line that starts with `|`.
    [$._right_side, $._guarded_equations],
    [$.multi_way_if, $._guarded_alternatives],
    [$.alternative, $._guarded_alternatives],
    // A pattern with a type, or a signature.
    [$.signature, $._let_equation],
    [$.signature, $.equation],
    [$.type_synonym],
    // Keywords that are also names.
    [$.rec, $.variable],
    [$.proc, $.variable],
    // A `where` may belong to a declaration around this one.
    [$._let_equation],
    [$.alternative],
    // `where {` may start equations, or an equation that starts with `{`.
    [$._eqn_braces, $.fields],
    [$._type_atom, $._field_name],
    [$.type_prefix_operator, $.prefix_operator],
  ],

  rules: {
    haskell: $ => seq(
      optional($.shebang),
      optional(choice(
        seq(optional($._nl_0), $._top_items_0),
        ...NESTED.map((w) => seq($[`_nl_${w}`], $[`_top_items_${w}`])),
        // `module M where` with a body on the same line, or an indented one.
        prec(1, seq(optional($._nl_0), $.header, $._top_line)),
        ...NESTED.map((w) => prec(1, seq(optional($._nl_0), $.header, $[`_nl_${w}`], $[`_top_items_${w}`]))),
      )),
      optional($._line_break),
    ),

    // Matches nothing; see `closed`.
    _never: _ => token(/\u{10FFFF}/u),
    _end: $ => seq(choice(...follow($), $._operator), $._never),
    _end_line: $ => seq($._line_break, $._never),

    shebang: _ => token(/#![^\r\n]*/),

    // Line breaks and blocks
    // ----------------------

    ...Object.fromEntries(WIDTHS.map((w) => [`_nl_${w}`, _ => token(new RegExp(lineBreak(w)))])),

    _line_break: $ => choice(...WIDTHS.map((w) => $[`_nl_${w}`])),

    // A line break before more arguments.
    _continue: $ => choice(...NESTED.map((w) => $[`_nl_${w}`])),

    ...Object.fromEntries(Object.entries(BLOCKS).flatMap(([kind, [item, node]]) => {
      /** @type {[string, ($: GrammarSymbols<string>) => RuleOrLiteral][]} */
      const rules = [
        [`_${kind}_block`, $ => closed($, $[`_${kind}_block_all`])],
        [`_${kind}_block_all`, $ => choice(
          // At the end of a line.
          ...NESTED.map((w) => seq($[`_nl_${w}`], alias($[`_${kind}_items_${w}`], $[node]))),
          alias($[`_${kind}_inline`], $[node]),
          alias($[`_${kind}_braces`], $[node]),
        )],
        [`_${kind}_inline`, $ => choice(
          $[`_${kind}_line`],
          ...NESTED.map((w) => seq($[`_${kind}_first_line`], $[`_nl_${w}`], $[`_${kind}_items_${w}`])),
        )],
        [`_${kind}_first_line`, $ => prec.dynamic(DYN.SET_WIDTH, $[`_${kind}_line`])],
        // Items on one line, separated by `;`.
        [`_${kind}_line`, $ => choice(
          $[item],
          prec(3, seq($[`_${kind}_line`], ';', $[item])),
          prec(2, seq($[`_${kind}_line`], ';')),
        )],
        [`_${kind}_braces`, $ => seq(
          OPEN_BRACE, optional($[item]), repeat(seq(SEMI, optional($[item]))), CLOSE_BRACE,
        )],
      ];
      for (const w of kind === 'top' ? WIDTHS : NESTED) {
        rules.push([`_${kind}_items_${w}`, $ => choice(
          $[`_${kind}_line`],
          prec(1, seq($[`_${kind}_items_${w}`], $[`_nl_${w}`], $[`_${kind}_line`])),
        )]);
      }
      return rules;
    })),

    // Keywords that go on with the line before. The space after them tells
    // them from a longer name.
    _then: $ => choice('then', alias($._line_then, 'then')),
    _else: $ => choice('else', alias($._line_else, 'else')),
    _in: $ => choice('in', alias($._line_in, 'in')),
    _of: $ => choice('of', alias($._line_of, 'of')),
    _where: $ => choice('where', alias($._line_where, 'where')),
    _deriving: $ => choice('deriving', alias($._line_deriving, 'deriving')),
    _line_then: _ => token(new RegExp(raw`${OWN_LINE}then[ \t\r\n]`)),
    _line_else: _ => token(new RegExp(raw`${OWN_LINE}else[ \t\r\n]`)),
    _line_in: _ => token(new RegExp(raw`${OWN_LINE}in[ \t\r\n]`)),
    _line_of: _ => token(new RegExp(raw`${OWN_LINE}of[ \t\r\n]`)),
    // A block may follow, whose line break has to stay a token. So this one
    // also matches the start of a longer name, but not at column 0.
    _line_where: _ => token(new RegExp(raw`${BLANK_LINES}\r?\n[ \t]+where`)),
    _header_where: _ => token(new RegExp(raw`${OWN_LINE}where`)),
    _line_via: _ => token(new RegExp(raw`${OWN_LINE}via[ \t\r\n]`)),
    _line_as: _ => token(new RegExp(raw`${OWN_LINE}as[ \t\r\n]`)),
    _line_hiding: _ => token(new RegExp(raw`${OWN_LINE}hiding`)),
    _line_paren: _ => token(new RegExp(raw`${BLANK_LINES}\r?\n[ \t]+\(`)),
    // Not at column 0, where it is a declaration.
    _line_deriving: _ => token(new RegExp(raw`${BLANK_LINES}\r?\n[ \t]+deriving[ \t\r\n]`)),

    _line_deriving_paren: _ => token(new RegExp(raw`${BLANK_LINES}\r?\n[ \t]+deriving\(`)),

    // Modules
    // -------

    header: $ => seq(
      'module',
      field('module', $.module),
      optional(field('exports', $.exports)),
      choice($._where, alias($._header_where, 'where')),
      optional(alias($._top_braces, $.declarations)),
    ),

    module: $ => $._module_name,

    _module_name: $ => choice(
      $._conid,
      seq($._module_name, $._dot, $._tight_conid),
    ),

    exports: $ => $._names_list,

    import: $ => prec.right(seq(
      'import',
      optional('safe'),
      optional(choice('splice', 'quote')),
      optional('qualified'),
      optional(field('package', $.string)),
      field('module', $.module),
      optional(choice('splice', 'quote')),
      optional('qualified'),
      optional(seq(choice('as', alias($._line_as, 'as')), field('alias', $.module))),
      optional(seq(
        optional(choice('hiding', alias($._line_hiding, 'hiding'))),
        field('names', $.import_list),
      )),
    )),

    import_list: $ => $._names_list,

    _names_list: $ => seq(
      choice('(', alias($._line_paren, '(')),
      optional($.export_item),
      repeat(seq(COMMA, optional($.export_item))),
      CLOSE_PAREN,
    ),

    export_item: $ => choice(
      seq('module', $.module),
      // `type ..`
      seq(optional(choice('type', 'data')), DOTS),
      prec(1, seq(
        optional(field('namespace', choice('type', 'pattern', 'data', 'default'))),
        field('name', $._any_name),
        optional(field('members', $.export_members)),
      )),
    ),

    export_members: $ => seq(
      '(',
      optional(commaSep1(seq(optional(choice('type', 'data')), choice(DOTS, $._any_name)))),
      optional(COMMA),
      CLOSE_PAREN,
    ),

    _any_name: $ => choice(
      $.variable,
      alias($.constructor, $.name),
      alias($.qualified_type_name, $.qualified),
      $.prefix_operator,
    ),

    // Declarations
    // ------------

    _top_item: $ => choice(
      $.header,
      $.import,
      $._declaration,
      $.class,
      $.instance,
      $.deriving_instance,
      $.foreign_declaration,
      $.role_annotation,
      $.pattern_synonym,
      alias($._pattern_signature, $.signature),
      alias($._top_splice, $.splice_declaration),
    ),

    // A Template Haskell declaration: `makeLenses ''T`, `$(return [])`.
    _top_splice: $ => $._infix_expression,

    _declaration: $ => choice(
      $._simple_declaration,
      $.equation,
      $.data_type,
      $.newtype,
      $.type_synonym,
      $.kind_signature,
      $.type_family,
      $.type_instance,
      $.default_declaration,
    ),

    _simple_declaration: $ => choice(
      $.signature,
      $.fixity,
    ),

    _let_item: $ => choice(
      $._simple_declaration,
      alias($._let_equation, $.equation),
      alias($.implicit_binding, $.equation),
    ),

    signature: $ => prec(1, seq(
      commaSep1(field('name', $._infix_expression)),
      COLONS,
      field('type', $._type),
    )),

    fixity: $ => prec.right(seq(
      field('associativity', choice('infixl', 'infixr', 'infix')),
      optional(field('precedence', choice($.integer, alias($._negative_integer, $.integer)))),
      commaSep1(field('operator', choice($._bare_operator, alias(ARROW, $.operator)))),
    )),

    // `x = e`, `f x y = e`, `(a, b) | c = e`, `x <> y = e`.
    equation: $ => prec.right(1, seq(
      field('left', $._infix_expression),
      optional(seq(COLONS, field('type', $._type))),
      $._right_side,
      optional(field('where', $.where)),
    )),

    _let_equation: $ => prec(1, seq(
      field('left', $._infix_expression),
      optional(seq(COLONS, field('type', $._type))),
      $._right_side,
      optional(field('where', alias($._inner_where, $.where))),
    )),

    implicit_binding: $ => prec(1, seq(field('left', $.implicit_variable), EQUALS, field('right', $._expression))),

    _right_side: $ => choice(
      seq(EQUALS, field('right', $._expression)),
      $._guarded_equations,
    ),

    _guarded_equations: $ => choice(
      $.guarded_equation,
      seq($._guarded_equations, $.guarded_equation),
    ),

    guarded_equation: $ => seq($.guards, EQUALS, field('right', $._expression)),

    guards: $ => seq(BAR, commaSep1($._guard)),

    _guard: $ => choice(
      $._expression,
      $.generator,
      $.let,
      $.transform,
    ),

    // `then group by x using f`, of TransformListComp. `group`, `by` and
    // `using` parse as arguments, as they are also names.
    transform: $ => seq($._then, $._expression),

    // `p <- e` in a guard, a list comprehension or a `do`.
    generator: $ => prec(1, seq(field('pattern', $._expression), LEFT_ARROW, field('expression', $._expression))),

    where: $ => prec.right(seq($._where, optional($._decl_block))),

    _inner_where: $ => prec.dynamic(DYN.INNER_WHERE, prec.right(seq($._where, optional($._decl_block)))),

    // `pattern P x = p`, `pattern P x <- p where P x = e`.
    pattern_synonym: $ => prec.right(1, seq(
      'pattern',
      field('left', $._infix_expression),
      choice(EQUALS, LEFT_ARROW),
      field('right', $._expression),
      optional(field('where', $.where)),
    )),

    _pattern_signature: $ => prec(1, seq(
      'pattern', commaSep1(field('name', $._infix_expression)), COLONS, field('type', $._type),
    )),

    default_declaration: $ => seq('default', choice($._infix_expression, $.signature)),

    foreign_declaration: $ => prec(1, seq(
      'foreign',
      choice('import', 'export'),
      field('calling_convention', $.variable),
      optional(field('safety', choice('safe', 'unsafe', 'interruptible'))),
      optional(field('entity', $.string)),
      $.signature,
    )),

    // Declarations of types
    // ---------------------

    data_type: $ => prec.right(seq(
      choice(
        seq(optional('type'), 'data', optional(choice('family', 'instance'))),
        seq('newtype', 'instance'),
      ),
      $._data_body,
    )),

    newtype: $ => prec.right(seq('newtype', $._data_body)),

    _data_body: $ => prec.right(seq(
      field('head', $._type),
      optional(seq(COLONS, field('kind', $._type))),
      optional(choice(
        seq(EQUALS, field('constructors', $.data_constructors)),
        seq($._where, optional(field('constructors', $._decl_block))),
      )),
      repeat(field('deriving', $.deriving)),
    )),

    data_constructors: $ => prec.right(sep1($.data_constructor, BAR)),

    data_constructor: $ => $._type,

    deriving: $ => prec.right(seq(
      choice(
        seq($._deriving, optional($._deriving_strategy), field('classes', $._type_atom)),
        // `deriving(` on a line of its own.
        seq(alias($._line_deriving_paren, 'deriving'), commaSep(field('classes', $._type)), CLOSE_PAREN),
      ),
      optional(seq(choice('via', alias($._line_via, 'via')), field('via', $._type))),
    )),

    _deriving_strategy: $ => field('strategy', choice('stock', 'anyclass', 'newtype')),

    deriving_instance: $ => seq(
      'deriving',
      optional(choice($._deriving_strategy, seq('via', field('via', $._type)))),
      'instance',
      field('head', $._type),
    ),

    type_synonym: $ => seq(
      'type', field('name', $._type), EQUALS, field('type', $._type_element),
      optional(seq(BAR, field('injectivity', $._type))),
    ),

    kind_signature: $ => seq('type', field('name', $._type), COLONS, field('kind', $._type)),

    // `type family F a where ...`, and `type F a` in a class.
    type_family: $ => prec.right(choice(
      seq('type', field('head', $._type)),
      seq(
        'type', 'family',
        field('head', $._type),
        optional(choice(
          seq(COLONS, field('kind', $._type)),
          seq(EQUALS, field('result', $._type), optional(seq(BAR, field('injectivity', $._type)))),
        )),
        optional(seq($._where, optional(field('equations', $._eqn_block)))),
      ),
    )),

    type_equation: $ => choice(
      seq(field('left', $._type), EQUALS, field('right', $._type_element)),
      DOTS,
    ),

    type_instance: $ => seq('type', 'instance', field('left', $._type), EQUALS, field('right', $._type_element)),

    role_annotation: $ => seq(
      'type', 'role',
      field('type', $._type_atom),
      repeat(field('role', alias(choice($._varid, '_'), $.role))),
    ),

    class: $ => prec.right(seq(
      'class',
      field('head', $._type),
      optional(seq(BAR, field('dependencies', $.functional_dependencies))),
      optional(seq($._where, optional($._decl_block))),
    )),

    functional_dependencies: $ => prec.right(commaSep1($._functional_dependency)),

    _functional_dependency: $ => choice(
      $._type,
      seq(ARROW, $._type),
    ),

    instance: $ => prec.right(seq(
      'instance',
      field('head', $._type),
      optional(seq($._where, optional($._decl_block))),
    )),

    // Types
    // -----

    _type: $ => closed($, $._type_all),

    _type_all: $ => choice(
      $.forall_type,
      $.constrained_type,
      $.function_type,
      $._infix_type,
    ),

    forall_type: $ => seq(
      choice('forall', '∀'),
      repeat($._type_atom),
      choice('.', ARROW),
      field('type', $._type),
    ),

    constrained_type: $ => prec(1, seq(
      field('context', $._infix_type), DOUBLE_ARROW, field('type', $._type),
    )),

    function_type: $ => prec(1, seq(
      field('parameter', $._infix_type),
      optional(field('multiplicity', seq($._prefix_percent, $._type_atom))),
      ARROW,
      field('result', $._type),
    )),

    _infix_type: $ => choice($.infix_type, $._type_operand),

    infix_type: $ => prec.left(PREC.INFIX, seq(
      field('left', $._infix_type),
      field('operator', $._type_operator),
      field('right', $._type_operand),
    )),

    _type_operator: $ => choice(
      $._operator,
      alias($._promoted_operator, $.constructor_operator),
    ),

    _type_operand: $ => choice(
      $.type_apply,
      $._type_atom,
      $.star,
    ),

    star: _ => prec(1, choice('*', '★')),

    type_apply: $ => $._type_apply,

    _type_apply: $ => choice(
      prec(PREC.APPLY, seq(field('constructor', $._type_atom), field('argument', $._type_argument))),
      prec(PREC.APPLY, seq($._type_apply, field('argument', $._type_argument))),
      seq($._unfinished_type_apply, $._continue, field('argument', $._type_argument)),
    ),

    _unfinished_type_apply: $ => prec.dynamic(DYN.ARGUMENT, choice(field('constructor', $._type_atom), $._type_apply)),

    _type_argument: $ => choice($._type_atom, $.kind_application),

    kind_application: $ => seq('@', $._type_atom),

    _type_atom: $ => choice(
      alias($.constructor, $.name),
      $.variable,
      alias($.qualified_type_name, $.qualified),
      $.implicit_variable,
      $.wildcard,
      $.integer,
      $.string,
      $.char,
      $.strict_type,
      $.lazy_type,
      $.promoted,
      $.splice,
      $.quasiquote,
      $.fields,
      $.unit,
      $.parenthesized_type,
      $.tuple_type,
      $.unboxed_tuple_type,
      $.list_type,
      alias($.type_prefix_operator, $.prefix_operator),
    ),

    strict_type: $ => seq($._prefix_bang, $._type_atom),
    lazy_type: $ => seq($._prefix_tilde, $._type_atom),

    // An element of a tuple may have a kind.
    _type_element: $ => choice($._type, $.kind_annotation),

    kind_annotation: $ => prec(1, seq(field('type', $._type), COLONS, field('kind', $._type))),

    unit: _ => seq('(', CLOSE_PAREN),
    parenthesized_type: $ => seq('(', $._type_element, CLOSE_PAREN),
    tuple_type: $ => seq('(', $._type_element, repeat1(seq(COMMA, $._type_element)), CLOSE_PAREN),
    unboxed_tuple_type: $ => seq(
      '(#', optional($._type_element), repeat(seq(choice(COMMA, BAR), optional($._type_element))), CLOSE_UNBOXED,
    ),
    list_type: $ => seq('[', commaSep($._type_element), CLOSE_BRACKET),
    promoted: $ => prec(1, seq('\'', choice(
      alias($.constructor, $.name),
      alias($.qualified_type_name, $.qualified),
      $.unit, $.parenthesized_type, $.tuple_type, $.list_type,
      alias($.type_prefix_operator, $.prefix_operator),
    ))),
    type_prefix_operator: $ => seq('(', choice($._bare_operator, alias('.', $.operator), ARROW, repeat1(COMMA)), CLOSE_PAREN),

    // The fields of a constructor. Also `{k}` in `forall {k}.`.
    fields: $ => seq(
      OPEN_BRACE,
      optional($.field),
      repeat(seq(COMMA, optional($.field))),
      CLOSE_BRACE,
    ),

    field: $ => seq(
      $._field_names,
      optional(field('multiplicity', seq($._prefix_percent, $._type_atom))),
      optional(seq(COLONS, field('type', $._type))),
    ),

    _field_names: $ => choice(
      field('name', $._field_name),
      prec(1, seq($._field_names, COMMA, field('name', $._field_name))),
    ),

    _field_name: $ => choice($.variable, $.prefix_operator),

    // Expressions and patterns
    // ------------------------

    // `closed` needs a single rule, as the alternatives of a choice would get
    // its low precedence.
    _expression: $ => closed($, $._expression_all),

    _expression_all: $ => choice($.annotation, $._infix_expression_all),

    annotation: $ => prec(PREC.ANNOTATION, seq(
      field('expression', $._infix_expression_all), COLONS, field('type', $._type),
    )),

    _infix_expression: $ => closed($, $._unannotated_expression),

    _unannotated_expression: $ => $._infix_expression_all,

    _infix_expression_all: $ => choice($.infix, $._operand),

    infix: $ => prec.left(PREC.INFIX, seq(
      field('left', $._infix_expression_all),
      field('operator', $._operator),
      field('right', $._operand),
    )),

    _operand: $ => choice(
      $.negation,
      $.apply,
      $._atom,
      $._block_expression,
    ),

    negation: $ => prec(PREC.NEGATE, seq('-', $._operand)),

    apply: $ => $._apply,

    // Only an argument on the same line has the precedence to end the choice
    // between one more argument and the end of the expression.
    _apply: $ => choice(
      prec(PREC.APPLY, seq(field('function', $._atom), field('argument', $._argument))),
      prec(PREC.APPLY, seq($._apply, field('argument', $._argument))),
      seq($._unfinished_apply, $._continue, field('argument', $._line_argument)),
    ),

    _unfinished_apply: $ => prec.dynamic(DYN.ARGUMENT, choice(field('function', $._atom), $._apply)),

    _argument: $ => choice($._line_argument, $.let_in, $.conditional, $.multi_way_if, $.case),

    // An argument that may be on a line of its own. The others are left out,
    // as statements that start with them are much more common.
    _line_argument: $ => choice($._atom, $.type_argument, $.do, $.lambda, $.lambda_case),

    type_argument: $ => seq('@', $._type_atom),

    _block_expression: $ => choice(
      $.proc,
      $.lambda,
      $.lambda_case,
      $.let_in,
      $.conditional,
      $.multi_way_if,
      $.case,
      $.do,
    ),

    lambda: $ => seq(
      '\\',
      field('parameters', $.parameters),
      ARROW,
      field('body', $._expression),
    ),

    parameters: $ => repeat1(choice($._atom, $.type_argument)),

    // `proc x -> f -< x`, of Arrows. The arrow tails parse as operators.
    proc: $ => seq('proc', field('parameter', $._atom), ARROW, field('body', $._expression)),

    // `\case` and `\cases`
    lambda_case: $ => prec.right(seq('\\', choice('case', 'cases'), optional($._alt_block))),

    let_in: $ => prec(1, seq('let', $._let_block, $._in, field('body', $._expression))),

    // Without `in`, in a `do`, a guard or a list comprehension.
    let: $ => prec.right(seq('let', optional($._let_block))),

    conditional: $ => seq(
      'if', field('condition', $._expression),
      optional(SEMI),
      $._then, field('then', $._expression),
      optional(SEMI),
      $._else, field('else', $._expression),
    ),

    multi_way_if: $ => seq('if', $._guarded_alternatives),

    _guarded_alternatives: $ => choice(
      $.guarded_alternative,
      seq($._guarded_alternatives, $.guarded_alternative),
    ),

    guarded_alternative: $ => seq($.guards, ARROW, field('body', $._expression)),

    case: $ => prec.right(seq(
      'case', field('subject', $._expression), $._of, optional($._alt_block),
    )),

    alternative: $ => seq(
      choice(
        seq(field('pattern', $._infix_expression), ARROW, field('body', $._expression)),
        // `\cases` may have guards only.
        seq(optional(field('pattern', $._infix_expression)), $._guarded_alternatives),
      ),
      optional(field('where', alias($._inner_where, $.where))),
    ),

    do: $ => prec.right(seq(choice('do', 'mdo', $._qualified_do), optional($._do_block))),

    _statement: $ => choice(
      $._expression,
      $.generator,
      $.let,
      $.rec,
    ),

    rec: $ => seq('rec', $._do_block),

    _atom: $ => choice(
      $.variable,
      $.constructor,
      $.qualified,
      $.implicit_variable,
      $.label,
      $.wildcard,
      $.integer,
      $.float,
      $.char,
      $.string,
      $.unit,
      $.parenthesized_expression,
      $.tuple,
      $.unboxed_tuple,
      $.list,
      $.range,
      $.list_comprehension,
      $.left_section,
      $.right_section,
      $.prefix_operator,
      $.record,
      $.as_pattern,
      $.strict_pattern,
      $.lazy_pattern,
      $.splice,
      $.quote,
      $.quoted_name,
      $.quasiquote,
    ),

    // `x@(Just y)`
    as_pattern: $ => seq(field('name', $.variable), $._tight_at, field('pattern', $._atom)),
    strict_pattern: $ => seq($._prefix_bang, $._atom),
    lazy_pattern: $ => seq($._prefix_tilde, $._atom),

    _element: $ => choice($._expression, $.view_pattern, $.type_element),

    // `f (type Int)`, of RequiredTypeArguments.
    type_element: $ => seq('type', $._type),

    view_pattern: $ => seq(field('view', $._expression), ARROW, field('pattern', $._element)),

    parenthesized_expression: $ => seq('(', $._element, CLOSE_PAREN),

    // Elements may be missing: `(, x)`.
    tuple: $ => seq('(', optional($._element), repeat1(seq(COMMA, optional($._element))), CLOSE_PAREN),
    unboxed_tuple: $ => seq(
      '(#', optional($._element), repeat(seq(choice(COMMA, BAR), optional($._element))), CLOSE_UNBOXED,
    ),

    list: $ => seq('[', commaSep($._element), CLOSE_BRACKET),

    range: $ => seq(
      '[',
      field('from', $._element),
      optional(seq(COMMA, field('next', $._element))),
      DOTS,
      optional(field('to', $._expression)),
      CLOSE_BRACKET,
    ),

    list_comprehension: $ => seq(
      '[',
      field('element', $._element),
      repeat1(alias($.guards, $.qualifiers)),
      CLOSE_BRACKET,
    ),

    left_section: $ => seq(
      '(',
      field('left', $._infix_expression_all),
      field('operator', $._operator),
      CLOSE_PAREN,
    ),

    right_section: $ => seq(
      '(', field('operator', $._right_section_operator), field('right', $._infix_expression_all), CLOSE_PAREN,
    ),

    prefix_operator: $ => choice(
      seq('(', $._bare_operator, CLOSE_PAREN),
      // `(#` would start an unboxed tuple.
      token(new RegExp(`\\(#([${SYMBOL.replace('#', '')}:\\-]${OP}*)?\\)`)),
    ),

    // `C { x = 1 }`, `r { x = 1 }` and `C {..}`.
    record: $ => prec(PREC.RECORD, seq(
      field('record', $._atom),
      OPEN_BRACE,
      optional($.field_binding),
      repeat(seq(COMMA, optional($.field_binding))),
      CLOSE_BRACE,
    )),

    field_binding: $ => choice(
      seq(field('name', $._infix_expression), optional(seq(EQUALS, field('value', $._element)))),
      DOTS,
    ),

    // Template Haskell
    // ----------------

    splice: $ => seq(
      choice($._prefix_dollar, $._prefix_dollars),
      choice($.variable, $.parenthesized_expression, $.qualified),
    ),

    quote: $ => choice(
      seq(choice('[|', '[e|', '[p|'), $._element, CLOSE_QUOTE),
      seq('[||', $._element, CLOSE_TYPED_QUOTE),
      seq('[t|', $._type, CLOSE_QUOTE),
      seq('[d|', optional($._top_block), CLOSE_QUOTE),
    ),

    // `'f`, `'Just`, `''Maybe`
    quoted_name: $ => prec(1, seq(choice('\'', '\'\''), choice(
      $.variable, $.constructor, $.qualified, $.prefix_operator, $.unit,
      seq('(', repeat1(COMMA), CLOSE_PAREN),
      seq('[', CLOSE_BRACKET),
    ))),

    // `[name| ... |]`. One token, so that without a `|]` it is a list
    // comprehension. The names of Template Haskell's quotes are left out.
    quasiquote: _ => token(new RegExp(
      raw`\[(${CONID}\.)*([a-cf-oq-su-z_]|[a-z_][\p{L}\p{N}_']+)\|([^|]|\|+[^|\]])*\|+\]`,
    )),

    // Operators
    // ---------

    // An operator between two operands. `!`, `~`, `$`, `$$` and `%` are
    // operators only with a space after them or none before them. Otherwise
    // they start an argument: `f !x`.
    _operator: $ => choice($._section_operator, alias(choice('-', $._line_minus), $.operator)),

    _section_operator: $ => choice(
      alias(choice(
        $._varsym,
        $._line_varsym,
        $._loose_operator,
        $._tight_bang, $._tight_tilde, $._tight_dollar, $._tight_dollars, $._tight_percent,
      ), $.operator),
      $._other_operator,
    ),

    // After a `(` there is no space either, but `(!x)` is a pattern.
    _right_section_operator: $ => choice(
      alias(choice($._varsym, $._loose_operator, $._prefix_percent), $.operator),
      $._other_operator,
    ),

    _other_operator: $ => choice(
      alias($._consym, $.constructor_operator),
      alias($._qualified_operator, $.qualified_operator),
      $.infix_name,
    ),

    // An operator by itself, as in `(+)`.
    _bare_operator: $ => choice(
      alias(choice(
        $._varsym,
        '-', $._prefix_bang, $._prefix_tilde, $._prefix_dollar, $._prefix_dollars, $._prefix_percent,
      ), $.operator),
      $._other_operator,
    ),

    infix_name: $ => seq(BACKTICK, choice($.variable, $.constructor, $.qualified), '`'),

    _prefix_bang: _ => '!',
    _prefix_tilde: _ => '~',
    _prefix_dollar: _ => '$',
    _prefix_dollars: _ => '$$',
    _prefix_percent: _ => '%',
    _tight_bang: _ => token.immediate('!'),
    _tight_tilde: _ => token.immediate('~'),
    _tight_dollar: _ => token.immediate('$'),
    _tight_dollars: _ => token.immediate('$$'),
    _tight_percent: _ => token.immediate('%'),
    _tight_at: _ => token.immediate('@'),
    _loose_operator: _ => token(new RegExp(raw`${BLANK_LINES}([!~%]|\$\$?)[ \t\r\n]`)),
    _line_minus: _ => token(new RegExp(raw`${OWN_LINE}-[ \t\r\n]`)),

    _line_varsym: _ => token(new RegExp(`${OWN_LINE}${LINE_VARSYM}`)),
    _varsym: _ => token(new RegExp(VARSYM)),
    _consym: _ => token(new RegExp(`${BLANK_LINES}:${OP}*`)),
    _promoted_operator: _ => token(new RegExp(`${BLANK_LINES}':${OP}*`)),
    _qualified_operator: _ => token(new RegExp(`${BLANK_LINES}(${CONID}\\.)+${OP}+`)),

    // Names and literals
    // ------------------

    // `pattern`, `proc` and `rec` are keywords only in some places.
    variable: $ => choice($._varid, 'pattern', 'proc', 'rec'),
    constructor: $ => $._conid,
    wildcard: _ => '_',

    // (A variable after the dot is not an immediate token, as those cannot be
    // told from keywords: `M.do`.)
    qualified: $ => seq(
      field('module', alias($._module_name, $.module)),
      $._dot,
      field('name', choice(
        alias($._varid, $.variable),
        alias($._tight_conid, $.constructor),
      )),
    ),

    qualified_type_name: $ => seq(
      field('module', alias($._module_name, $.module)),
      $._dot,
      field('name', choice(
        alias($._varid, $.variable),
        alias($._tight_conid, $.name),
      )),
    ),

    _qualified_do: $ => seq(
      field('module', alias($._module_name, $.module)),
      $._dot,
      choice('do', 'mdo'),
    ),

    _varid: _ => token(new RegExp(VARID)),
    _conid: _ => token(new RegExp(CONID)),
    _dot: _ => token.immediate('.'),
    _tight_conid: _ => token.immediate(new RegExp(CONID)),

    label: _ => token(new RegExp(`#[\\p{Ll}_]${ID_REST}`)),
    implicit_variable: _ => token(new RegExp(`\\?[\\p{Ll}_]${ID_REST}`)),

    integer: _ => token(/([0-9][0-9_]*|0[xX][0-9a-fA-F_]+|0[oO][0-7_]+|0[bB][01_]+)(#{1,2}|#(Int|Word)[0-9]*)?/),

    _negative_integer: _ => token(/-[0-9]+/),

    float: _ => token(/([0-9][0-9_]*\.[0-9][0-9_]*([eE][+-]?[0-9_]+)?|[0-9][0-9_]*[eE][+-]?[0-9_]+|0[xX][0-9a-fA-F_]+(\.[0-9a-fA-F_]+)?[pP][+-]?[0-9_]+|0[xX][0-9a-fA-F_]+\.[0-9a-fA-F_]+)#{0,2}/),

    char: _ => token(/'([^'\\\r\n]|\\([^A-Zox0-9^\r\n]|\^[@-_]|[A-Z][A-Z0-9]{1,2}|[0-9]+|o[0-7]+|x[0-9a-fA-F]+))'#?/),

    string: $ => choice(
      seq(
        '"',
        repeat(choice($._string_text, $.escape_sequence, $._string_gap)),
        choice(token.immediate('"'), token.immediate('"#')),
      ),
      seq(
        '"""',
        repeat(choice($._long_string_text, $._long_string_quote, $.escape_sequence, $._string_gap)),
        token.immediate(prec(1, '"""')),
      ),
    ),

    _string_text: _ => token.immediate(prec(5, /[^"\\\r\n]+/)),
    _long_string_text: _ => token.immediate(prec(5, /[^"\\]+/)),
    _long_string_quote: _ => token.immediate(/"/),
    // A line break inside a string: `\`, white space, `\`.
    _string_gap: _ => token.immediate(prec(5, /\\[ \t\r\n]+\\/)),
    escape_sequence: _ => token.immediate(prec(5,
      /\\([^A-Zox0-9^ \t\r\n]|\^[@-_]|[A-Z][A-Z0-9]{1,2}|[0-9]+|o[0-7]+|x[0-9a-fA-F]+)/)),

    // Extras
    // ------

    comment: _ => token(choice(
      prec(LEX.COMMENT, new RegExp(`${OWN_LINE}(${LINE_COMMENT}|${blockComment(raw`\{-`)})`)),
      new RegExp(`${LINE_COMMENT}|${blockComment(raw`\{-`)}`),
    )),

    haddock: _ => token(prec(LEX.HADDOCK, new RegExp(
      `${BLANK_LINES}(${LINE_HADDOCK}|${blockComment(raw`\{-[ \t\r\n]*[|^]`)})`,
    ))),

    pragma: _ => token(prec(LEX.PRAGMA, new RegExp(
      raw`${BLANK_LINES}\{-#([^#]|#+[^#\-]|#+-+[^\-}])*#+-+\}`,
    ))),

    // The C preprocessor, and `#line`.
    cpp: _ => token(prec(LEX.CPP, new RegExp(
      raw`${BLANK_LINES}\r?\n#[ \t]*[a-z]+([^\r\n\\]|\\\r?\n|\\)*`,
    ))),
  },
});
