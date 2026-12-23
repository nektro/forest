/**
 * @file Elixir grammar for tree-sitter
 * @license MIT
 *
 * Elixir, with no external scanner. See README.md for how the parts
 * that usually need one are handled: newlines, operators at the start of a
 * line, spacing after a call without parentheses (`foo -1`, `foo [1]`),
 * string, heredoc and sigil contents.
 */

/// <reference types="tree-sitter-cli/dsl" />
// @ts-check

// Operator precedence, from Elixir's table (lowest first).
const PREC = {
  // A `do` block goes to the outermost call without parentheses: in
  // `foo bar do ... end` it is `foo`'s.
  DO_BLOCK: -10,
  // `foo a, b`: the arguments of a call without parentheses take as much as
  // they can.
  NO_PARENS_ARGS: -1,
  IN_MATCH: 10, // <- \\
  WHEN: 20,
  TYPE: 30, // ::
  PIPE: 40, // |
  ASSOC: 50, // =>
  CAPTURE: 60, // &
  MATCH: 70, // =
  OR: 80, // || ||| or
  AND: 90, // && &&& and
  COMPARISON: 100, // == != =~ === !==
  RELATIONAL: 110, // < > <= >=
  ARROW: 120, // |> <<< >>> <<~ ~>> <~ ~> <~>
  IN: 130, // in, not in
  XOR: 140, // ^^^
  STEP: 145, // //, after a range: `a..b//c`
  CONCAT: 150, // ++ -- +++ --- .. <>
  ADD: 160, // + -
  MULT: 170, // * /
  POWER: 180, // **
  UNARY: 190, // + - ! ^ not ~~~
  DOT: 200,
  ACCESS: 205,
  AT: 210, // @
  CALL: 220,
  // A name followed by the start of an argument: a call without
  // parentheses (`foo bar`, `foo -1`).
  COMMAND: 230,
  // `&1`
  CAPTURE_ARG: 240,
};

// Lexical precedences. A newline outranks what can follow it, comments rank
// with newlines (so that a comment line can come before a line that starts
// with an operator), and the contents of strings, heredocs and sigils
// outrank both.
const OP = 1;
const NL = 10;
const STR = 20;

const imm = s => token.immediate(prec(OP, s));
const immOp = s => alias(imm(s), s);

const escapeRegExp = s => s.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');

const ID_START = String.raw`[a-z_]|[^\x00-\x7f]`;
const ID_CHAR = String.raw`[a-zA-Z0-9_]|[^\x00-\x7f]`;
const IDENT = `(${ID_START})(${ID_CHAR})*[?!]?`;
// Keywords and atoms may also start with a capital letter, and atoms may
// hold `@`: `:nonode@nohost`.
const ANY_IDENT = String.raw`([a-zA-Z_]|[^\x00-\x7f])([a-zA-Z0-9_@]|[^\x00-\x7f])*[?!]?`;

// Operators that can be atoms (`:+`) and, after `&`, captured (`&+/2`).
const OPERATORS = [
  '@', '.', '+', '-', '!', '^', '~~~', '*', '/', '**', '++', '--', '+++',
  '---', '..', '...', '<>', 'in', '|>', '<<<', '>>>', '<<~', '~>>', '<~',
  '~>', '<~>', '<', '>', '<=', '>=', '==', '!=', '=~', '===', '!==', '&&',
  '&&&', '||', '|||', '=', '&', '=>', '|', '::', '<-', '\\\\', '->', '//',
  '^^^',
];
// Atoms that are operators or punctuation: `:+`, `:%{}`, `:<<>>`.
const OPERATOR_ATOMS = [
  ...OPERATORS.filter(o => o !== 'in' && o !== '::' && o !== '\\\\'),
  '\\\\', '..//', '%', '%{}', '{}', '<<>>', '[]',
];
// Operators that can be keywords: `[||: 2, +: 1]`.
const OPERATOR_KEYWORDS = OPERATORS.filter(o => !['.', 'in', '::', '\\\\'].includes(o));

// Escapes in strings, charlists and lowercase sigils.
const ESCAPE = String.raw`\\(x\{[0-9a-fA-F]+\}|x[0-9a-fA-F]{1,2}|u\{[0-9a-fA-F]+\}|u[0-9a-fA-F]{4}|\r?\n|.)`;

// Contents of strings, charlists, heredocs and sigils.
//
// No content token starts with `#` or a newline: `_hash` and
// `_quoted_newline` take those. Otherwise the lexer, having followed both
// the contents and a comment from that character (`# #{x}`, or a newline
// then `#{x}`), would end with the comment once the contents stop at `{`.
// Higher precedence keeps it from following a comment from there.

// Contents up to `close`, a backslash or an interpolation. Within the
// token, a `#` not followed by `{` is content.
const interpolatingContent = close => {
  const c = escapeRegExp(close);
  return new RegExp(`[^${c}\\\\#\\r\\n]([^${c}\\\\#]|#+[^{${c}\\\\#])*`);
};
// Contents of an uppercase sigil: no escapes or interpolations, but a
// backslash keeps the next character from ending it.
const rawContent = close => {
  const c = escapeRegExp(close);
  return new RegExp(`([^${c}\\\\#\\r\\n]|\\\\(.|\\r?\\n))([^${c}\\\\]|\\\\(.|\\r?\\n))*`);
};

// Heredoc contents: everything up to a line that starts with three quotes
// (after any indentation). One token may span lines: each line after the
// first must not start with the closing quotes, and the token does not end
// right after a newline and indentation, so that the lexer always meets
// the closing line at its newline.
const heredocContent = (q, interpolating) => {
  const stop = interpolating ? '\\\\#' : '';
  const hash = interpolating ? `|#+[^{\\\\#\\r\\n]` : '';
  // Any character of a line.
  const U = `([^${stop}\\r\\n]${hash})`;
  // The first character of the token.
  const X = interpolating ? '[^\\\\#\\r\\n]' : '[^#\\r\\n]';
  // A character that is not a quote or a blank.
  const N = `([^ \\t${q}${stop}\\r\\n]${hash})`;
  const W = '[ \\t]*';
  // The start of a line that is not the closing line.
  const B = `${W}(${N}|${q}(${N}|[ \\t])|${q}${q}(${N}|[ \\t]))`;
  // Before a newline, `#`s are content too.
  const tail = interpolating ? '#*' : '';
  const nl = '\\r?\\n';
  // A line followed by another: anything but the closing quotes.
  const mid = `(${B}${U}*${tail}|${W}(${q}${q}?)?${tail})`;
  return new RegExp(`${X}${U}*|${X}${U}*${tail}(${nl}${mid})*${nl}${B}${U}*`);
};

// Sigil delimiters. Brackets do not nest.
const SIGIL_DELIMITERS = [
  ['/', '/', 'slash'],
  ['|', '|', 'bar'],
  ['"', '"', 'dquote'],
  ["'", "'", 'squote'],
  ['(', ')', 'paren'],
  ['[', ']', 'bracket'],
  ['{', '}', 'brace'],
  ['<', '>', 'angle'],
];
const MODIFIERS = '[a-zA-Z0-9]*';

// Operators that may start a line and continue the expression before it:
// `foo\n|> bar`. Each is a token holding the newline (and any blank lines)
// before it, and a blank after it, so that `|>` does not match the start of
// `|>>` and `or` does not match the start of `order`.
const LEADING = ['|>', '|', '||', '&&', '<>', '++', '::', '=', '==', 'when', 'and', 'or'];
const leading = s => alias(
  token(prec(NL + 1, new RegExp(`\\r?\\n\\s*${escapeRegExp(s)}[ \\t\\r\\n]`))),
  s,
);
// An operator, or its form at the start of a line.
const binOp = s => LEADING.includes(s) ? choice(s, leading(s)) : s;

// `+` and `-` with spacing, as after a call without parentheses: directly
// after the left side (`a-1`) or with a blank after (`a - 1`) they are
// binary; with a blank before only (`foo -1`) they are the plain token,
// which after a name starts an argument.
const dualOp = s => choice(
  immOp(s),
  alias(token(prec(OP, new RegExp(escapeRegExp(s) + '[ \\t\\r\\n]'))), s),
  s,
);

// A piece of an uppercase sigil.
const rawPiece = ($, content) => choice(
  alias(content, $.quoted_content),
  alias($._quoted_newline, $.quoted_content),
  alias($._hash, $.quoted_content),
);

const commaSep1 = rule => seq(rule, repeat(seq(',', rule)));

module.exports = grammar({
  name: 'elixir',

  word: $ => $.identifier,

  // A newline is a token, an extra wherever it does not end an expression.
  // Were it whitespace, the lexer would skip it while looking for an
  // operator at the start of the next line, and could then read `x\n:a` as
  // `x :a`.
  extras: $ => [
    $.comment,
    $._newline,
    /[ \t\f\r\v\u00a0\ufeff]/,
    // A backslash before a newline joins the lines.
    /\\\r?\n/,
  ],

  conflicts: $ => [
    // After a line in a stab clause's body, the next line may continue the
    // body or start the next clause: `a -> b\n c -> d`. Only the `->`
    // tells.
    [$._statements],
    // `a, b when c ->`: the guard is on all the arguments, which only the
    // `->` tells from `b when c`.
    [$._stab_arguments, $.binary_operator],
  ],

  rules: {
    source: $ => seq(optional($._terminators), optional($._statements)),

    // Expressions separated by newlines or `;`.
    _statements: $ => seq(
      $._expression,
      repeat(seq($._terminators, $._expression)),
      optional($._terminators),
    ),

    _terminators: $ => prec.right(repeat1(choice($._newline, ';'))),

    // A newline, with any blank lines and the next line's indentation.
    _newline: _ => token(prec(NL, /\r?\n\s*/)),

    comment: _ => token(prec(NL + 1, /(\r?\n\s*)?#.*/)),

    _expression: $ => choice(
      $.block,
      $.identifier,
      alias('...', $.identifier),
      $.alias,
      $.integer,
      $.float,
      $.char,
      $.boolean,
      $.nil,
      $.atom,
      $.quoted_atom,
      $.string,
      $.charlist,
      $.sigil,
      $.list,
      $.tuple,
      $.bitstring,
      $.map,
      $.unary_operator,
      $.binary_operator,
      $.dot,
      $.call,
      $.access_call,
      $.anonymous_function,
    ),

    // Literals
    // --------

    identifier: _ => new RegExp(IDENT),

    alias: _ => /[A-Z][a-zA-Z0-9_]*(\.[A-Z][a-zA-Z0-9_]*)*/,

    integer: _ => token(choice(
      /0x[0-9a-fA-F]([0-9a-fA-F_]*[0-9a-fA-F])?/,
      /0o[0-7]([0-7_]*[0-7])?/,
      /0b[01]([01_]*[01])?/,
      /[0-9]([0-9_]*[0-9])?/,
    )),

    float: _ => /[0-9]([0-9_]*[0-9])?\.[0-9]([0-9_]*[0-9])?([eE][+-]?[0-9]([0-9_]*[0-9])?)?/,

    // `?a`, `?\n`, `?\x{1F600}`
    char: _ => token(seq('?', choice(new RegExp(ESCAPE), /[^\\]/))),

    boolean: _ => choice('true', 'false'),

    nil: _ => 'nil',

    atom: _ => token(choice(
      new RegExp(':' + ANY_IDENT),
      ...OPERATOR_ATOMS.map(o => ':' + o),
    )),

    quoted_atom: $ => choice(
      seq(alias(':"', '"'), repeat($._dq_piece), '"'),
      seq(alias(":'", "'"), repeat($._sq_piece), "'"),
    ),

    // Strings, charlists and sigils
    // -----------------------------

    string: $ => choice(
      seq('"', repeat($._dq_piece), '"'),
      seq('"""', repeat($._dq_heredoc_piece), alias($._dq_heredoc_end, '"""')),
    ),

    charlist: $ => choice(
      seq("'", repeat($._sq_piece), "'"),
      seq("'''", repeat($._sq_heredoc_piece), alias($._sq_heredoc_end, "'''")),
    ),

    _dq_piece: $ => choice(
      alias($._dq_content, $.quoted_content),
      alias($._quoted_newline, $.quoted_content),
      alias($._hash, $.quoted_content),
      $.escape_sequence,
      $.interpolation,
    ),
    _sq_piece: $ => choice(
      alias($._sq_content, $.quoted_content),
      alias($._quoted_newline, $.quoted_content),
      alias($._hash, $.quoted_content),
      $.escape_sequence,
      $.interpolation,
    ),
    _dq_heredoc_piece: $ => choice(
      alias($._dq_heredoc_content, $.quoted_content),
      alias($._quoted_newline, $.quoted_content),
      alias($._hash, $.quoted_content),
      $.escape_sequence,
      $.interpolation,
    ),
    _sq_heredoc_piece: $ => choice(
      alias($._sq_heredoc_content, $.quoted_content),
      alias($._quoted_newline, $.quoted_content),
      alias($._hash, $.quoted_content),
      $.escape_sequence,
      $.interpolation,
    ),

    _dq_content: _ => token(prec(STR, interpolatingContent('"'))),
    _sq_content: _ => token(prec(STR, interpolatingContent("'"))),
    _dq_heredoc_content: _ => token(prec(STR, heredocContent('"', true))),
    _sq_heredoc_content: _ => token(prec(STR, heredocContent("'", true))),
    _dq_heredoc_raw: _ => token(prec(STR, heredocContent('"', false))),
    _sq_heredoc_raw: _ => token(prec(STR, heredocContent("'", false))),
    // Newlines and indentation, where contents would start.
    _quoted_newline: _ => token(prec(STR, /(\r?\n[ \t]*)+/)),
    _hash: _ => token(prec(STR, '#')),
    // The closing line, with any blank lines before it.
    _dq_heredoc_end: _ => token(prec(STR + 1, /\\?\r?\n\s*"""/)),
    _sq_heredoc_end: _ => token(prec(STR + 1, /\\?\r?\n\s*'''/)),

    escape_sequence: _ => token(prec(STR, new RegExp(ESCAPE))),

    interpolation: $ => seq(alias(token(prec(STR + 1, '#{')), '#{'), optional($._expression), '}'),

    // `~r/a+/i`, `~s(text)`, `~S"""...""""`, `~HTML"..."`. A lowercase
    // sigil has escapes and interpolations; an uppercase one does not. The
    // modifiers are part of the closing delimiter.
    sigil: $ => seq(
      '~',
      choice(
        seq(alias(token.immediate(/[a-z]/), $.sigil_name), $._sigil_lower),
        seq(alias(token.immediate(/[A-Z][A-Z0-9]*/), $.sigil_name), $._sigil_upper),
      ),
    ),

    _sigil_lower: $ => choice(
      ...SIGIL_DELIMITERS.map(([open, close, name]) => seq(
        immOp(open),
        repeat(choice(
          alias(
            name === 'dquote' ? $._dq_content : name === 'squote' ? $._sq_content : $[`_sigil_${name}_content`],
            $.quoted_content,
          ),
          alias($._quoted_newline, $.quoted_content),
          alias($._hash, $.quoted_content),
          $.escape_sequence,
          $.interpolation,
        )),
        alias($[`_sigil_${name}_end`], close),
      )),
      seq(immOp('"""'), repeat($._dq_heredoc_piece), alias($._dq_sigil_heredoc_end, '"""')),
      seq(immOp("'''"), repeat($._sq_heredoc_piece), alias($._sq_sigil_heredoc_end, "'''")),
    ),

    _sigil_upper: $ => choice(
      ...SIGIL_DELIMITERS.map(([open, close, name]) => seq(
        immOp(open),
        repeat(rawPiece($, $[`_sigil_${name}_raw`])),
        alias($[`_sigil_${name}_end`], close),
      )),
      seq(
        immOp('"""'),
        repeat(rawPiece($, $._dq_heredoc_raw)),
        alias($._dq_sigil_heredoc_end, '"""'),
      ),
      seq(
        immOp("'''"),
        repeat(rawPiece($, $._sq_heredoc_raw)),
        alias($._sq_sigil_heredoc_end, "'''"),
      ),
    ),

    ...Object.fromEntries(SIGIL_DELIMITERS.flatMap(([, close, name]) => [
      ...(name === 'dquote' || name === 'squote' ? [] : [
        [`_sigil_${name}_content`, _ => token(prec(STR, interpolatingContent(close)))],
      ]),
      [`_sigil_${name}_raw`, _ => token(prec(STR, rawContent(close)))],
      [`_sigil_${name}_end`, _ => token(prec(STR, new RegExp(escapeRegExp(close) + MODIFIERS)))],
    ])),
    _dq_sigil_heredoc_end: _ => token(prec(STR + 1, new RegExp(String.raw`\\?\r?\n\s*"""` + MODIFIERS))),
    _sq_sigil_heredoc_end: _ => token(prec(STR + 1, new RegExp(String.raw`\\?\r?\n\s*'''` + MODIFIERS))),

    // Collections
    // -----------

    list: $ => seq('[', optional($._items), ']'),

    tuple: $ => seq('{', optional($._items), '}'),

    bitstring: $ => seq('<<', optional(seq(commaSep1($._expression), optional(','))), '>>'),

    // `%{a: 1}`, `%{map | a: 1}`, `%User{name: "x"}`
    map: $ => seq(
      '%',
      optional(field('struct', $.struct)),
      '{',
      optional(alias($._items, $.map_content)),
      '}',
    ),

    struct: $ => choice(
      $.alias,
      $.identifier,
      $.atom,
      $.quoted_atom,
      alias($._struct_unary, $.unary_operator),
      alias($._struct_call, $.call),
    ),

    // `%unquote(name){}`
    _struct_call: $ => seq(field('target', $.identifier), field('arguments', $.arguments)),

    _struct_unary: $ => seq(field('operator', choice('@', '^')), field('operand', $.identifier)),

    // Elements, then keywords, with an optional trailing comma.
    _items: $ => choice(
      seq(commaSep1($._item), optional(seq(',', optional(alias($._trailing_keywords, $.keywords))))),
      alias($._trailing_keywords, $.keywords),
    ),

    // Keywords that may end with a comma: `[a: 1, b: 2,]`.
    _trailing_keywords: $ => seq(commaSep1($.pair), optional(',')),

    // An element, or `..` on its own: `Enum.slice(list, ..)`. After a call
    // without parentheses `..` would be read as an argument rather than a
    // range (`first..last`), so it is only an element of a list, tuple,
    // map or argument list in parentheses, an access key, or a block.
    _item: $ => choice($._expression, alias('..', $.operator_identifier)),

    keywords: $ => prec.right(commaSep1($.pair)),

    pair: $ => seq(field('key', choice($.keyword, $.quoted_keyword)), field('value', $._expression)),

    // `name: `, with the blank that must follow the colon.
    keyword: _ => token(seq(
      choice(new RegExp(ANY_IDENT), ...OPERATOR_KEYWORDS),
      /:[ \t\r\n]/,
    )),

    // `"name": `
    quoted_keyword: $ => choice(
      seq('"', repeat($._dq_piece), alias(/":[ \t\r\n]/, '":')),
      seq("'", repeat($._sq_piece), alias(/':[ \t\r\n]/, "':")),
    ),

    // Operators
    // ---------

    unary_operator: $ => choice(
      prec(PREC.AT, seq(field('operator', '@'), field('operand', $._expression))),
      prec(PREC.CAPTURE, seq(field('operator', '&'), field('operand', $._expression))),
      prec(PREC.CAPTURE_ARG, seq(field('operator', '&'), field('operand', alias(token.immediate(prec(OP, /[0-9]+/)), $.integer)))),
      prec(PREC.CAPTURE, seq(field('operator', '&'), field('operand', alias($._operator_arity, $.binary_operator)))),
      prec(PREC.UNARY, seq(
        field('operator', choice('+', '-', '!', '^', 'not', '~~~')),
        field('operand', $._expression),
      )),
    ),

    // `&+/2`
    _operator_arity: $ => seq(
      field('left', $.operator_identifier),
      field('operator', '/'),
      field('right', $.integer),
    ),

    operator_identifier: _ => choice(
      '+', '-', '*', '/', '**', '++', '--', '<>', '==', '!=', '===', '!==', '<',
      '>', '<=', '>=', '=~', '&&', '||', '!', '|>', '..', '<<<', '>>>',
      '|||', '&&&', '^^^', '~~~', '@', '^', '&', '=', '|', 'and', 'or', 'not', 'in',
    ),

    binary_operator: $ => {
      const table = [
        [prec.left, PREC.IN_MATCH, ['<-', '\\\\']],
        [prec.right, PREC.TYPE, ['::']],
        [prec.right, PREC.ASSOC, ['=>']],
        [prec.right, PREC.MATCH, ['=']],
        [prec.left, PREC.OR, ['||', '|||', 'or']],
        [prec.left, PREC.AND, ['&&', '&&&', 'and']],
        [prec.left, PREC.COMPARISON, ['==', '!=', '=~', '===', '!==']],
        [prec.left, PREC.RELATIONAL, ['<', '>', '<=', '>=']],
        [prec.left, PREC.ARROW, ['|>', '<<<', '>>>', '<<~', '~>>', '<~', '~>', '<~>']],
        [prec.left, PREC.IN, ['in', alias(/not[ \t]+in[ \t\r\n]/, 'not in')]],
        [prec.left, PREC.XOR, ['^^^']],
        [prec.left, PREC.STEP, ['//']],
        [prec.right, PREC.CONCAT, ['++', '--', '+++', '---', '..', '<>']],
        [prec.left, PREC.MULT, ['*', '/']],
        [prec.left, PREC.POWER, ['**']],
      ];
      return choice(
        ...table.map(([assoc, p, ops]) => assoc(p, seq(
          field('left', $._expression),
          field('operator', ops.length === 1 ? binOp(ops[0]) : choice(...ops.map(o => typeof o === 'string' ? binOp(o) : o))),
          field('right', $._expression),
        ))),
        prec.left(PREC.ADD, seq(
          field('left', $._expression),
          field('operator', choice(dualOp('+'), dualOp('-'))),
          field('right', $._expression),
        )),
        // `when` and `|` may have keywords on the right: `t when t: term`,
        // `%{map | a: 1}`.
        prec.right(PREC.WHEN, seq(
          field('left', $._expression),
          field('operator', binOp('when')),
          field('right', choice($._expression, $.keywords)),
        )),
        prec.right(PREC.PIPE, seq(
          field('left', $._expression),
          field('operator', binOp('|')),
          field('right', choice($._expression, $.keywords)),
        )),
      );
    },

    // Calls
    // -----

    // `foo.bar`, `Foo.bar`, `:erlang.time`, `foo."quoted"`: a call, with or
    // without arguments. `foo.Bar` and `Foo.{A, B}` are `dot`s.
    _remote: $ => prec.left(PREC.DOT, seq(
      field('left', $._expression),
      field('operator', '.'),
      field('right', choice($.identifier, alias($._quoted_name, $.string))),
    )),

    _quoted_name: $ => choice(
      seq('"', repeat($._dq_piece), '"'),
      seq("'", repeat($._sq_piece), "'"),
    ),

    dot: $ => prec.left(PREC.DOT, seq(
      field('left', $._expression),
      field('operator', '.'),
      field('right', choice($.alias, $.tuple)),
    )),

    call: $ => choice(
      // `foo.bar`
      prec.left(PREC.DOT, field('target', alias($._remote, $.dot))),
      $._paren_call,
      prec(PREC.DO_BLOCK, seq($._paren_call, field('do_block', $.do_block))),
      ...[$ => $.identifier, $ => alias($._remote, $.dot)].flatMap(target => [
        // `foo bar, baz`
        prec.right(PREC.COMMAND, seq(
          field('target', target($)),
          field('arguments', alias($._no_parens_arguments, $.arguments)),
        )),
        // The precedence of each step: high after the name (so that
        // `foo -1` is a call), low before `do` (so that `foo bar do` gives
        // the block to `foo`).
        prec(PREC.DO_BLOCK, seq(
          prec(PREC.COMMAND, seq(
            field('target', target($)),
            field('arguments', alias($._no_parens_arguments, $.arguments)),
          )),
          field('do_block', $.do_block),
        )),
        prec(PREC.DO_BLOCK, seq(field('target', target($)), field('do_block', $.do_block))),
      ]),
    ),

    _paren_call: $ => choice(
      prec.left(PREC.CALL, seq(field('target', $.identifier), field('arguments', $.arguments))),
      prec.left(PREC.CALL, seq(field('target', alias($._remote, $.dot)), field('arguments', $.arguments))),
      // `Kernel.+(a, b)`
      prec.left(PREC.CALL, seq(
        field('target', alias($._remote_operator, $.dot)),
        field('arguments', $.arguments),
      )),
      // `fun.(x)`
      prec.left(PREC.CALL, seq(
        field('target', alias($._anonymous_dot, $.dot)),
        field('arguments', $.arguments),
      )),
      // `unquote(name)(args)`
      prec.left(PREC.CALL, seq(field('target', alias($._paren_call, $.call)), field('arguments', $.arguments))),
    ),

    _remote_operator: $ => prec.left(PREC.DOT, seq(
      field('left', $._expression),
      field('operator', '.'),
      field('right', $.operator_identifier),
    )),

    _anonymous_dot: $ => prec.left(PREC.DOT, seq(field('left', $._expression), field('operator', '.'))),

    arguments: $ => seq(imm('('), optional($._items), ')'),

    _no_parens_arguments: $ => prec.right(PREC.NO_PARENS_ARGS, choice(
      seq(commaSep1($._expression), optional(seq(',', $.keywords))),
      $.keywords,
    )),

    access_call: $ => prec.left(PREC.ACCESS, seq(
      field('target', $._expression),
      imm('['),
      field('key', $._item),
      ']',
    )),

    // Blocks
    // ------

    // `(a; b)`, `(x -> y)`
    block: $ => seq(
      '(',
      optional($._terminators),
      optional(choice($._statements, $._stab_clauses, alias('..', $.operator_identifier))),
      ')',
    ),

    do_block: $ => seq(
      'do',
      optional($._block_contents),
      repeat(choice($.after_block, $.rescue_block, $.catch_block, $.else_block)),
      'end',
    ),

    after_block: $ => seq('after', optional($._block_contents)),
    rescue_block: $ => seq('rescue', optional($._block_contents)),
    catch_block: $ => seq('catch', optional($._block_contents)),
    else_block: $ => seq('else', optional($._block_contents)),

    _block_contents: $ => choice(
      seq($._terminators, optional(choice($._statements, $._stab_clauses))),
      $._statements,
      $._stab_clauses,
    ),

    anonymous_function: $ => seq('fn', optional($._terminators), $._stab_clauses, 'end'),

    // Only the first clause may have no arguments (`fn -> x end`): after a
    // body, `-> y` would otherwise be a clause of its own.
    _stab_clauses: $ => seq(
      choice($.stab_clause, alias($._bare_stab_clause, $.stab_clause)),
      repeat($.stab_clause),
    ),

    // `a, b when c -> body`
    stab_clause: $ => prec.right(seq(
      field('left', choice(
        alias($._stab_arguments, $.arguments),
        alias($._stab_guard, $.binary_operator),
      )),
      field('operator', '->'),
      optional($._terminators),
      optional(field('right', $.body)),
    )),

    _bare_stab_clause: $ => prec.right(seq(
      field('operator', '->'),
      optional($._terminators),
      optional(field('right', $.body)),
    )),

    _stab_guard: $ => prec.dynamic(1, seq(
      field('left', alias($._stab_arguments, $.arguments)),
      field('operator', binOp('when')),
      field('right', $._expression),
    )),

    // The arguments of a clause. At the precedence of `when`, so that after
    // `a, b` a `when` may guard them all (`a, b when c ->`) or be part of
    // `b`; the parser tries both.
    // Written without `repeat`, whose helper rule would not carry the
    // precedence.
    _stab_arguments: $ => prec(PREC.WHEN, choice(
      $._expression,
      seq($._expression, ',', $._stab_arguments),
      $.keywords,
    )),

    body: $ => $._statements,
  },
});
