/**
 * @file Julia grammar for tree-sitter
 * @license MIT
 *
 * Julia 1.12, with no external scanner. See README.md for how the parts
 * that usually need one are handled: newlines, whitespace in `[a -b]` and
 * macro arguments, juxtaposition, `'`, string contents and nested comments.
 */

/// <reference types="tree-sitter-cli/dsl" />
// @ts-check

// Binding power, tightest first. The order is JuliaSyntax's. The `spaced`
// ones are for operators with whitespace before them and none after (`a -b`).
const LEVELS = [
  'number_call', 'postfix', 'prefix', 'decl', 'power', 'unary', 'juxtaposition',
  'where_bound', 'where', 'prefix_subtype', 'rational', 'times', 'bitshift',
  'plus', 'spaced_plus', 'colon', 'spaced_colon', 'pipe_gt', 'pipe_lt',
  'comparison', 'spaced_comparison', 'land', 'lor', 'arrow', 'ternary', 'pair',
  'open_tuple', 'spaced_assign', 'assign', 'return', 'loose_colon', 'vector', 'macro', 'atom', 'never',
];
const isSpaced = name => name.startsWith('spaced_');

// Lexical precedences: immediate tokens outrank the plain ones that match
// the same text, string contents outrank comments, and a newline outranks
// the whitespace it would otherwise be.
const OP = 2;
const STR = 3;
const NL = 10;

// Unicode operators by precedence level, from JuliaSyntax's
// `generic_operators_by_level`. The ASCII ones are spelled out below.
const UNI = {
  ARROW: '←→↔↚↛↞↠↢↣↤↦↮⇎⇍⇏⇐⇒⇔⇴⇶⇷⇸⇹⇺⇻⇼⇽⇾⇿⟵⟶⟷⟹⟺⟻⟼⟽⟾⟿⤀⤁⤂⤃⤄⤅⤆⤇⤌⤍⤎⤏⤐⤑⤔⤕⤖⤗⤘⤝⤞⤟⤠⥄⥅⥆⥇⥈⥊⥋⥎⥐⥒⥓⥖⥗⥚⥛⥞⥟⥢⥤⥦⥧⥨⥩⥪⥫⥬⥭⥰⧴⬱⬰⬲⬳⬴⬵⬶⬷⬸⬹⬺⬻⬼⬽⬾⬿⭀⭁⭂⭃⥷⭄⥺⭇⭈⭉⭊⭋⭌￩￫⇜⇝↜↝↩↪↫↬↼↽⇀⇁⇄⇆⇇⇉⇋⇌⇚⇛⇠⇢↷↶↺↻',
  // Without `∈`, which `for` loops use too.
  COMPARISON: '≥≤≡≠≢∉∋∌⊆⊈⊂⊄⊊∝∊∍∥∦∷∺∻∽∾≁≃≂≄≅≆≇≈≉≊≋≌≍≎≐≑≒≓≖≗≘≙≚≛≜≝≞≟≣≦≧≨≩≪≫≬≭≮≯≰≱≲≳≴≵≶≷≸≹≺≻≼≽≾≿⊀⊁⊃⊅⊇⊉⊋⊏⊐⊑⊒⊜⊩⊬⊮⊰⊱⊲⊳⊴⊵⊶⊷⋍⋐⋑⋕⋖⋗⋘⋙⋚⋛⋜⋝⋞⋟⋠⋡⋢⋣⋤⋥⋦⋧⋨⋩⋪⋫⋬⋭⋲⋳⋴⋵⋶⋷⋸⋹⋺⋻⋼⋽⋾⋿⟈⟉⟒⦷⧀⧁⧡⧣⧤⧥⩦⩧⩪⩫⩬⩭⩮⩯⩰⩱⩲⩳⩵⩶⩷⩸⩹⩺⩻⩼⩽⩾⩿⪀⪁⪂⪃⪄⪅⪆⪇⪈⪉⪊⪋⪌⪍⪎⪏⪐⪑⪒⪓⪔⪕⪖⪗⪘⪙⪚⪛⪜⪝⪞⪟⪠⪡⪢⪣⪤⪥⪦⪧⪨⪩⪪⪫⪬⪭⪮⪯⪰⪱⪲⪳⪴⪵⪶⪷⪸⪹⪺⪻⪼⪽⪾⪿⫀⫁⫂⫃⫄⫅⫆⫇⫈⫉⫊⫋⫌⫍⫎⫏⫐⫑⫒⫓⫔⫕⫖⫗⫘⫙⫷⫸⫹⫺⊢⊣⟂⫪⫫',
  COLON: '…⁝⋮⋱⋰⋯',
  PLUS: '⊕⊖⊞⊟∪∨⊔±∓∔∸≏⊎⊻⊽⋎⋓⟇⧺⧻⨈⨢⨣⨤⨥⨦⨧⨨⨩⨪⨫⨬⨭⨮⨹⨺⩁⩂⩅⩊⩌⩏⩐⩒⩔⩖⩗⩛⩝⩡⩢⩣¦−',
  TIMES: '÷⋅·∘×∩∧⊗⊘⊙⊚⊛⊠⊡⊓∗∙∤⅋≀⊼⋄⋆⋇⋉⋊⋋⋌⋏⋒⟑⦸⦼⦾⦿⧶⧷⨇⨰⨱⨲⨳⨴⨵⨶⨷⨸⨻⨼⨽⩀⩃⩄⩋⩍⩎⩑⩓⩕⩘⩚⩜⩞⩟⩠⫛⊍▷⨝⟕⟖⟗⌿⨟·',
  POWER: '↑↓⇵⟰⟱⤈⤉⤊⤋⤒⤓⥉⥌⥍⥏⥑⥔⥕⥘⥙⥜⥝⥠⥡⥣⥥⥮⥯￪￬',
  // Prefix-only operators.
  NOT: '¬√∛∜',
};

// A character class of the given characters.
const cls = chars => '[' + [...new Set(chars)].map(c => '\\^-[]'.includes(c) ? '\\' + c : c).join('') + ']';

// Characters that may follow an operator and become part of it: `+₁`, `*′`.
const OP_SUFFIX = '[\u0300-\u036F\u00B2\u00B3\u00B9\u02B0-\u02FF\u1D2C-\u1D6A\u2032-\u2037\u2057\u2070-\u209C]*';

// Identifiers, as `jl_id_start_char` and `jl_id_char` define them.
const ID_SO = String.raw`[\p{So}--[\u2190-\u21FF\uFFFC\uFFFD\u233F\u00A6\u25B7]]`;
const ID_START_CHARS = String.raw`A-Za-z_\p{Lu}\p{Ll}\p{Lt}\p{Lm}\p{Lo}\p{Nl}\u00A2-\u00A5\u20A0-\u20C0` +
  String.raw`\u2140-\u2144\u223F\u22BE\u22BF\u22A4\u22A5\u2200\u2202-\u2207\u220E\u220F\u2210\u2211\u221E\u221F\u222B-\u2233` +
  String.raw`\u22C0-\u22C3\u25F8-\u25FF\u266F\u27C0\u27C1\u27D8\u27D9\u29B0-\u29B4\u2A00-\u2A06\u2A09-\u2A16\u2A1B\u2A1C` +
  String.raw`\u207A-\u207E\u208A-\u208E\u2220-\u2222\u299B-\u29AF\u2118\u212E\u309B\u309C` +
  String.raw`\u{1D7CE}-\u{1D7E1}\u{1D6C1}\u{1D6DB}\u{1D6FB}\u{1D715}\u{1D735}\u{1D74F}\u{1D76F}\u{1D789}\u{1D7A9}\u{1D7C3}\u{1F8B2}`;
const ID_CHARS = ID_START_CHARS +
  String.raw`0-9!\p{Mn}\p{Mc}\p{Nd}\p{Pc}\p{Me}\p{No}\u2032-\u2037\u2057`;
const ID_SK = String.raw`[\p{Sk}--[\x00-\x7F]]`;
const IDENT = `([${ID_START_CHARS}]|${ID_SO})([${ID_CHARS}]|${ID_SO}|${ID_SK})*`;
const identRegex = () => new RegExp(IDENT, 'v');

// `#= ... =#` comments nest. A regular expression cannot count, so this
// one follows them three levels deep.
const blockComment = (() => {
  const unit = '[^#=]|#+[^#=]|=+[^#=]';
  let re = `#=(${unit})*=+#`;
  for (let i = 0; i < 2; i++) re = `#=(${unit}|${re})*=+#`;
  return new RegExp(re);
})();

// Operators that are both prefix and infix (`-`, `+`, `~`, `:`, `<:`, `>:`)
// come in three tokens: right after the left side (`a-b`), with space on
// both sides (`a - b`), and with space before only (`a -b`). Where
// whitespace separates elements, in `[a -b]` and `@m a -b`, the last one
// starts an element.
const SPACED = {
  plus: '+',
  minus: '-',
  tilde: '~',
  colon: ':',
  subtype: '<:',
  supertype: '>:',
};
const escapeRegExp = s => s.replace(/[.*+?^${}()|[\]\\\/-]/g, '\\$&');

function spacedTokens() {
  /** @type {Record<string, any>} */
  const rules = {};
  for (const [name, s] of Object.entries(SPACED)) {
    rules[`_${name}_imm`] = _ => token.immediate(prec(OP, s));
    rules[`_${name}_spaced`] = _ => token(prec(OP, new RegExp(escapeRegExp(s) + '([ \\t]|\\r?\\n)')));
  }
  return rules;
}

// The infix forms of a spaced operator, aliased to its text. The plain form
// (`a -b`) is infix too, outside rows, but loses to a new element in them.
const infix = ($, name) => choice(
  alias($[`_${name}_imm`], $.operator),
  alias($[`_${name}_spaced`], $.operator),
);
// The `:` of a ternary or an import, in any of its forms.
const colon = $ => choice(alias($._colon_imm, ':'), alias($._colon_spaced, ':'), op(':'));

// The prefix form. `(-x)` lexes as the plain token too: an immediate one is
// only valid after a left side.
const prefixOp = ($, name) => alias(token(prec(OP, SPACED[name])), $.operator);

const imm = (s, p = OP) => alias(token.immediate(prec(p, s)), s);
// Every operator token is at OP, so that among them the longest match wins:
// `::` over an immediate `:`, `->` over `-`.
const op = s => alias(token(prec(OP, s)), s);
const opToken = rule => token(prec(OP, rule));
// A string's closing delimiter outranks its contents: `"""` over `""`.
const close = s => imm(s, STR + 1);

const sepBy1 = (sep, rule) => seq(rule, repeat(seq(sep, rule)));
const commaSep1 = rule => sepBy1(',', rule);

// The right side of an operator. Not `_expression`: reducing an operand to
// that first would hide the operator's precedence.
const right = ($, p) => field('right', choice(
  $._operand, $.arrow_function_expression, $.return_statement,
  // `x ~ y = z` is `x ~ (y = z)`, while `x && y = z` is `(x && y) = z`.
  ...(p === 'assign' ? [$.assignment, $.compound_assignment_expression] : []),
));

function binary($, p, op, assoc = prec.left) {
  return assoc(p, seq(
    field('left', $._operand),
    field('operator', op),
    right($, p),
  ));
}

// `a -b` as a binary expression. In a row it is two elements, so shifting
// this operator has a precedence of its own, next to its level's.
function spacedBinary($, p, name, assoc = prec.left) {
  return assoc(p, seq(
    prec('spaced_' + p, seq(
      field('left', $._operand),
      field('operator', prefixOp($, name)),
    )),
    right($, p),
  ));
}

// An LR parser has a copy of an expression's states for every set of tokens
// that may follow one. `closed` keeps those sets few: a rule may be followed
// by any token of a list and then by a token that never matches. The parser
// never gets to use that reading, but it makes the lookahead the same in every
// place with the same list.
const FOLLOW = [')', ']', '}', ',', ';', 'for', 'if'];
const FOLLOW_LINE = [...FOLLOW, 'end', 'else', 'elseif', 'catch', 'finally'];
// Tokens that start an expression, which may follow another in `[a b]`.
const START = [
  '(', '[', '{', '"', '"""', '`', '```', '$', 'true', 'false', 'begin', 'quote', 'let', 'while', 'try',
  'function', 'macro', 'struct', 'module', 'baremodule', 'break', 'continue', 'return',
  'const', 'global', 'local', 'import', 'using', 'export', 'public',
];
const endless = (rule, end) => prec('never', seq(rule, end));
// Where a newline is whitespace.
const inline = ($, rule) => choice(prec('atom', rule), endless(rule, $._end_inline));
// Where a newline ends the rule.
const line = ($, rule) => choice(prec('atom', rule), endless(rule, $._end_line));

// The body after a keyword: `begin a end`.
const bareBody = $ => seq(repeat($._terminator), optional(field('body', $.block)));

// The body after a condition, signature or the like. It needs a terminator
// first: `if a; b end`.
const body = $ => optional(seq(repeat1($._terminator), optional(field('body', $.block))));

// The contents of `[...]`, shared by array literals and indexing.
const vectorBody = $ => optional(seq(commaSep1($._expression), optional(",")));
const matrixBody = $ => seq(
  $.matrix_row,
  repeat(seq($._row_separator, $.matrix_row)),
  optional($._row_separator),
);

module.exports = grammar({
  name: 'julia',

  word: $ => $.identifier,

  extras: $ => [
    /[\s\u00A0\uFEFF]/,
    // Never matches, but clashes with `_newline`, which keeps tree-sitter from
    // merging states with and without that: a newline would no longer be
    // whitespace in the latter.
    $._newline_guard,
    $.line_comment,
    $.block_comment,
  ],

  supertypes: $ => [$._statement, $._expression, $._operand, $._primary],

  precedences: _ => [
    LEVELS,
    // In `[a b]` and `@m a b`, an element ends where the next one can start,
    // unless what follows is an infix operator: `[a == b]` is one element
    // though `==(b)` could be another. `[a -b]` is two.
    [...LEVELS.filter(name => !isSpaced(name) && name !== 'loose_colon' && name !== 'never'), 'element', 'never'],
    ['element', 'loose_colon'],
    ...LEVELS.filter(isSpaced).map(name => ['element', name]),
  ],

  conflicts: $ => [
    // `a[begin]` and `begin ... end`.
    [$._primary, $.compound_statement],
    // `[f(x)` then a newline: a row ends, or a generator's clause follows.
    [$._element, $._bracket_generator],
    // `[@spawn f(x) for x in xs]`: `for` may end the macro's arguments.
    [$.macro_argument_list],
  ],

  rules: {
    source_file: $ => seq(repeat($._terminator), optional($._statements)),

    // Left-associative so that `end` after terminators ends the block
    // rather than starting an `a[end]`-style expression.
    _statements: $ => prec.left(seq(
      $._line_statement,
      repeat(seq(repeat1($._terminator), $._line_statement)),
      repeat($._terminator),
    )),

    // Two tokens, since error recovery may make up a single missing one.
    _never: $ => seq($._never_token, $._never_token),
    _never_token: _ => token(/\u{10FFFF}/u),
    _end_inline: $ => seq(choice(...FOLLOW), $._never),
    _end_line: $ => seq(choice(...FOLLOW_LINE, $._newline), $._never),
    _end_primary: $ => seq(choice(
      ...FOLLOW_LINE, ';;', '=', '?', op('...'), op(':'),
      alias($._colon_imm, ':'), alias($._colon_spaced, ':'),
      ...START, ...[
        $.identifier, $._var_identifier, $._float, $._decimal, $.character_literal, $.macro_identifier,
        $._not_op, $._dotted_sign, $._dotted_tilde, $._based_integer,
        $._assign_op, $._mutable_struct, $._abstract_type, $._primitive_type,
      ].map(token => alias(token, '_')),
    ), $._never),
    _line_statement: $ => line($, $._statement),
    _line: $ => line($, $._expression),
    _inline_statement: $ => inline($, $._paren_statement),
    _inline: $ => inline($, $._expression),

    block: $ => $._statements,

    _terminator: $ => choice($._newline, ';'),

    // A newline ends a statement only where a statement can end. Elsewhere
    // it is whitespace.
    _newline: _ => token(prec(NL, /\r?\n/)),
    _newline_guard: _ => token(/\r?\n\u{10FFFF}/u),

    _statement: $ => choice(
      $._open_expression,
      alias($._return_tuple, $.return_statement),
      $._declaration,
      $.import_statement,
      $.using_statement,
      $.export_statement,
      $.public_statement,
    ),

    _open_expression: $ => choice(
      $._expression,
      prec('atom', $.open_tuple),
      alias($._tuple_assignment, $.assignment),
    ),

    // `a, b = b, a` and `x = 1, 2`: tuples without parentheses, at the
    // statement level and after `return`, `const`, `global` and `local` only.
    open_tuple: $ => prec.right('return', seq(
      $._open_tuple_item,
      ',',
      optional(seq(commaSep1($._open_tuple_item), optional(','))),
    )),
    // Above `=`: in `a, b = x`, the left side is the tuple.
    _open_tuple_item: $ => prec('open_tuple', choice($._operand, $.arrow_function_expression)),

    _tuple_assignment: $ => prec.right('assign', choice(
      seq(field('left', $.open_tuple), '=', field('right', choice($._expression, $.open_tuple, alias($._tuple_assignment, $.assignment)))),
      seq(field('left', $._operand), '=', field('right', $.open_tuple)),
    )),

    // Expressions
    // -----------

    _expression: $ => choice(
      // Decides whether an operator goes on with an expression that could end
      // here: see `precedences`.
      prec('element', $._operand),
      $.assignment,
      $.compound_assignment_expression,
      prec('atom', $.arrow_function_expression),
      prec('atom', $.return_statement),
    ),

    // What an infix operator can follow. The others extend as far right as
    // they can, so an operator after them belongs to their last operand.
    _operand: $ => choice(
      prec('atom', $._primary),
      $.unary_expression,
      $.binary_expression,
      $.range_expression,
      $.ternary_expression,
      prec('atom', $.typed_expression),
      prec('atom', $.unary_typed_expression),
      $.where_expression,
      prec('atom', $.splat_expression),
      prec('atom', $.juxtaposition_expression),
    ),

    _primary: $ => choice(
      prec('atom', $._name),
      // `isa(x, T)`, `map(in, xs)`, `in::IO`, `public = true`.
      alias(prec('atom', choice('in', 'isa', 'public')), $.identifier),
      $.operator,
      $.boolean_literal,
      prec('atom', $.integer_literal),
      prec('atom', $.float_literal),
      $.character_literal,
      $.string_literal,
      $.prefixed_string_literal,
      $.command_literal,
      prec('atom', $.call_expression),
      $.broadcast_call_expression,
      prec('atom', $.index_expression),
      prec('atom', $.field_expression),
      $.parametrized_type_expression,
      prec('atom', $.adjoint_expression),
      prec('atom', $.parenthesized_expression),
      $.tuple_expression,
      $.vector_expression,
      $.matrix_expression,
      $.comprehension_expression,
      $.curly_expression,
      $.quote_expression,
      $.interpolation_expression,
      $.macrocall_expression,
      $.if_statement,
      $.for_statement,
      $.while_statement,
      $.try_statement,
      $.let_statement,
      $.compound_statement,
      $.quote_statement,
      $.function_definition,
      $.macro_definition,
      $.struct_definition,
      $.abstract_definition,
      $.primitive_definition,
      $.module_definition,
      $.break_statement,
      $.continue_statement,
      // `a[end]`, `a[begin + 1]`. Where a block can end, `end` ends it.
      alias(prec(-3, 'end'), $.end_expression),
      alias(prec.dynamic(-1, 'begin'), $.begin_expression),
    ),

    // Operators
    // ---------

    ...spacedTokens(),

    _assign_op: _ => opToken(choice(
      /\.?([+*-]%?|−|\/|\/\/|\\|\^|÷|%|<<|>>|>>>|\||&|⊻|\$)=/,
      ':=', /[≔⩴≕]/, '.=',
    )),
    _pair_op: _ => opToken(choice('=>', '.=>')),
    _arrow_op: _ => opToken(new RegExp(`\\.?(-->|<--|<-->|${cls(UNI.ARROW)})${OP_SUFFIX}`)),
    _lor_op: _ => opToken(choice('||', '.||')),
    _land_op: _ => opToken(choice('&&', '.&&')),
    _comparison_op: _ => opToken(new RegExp(`\\.?(==|===|!=|!==|<|>|<=|>=|${cls(UNI.COMPARISON)})${OP_SUFFIX}|\\.∈|\\.<:|\\.>:`)),
    _pipe_lt_op: _ => opToken(choice('<|', '.<|')),
    _pipe_gt_op: _ => opToken(choice('|>', '.|>')),
    _colon_op: _ => opToken(new RegExp(`\\.\\.|${cls(UNI.COLON)}`)),
    _plus_op: _ => opToken(new RegExp(`\\.?(\\+\\+|[+-]%|\\||${cls(UNI.PLUS)})${OP_SUFFIX}|\\+${OP_SUFFIX.slice(0, -1)}+|-${OP_SUFFIX.slice(0, -1)}+`)),
    // Prefix as well as infix.
    _dotted_sign: _ => opToken(/\.[+-]/),
    _dotted_tilde: _ => opToken('.~'),
    _bitshift_op: _ => opToken(/\.?(<<|>>|>>>)/),
    _times_op: _ => opToken(new RegExp(`\\.?(\\*%?|\\/|%|\\\\|&|${cls(UNI.TIMES)})${OP_SUFFIX}`)),
    _rational_op: _ => opToken(/\.?\/\//),
    _power_op: _ => opToken(new RegExp(`\\.?(\\^|${cls(UNI.POWER)})${OP_SUFFIX}`)),
    _not_op: _ => opToken(new RegExp(`\\.?(!|${cls(UNI.NOT)})`)),

    // An operator as a value: `map(+, xs)`, `(==)`, `+(a, b)`.
    operator: $ => prec('atom', choice(
      ...Object.values(SPACED).map(op),
      $._pair_op, $._arrow_op, $._comparison_op, $._pipe_lt_op, $._pipe_gt_op,
      $._colon_op, $._plus_op, $._bitshift_op, $._times_op, $._rational_op,
      $._power_op, $._not_op, $._dotted_sign, $._dotted_tilde, '∈', op('...'),
    )),

    // An operator right after `:` or `.`: `:+`, `Base.:(==)`.
    _imm_operator: _ => token.immediate(prec(OP + 1, new RegExp(
      '\\.?(' + [
        String.raw`\+\+?`, '-', '[-+*]%', '<?-->?', String.raw`\?`, String.raw`\.=`, String.raw`\*`, String.raw`\/\/?`, String.raw`\\`, String.raw`\^`, '%', '==?=?',
        '!==?', '<=?', '>=?', '<:', '>:', '=>', String.raw`\|>?`, String.raw`<\|`, '&', '<<', '>>>?',
        String.raw`\.(\.\.?)?`, ':', '!', '~', String.raw`\$`, '->', '&&', String.raw`\|\|`,
        cls(UNI.ARROW + UNI.COMPARISON + UNI.COLON + UNI.PLUS + UNI.TIMES + UNI.POWER + UNI.NOT + '∈'),
      ].join('|') + ')' + OP_SUFFIX + '=?',
    ))),

    unary_expression: $ => choice(
      prec('unary', seq(
        field('operator', choice(prefixOp($, 'plus'), prefixOp($, 'minus'), prefixOp($, 'tilde'), alias(choice($._not_op, $._dotted_sign, $._dotted_tilde), $.operator))),
        field('operand', $._operand),
      )),
      prec('prefix_subtype', seq(
        field('operator', choice(prefixOp($, 'subtype'), prefixOp($, 'supertype'))),
        field('operand', $._operand),
      )),
    ),

    binary_expression: $ => {
      const o = rule => alias(rule, $.operator);
      return choice(
        binary($, 'assign', choice(infix($, 'tilde'), o($._dotted_tilde)), prec.right),
        spacedBinary($, 'assign', 'tilde', prec.right),
        binary($, 'pair', o($._pair_op), prec.right),
        binary($, 'arrow', o($._arrow_op), prec.right),
        binary($, 'lor', o($._lor_op), prec.right),
        binary($, 'land', o($._land_op), prec.right),
        binary($, 'comparison', choice(
          o($._comparison_op), 'in', 'isa', '∈', infix($, 'subtype'), infix($, 'supertype'),
        )),
        spacedBinary($, 'comparison', 'subtype'),
        spacedBinary($, 'comparison', 'supertype'),
        binary($, 'pipe_lt', o($._pipe_lt_op), prec.right),
        binary($, 'pipe_gt', o($._pipe_gt_op)),
        binary($, 'plus', choice(o($._plus_op), o($._dotted_sign), infix($, 'plus'), infix($, 'minus'))),
        spacedBinary($, 'plus', 'plus'),
        spacedBinary($, 'plus', 'minus'),
        binary($, 'bitshift', o($._bitshift_op)),
        binary($, 'times', o($._times_op)),
        binary($, 'rational', o($._rational_op)),
        binary($, 'power', o($._power_op), prec.right),
      );
    },

    // `a:b`, `a:s:b`, `a..b`. With whitespace on both sides, the `:` is most
    // often a ternary's, so there it binds loosely: `a ? b == c : d`.
    range_expression: $ => choice(
      prec.left('colon', seq(
        field('left', $._operand),
        choice(alias($._colon_imm, ':'), field('operator', alias($._colon_op, $.operator))),
        right($),
      )),
      prec.left('colon', seq(
        prec('spaced_colon', seq(field('left', $._operand), op(':'))),
        right($),
      )),
      prec.left('loose_colon', seq(
        field('left', $._operand),
        alias($._colon_spaced, ':'),
        right($),
      )),
    ),

    assignment: $ => prec.right('assign', seq(
      field('left', $._operand),
      '=',
      field('right', choice($._expression, $._nested_declaration)),
    )),

    compound_assignment_expression: $ => prec.right('assign', seq(
      field('left', $._operand),
      field('operator', alias($._assign_op, $.operator)),
      field('right', $._expression),
    )),

    ternary_expression: $ => prec.right('ternary', seq(
      field('condition', $._operand),
      '?',
      field('consequence', $._expression),
      colon($),
      field('alternative', choice($._operand, $.arrow_function_expression, $.return_statement)),
    )),

    // `->` binds tightly on the left and loosely on the right.
    arrow_function_expression: $ => prec.right('assign', seq(
      field('parameters', choice(
        $._primary,
        $.typed_expression,
        $.unary_typed_expression,
        $.splat_expression,
      )),
      op('->'),
      field('body', choice($._expression, $._nested_declaration)),
    )),

    typed_expression: $ => prec.left('decl', seq(
      field('value', choice($._primary, $.typed_expression)),
      op('::'),
      field('type', $._primary),
    )),

    unary_typed_expression: $ => prec.left('power', seq(op('::'), field('type', $._primary))),

    // `where` binds tighter than most operators, but its right side may be
    // a bound: `f(x) where T <: Real = x`.
    where_expression: $ => prec.left('where', seq(
      field('body', $._operand),
      'where',
      field('parameters', choice($._primary, alias($._where_bound, $.binary_expression))),
    )),

    _where_bound: $ => prec.left('where_bound', seq(
      field('left', choice($._primary, alias($._where_bound, $.binary_expression))),
      field('operator', choice(infix($, 'subtype'), infix($, 'supertype'), prefixOp($, 'subtype'), prefixOp($, 'supertype'))),
      field('right', $._primary),
    )),

    // Below `:`, so that `1:n...` splats the range.
    splat_expression: $ => prec('pipe_gt', seq($._operand, op('...'))),

    // `2x`, `(a + b)c`, `x'y`.
    juxtaposition_expression: $ => choice(
      prec('juxtaposition', seq(
        field('left', choice(
          $.integer_literal,
          $.float_literal,
          $.parenthesized_expression,
          $.adjoint_expression,
          $.call_expression,
          $.index_expression,
          $.juxtaposition_expression,
        )),
        field('right', choice(
          $._imm_operand,
          alias($._imm_power, $.binary_expression),
        )),
      )),
      // `2(x + 1)` multiplies; a number is never called.
      prec.right('number_call', seq(
        field('left', choice($.integer_literal, $.float_literal)),
        field('right', choice(
          alias($._imm_parenthesized, $.parenthesized_expression),
          alias($._imm_parenthesized_power, $.binary_expression),
        )),
      )),
    ),

    // `2x[1]`, `2sqrt(x)`, `2a.b`
    _imm_operand: $ => choice(
      prec('atom', alias($._imm_identifier, $.identifier)),
      alias($._imm_call, $.call_expression),
      alias($._imm_index, $.index_expression),
      alias($._imm_field, $.field_expression),
    ),
    // `2x^2` is `2(x^2)`. The exponent is not any `_operand`: that would add
    // to what may follow one.
    _imm_power: $ => prec.right('power', seq(
      field('left', $._imm_operand),
      field('operator', alias($._power_op, $.operator)),
      field('right', $._exponent),
    )),
    _imm_parenthesized_power: $ => prec.right('power', seq(
      prec('number_call', seq(
        field('left', alias($._imm_parenthesized, $.parenthesized_expression)),
        field('operator', alias($._power_op, $.operator)),
      )),
      field('right', $._exponent),
    )),
    _exponent: $ => choice(
      $._exponent_base,
      alias($._negative_exponent, $.unary_expression),
    ),
    _exponent_base: $ => choice(
      $.integer_literal, $.float_literal, $.identifier, prec('atom', $._imm_operand),
      alias($._exponent_parenthesized, $.parenthesized_expression),
    ),
    _exponent_parenthesized: $ => seq('(', $._inline, ')'),
    _negative_exponent: $ => prec('unary', seq(field('operator', prefixOp($, 'minus')), field('operand', $._exponent_base))),
    _imm_call: $ => prec('postfix', seq(field('function', $._imm_operand), field('arguments', $.argument_list))),
    _imm_index: $ => prec('postfix', seq(field('value', $._imm_operand), $._index)),
    _imm_field: $ => prec('postfix', seq(field('value', $._imm_operand), imm('.'), field('field', $._name))),

    adjoint_expression: $ => choice(
      prec('postfix', seq($._primary, imm("'"))),
      // Every primary may be followed by anything: see `closed`.
      endless($._primary, $._end_primary),
      prec('assign', seq($._primary, op('->'), $._never)),
      prec('decl', seq($._primary, op('::'), $._never)),
    ),

    return_statement: $ => prec.right('return', seq('return', optional($._expression))),

    // `return a, b`, as a statement. After `&&`, only `a` is returned here.
    _return_tuple: $ => prec.right('return', seq('return', $.open_tuple)),

    // These hold tuples too, so they are not expressions, but they may be in
    // parentheses and macro arguments.
    _declaration: $ => choice($.const_statement, $.global_statement, $.local_statement),
    // `f() = global x = 1`, `a = local b = 1`: without tuples.
    _nested_declaration: $ => choice(
      alias($._nested_global, $.global_statement),
      alias($._nested_local, $.local_statement),
    ),
    _nested_global: $ => prec.right('return', seq('global', $._expression)),
    _nested_local: $ => prec.right('return', seq('local', $._expression)),
    const_statement: $ => prec.right('return', seq('const', choice($._open_expression, $.global_statement))),
    global_statement: $ => prec.right('return', seq('global', choice($._open_expression, $.const_statement))),
    local_statement: $ => prec.right('return', seq('local', $._open_expression)),

    // `break`, `break label`, `break label value`.
    break_statement: $ => prec.right('return', seq(
      'break',
      optional(seq(field('label', $.identifier), optional(field('value', $._expression)))),
    )),
    continue_statement: $ => prec.right('return', seq('continue', optional(field('label', $.identifier)))),

    // Postfix expressions
    // -------------------

    call_expression: $ => prec('postfix', seq(
      field('function', $._primary),
      field('arguments', $.argument_list),
      optional(field('do', $.do_clause)),
    )),

    // `f.(x)`
    broadcast_call_expression: $ => prec('postfix', seq(
      field('function', $._primary),
      imm('.'),
      field('arguments', $.argument_list),
      optional(field('do', $.do_clause)),
    )),

    argument_list: $ => seq(
      imm('('),
      optional(choice(
        seq(commaSep1(choice($._inline, $.generator)), optional(','), optional($._semicolon_arguments)),
        $._semicolon_arguments,
      )),
      ')',
    ),

    // Keyword arguments after `;`.
    _semicolon_arguments: $ => seq(';', optional(seq(commaSep1($._inline), optional(',')))),

    do_clause: $ => seq(
      'do',
      choice(
        seq(field('parameters', alias($._do_parameters, $.do_parameters)), bareBody($)),
        body($),
      ),
      'end',
    ),
    _do_parameters: $ => commaSep1($._line),

    index_expression: $ => prec('postfix', seq(
      field('value', $._primary),
      $._index,
    )),
    _index: $ => field('index', choice(
      alias($._index_vector, $.vector_expression),
      alias($._index_matrix, $.matrix_expression),
      alias($._index_comprehension, $.comprehension_expression),
    )),
    _index_vector: $ => prec('vector', seq(imm('['), vectorBody($), ']')),
    _index_matrix: $ => seq(imm('['), matrixBody($), ']'),
    _index_comprehension: $ => seq(imm('['), alias($._bracket_generator, $.generator), ']'),

    field_expression: $ => prec('postfix', seq(
      field('value', $._primary),
      imm('.'),
      field('field', choice(
        $._name,
        $.quote_expression,
        $.interpolation_expression,
        $.string_literal,
      )),
    )),

    parametrized_type_expression: $ => prec('postfix', seq(
      field('value', $._primary),
      field('parameters', alias($._imm_curly, $.curly_expression)),
    )),
    _imm_curly: $ => seq(imm('{'), optional(seq(commaSep1($._inline), optional(','))), '}'),

    // Brackets
    // --------

    parenthesized_expression: $ => seq(
      '(',
      choice(
        seq(
          $._inline_statement,
          repeat(seq($._semicolons, $._inline_statement)),
          optional($._semicolons),
        ),
        $.generator,
      ),
      ')',
    ),

    // A newline alone does not separate statements here.
    _semicolons: _ => repeat1(';'),

    _paren_statement: $ => prec('atom', choice(
      $._expression,
      $._declaration,
      $.import_statement,
      $.using_statement,
      $.export_statement,
    )),

    tuple_expression: $ => seq(
      '(',
      optional(choice(
        seq(
          $._inline_statement,
          ',',
          optional(seq(commaSep1($._inline), optional(','))),
          optional($._semicolon_arguments),
        ),
        // `(x; a = 1, b = 2) -> x`
        seq($._inline_statement, $._semicolons, $._inline_statement, ',', optional(seq(commaSep1($._inline), optional(',')))),
        $._semicolon_arguments,
      )),
      ')',
    ),

    vector_expression: $ => prec('vector', seq('[', vectorBody($), ']')),

    matrix_expression: $ => seq('[', matrixBody($), ']'),

    // Elements separated by whitespace.
    matrix_row: $ => prec(-1, repeat1($._element)),
    _element: $ => prec('element', $._expression),

    _row_separator: $ => repeat1(choice(';', ';;', $._newline)),

    comprehension_expression: $ => seq('[', alias($._bracket_generator, $.generator), ']'),

    curly_expression: $ => seq('{', optional(choice($.generator, seq(commaSep1($._inline), optional(',')))), '}'),

    // `f(x for x in xs)`
    generator: $ => prec.right('macro', seq(
      field('body', $._expression),
      $.for_clause,
      repeat(choice($.for_clause, $.if_clause)),
    )),

    // In brackets, where newlines end rows, the clauses may start on a new line.
    _bracket_generator: $ => prec.right(seq(
      field('body', $._expression),
      repeat($._newline),
      $.for_clause,
      repeat(seq(repeat($._newline), choice($.for_clause, $.if_clause))),
      repeat($._newline),
    )),

    for_clause: $ => prec.right(seq('for', commaSep1($.for_binding))),
    if_clause: $ => seq('if', field('condition', $._expression)),

    for_binding: $ => prec('macro', seq(
      optional('outer'),
      field('left', choice(
        $._primary,
        $.typed_expression,
      )),
      field('operator', choice('in', '=', '∈')),
      field('right', $._expression),
    )),

    // Quoting
    // -------

    quote_expression: $ => prec('prefix', seq(op(':'), choice(
      alias($._imm_identifier, $.identifier),
      alias($._imm_operator, $.operator),
      alias($._imm_number, $.integer_literal),
      alias($._imm_macro_identifier, $.macro_identifier),
      alias($._imm_var_identifier, $.identifier),
      alias($._quoted_parenthesized, $.parenthesized_expression),
    ))),

    // `:1`, `:@m`, `:var"x-y"`.
    _imm_number: _ => token.immediate(prec(OP, /[0-9]+/)),
    _imm_macro_identifier: _ => token.immediate(prec(OP, new RegExp(`@(${IDENT}|\\.|var"[^"]*")`, 'v'))),

    // `:(...)` holds any statements, or none, or an operator that is not a
    // value: `:()`, `:(a, b)`, `:(using X)`, `:(=)`, `:(::)`.
    _quoted_parenthesized: $ => seq(
      imm('('),
      optional(choice(
        seq(
          $._inline_quoted,
          repeat(seq($._semicolons, $._inline_quoted)),
          optional($._semicolons),
        ),
        alias(choice('=', ';', op('::'), op('->'), '.', '?', '$', $._assign_op, $._land_op, $._lor_op), $.operator),
      )),
      ')',
    ),

    // `2(x + 1)`
    _imm_parenthesized: $ => seq(
      imm('('),
      $._inline,
      repeat(seq($._semicolons, $._inline)),
      optional($._semicolons),
      ')',
    ),

    _inline_quoted: $ => inline($, $._statement),

    interpolation_expression: $ => prec('number_call', seq('$', $._primary)),

    // Macros
    // ------

    // Below a `for` loop, so that `@m for ...` takes the loop as an argument,
    // and `for` after an argument starts a generator's clause.
    macrocall_expression: $ => prec.right('macro', seq(
      field('macro', choice($.macro_identifier, alias($._macro_field, $.field_expression))),
      optional(field('arguments', choice($.argument_list, $.macro_argument_list))),
    )),

    _macro_field: $ => prec('postfix', seq(field('value', $._primary), imm('.'), field('field', $.macro_identifier))),

    macro_identifier: _ => token(new RegExp(`@(${IDENT}(\\.${IDENT})*|\\.|var"[^"]*")`, 'v')),

    // Arguments separated by whitespace, to the end of the line.
    macro_argument_list: $ => repeat1(prec.dynamic(1, choice(
      $._element,
      $._declaration,
      $.import_statement,
      $.using_statement,
      $.export_statement,
    ))),

    // Block forms
    // -----------

    if_statement: $ => seq(
      'if',
      field('condition', $._line),
      bareBody($),
      repeat(field('alternative', $.elseif_clause)),
      optional(field('alternative', $.else_clause)),
      'end',
    ),
    elseif_clause: $ => prec.left(seq('elseif', field('condition', $._line), bareBody($))),
    else_clause: $ => prec.left(seq('else', bareBody($))),

    for_statement: $ => prec(-1, seq('for', $._for_header, bareBody($), 'end')),
    _for_header: $ => line($, commaSep1($.for_binding)),

    while_statement: $ => seq('while', field('condition', $._line), bareBody($), 'end'),

    try_statement: $ => seq(
      'try',
      bareBody($),
      optional($.catch_clause),
      optional($.else_clause),
      optional($.finally_clause),
      'end',
    ),
    // The exception variable is on the `catch` line: `catch e`.
    catch_clause: $ => prec.left(seq('catch', choice(
      seq(field('exception', choice($._name, $.interpolation_expression)), bareBody($)),
      body($),
    ))),
    finally_clause: $ => prec.left(seq('finally', bareBody($))),

    let_statement: $ => seq(
      'let',
      optional(field('bindings', alias($._let_bindings, $.let_bindings))),
      body($),
      'end',
    ),
    _let_bindings: $ => commaSep1($._line),

    compound_statement: $ => seq('begin', bareBody($), 'end'),

    quote_statement: $ => seq('quote', bareBody($), 'end'),

    function_definition: $ => seq('function', field('signature', $._line), bareBody($), 'end'),

    macro_definition: $ => seq('macro', field('signature', $._line), bareBody($), 'end'),

    struct_definition: $ => seq(
      choice('struct', alias($._mutable_struct, 'mutable struct')),
      field('name', $._line),
      bareBody($),
      'end',
    ),

    _mutable_struct: _ => /mutable[ \t]+struct/,
    _abstract_type: _ => /abstract[ \t]+type/,
    _primitive_type: _ => /primitive[ \t]+type/,

    abstract_definition: $ => seq(
      alias($._abstract_type, 'abstract type'),
      field('name', $._line),
      repeat($._terminator),
      'end',
    ),

    primitive_definition: $ => seq(
      alias($._primitive_type, 'primitive type'),
      field('name', $._line),
      field('size', $._line),
      repeat($._terminator),
      'end',
    ),

    module_definition: $ => seq(
      choice('module', 'baremodule'),
      field('name', choice($._name, $.interpolation_expression)),
      bareBody($),
      'end',
    ),

    // Imports
    // -------

    import_statement: $ => seq('import', $._import_list),
    using_statement: $ => seq('using', $._import_list),

    _import_list: $ => prec.right(choice(
      commaSep1(choice($.import_path, $.import_alias)),
      $.selected_import,
    )),

    selected_import: $ => prec.right(seq(
      field('module', $.import_path),
      colon($),
      commaSep1(choice($._name, $.macro_identifier, $.operator, alias($._import_interpolation, $.interpolation_expression), alias($._selected_alias, $.import_alias), alias($._parenthesized_operator, $.parenthesized_expression))),
    )),

    _parenthesized_operator: $ => seq('(', $.operator, ')'),

    import_alias: $ => prec(1, seq($.import_path, 'as', $.identifier)),
    _selected_alias: $ => prec(1, seq(choice($._name, $.macro_identifier), 'as', choice($._name, $.macro_identifier))),

    // `Base.Iterators`, `..Foo`, `.Bar.baz`.
    import_path: $ => prec.right(seq(
      optional(alias(token(/\.+/), '.')),
      choice($._name, $.macro_identifier, alias($._import_interpolation, $.interpolation_expression)),
      repeat(seq(choice(imm('.'), imm('.:')), choice(
        $._name,
        $.macro_identifier,
        alias($._imm_operator, $.operator),
        alias($._imm_macro_identifier, $.macro_identifier),
      ))),
    )),

    // `using $M`, `export $(name)`.
    _import_interpolation: $ => seq('$', choice($._name, $.parenthesized_expression)),

    export_statement: $ => prec.right(seq('export', commaSep1(choice($._name, $.macro_identifier, $.operator, alias($._import_interpolation, $.interpolation_expression))))),
    public_statement: $ => prec.right('return', seq('public', commaSep1(choice($._name, $.macro_identifier, $.operator, alias($._import_interpolation, $.interpolation_expression))))),

    // Literals
    // --------

    identifier: _ => identRegex(),
    _name: $ => choice($.identifier, alias($._var_identifier, $.identifier)),
    // `var"any text"`
    _var_identifier: _ => token(prec(OP, /var"([^"\\]|\\(.|\r?\n))*"/)),
    _imm_var_identifier: _ => token.immediate(prec(OP, /var"([^"\\]|\\(.|\r?\n))*"/)),
    _imm_identifier: _ => token.immediate(prec(OP, identRegex())),

    boolean_literal: _ => choice('true', 'false'),

    integer_literal: $ => choice(
      $._based_integer,
      prec('atom', $._decimal),
    ),
    _based_integer: _ => /0(x[0-9a-fA-F][0-9a-fA-F_]*|b[01][01_]*|o[0-7][0-7_]*)/,
    _decimal: _ => /[0-9][0-9_]*/,

    // `1.` is two tokens, so that `1:10...` ends in an integer.
    float_literal: $ => choice($._float, prec('postfix', seq($._decimal, imm('.')))),
    _float: _ => token(prec(OP, choice(
      /[0-9][0-9_]*\.[0-9][0-9_]*([eEf][+-]?[0-9]+)?/,
      /[0-9][0-9_]*\.[eEf][+-]?[0-9]+/,
      /\.[0-9][0-9_]*([eEf][+-]?[0-9]+)?/,
      /[0-9][0-9_]*[eEf][+-]?[0-9]+/,
      /0x[0-9a-fA-F_]*(\.[0-9a-fA-F_]*)?p[+-]?[0-9]+/,
    ))),

    // A character, or several byte escapes: `'\xc0\xa0'`.
    character_literal: _ => token(/'([^'\\\r\n]|\\(u[0-9a-fA-F]{1,4}|U[0-9a-fA-F]{1,8}|[0-7]{1,3}|[^x])|(\\x[0-9a-fA-F]{1,2})+)'/),

    string_literal: $ => choice(
      seq('"', repeat(choice(alias($._string_content, $.content), $.escape_sequence, $.string_interpolation)), close('"')),
      seq('"""', repeat(choice(alias($._triple_string_content, $.content), $.escape_sequence, $.string_interpolation)), close('"""')),
    ),

    command_literal: $ => choice(
      seq('`', repeat(choice(alias($._command_content, $.content), $.escape_sequence, $.string_interpolation)), close('`')),
      seq('```', repeat(choice(alias($._triple_command_content, $.content), $.escape_sequence, $.string_interpolation)), close('```')),
    ),

    // `r"\d+"i`, `raw"..."`, `b"..."`, `var"#x"`: no escapes or
    // interpolation, other than `\"`.
    // `Markdown.doc"..."`
    _prefix_field: $ => prec('postfix', seq(field('value', $._primary), imm('.'), field('field', $._name))),
    prefixed_string_literal: $ => prec.right('postfix', seq(
      field('prefix', choice($._name, alias($._prefix_field, $.field_expression))),
      choice(
        seq(imm('"'), repeat(alias($._raw_content, $.content)), close('"')),
        seq(imm('"""'), repeat(alias($._triple_raw_content, $.content)), close('"""')),
        seq(imm('`'), repeat(alias($._raw_command_content, $.content)), close('`')),
      ),
      optional(field('suffix', alias($._imm_identifier, $.identifier))),
    )),

    _string_content: _ => token.immediate(prec(STR, /[^"\\$]+/)),
    _triple_string_content: _ => token.immediate(prec(STR, /([^"\\$]|"[^"\\$]|""[^"\\$])+|""?/)),
    _command_content: _ => token.immediate(prec(STR, /[^`\\$]+/)),
    _triple_command_content: _ => token.immediate(prec(STR, /([^`\\$]|`[^`\\$]|``[^`\\$])+|``?/)),
    _raw_content: _ => token.immediate(prec(STR, /([^"\\]|\\(.|\r?\n))+/)),
    _triple_raw_content: _ => token.immediate(prec(STR, /([^"\\]|\\(.|\r?\n)|"[^"\\]|""[^"\\])+|""?/)),
    _raw_command_content: _ => token.immediate(prec(STR, /([^`\\]|\\(.|\r?\n))+/)),

    escape_sequence: _ => token.immediate(prec(STR + 1,
      /\\(u[0-9a-fA-F]{1,4}|U[0-9a-fA-F]{1,8}|x[0-9a-fA-F]{1,2}|[0-7]{1,3}|\r?\n|.)/)),

    string_interpolation: $ => seq(
      imm('$'),
      choice(
        alias($._imm_identifier, $.identifier),
        seq(imm('('), $._inline, ')'),
      ),
    ),

    // Comments
    // --------

    line_comment: _ => token(/#([^=\r\n][^\r\n]*)?/),
    block_comment: _ => token(blockComment),
  },
});
