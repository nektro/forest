/**
 * @file Lean 4 grammar for tree-sitter
 * @license MIT
 *
 * There is no external scanner, so layout is in the grammar:
 *
 * - A line break is a token that says how far the next line is indented:
 *   `_nl_0`, `_nl_2`, ... The rules for blocks (tactics, `do` elements,
 *   alternatives, `calc` steps, `let` chains) exist once per width, and the
 *   items of a block are separated by the line break of its width. A line
 *   break that says nothing is an extra.
 * - Operators, closing brackets and other punctuation hold the line break
 *   before them (see `_op_*` and `nl`), so a line break token always comes
 *   before something that starts an item, a clause or an argument.
 * - Where a line break may be followed by an argument as well as by the next
 *   item, the parser tries both, and the item is preferred.
 *
 * An LR parser has separate states for a term for each set of tokens that may
 * follow it, and with one block rule per width there would be far too many.
 * `closed` makes those sets the same everywhere. When adding a token that may
 * follow a term, add it to FOLLOW; when a rule ends in a term, wrap it with
 * `closed` or end it with one of the wrapped rules (`_term`, `_do_seq`, ...).
 */

/// <reference types="tree-sitter-cli/dsl" />
// @ts-check

// Lines indented this much or more all count as one width.
const MAX_INDENT = 24;
/** @typedef {number | 'deep'} Width */
/** @type {Width[]} */
// An even width stands for itself and the next odd one, which halves the
// parse table: nobody nests blocks by one column.
const WIDTHS = [0, 1, ...[...Array(MAX_INDENT / 2).keys()].slice(1).map((i) => 2 * i), 'deep'];
const INDENTS = WIDTHS.slice(1);
// Where the parts of a declaration after its body may be: `deriving`,
// `where`, `termination_by`. Every other place for them would be one more
// reading of every line break in a deeply nested body, and tree-sitter only
// keeps a few readings at a time.
const SHALLOW = WIDTHS.slice(0, 4);

/** @param {Width} width */
function lineBreak(width) {
  const blankLines = '(\\r?\\n[ \\t\\f]*)*\\r?\\n';
  if (width === 'deep') return `${blankLines}[ \\t]{${MAX_INDENT}}[ \\t]*`;
  if (width === 0) return blankLines;
  return `${blankLines}[ \\t]{${width}}${width === 1 ? '' : '[ \\t]?'}`;
}

/**
 * The width of a bullet's body, two columns in from the bullet.
 * @param {Width} w
 * @returns {Width}
 */
function plus2(w) {
  if (w === 'deep' || w + 2 >= MAX_INDENT) return 'deep';
  return w === 1 ? 2 : w + 2;
}

/**
 * Rules that exist once per width.
 * @param {Width[]} widths
 * @param {(w: Width) => Record<string, ($: GrammarSymbols<string>) => RuleOrLiteral>} rules
 */
function perWidth(widths, rules) {
  return Object.assign({}, ...widths.map(rules));
}

// Letter-like characters, as in Lean's `isLetterLike`: Greek (but λ, Π and
// Σ), Coptic, polytonic Greek, the letter-like symbols block (ℕ, ℝ, ...) and
// the mathematical script, double-struck and fraktur letters.
const LETTER_LIKE = 'À-ÖØ-öø-ſα-κμ-ωΑ-ΟΡΤ-Ωϊ-ϻἀ-῾℀-⅏\\u{1D49C}-\\u{1D59F}';
const SUBSCRIPT = '₀-₉ₐ-ₜᵢ-ᵪⱼ';
const ID_FIRST = `A-Za-z_${LETTER_LIKE}`;
const ID_REST = `${ID_FIRST}0-9'!?${SUBSCRIPT}`;
const ID_PART = `([${ID_FIRST}][${ID_REST}]*|«[^»]*»)`;
// A dotted name is one token, as in Lean: `Nat.succ`, `x.1` is `x` and `.1`.
const IDENT = `${ID_PART}(\\.${ID_PART})*`;

// Keywords that are never identifiers.
const RESERVED = [
  'abbrev', 'attribute', 'axiom', 'builtin_initialize', 'by', 'calc', 'catch',
  'class', 'declare_syntax_cat', 'decreasing_by', 'def', 'deriving', 'do',
  'elab', 'elab_rules', 'else', 'end', 'example', 'export', 'extends',
  'finally', 'for', 'from', 'fun', 'have', 'if', 'import', 'in', 'inductive',
  'infix', 'infixl', 'infixr', 'initialize', 'instance', 'let', 'macro',
  'macro_rules', 'match', 'mut', 'mutual', 'namespace', 'nofun', 'nomatch',
  'noncomputable', 'notation', 'opaque', 'open', 'partial', 'postfix',
  'prefix', 'private', 'protected', 'return', 'section', 'set_option', 'show',
  'structure', 'suffices', 'syntax', 'termination_by', 'then', 'theorem',
  'try', 'universe', 'unless', 'unsafe', 'variable', 'where', 'with',
  'Prop', 'Sort', 'Type',
];

// Symbols that may be operators of notations this grammar does not know:
// arrows, mathematical operators and shapes, without the ones that start a
// term (quantifiers, `¬`, `√`, `↑`, ...) or have a meaning of their own.
const OPERATOR_CHARS =
  '↔→⇄-⇐⇒⇔-⇞⇢-⇿∆∈-∌∓-∙∝∣-∩∪∴-⊢⊣⊦-⋁⋄-⋮⋰-⋿⟂-⟥⟰-⟿⤀-⦂⦙-⧿⨂-⨆⨝-⫿⬀-⯿';

// [name, precedence, associativity, operators]
/** @type {[string, number, 'left' | 'right', (string | RegExp)[]][]} */
const BINARY_OPERATORS = [
  ['pipe_left', 10, 'right', ['<|', '$']],
  ['pipe', 10, 'left', ['|>']],
  ['orelse', 20, 'right', ['<|>', '↔', '<->']],
  ['arrow', 25, 'right', [
    '→', '->', '⟶', '⥤', '≅', '≌', '⟹',
    // Bundled maps: `→+*`, `→ₗ`, `≃*`.
    /[→≃↪][₀-₉ₐ-ₜ]*(\+\*?|\*)?[₀-₉ₐ-ₜ]*/,
  ]],
  ['or', 30, 'right', ['∨', '\\/', '||', '<||>', '⊕', '⊕\'']],
  ['and', 35, 'right', ['∧', '/\\', '&&', '<&&>', '×', '×\'', '×ˢ']],
  ['range', 45, 'left', ['...', '...<', '...=', '<...', '<...<', '<...=']],
  ['cmp', 50, 'left', [
    '=', '==', '!=', '≠', '<', '>', '<=', '>=', '≤', '≥', '∈', '∉', '=?=', '~', '⟂', '=/=', '<+:', '<:+', '<:+:', '<+', '~r',
    '=ₛ', '=~', '≠ᵐ', '=ᵐ', '≤ᵐ', '\'\'', '⁻¹\'', '~>', '~~>', '==>',
  ]],
  ['unknown', 51, 'left', [new RegExp(`[${OPERATOR_CHARS}][₀-₉ₐ-ₜ⁰¹²³⁴-ⁿ]*`, 'u')]],
  ['bind', 55, 'left', ['>>=', '>=>', '<=<', '=<<', '|||']],
  ['bitand', 60, 'left', ['&&&', '^^^', '^^', '<*>', '<*', '*>', '>>', '<&>']],
  ['add', 65, 'left', ['+', '-', '++', '∪', '⊔', '∆', '\\']],
  ['cons', 67, 'right', ['::', '::ₘ', '::ᵥ']],
  ['mul', 70, 'left', ['*', '/', '%', '∩', '⊓', '⊗', '•']],
  ['shift', 74, 'left', ['<<<', '>>>']],
  ['pow', 75, 'right', ['^', '▸']],
  ['compose', 90, 'right', ['∘', '∘\'', '<$>', '<$', '$>']],
];

const PREC = { pipe: 10, range: 46, cmp: 50, not: 40, neg: 73, postfix: 1 };

// A line break and any indentation.
const NEWLINES = /(\r?\n[ \t\f]*)*/;

// Binder notations: `∀ x, p`.
const QUANTIFIERS = ['∀', 'forall', '∃', '∃!', '∄', 'Π', 'Σ', 'Σ\'', '∑', '∏', '⋃', '⋂', '⨆', '⨅', '∫', '⨁'];

// Brackets of notations.
const BRACKETS = [['⟦', '⟧'], ['⌊', '⌋'], ['⌈', '⌉'], ['⟪', '⟫'], ['⟮', '⟯'], ['⌜', '⌝'], ['⦋', '⦌'], ['⌞', '⌟']];

// Marks of `guard_hyp h : a := b`, which say how to compare.
const GUARD_MARKS = [':ₛ', ':~', ':ₐ', ':=ₛ', ':=~', ':=ₐ'];

// Every token that may follow a term, other than line breaks, operators and
// arguments. See `_end` in the rules.
const FOLLOW = [
  ')', ']', '}', '⟩', '›', '⦄', ',', ':', ':=', '=>', '↦', '|', '//', ';',
  'then', 'else', 'with', 'from', 'in', 'at', 'using', 'generalizing', 'only',
  'where', 'deriving', 'termination_by', 'termination_by?', 'decreasing_by', 'partial_fixpoint',
  'inductive_fixpoint', 'coinductive_fixpoint', '‖',
  ...BRACKETS.map(([, close]) => close), 'extends', '←', '<-', '⊢', '|-', 'catch', 'finally', 'for', 'end', 'by',
  ...GUARD_MARKS,
];

// Functions whose string argument is interpolated without a prefix.
const MESSAGES = [
  'throwError', 'logInfo', 'logWarning', 'logError', 'println!', 'eprintln!',
  'throwErrorIfErrors', 'dbg_trace', 'throw!', 'error!',
];
// The same, after the syntax the message is about.
const MESSAGES_AT = [
  'throwErrorAt', 'logInfoAt', 'logWarningAt', 'logErrorAt', 'throwNamedError', 'logNamedError',
];

// Tactics that take a tactic sequence without a `=>`.
const TACTIC_COMBINATORS = [
  'all_goals', 'any_goals', 'focus', 'iterate', 'repeat', 'repeat\'', 'repeat1\'', 'try',
  'with_reducible', 'with_reducible_and_instances', 'with_unfolding_all',
  'with_unfolding_none', 'fail_if_success', 'unhygienic', 'decreasing_with',
];

// Commands that run a `do` sequence.
const RUN_COMMANDS = ['run_cmd', 'run_elab', 'run_meta'];

// Names with a rule of their own at the start of a tactic or a command.
const TACTIC_WORDS = [...TACTIC_COMBINATORS, 'first', 'solve', 'intro', 'invariants'];
const MODIFIERS = [
  'private', 'protected', 'noncomputable', 'partial', 'unsafe', 'nonrec',
  'public', 'meta', 'local', 'scoped',
];

// Other words that are keywords in some places only.
const CONTEXTUAL_WORDS = [
  'assert!', 'debug_assert!', 'leading_parser', 'trailing_parser', 'match_expr',
  'let_expr', 'let_fun', 'letI', 'haveI', 'bif', 'lemma', 'module', 'prelude',
  'notation3', 'coinductive', 'include', 'omit', 'seal', 'unseal', 'while', 'break', 'continue',
];

const LIST_OPENERS = ['[', '#[', '#v[', '![', '!![', '-['];

// Symbols that may start a term or a tactic.
const TERM_SYMBOLS = [
  '@', '@&', '¬', '!', '-', '√', '~~~', '∂', '⊢ₛ', '↑', '⇑', '↥', '↓', '⦃', '⦄', '‹', '›', '‖',
  '.', '·', '..', '⋯', '←', '<-', 'λ', '⇓', '⇓?', '|', ':', '*...', '*...*',
  ...QUANTIFIERS, ...BRACKETS.flat(),
];

// Punctuation that holds the line break before it, as operators do, so that
// the parser need not guess at a line break whether the term goes on.
const SPANNING = new Set([
  ')', ']', '}', '⟩', '›', '⦄', ',', ':', ':=', '=>', '↦', '//',
  ...BRACKETS.map(([, close]) => close),
]);

/**
 * A token, after line breaks if it may be.
 * @param {string} text
 */
function nl(text) {
  return SPANNING.has(text) ? alias(token(seq(NEWLINES, text)), text) : text;
}

// The kinds of quotations whose contents this grammar parses.
const QUOTES = ['', '_term', '_tactic', '_do', '_command'];

/**
 * @param {RuleOrLiteral} rule
 * @param {RuleOrLiteral} separator
 */
function sep1(rule, separator) {
  return seq(rule, repeat(seq(separator, rule)));
}

/**
 * A term followed by one of FOLLOW and a token that never matches. The
 * parser never gets to use it, but it makes FOLLOW part of the lookahead of
 * every term, wherever the term is.
 * @param {RuleOrLiteral} rule
 * @param {RuleOrLiteral} end
 */
function endless(rule, end) {
  return prec(-1, seq(rule, end));
}

/**
 * A rule followed by anything that may follow a term.
 * @param {GrammarSymbols<string>} $
 * @param {RuleOrLiteral} rule
 */
function closed($, rule) {
  return choice(rule, endless(rule, $._end), endless(rule, $._end_newline));
}

module.exports = grammar({
  name: 'lean',

  extras: $ => [
    /[ \t\f\r\uFEFF]/,
    $.comment,
    $.block_comment,
    $.doc_comment,
    $.module_doc,
    ...WIDTHS.map((w) => $[`_nl_${w}`]),
  ],

  word: $ => $.identifier,

  reserved: {
    global: _ => RESERVED,
  },

  conflicts: $ => [
    [$.hash_command],
    [$._known_command, $.in_command],
    [$.open],
    [$.variable],
    [$._operand, $._function],
    [$._declaration_body],
    [$._alternatives_term_all, $._alternatives_term_line],
    [$.do_if],
    [$.structure],
    [$.opaque],
    [$.axiom],
    [$.inductive],
    [$.tactic_have],
    [$._tactic_call],
    [$._suffices_declaration_all],
    [$.show],
    [$.calc_step],
    [$.calc],
    ...['term', 'tactic', 'do'].flatMap((kind) => WIDTHS.map((w) => [$[`_alternatives_${kind}_all`], $[`_alternatives_${kind}_${w}`]])),
    [$.option, $._binder_ident],
    [$.where_fields, $._where_items],
    ...WIDTHS.map((w) => [$._do_newline_block, $[`_do_block_${w}`]]),
    ...WIDTHS.map((w) => [$[`_do_if_${w}`]]),
    [$._alternatives_do_all, $._alternatives_do_line],
    ...WIDTHS.map((w) => [$._tactic_newline_block, $[`_tactic_block_${w}`]]),
    [$.tactic_first],
    [$._tactic_call, $._arguments],
    [$._alternatives_tactic_all, $._alternatives_tactic_line],
    [$._inner, $._local_declaration],
    ...INDENTS.map((w) => [$.calc, $[`_calc_${w}`]]),
    [$.where_declaration],
    [$.do_let],
    [$._do_let_rec],
    [$.do_try],
    [$.structure_field],
    [$.constructor],
    [$._precedence_value, $.syntax_variable],
    [$.attribute],
    ...WIDTHS.map((w) => [$[`_bullet_${w}`], $[`_tactic_block_${plus2(w)}`]]),
    [$.syntax_variable, $._atom],
    [$.syntax_atom, $._atom],
    [$._structure_body],
    [$._structure_body, $._structure_fields],
    [$._argument_separator, $.do_for],
    [$.modifier, $.private_term],
    [$._where_finally],
    [$._local_declaration],
    [$.where_declarations],
    [$.generic_command],
    [$._command_arguments, $._arguments],
    [$._command_arguments],
    [$._command_body, $._arguments],
    [$.modifier, $.unsafe_term],
    [$.option, $._atom],
    [$._message_string, $.string],
    [$._inner, $._match_alternative_tactic],
    ...QUOTES.map((name) => [$[`_quote${name}`], $[`_quote${name}_tokens`]]),
    [$.modifier, $._any_name],
    [$._token_soup, $._any_name],
    [$.modifier, $.constructor],
    [$._arguments],
    [$.do_return],
    [$._atom, $.embedded_syntax],
    [$._known_command, $._atom],
    ...INDENTS.slice(1).map((w) => [$[`_do_block_${w}`], $._do_let_alternative_all]),
    [$._operand, $._message],
    [$._scoped_command, $.open_in],
    [$._scoped_command, $.set_option_in],
    [$._argument_only],
    [$._operand, $._message, $.dbg_trace],
    [$._message, $.dbg_trace],
    [$.application, $._message],
    [$._tactic_call, $._argument_separator],
    [$._structure_elements, $._structure_sources],
    [$._do_simple_element, $.do_reassign],
    [$._intro_alternatives, $._tactic_call],
    [$._attribute_symbol, $._unary_lead],
    [$._attribute_symbol, $.cdot],
    [$._match_alternative_tactic, $._argument_separator],
    [$._command_body],
    [$._term, $.assertion],
    [$._element, $._list_element],
    [$._signature],
    [$._inductive_body],
    [$._constructors],
    [$._where_name, $._atom],
    [$._modifiers],
    [$._atom, $.match_discriminant],
    [$._atom, $._suffices_declaration_all],
    [$._notation_unicode, $._syntax_item],
  ],

  rules: {
    source_file: $ => seq(
      optional($.shebang),
      optional($._glue),
      optional($._commands),
      optional($._glue),
    ),

    _commands: $ => choice(
      $._command,
      seq($._commands, $._nl_0, $._command),
      // `namespace A end A`
      seq($._commands, $.end),
      // Commands inside `mutual`, `section` and `namespace` may be indented.
      prec.dynamic(-2, seq($._commands, choice(...SHALLOW.slice(1).map((w) => $[`_nl_${w}`])), $._known_command)),
    ),

    shebang: _ => token(seq('#!', /[^\r\n]*/)),

    // Line breaks
    // -----------

    ...perWidth(WIDTHS, (w) => ({
      [`_nl_${w}`]: _ => token(new RegExp(lineBreak(w))),
    })),

    // A line break of any width.
    _glue: $ => choice(...WIDTHS.map((w) => $[`_nl_${w}`])),

    _shallow: $ => choice(...SHALLOW.map((w) => $[`_nl_${w}`])),

    // A line break before an indented line.
    _indent: $ => choice(...INDENTS.map((w) => $[`_nl_${w}`])),

    // Comments
    // --------

    // A comment on a line of its own takes the line break before it, so the
    // line break after it says the width of the next line.
    comment: _ => token(seq(NEWLINES, '--', /[^\r\n]*/)),

    block_comment: $ => seq(
      token(seq(NEWLINES, '/-')),
      optional($._comment_body),
      token.immediate(prec(2, '-/')),
    ),

    doc_comment: $ => seq(
      token(prec(1, seq(NEWLINES, '/--'))),
      optional($._comment_body),
      token.immediate(prec(2, '-/')),
    ),

    module_doc: $ => seq(
      token(prec(1, seq(NEWLINES, '/-!'))),
      optional($._comment_body),
      token.immediate(prec(2, '-/')),
    ),

    // Block comments nest: a nested one is an extra inside this one.
    _comment_body: _ => repeat1(choice(
      token.immediate(prec(1, /[^\-\/]+/)),
      token.immediate(prec(1, '-')),
      token.immediate(prec(1, '/')),
    )),

    // Commands
    // --------

    _command: $ => choice(
      $._known_command,
      $.generic_command,
      $.in_command,
    ),

    _known_command: $ => choice(
      $.module_header,
      $.prelude,
      $.import,
      $.namespace,
      $.section,
      $.end,
      $.export,
      $.universe,
      $.mutual,
      $._scoped_command,
      $.declaration,
      $.notation,
      $.syntax,
      $.macro,
      $.macro_rules,
      $.elab,
      $.elab_rules,
      $.declare_syntax_cat,
      $.initialize,
      $.run_command,
      $.deriving_instance,
      $.antiquotation,
    ),

    // Commands that may go in front of `in`.
    _scoped_command: $ => choice(
      $.open,
      $.variable,
      $.set_option,
      $.attribute,
      $.omit,
      $.include,
      $.unseal,
      $.hash_command,
    ),

    module_header: _ => 'module',

    prelude: _ => 'prelude',

    import: $ => seq(
      repeat($.modifier),
      'import',
      optional('all'),
      field('module', $.identifier),
    ),

    namespace: $ => seq('namespace', field('name', choice($.identifier, $.antiquotation))),

    section: $ => seq(optional($._modifiers), 'section', optional(field('name', $.identifier))),

    end: $ => seq('end', optional(field('name', choice($.identifier, $.antiquotation)))),

    open: $ => seq('open', repeat1(seq(optional($._indent), $._open_item))),

    _open_item: $ => choice(
      'scoped',
      'private',
      'from',
      $.identifier,
      $.antiquotation,
      seq('(', repeat1($.identifier), nl(')')),
      'hiding',
      seq('renaming', sep1(seq($.identifier, choice('→', '->'), $.identifier), nl(','))),
    ),

    export: $ => seq('export', $.identifier, '(', repeat1($.identifier), nl(')')),

    variable: $ => seq('variable', repeat1(seq(optional($._indent), $._binder))),

    universe: $ => seq('universe', repeat1($.identifier)),

    omit: $ => seq('omit', repeat1($._binder)),

    include: $ => seq('include', repeat1($.identifier)),

    unseal: $ => seq(choice('seal', 'unseal'), repeat1($.identifier)),

    set_option: $ => seq(
      'set_option',
      field('name', $.identifier),
      field('value', choice($.identifier, $.number, $.string)),
    ),

    attribute: $ => seq(
      'attribute',
      '[',
      sep1($.attribute_instance, nl(',')),
      nl(']'),
      repeat1(seq(optional($._indent), $.identifier)),
    ),

    hash_command: $ => seq(
      field('command', $.hash_keyword),
      optional(seq(optional($._indent), $._command_arguments)),
    ),

    hash_keyword: _ => token(/#[a-zA-Z_][a-zA-Z0-9_!?]*/),

    // `open Foo in cmd`, `set_option x y in cmd`, `#guard_msgs in cmd`.
    in_command: $ => seq($._scoped_command, optional($._glue), 'in', $._command),

    mutual: _ => 'mutual',

    deriving_instance: $ => seq(
      'deriving', repeat($.modifier), 'instance',
      sep1($.identifier, nl(',')),
      'for',
      sep1($.identifier, nl(',')),
    ),

    initialize: $ => seq(
      optional($._modifiers),
      choice('initialize', 'builtin_initialize'),
      optional(prec(1, seq(field('name', $.identifier), nl(':'), field('type', $._term), choice('←', '<-')))),
      $._do_seq,
    ),

    // `run_cmd logInfo "x"`
    run_command: $ => seq(
      field('command', alias(choice(...RUN_COMMANDS), $.identifier)),
      $._do_seq,
    ),

    // An unknown command: `grind_pattern foo => bar`.
    generic_command: $ => seq(
      optional($._modifiers),
      field('name', choice($.identifier, $.term_macro)),
      optional($._command_arguments),
      // `lean_lib Foo where`, with fields
      optional(prec.dynamic(1, seq('where', optional(field('body', $.where_fields))))),
    ),

    _command_arguments: $ => choice(
      seq($._arguments, repeat($._command_body)),
      repeat1($._command_body),
    ),

    _command_body: $ => seq(
      optional($._indent), choice(nl('=>'), 'where'), $._arguments, repeat(seq(';', $._arguments)),
    ),

    // Declarations
    // ------------

    declaration: $ => seq(
      optional($._modifiers),
      choice(
        $.definition,
        $.theorem,
        $.instance,
        $.example,
        $.axiom,
        $.opaque,
        $.abbrev,
        $.inductive,
        $.structure,
      ),
    ),

    // Attributes and modifiers in front of a command or a field. These and the
    // other parts of declarations are rules of their own, because a parser
    // state knows how many children its node has so far: optional parts in one
    // rule multiply its states.
    _modifiers: $ => choice(
      seq($.attributes, repeat($.modifier)),
      repeat1($.modifier),
    ),

    // Binders and a type: `(x : α) {β} : γ`.
    _signature: $ => choice(
      seq($._signature_binders, optional($._signature_type)),
      $._signature_type,
    ),
    _signature_binders: $ => repeat1(choice(
      seq(optional($._indent), $._binder),
      seq($._nl_0, $._bracketed_binder),
    )),
    _signature_type: $ => seq(nl(':'), field('type', $._term)),

    modifier: _ => choice(...MODIFIERS),

    attributes: $ => repeat1(seq('@[', sep1($.attribute_instance, nl(',')), nl(']'))),

    attribute_instance: $ => seq(
      repeat(choice('local', 'scoped')),
      optional('-'),
      field('name', $._any_name),
      repeat(alias($._attribute_symbol, $.operator)),
      optional(choice($._term, alias(choice('←', '↓', '↑'), $.operator))),
    ),

    // `@[grind =]`
    _attribute_symbol: _ => choice(
      '→', '->', '<-', '=', '=_', '_=_', '←=', nl('=>'), '<=', '⇐', '⇒', '!', '?', '.',
    ),

    definition: $ => seq('def', $._declaration_rest),

    theorem: $ => seq(choice('theorem', 'lemma'), $._declaration_rest),

    abbrev: $ => seq(optional('class'), 'abbrev', $._declaration_rest),

    opaque: $ => seq('opaque', field('name', $._declaration_id), optional($._signature), optional($._declaration_body)),

    axiom: $ => seq('axiom', field('name', $._declaration_id), optional($._signature)),

    example: $ => seq('example', optional($._signature), $._declaration_body),

    instance: $ => seq(
      'instance',
      repeat($.option),
      optional(field('name', $._declaration_id)),
      repeat(seq(optional($._indent), $._bracketed_binder)),
      optional(seq(nl(':'), field('type', $._term))),
      $._declaration_body,
    ),

    // `(priority := low)`
    _match_option: $ => seq(
      '(', field('name', alias(choice('generalizing', 'motive'), $.identifier)), nl(':='), field('value', $._inner), nl(')'),
    ),

    option: $ => seq('(', field('name', $.identifier), nl(':='), field('value', $._inner), nl(')')),

    _declaration_rest: $ => seq(field('name', $._declaration_id), optional($._signature), $._declaration_body),

    _declaration_id: $ => seq(
      choice($.identifier, $.antiquotation),
      optional($.universe_parameters),
    ),

    universe_parameters: $ => seq(token.immediate('.{'), sep1($.identifier, nl(',')), nl('}')),

    _declaration_body: $ => seq(
      choice(
        seq(nl(':='), field('body', $._body)),
        field('body', alias($._alternatives_term, $.match_alternatives)),
        seq(optional($._glue), 'where', optional(field('body', $.where_fields)), optional($._where_finally)),
      ),
      repeat($._declaration_suffix),
    ),

    _declaration_suffix: $ => seq(optional($._shallow), choice(
      $.termination_by,
      $.decreasing_by,
      $.where_declarations,
      $.deriving,
      seq(
        choice('partial_fixpoint', 'inductive_fixpoint', 'coinductive_fixpoint'),
        optional(seq('monotonicity', $._term)),
      ),
    )),

    termination_by: $ => prec.right(seq(
      choice('termination_by', 'termination_by?'),
      optional('structural'),
      optional(seq($._term, optional(seq(nl('=>'), $._term)))),
    )),

    decreasing_by: $ => seq('decreasing_by', $._tactic_seq),

    deriving: $ => seq('deriving', sep1($._term, nl(','))),

    // `where` after a body: auxiliary definitions.
    where_declarations: $ => seq('where', choice(
      seq($.where_fields, optional($._where_finally)),
      $._where_finally,
    )),

    _where_finally: $ => seq(optional($._shallow), 'finally', optional($._tactic_seq)),

    // Structure instance fields, or auxiliary definitions, which have the
    // same shape.
    where_fields: $ => $._where_items,

    _where_items: $ => choice(
      seq(optional($._indent), $.where_declaration),
      seq($._where_items, choice($._indent, seq(';', optional($._indent))), $.where_declaration),
    ),

    where_declaration: $ => seq(
      optional($._modifiers),
      $._where_name,
      optional($._signature),
      optional($._where_value),
      repeat(seq(optional($._indent), choice($.termination_by, $.decreasing_by))),
    ),

    _where_name: $ => seq(
      field('name', choice($.identifier, $.antiquotation, $.hole)),
      optional($.universe_parameters),
    ),
    _where_value: $ => choice(
      seq(nl(':='), field('body', $._body)),
      field('body', alias($._alternatives_term, $.match_alternatives)),
    ),

    inductive: $ => seq(
      choice('inductive', 'coinductive', seq('class', 'inductive')),
      field('name', $._declaration_id),
      optional($._signature),
      optional($._inductive_body),
      optional(seq(optional($._shallow), $.deriving)),
    ),

    _inductive_body: $ => choice(
      seq($._inductive_where, optional($._constructors)),
      $._constructors,
    ),
    _inductive_where: $ => seq(optional($._indent), choice('where', nl(':='))),
    _constructors: $ => seq(
      repeat1(seq(optional($._glue), $.constructor)),
      optional(seq(optional($._glue), 'with', field('computed_fields', $.where_fields))),
    ),

    constructor: $ => seq(
      '|',
      optional($._modifiers),
      field('name', choice($._any_name, alias(choice(...MODIFIERS.slice(6)), $.identifier))),
      optional($._signature),
    ),

    structure: $ => seq(
      choice('structure', 'class'),
      field('name', $._declaration_id),
      optional($._signature),
      optional($._extends),
      optional($._structure_body),
      optional(seq(optional($._shallow), $.deriving)),
    ),

    _extends: $ => seq(
      optional($._indent),
      'extends',
      sep1($._parent, nl(',')),
      optional(seq(nl(':'), field('type', $._term))),
    ),

    _parent: $ => seq(
      optional(prec(1, seq(field('projection', $.identifier), nl(':')))),
      field('parent', $._term),
    ),

    _structure_body: $ => seq(
      optional($._indent),
      choice('where', nl(':=')),
      optional($._structure_fields),
    ),

    _structure_fields: $ => choice(
      seq(optional($._indent), choice($.structure_constructor, $.structure_field)),
      seq(optional($._indent), $.structure_constructor, $.structure_field),
      seq($._structure_fields, $._indent, $.structure_field),
      // Fields in parentheses may be at column 0.
      seq(optional($._structure_fields), $._nl_0, alias($._bracketed_binder, $.structure_field)),
    ),

    structure_constructor: $ => seq(
      optional($._modifiers),
      field('name', $.identifier),
      '::',
    ),

    structure_field: $ => seq(
      optional($._modifiers),
      choice(
        seq(
          repeat1(field('name', $._binder_ident)),
          optional(seq(
            $._bracketed_binder,
            repeat(seq(optional($._indent), $._binder)),
          )),
          optional(seq(nl(':'), field('type', $._term))),
          optional(seq(nl(':='), field('default', $._body))),
        ),
        $._bracketed_binder,
      ),
    ),

    // Binders
    // -------

    _binder: $ => choice(
      $._binder_ident,
      $._bracketed_binder,
    ),

    _binder_ident: $ => choice($.identifier, $.hole, $.antiquotation),

    _bracketed_binder: $ => choice(
      $.explicit_binder,
      $.implicit_binder,
      $.strict_implicit_binder,
      $.instance_binder,
    ),

    explicit_binder: $ => seq(
      '(',
      repeat1($._binder_ident),
      optional(seq(nl(':'), field('type', $._inner))),
      optional(seq(nl(':='), field('default', $._inner))),
      nl(')'),
    ),

    implicit_binder: $ => seq(
      '{',
      repeat1($._binder_ident),
      optional(seq(nl(':'), field('type', $._inner))),
      nl('}'),
    ),

    strict_implicit_binder: $ => seq(
      choice('⦃', seq('{', token.immediate('{'))),
      repeat1($._binder_ident),
      optional(seq(nl(':'), field('type', $._inner))),
      choice(nl('⦄'), seq(nl('}'), token.immediate('}'))),
    ),

    instance_binder: $ => seq(
      '[',
      optional(prec(1, seq(field('name', $.identifier), nl(':')))),
      field('type', $._inner),
      nl(']'),
    ),

    // Notations and macros
    // --------------------

    notation: $ => seq(
      optional($._modifiers),
      choice('notation', 'notation3', 'infix', 'infixl', 'infixr', 'prefix', 'postfix'),
      optional($.precedence),
      repeat($.option),
      repeat(choice(
        $.syntax_atom,
        alias($._notation_variable, $.syntax_variable),
        alias($._notation_unicode, $.syntax_variable),
        $.syntax_group,
        $.syntax_repetition,
      )),
      nl('=>'),
      field('body', $._body),
    ),

    // `unicode(" ≤ ", " <= ")`
    _notation_unicode: $ => seq(
      field('category', $.identifier),
      token.immediate('('), sep1($.syntax_atom, nl(',')), nl(')'),
    ),

    // `a` or `a:65`
    _notation_variable: $ => seq(
      field('name', choice($.identifier, $.antiquotation)),
      optional($.precedence),
    ),

    syntax: $ => seq(
      optional($._modifiers),
      'syntax',
      optional($.precedence),
      repeat($.option),
      choice(
        seq(repeat1(seq(optional($._glue), $._syntax_item)), nl(':'), field('category', $.identifier)),
        // `syntax foo := term`
        seq(field('name', $.identifier), nl(':='), repeat1($._syntax_item)),
      ),
    ),

    macro: $ => seq(
      optional($._modifiers),
      'macro',
      optional($.precedence),
      repeat($.option),
      repeat1(seq(optional($._glue), $._syntax_item)),
      optional($._glue),
      nl(':'),
      field('category', $.identifier),
      choice(
        seq(nl('=>'), field('body', $._body)),
        field('body', alias($._alternatives_term, $.match_alternatives)),
      ),
    ),

    elab: $ => seq(
      optional($._modifiers),
      'elab',
      optional($.precedence),
      repeat($.option),
      repeat1(seq(optional($._glue), $._syntax_item)),
      optional($._glue),
      nl(':'),
      field('category', $.identifier),
      optional(seq('<=', $.identifier)),
      nl('=>'),
      field('body', $._body),
    ),

    macro_rules: $ => seq(
      optional($._modifiers),
      'macro_rules',
      repeat($.option),
      field('body', alias($._alternatives_term, $.match_alternatives)),
    ),

    elab_rules: $ => seq(
      optional($._modifiers),
      'elab_rules',
      repeat($.option),
      optional(seq(nl(':'), field('category', $.identifier))),
      optional(seq('<=', $.identifier)),
      field('body', alias($._alternatives_term, $.match_alternatives)),
    ),

    declare_syntax_cat: $ => seq(
      optional($._modifiers),
      'declare_syntax_cat',
      field('name', $.identifier),
      repeat($.option),
    ),

    precedence: $ => seq(token.immediate(':'), $._precedence_value),

    _precedence_value: $ => choice($.number, $.identifier, seq('(', $._inner, nl(')'))),

    _syntax_item: $ => choice(
      $.syntax_atom,
      $.syntax_variable,
      $.syntax_group,
      $.syntax_repetition,
      '<|>',
    ),

    syntax_atom: $ => seq(
      optional(seq(field('name', $.identifier), token.immediate(':'))),
      optional('&'),
      $.string,
      optional($.precedence),
    ),

    syntax_variable: $ => seq(
      optional(seq(field('name', choice($.identifier, $.antiquotation)), token.immediate(':'))),
      field('category', choice($.identifier, $.antiquotation)),
      optional($.precedence),
      optional(seq(token.immediate('('), sep1(repeat1($._syntax_item), nl(',')), nl(')'))),
    ),

    syntax_group: $ => seq(
      optional(seq(field('name', $.identifier), token.immediate(':'))),
      '(', repeat1($._syntax_item), nl(')'),
    ),

    syntax_repetition: $ => prec.left(seq(
      choice($.syntax_atom, $.syntax_variable, $.syntax_group),
      choice('*', '+', '?', ',*', ',+', ',*,?', ',+,?'),
    )),

    // Terms
    // -----

    // Where a term ends, a different token may follow in every place: `then`
    // after a condition, `)` after an opening one, and so on. An LR parser
    // has separate states for the insides of a term for each such set of
    // tokens, and with sets inherited through `fun`, `by`, `match` and the
    // others there would be hundreds of them. So terms are only used through
    // `_term` and `_inner`, which add every token that ever follows a term,
    // so that all of the sets are the same (see `endless`).
    _term: $ => closed($, $._expression),

    // A term inside brackets or before a keyword, where a line break may
    // come before the token that follows.
    _inner: $ => $._term,

    // A term after `:=`, `=>`, `then` and the like. On a line of its own a
    // `let` is followed by lines of its own width.
    _body: $ => choice(
      $._term,
      seq($._glue, $._term),
      ...INDENTS.map((w) => prec(1, seq($[`_nl_${w}`], $[`_let_chain_${w}`]))),
    ),

    // The head of a `for`, a `while` or an `unless`, where `do` ends the
    // term.
    _head: $ => choice(
      $._operand,
      seq($._operand, $._glue),
      endless($._operand, $._end_head),
      endless(seq($._operand, $._glue), $._end_head),
      $._head_lead,
      endless($._head_lead, $._end_head),
    ),

    // The terms of `_lead` that do not end in a `do`.
    _head_lead: $ => choice(
      alias($._head_fun, $.fun),
      alias($._head_application, $.application),
      alias($._head_binary, $.binary_expression),
      alias($._head_unary, $.unary_expression),
    ),

    _head_fun: $ => seq('fun', repeat1(field('parameter', $._parameter)), nl('=>'), field('body', $._head)),
    _head_application: $ => seq($._function, field('argument', alias($._head_fun, $.fun))),
    _head_binary: $ => choice(
      ...BINARY_OPERATORS.map(([name, p, assoc]) => prec[assoc](p, seq(
        field('left', $._operand),
        field('operator', alias($[`_op_${name}`], $.operator)),
        field('right', $._head_lead),
      ))),
    ),
    _head_unary: $ => choice(
      seq(field('operator', choice('←', '<-')), field('argument', $._head)),
      prec(PREC.not, seq(field('operator', choice('¬', '!')), field('argument', $._head_lead))),
    ),

    // A `fun` parameter.
    _parameter: $ => choice(
      $._atom,
      endless($._atom, $._end_parameter),
    ),

    _never: _ => token(/\u{10FFFF}/u),
    _end: $ => seq(choice(...FOLLOW.map(nl), $._then_all), $._never),
    _end_newline: $ => seq($._glue, $._never),
    _end_head: $ => seq(choice(...FOLLOW.map(nl), $._then_all, 'do'), $._never),
    _end_parameter: $ => seq(choice(
      ...FOLLOW.filter((t) => ![':', '=>', '↦'].includes(t)).map(nl),
      $._then_all,
      ...BINARY_OPERATORS.map(([name]) => $[`_op_${name}`]),
      $._op_pipe_projection,
      'do', 'fun', 'λ', '⇓', '⇓?', 'matches', $._range_end,
      ...INDENTS.map((w) => $[`_nl_${w}`]),
    ), $._never),

    _expression: $ => choice(
      $._operand,
      $._lead,
      $._control,
    ),

    // Terms that may be on the left of an operator.
    _operand: $ => choice(
      $._atom,
      $.application,
      $.binary_expression,
      $.unary_expression,
      $.pipe_projection,
      $.range,
      $.matches,
      // `logInfo <| f x`
      alias(choice(...MESSAGES), $.identifier),
    ),

    // Terms that go on as far as they can, so they only come last.
    _lead: $ => choice(
      $.fun,
      alias($._explicit_fun, $.explicit),
      $.do,
      $.by,
      $.show,
      $.quantifier,
      $.calc,
      $.nomatch,
      $.assertion,
      $.private_term,
      $.unsafe_term,
      $.parser_term,
      alias($._message, $.application),
      $.do_unless,
      $.do_for,
      $.do_while,
      $.do_repeat,
      $.do_try,
      $.do_return,
      alias($._application_lead, $.application),
      alias($._binary_lead, $.binary_expression),
      alias($._unary_lead, $.unary_expression),
      alias($._pipe_projection_lead, $.pipe_projection),
    ),

    // The same, for terms that have another form as an element of a `do`.
    _control: $ => choice(
      $.if,
      $.match,
      $.let,
      $.have,
      $.suffices,
      $.open_in,
      $.set_option_in,
      $.dbg_trace,
      alias($._assertion_term, $.assertion),
    ),

    _atom: $ => choice(
      $.identifier,
      $.number,
      $.scientific,
      $.string,
      $.interpolated_string,
      $.raw_string,
      $.char,
      $.name_literal,
      alias($._quoted_name, $.name_literal),
      $.hole,
      $.synthetic_hole,
      $.sort,
      $.cdot,
      $.dot_identifier,
      $.constant,
      $.ellipsis,
      $.parenthesized,
      $.tuple,
      $.unit,
      $.type_ascription,
      $.named_argument,
      $.anonymous_constructor,
      $.list,
      $.structure_instance,
      $.set_builder,
      alias($._implicit_type, $.implicit_binder),
      alias($._strict_type, $.strict_implicit_binder),
      $.bracketed,
      $.assumption,
      $.norm,
      $.projection,
      $.index,
      $.explicit,
      $.coercion,
      $.postfix_expression,
      $.explicit_universe,
      $.quotation,
      $.antiquotation,
      $.term_macro,
      $.embedded_syntax,
      $.bitvec_literal,
      $.as_pattern,
      $.nofun,
    ),

    application: $ => choice(
      seq($._function, field('argument', $._atom)),
      seq($._function, $._argument_break, field('argument', $._atom)),
      seq($._function, field('argument', alias($._not_argument, $.unary_expression))),
      // `logInfoAt stx <| f x`
      seq(field('function', alias(choice(...MESSAGES_AT), $.identifier)), field('argument', $._parameter)),
      // `only` is a keyword of tactics, and a name elsewhere.
      seq($._function, field('argument', alias('only', $.identifier))),
    ),

    // `guard !x`
    _not_argument: $ => prec(PREC.not, seq(field('operator', '!'), field('argument', $._operand))),

    // A line break before an argument. The next line may also be the next item
    // of a block, which is likelier.
    _argument_break: $ => prec.dynamic(-1, choice(...INDENTS.map((w) => $[`_nl_${w}`]))),

    _application_lead: $ => choice(
      seq($._function, field('argument', choice($.fun, $.do, $.do_try))),
      seq($._function, $._argument_break, field('argument', choice($.fun, $.do, $.do_try))),
    ),

    _function: $ => field('function', choice($._atom, $.application)),

    ellipsis: _ => '..',

    // An operator token holds the line break before it, if there is one, so
    // that the parser need not guess whether a term goes on after a line
    // break.
    ...Object.fromEntries(BINARY_OPERATORS.map(([name, , , ops]) => [
      `_op_${name}`, _ => token(seq(NEWLINES, ops.length === 1 ? ops[0] : choice(...ops))),
    ])),
    _op_pipe_projection: _ => token(seq(NEWLINES, '|>.')),

    binary_expression: $ => choice(
      ...BINARY_OPERATORS.map(([name, p, assoc]) => prec[assoc](p, seq(
        field('left', $._operand),
        field('operator', alias($[`_op_${name}`], $.operator)),
        field('right', $._operand),
      ))),
    ),

    _binary_lead: $ => choice(
      ...BINARY_OPERATORS.map(([name, p, assoc]) => prec[assoc](p, seq(
        field('left', $._operand),
        field('operator', alias($[`_op_${name}`], $.operator)),
        field('right', choice($._lead, $._control)),
      ))),
    ),

    unary_expression: $ => choice(
      prec(PREC.not, seq(field('operator', choice('¬', '!')), field('argument', $._operand))),
      prec(PREC.neg, seq(field('operator', choice('-', '√', '~~~', '∂', '@&', '⊢ₛ')), field('argument', $._operand))),
    ),

    _unary_lead: $ => choice(
      prec(PREC.not, seq(field('operator', choice('¬', '!')), field('argument', choice($._lead, $._control)))),
      prec(PREC.neg, seq(field('operator', choice('-', '√', '~~~', '∂', '@&', '⊢ₛ')), field('argument', choice($._lead, $._control)))),
      // A nested action in `do`: `(← foo)`; a rewrite from right to left:
      // `rw [← h]`.
      seq(field('operator', choice('←', '<-')), field('argument', $._expression)),
    ),

    // Ranges without a start or an end: `*...n`, `a<...*`.
    range: $ => choice(
      '*...*',
      prec.left(PREC.range, seq(choice('*...', '*...=', '*...<'), field('end', $._operand))),
      prec.left(PREC.range, seq(field('start', $._operand), alias($._range_end, '...*'))),
    ),
    _range_end: _ => token(choice('...*', '<...*')),

    // `x matches .a | .b`
    matches: $ => prec.right(PREC.cmp, seq(
      field('value', $._operand),
      'matches',
      $._matches_patterns,
    )),
    _matches_patterns: $ => choice(
      field('pattern', $._operand),
      prec.left(PREC.cmp + 1, seq($._matches_patterns, '|', field('pattern', $._operand))),
    ),

    // `x |>.foo y`
    pipe_projection: $ => prec.left(PREC.pipe, seq(
      field('term', $._operand),
      alias($._op_pipe_projection, '|>.'),
      field('field', choice($._operand, alias($._keyword_application, $.application))),
    )),

    // `x |>.then y`
    _keyword_application: $ => choice(
      seq(field('function', alias(choice('then', 'end', 'export', 'open', 'in'), $.identifier)), field('argument', $._atom)),
      seq(field('function', alias($._keyword_application, $.application)), field('argument', $._atom)),
    ),

    _pipe_projection_lead: $ => prec.left(PREC.pipe, seq(
      field('term', $._operand), alias($._op_pipe_projection, '|>.'), field('field', alias($._application_lead, $.application)),
    )),

    hole: _ => choice('_', '⋯'),

    synthetic_hole: _ => token(seq('?', choice('_', new RegExp(IDENT, 'u')))),

    sort: _ => choice('Prop', 'Type', 'Sort', 'Type*', 'Sort*'),

    cdot: _ => choice('·', '.'),

    // `.some x`
    dot_identifier: _ => token(seq('.', new RegExp(IDENT, 'u'))),

    constant: _ => token(new RegExp('[⊤⊥∅∞✓✗✔✘★☆■□▪▫◇◆\\u{1D7D8}-\\u{1D7E1}]', 'u')),

    unit: _ => seq('(', nl(')')),

    parenthesized: $ => seq('(', $._element, nl(')')),

    tuple: $ => seq('(', $._element, repeat1(seq(nl(','), $._element)), optional(nl(',')), nl(')')),

    type_ascription: $ => seq(
      '(',
      field('term', $._inner),
      nl(':'),
      optional(field('type', $._inner)),
      optional(seq(nl(':='), field('default', $._inner))),
      nl(')'),
    ),

    // `f (x := 1)`
    named_argument: $ => seq('(', field('name', $._inner), nl(':='), field('value', $._inner), nl(')')),

    _element: $ => choice($._inner, $.pattern_alternatives),

    // `rcases h with (a | b)`
    pattern_alternatives: $ => seq($._inner, repeat1(seq(optional($._glue), '|', $._inner))),

    anonymous_constructor: $ => seq(
      '⟨',
      optional(seq(sep1($._list_element, nl(',')), optional(nl(',')))),
      nl('⟩'),
    ),

    list: $ => seq(
      choice(...LIST_OPENERS),
      optional(seq(sep1($._list_element, choice(nl(','), ';')), optional(nl(',')))),
      nl(']'),
    ),

    _list_element: $ => choice(
      $._element,
      alias(choice('*', '-'), $.star),
      // `grind [→ h, = h]`
      seq(alias(choice($._op_arrow, $._op_cmp, $._op_unknown, '=_', '_=_', '←='), $.operator), $._inner),
      // `[x ↦ v]`
      seq($._inner, nl('↦'), $._inner),
      // `[1:n]`, `⟨x, y⟩ : p`
      seq(nl(':'), $._inner),
      seq($._inner, repeat1(seq(nl(':'), optional($._inner)))),
    ),

    // `{ x with a := 1 }`, `{ a := 1, b }`, `{1, 2}`
    structure_instance: $ => seq(
      '{',
      optional(choice(
        $._structure_elements,
        seq(nl(':'), field('type', $._inner)),
        seq($._structure_sources, 'with', optional($._structure_elements)),
        seq($._structure_sources, 'with', $._structure_sources, nl(':'), field('type', $._inner)),
      )),
      nl('}'),
    ),

    _structure_elements: $ => choice(
      seq($._structure_sources, optional(nl(','))),
      seq($._structure_sources, nl(','), $._inner, nl(':'), field('type', $._inner)),
      seq(
        optional(seq($._structure_sources, nl(','))),
        $._field_assignments,
        optional(nl(',')),
        optional(seq(nl(':'), field('type', $._inner))),
      ),
    ),

    _structure_sources: $ => choice(
      $._inner,
      seq($._structure_sources, nl(','), $._inner),
    ),

    _field_assignments: $ => choice(
      $.field_assignment,
      seq($._field_assignments, choice(nl(','), $._glue), choice($.field_assignment, $._inner)),
    ),

    field_assignment: $ => seq(field('name', $._inner), nl(':='), field('value', $._body)),

    // `{ x | p x }`, `{ x : α // p x }`
    set_builder: $ => seq(
      '{',
      field('pattern', $._inner),
      optional(seq(nl(':'), field('type', $._inner))),
      choice(seq(optional($._glue), '|'), nl('//')),
      field('body', $._inner),
      nl('}'),
    ),

    // `{α : Type} → α`
    _implicit_type: $ => seq('{', $._inner, nl(':'), field('type', $._inner), nl('}')),

    // `⦃x : α⦄ → β`, and the assertions `⦃P⦄ x ⦃Q⦄` of the `mvcgen` logic.
    _strict_type: $ => seq('⦃', sep1($._inner, choice(nl(','), ';')), optional(seq(nl(':'), field('type', $._inner))), nl('⦄')),

    // Brackets of notations: `⟦a⟧`, `⌊x⌋`.
    bracketed: $ => choice(...BRACKETS.map(([open, close]) => seq(open, sep1($._list_element, nl(',')), nl(close)))),

    assumption: $ => seq('‹', $._inner, nl('›')),

    norm: $ => seq('‖', $._inner, '‖'),

    projection: $ => prec.left(PREC.postfix, seq(
      field('term', $._atom),
      field('field', choice(
        alias(token.immediate(prec(2, /\.[0-9]+/)), $.field_index),
        alias(token.immediate(prec(2, seq('.', new RegExp(IDENT, 'u')))), $.field_identifier),
      )),
    )),

    index: $ => prec.left(PREC.postfix, seq(
      field('term', $._atom),
      token.immediate(prec(2, '[')),
      sep1(field('index', $._list_element), nl(',')),
      // `s[x ↦ v]`
      optional(seq(nl('↦'), field('value', $._inner))),
      nl(']'),
      optional(choice(
        token.immediate(prec(3, '!')),
        token.immediate(prec(3, '?')),
        seq(token.immediate('\''), $._atom),
      )),
    )),

    // `x@(y + 1)`, `x@h:(y + 1)`
    as_pattern: $ => prec.left(PREC.postfix, seq(
      field('name', $.identifier),
      token.immediate('@'),
      optional(seq(field('hypothesis', $.identifier), token.immediate(':'))),
      field('pattern', $._atom),
    )),

    // `0#w`
    bitvec_literal: $ => prec.left(PREC.postfix, seq(
      field('value', $._atom), token.immediate(choice('#', '#\'')), field('width', $._atom),
    )),

    explicit: $ => seq('@', $._atom),

    _explicit_fun: $ => seq('@', $.fun),

    coercion: $ => seq(choice('↑', '⇑', '↥', '↓'), $._atom),

    postfix_expression: $ => prec.left(PREC.postfix, seq(
      field('argument', $._atom),
      field('operator', alias(token(prec(2, /⁻¹|[⁺⁰¹²³⁴⁵⁶⁷⁸⁹ᵀᶜᵒᵈᵖᵐᵃᵉᴴˣ†‼⁻]+/)), $.operator)),
    )),

    explicit_universe: $ => prec.left(PREC.postfix, seq(
      $._atom,
      token.immediate(prec(2, '.{')),
      sep1($._inner, nl(',')),
      nl('}'),
    )),

    // `type_of% x`, `decl_name%`
    term_macro: _ => token(/_*[a-zA-Z][a-zA-Z0-9_.?!]*%/),

    fun: $ => seq(
      choice('fun', 'λ', '⇓', '⇓?'),
      choice(
        seq(
          repeat1(field('parameter', $._parameter)),
          optional(seq(nl(':'), field('type', $._inner))),
          choice(nl('=>'), nl('↦')),
          field('body', $._body),
        ),
        field('body', alias($._alternatives_term, $.match_alternatives)),
      ),
    ),

    // `let x := v; body` where the `let` is not on a line of its own: the
    // body may be on a line of any width.
    let: $ => seq($._let_declaration, choice(seq(';', optional($._glue)), $._glue), field('body', $._term)),
    have: $ => seq($._have_declaration, choice(seq(';', optional($._glue)), $._glue), field('body', $._term)),
    suffices: $ => seq($._suffices_declaration, choice(seq(';', optional($._glue)), $._glue), field('body', $._term)),

    ...perWidth(INDENTS, (w) => ({
      [`_let_${w}`]: $ => choice(
        alias($[`_let_let_${w}`], $.let),
        alias($[`_let_have_${w}`], $.have),
        alias($[`_let_suffices_${w}`], $.suffices),
      ),
      [`_let_chain_${w}`]: $ => closed($, $[`_let_${w}`]),
      [`_let_let_${w}`]: $ => seq($._let_declaration, $[`_let_body_${w}`]),
      [`_let_have_${w}`]: $ => seq($._have_declaration, $[`_let_body_${w}`]),
      [`_let_suffices_${w}`]: $ => seq($._suffices_declaration, $[`_let_body_${w}`]),
      [`_let_body_${w}`]: $ => seq(
        choice(';', seq(optional(';'), $[`_nl_${w}`])),
        field('body', choice($[`_let_${w}`], $._let_result)),
      ),
    })),

    _let_result: $ => closed($, choice(
      $._operand,
      $._lead,
      $.if,
      $.match,
      $.open_in,
      $.set_option_in,
    )),
    _operand_term: $ => closed($, $._operand),
    _lead_term: $ => closed($, $._lead),

    _let_declaration: $ => closed($, $._let_declaration_all),
    _let_declaration_all: $ => seq(
      choice('let', 'letI', 'let_fun', 'let_expr'),
      optional(choice('rec', 'mut')),
      $._local_declaration,
    ),

    // The name and any binders of a function read as an application.
    _local_declaration: $ => seq(
      choice(
        seq(
          choice(
            seq(field('pattern', $._term), optional(seq(nl(':'), field('type', $._term)))),
            seq(nl(':'), field('type', $._term)),
          ),
          choice(
            seq(nl(':='), field('value', $._body)),
            field('value', alias($._alternatives_term, $.match_alternatives)),
          ),
        ),
        seq(nl(':='), field('value', $._body)),
      ),
      choice(
        repeat(seq(optional($._indent), choice($.termination_by, $.decreasing_by))),
        seq(optional($._indent), '|', field('alternative', $._body)),
      ),
    ),

    _have_declaration: $ => closed($, $._have_declaration_all),
    _have_declaration_all: $ => seq(
      choice('have', 'haveI'),
      optional(field('pattern', $._term)),
      optional(seq(nl(':'), field('type', $._term))),
      choice(
        seq(nl(':='), field('value', $._body)),
        field('value', alias($._alternatives_term, $.match_alternatives)),
        seq(optional($._indent), 'from', field('value', $._term)),
      ),
    ),

    _suffices_declaration: $ => closed($, $._suffices_declaration_all),
    _suffices_declaration_all: $ => seq(
      'suffices',
      optional(seq(field('pattern', choice($.identifier, $.hole, $.antiquotation)), nl(':'))),
      field('type', $._term),
      optional(seq(optional($._indent), choice(
        seq('from', field('value', $._term)),
        field('value', $.by),
      ))),
    ),

    show: $ => seq(
      'show',
      field('type', $._term),
      optional(seq(optional($._indent), choice(
        seq('from', field('value', $._term)),
        field('value', $.by),
      ))),
    ),

    if: $ => seq(
      choice('if', 'bif'),
      $._condition,
      optional($._glue), 'then',
      field('consequence', $._body),
      optional($._glue),
      'else',
      field('alternative', $._body),
    ),

    _condition: $ => choice(
      seq(optional(seq(field('name', $._inner), nl(':'))), field('condition', $._inner)),
      seq('let', field('pattern', $._inner), choice(nl(':='), '←', '<-'), field('value', $._inner)),
    ),

    match: $ => seq(
      $._match_head,
      field('alternatives', alias($._alternatives_term, $.match_alternatives)),
    ),

    _match_head: $ => seq(
      choice('match', 'match_expr'),
      // `match (generalizing := false) h : x with`
      repeat(alias($._match_option, $.option)),
      sep1($.match_discriminant, nl(',')),
      optional($._glue), 'with',
    ),

    match_discriminant: $ => seq(
      optional(seq(field('name', choice($.identifier, $.hole)), nl(':'))),
      field('value', $._inner),
    ),

    quantifier: $ => seq(
      field('quantifier', choice(...QUANTIFIERS)),
      repeat1(choice($._binder, $.anonymous_constructor)),
      optional(choice(
        seq(nl(':'), field('type', $._inner)),
        seq(field('operator', alias(choice($._op_cmp, $._op_unknown), $.operator)), field('domain', $._inner)),
      )),
      nl(','),
      field('body', $._body),
    ),

    calc: $ => seq('calc', choice(
      $._calc_step,
      ...INDENTS.map((w) => seq(optional($._calc_step), $[`_nl_${w}`], $[`_calc_${w}`])),
    )),

    ...perWidth(INDENTS, (w) => ({
      [`_calc_${w}`]: $ => choice(
        $._calc_step,
        seq($[`_calc_${w}`], $[`_nl_${w}`], $._calc_step),
      ),
    })),

    _calc_step: $ => closed($, $.calc_step),

    calc_step: $ => seq(
      field('term', $._term),
      optional(seq(nl(':='), field('proof', $._body))),
    ),

    nomatch: $ => prec.right(seq('nomatch', sep1($._term, nl(',')))),

    nofun: _ => 'nofun',

    assertion: $ => seq(choice('assert!', 'debug_assert!'), field('condition', $._expression)),

    // `assert! c; body`
    _assertion_term: $ => seq(
      choice('assert!', 'debug_assert!'), field('condition', $._term),
      choice(seq(';', optional($._glue)), $._glue), field('body', $._term),
    ),

    // `private f x`: a body that other modules do not see.
    unsafe_term: $ => seq('unsafe', $._expression),

    // `leading_parser:maxPrec "(" >> p >> ")"`
    parser_term: $ => seq(
      choice('leading_parser', 'trailing_parser'),
      optional($.precedence),
      repeat($.option),
      $._expression,
    ),

    // Functions whose string argument is interpolated without a prefix.
    _message: $ => choice(
      seq(field('function', alias(choice(...MESSAGES), $.identifier)), $._message_argument),
      seq(field('function', alias(choice(...MESSAGES_AT), $.identifier)), field('argument', $._parameter), $._message_argument),
      seq(
        $._trace, field('class', $.identifier), nl(']'),
        $._message_argument,
      ),
    ),

    // `dbg_trace "x"; body`
    dbg_trace: $ => seq(
      'dbg_trace', $._message_argument, choice(seq(';', optional($._glue)), $._glue), field('body', $._term),
    ),

    _trace: $ => alias(token(prec(1, 'trace[')), 'trace['),

    _message_argument: $ => seq(optional($._indent), field('argument', choice(
      $._expression,
      prec(1, alias($._message_string, $.interpolated_string)),
    ))),

    _message_string: $ => prec(1, seq(
      '"',
      repeat(choice($._message_content, $.escape_sequence, $.interpolation)),
      token.immediate('"'),
    )),

    _message_content: _ => token.immediate(prec(4, /[^"\\{]+/)),

    // `json% { "a": 1 }`: syntax of its own in braces.
    embedded_syntax: $ => prec.dynamic(-1, seq(
      field('name', $.term_macro), '{', repeat($._token_soup), nl('}'),
    )),

    private_term: $ => seq('private', $._expression),

    open_in: $ => seq($.open, 'in', field('body', $._term)),

    set_option_in: $ => seq($.set_option, 'in', field('body', $._term)),

    by: $ => seq('by', $._tactic_seq),

    do: $ => seq(choice('do', 'do←'), $._do_seq),

    // Alternatives
    // ------------

    // `| p => rhs` alternatives, with a term, a tactic sequence or a `do`
    // sequence on the right. Alternatives that start on a new line are a
    // block of that line's width, so the alternatives of a nested `match`
    // end where the outer ones go on.
    ...Object.fromEntries(['term', 'tactic', 'do'].flatMap((kind) => [
      [`_alternatives_${kind}`, $ => closed($, $[`_alternatives_${kind}_all`])],
      [`_alternatives_${kind}_all`, $ => choice(
        $[`_alternatives_${kind}_line`],
        ...WIDTHS.map((w) => seq($[`_nl_${w}`], $[`_alternatives_${kind}_${w}`])),
      )],
      // `| a => x | b => y`, on the line of the `with`; later lines go on
      // with any width.
      [`_alternatives_${kind}_line`, $ => choice(
        $[`_alternative_${kind}`],
        seq($[`_alternatives_${kind}_line`], optional($._glue), $[`_alternative_${kind}`]),
      )],
      [`_alternative_${kind}`, $ => alias($[`_match_alternative_${kind}`], $.match_alternative)],
      [`_match_alternative_${kind}`, $ => choice(
        seq(
          '|',
          sep1(sep1(field('pattern', $._inner), nl(',')), seq(optional($._glue), '|')),
          choice(nl('=>'), nl('↦')),
          field('body', { term: $._body, tactic: choice($._tactic_seq, $.synthetic_hole, $.hole), do: $._do_seq }[kind]),
        ),
        // `cases h with | inl h`, for a goal closed later.
        ...(kind === 'tactic' ? [seq('|', field('pattern', $._term))] : []),
      )],
      ...WIDTHS.map((w) => [`_alternatives_${kind}_${w}`, $ => choice(
        $[`_alternative_${kind}`],
        prec(1, seq($[`_alternatives_${kind}_${w}`], $[`_alternative_${kind}`])),
        seq($[`_alternatives_${kind}_${w}`], $[`_nl_${w}`], $[`_alternative_${kind}`]),
      )]),
    ])),

    // Tactics
    // -------

    // A tactic sequence: a block on the lines after, or tactics on this line
    // separated by `;`.
    _tactic_seq: $ => closed($, $._tactic_seq_all),
    _tactic_seq_all: $ => choice(
      alias($._tactic_line, $.tactic_sequence),
      prec(1, seq(alias($._tactic_line, $.tactic_sequence), ';')),
      $._tactic_newline_block,
    ),

    _tactic_newline_block: $ => choice(
      ...WIDTHS.map((w) => seq($[`_nl_${w}`], alias($[`_tactic_block_${w}`], $.tactic_sequence), optional(';'))),
    ),

    _tactic_line: $ => choice(
      $._tactic,
      prec(1, seq($._tactic_line, ';', $._tactic)),
    ),

    ...perWidth(WIDTHS, (w) => ({
      [`_tactic_block_${w}`]: $ => choice(
        $[`_tactic_item_${w}`],
        prec(1, seq($[`_tactic_block_${w}`], ';', $[`_tactic_item_${w}`])),
        seq($[`_tactic_block_${w}`], optional(';'), $[`_nl_${w}`], $[`_tactic_item_${w}`]),
      ),
      [`_tactic_item_${w}`]: $ => choice(
        $._tactic,
        alias($[`_bullet_${w}`], $.bullet),
      ),
      // `· tac` at column w: the tactics after the bullet are a block two
      // columns in.
      [`_bullet_${w}`]: $ => seq(
        choice('·', '.'),
        choice(
          alias($[`_tactic_block_${plus2(w)}`], $.tactic_sequence),
          $._tactic_newline_block,
        ),
      ),
    })),

    _tactic: $ => choice(
      $.tactic,
      $.tactic_combinator,
      $.tactic_first,
      $.tactic_sequence_focus,
      $.parenthesized_tactics,
      $.braced_tactics,
      $.tactic_have,
      $.tactic_let,
      $.show,
      $.tactic_suffices,
      $.tactic_match,
      $.tactic_if,
      $.calc,
      $.nofun,
      $.nomatch,
      $.tactic_open_in,
      $.tactic_set_option_in,
    ),

    // Any tactic, read as a name followed by terms and keywords: `simp only
    // [h] at h' ⊢`, `induction n with | zero => rfl | succ n ih => simp`.
    tactic: $ => choice($._tactic_call, $._intro_alternatives),

    // `intro | .a => tac | .b => tac`
    _intro_alternatives: $ => seq(
      field('name', alias(choice('intro', 'invariants'), $.identifier)),
      field('alternatives', alias($._alternatives_tactic, $.match_alternatives)),
    ),

    _tactic_call: $ => seq(
      field('name', choice($.identifier, alias(choice('intro', 'invariants'), $.identifier), $.antiquotation)),
      optional($._arguments),
      optional(choice(
        seq(nl('=>'), field('body', $._tactic_seq)),
        seq(optional($._indent), 'with', field('alternatives', alias($._alternatives_tactic, $.match_alternatives))),
        // `induction n with (simp) | zero => rfl`
        prec.dynamic(-1, seq(
          optional($._indent), 'with', $.parenthesized_tactics,
          optional(field('alternatives', alias($._alternatives_tactic, $.match_alternatives))),
        )),
      )),
    ),

    // Terms with keywords and punctuation between them.
    _arguments: $ => choice(
      $._term,
      $._argument_mark,
      // `#check_simp a ~> b by simp`
      seq($._arguments, optional($._indent), $.by),
      // `simp +arith`
      seq(alias($._op_add, $.operator), $._term),
      // `guard_target = a`
      seq(alias($._op_cmp, $.operator), $._term),
      seq($._argument_only, alias($._op_add, $.operator), $._term),
      $._argument_only,
      seq($._arguments, optional($._indent), $._argument_only),
      seq($._argument_separator, $._term),
      seq($._argument_separator, choice($._argument_mark, $._argument_only)),
      seq($._arguments, optional($._indent), $._argument_separator, choice($._term, $._argument_mark, $._argument_only)),
    ),

    // `simp only`, `simp only [h]`
    _argument_only: $ => choice(
      $._only,
      prec(1, seq($._only, $._term)),
      seq($._only, $._argument_break, $.list),
    ),
    _only: $ => choice(alias('only', $.keyword), alias(choice('⊢', '|-'), $.goal)),

    // Marks that may end the arguments.
    _argument_mark: $ => alias('*', $.star),

    _argument_separator: $ => choice(
      alias(choice('at', 'using', 'generalizing', 'from', 'in', 'with', 'for'), $.keyword),
      nl(':='), nl(':'), nl(','), ...GUARD_MARKS,
      // `rcases h with a | b`. In `first | simp | rfl` it starts the next item.
      prec.dynamic(-2, '|'),
    ),

    tactic_combinator: $ => seq(
      field('name', alias(choice(...TACTIC_COMBINATORS), $.identifier)),
      optional(field('argument', $.number)),
      field('body', $._tactic_seq),
    ),

    // `first | tac | tac`
    tactic_first: $ => seq(
      field('name', alias(choice('first', 'solve'), $.identifier)),
      repeat1(seq(optional($._indent), '|', field('body', $._tactic_seq))),
    ),

    tactic_sequence_focus: $ => prec.left(2, seq(
      $._tactic,
      alias($._then_all, '<;>'),
      choice(
        $._tactic,
        alias($._line_bullet, $.bullet),
        seq($._indent, $._tactic),
        ...INDENTS.map((w) => seq($[`_nl_${w}`], alias($[`_bullet_${w}`], $.bullet))),
      ),
    )),

    // `t <;> u`, where a line break may come before the `<;>`.
    _then_all: _ => token(seq(NEWLINES, '<;>')),

    _line_bullet: $ => seq('·', $._tactic_seq),

    parenthesized_tactics: $ => seq('(', $._tactic_seq, nl(')')),

    braced_tactics: $ => seq('{', optional($._tactic_seq), nl('}')),

    tactic_have: $ => seq(
      choice('have', 'haveI'),
      optional(field('pattern', $._term)),
      optional(seq(nl(':'), field('type', $._term))),
      optional(choice(
        seq(nl(':='), field('value', $._body)),
        field('value', alias($._alternatives_term, $.match_alternatives)),
        seq(optional($._indent), 'from', field('value', $._term)),
      )),
    ),

    tactic_let: $ => $._let_declaration,

    tactic_suffices: $ => $._suffices_declaration,

    tactic_match: $ => seq(
      $._match_head,
      field('alternatives', alias($._alternatives_tactic, $.match_alternatives)),
    ),

    tactic_if: $ => seq(
      'if',
      $._condition,
      optional($._glue), 'then',
      field('consequence', choice($._tactic_seq, $.synthetic_hole, $.hole)),
      optional($._glue),
      'else',
      field('alternative', choice($._tactic_seq, $.synthetic_hole, $.hole)),
    ),

    tactic_open_in: $ => seq($.open, 'in', $._tactic),

    tactic_set_option_in: $ => seq($.set_option, 'in', $._tactic),

    // do notation
    // -----------

    _do_seq: $ => closed($, $._do_seq_all),
    _do_seq_all: $ => choice(
      alias($._do_line, $.do_sequence),
      $._do_newline_block,
    ),

    _do_newline_block: $ => choice(
      ...WIDTHS.map((w) => seq($[`_nl_${w}`], alias($[`_do_block_${w}`], $.do_sequence), optional(';'))),
    ),

    _do_line: $ => choice(
      $._do_element,
      prec(1, seq($._do_line, ';', $._do_element)),
    ),

    ...perWidth(WIDTHS, (w) => ({
      [`_do_block_${w}`]: $ => choice(
        $[`_do_item_${w}`],
        prec(1, seq($[`_do_block_${w}`], ';', $[`_do_item_${w}`])),
        seq($[`_do_block_${w}`], optional(';'), $[`_nl_${w}`], $[`_do_item_${w}`]),
      ),
      [`_do_item_${w}`]: $ => choice(
        $._do_simple_element,
        alias($[`_do_if_${w}`], $.do_if),
      ),
      // The `else` of an `if` on a line of its own is on a line of the same
      // width.
      [`_do_if_${w}`]: $ => choice(
        $._do_if_then,
        $._do_if_line_then,
        seq($._do_if_then, optional($[`_nl_${w}`]), $._do_else),
        // With a `then` on a line of its own, so is the `else`.
        seq($._do_if_line_then, $._indent, $._do_else),
      ),
    })),

    _do_element: $ => choice(
      $._do_simple_element,
      $.do_if,
    ),

    do_if: $ => choice(
      $._do_if_then,
      seq($._do_if_then, $._do_else),
      $._do_if_line_then,
      seq($._do_if_line_then, optional($._glue), $._do_else),
      prec.dynamic(-1, seq($._do_if_then, $._glue, $._do_else)),
    ),

    _do_if_then: $ => closed($, $._do_if_then_all),
    _do_if_then_all: $ => seq(
      choice('if', 'bif'),
      $._condition,
      'then',
      field('consequence', $._do_seq),
    ),
    _do_if_line_then: $ => closed($, $._do_if_line_then_all),
    _do_if_line_then_all: $ => seq(
      choice('if', 'bif'),
      $._condition,
      $._indent, 'then',
      field('consequence', $._do_seq),
    ),

    _do_else: $ => seq('else', field('alternative', $._do_seq)),

    _do_simple_element: $ => choice(
      $._operand_term,
      $._lead_term,
      $.do_let,
      alias($._do_let_rec, $.do_let),
      $.do_have,
      $.do_reassign,
      $.do_break,
      $.do_continue,
      $.do_match,
    ),

    do_let: $ => seq(
      choice('let', 'let_expr', 'letI'),
      optional('mut'),
      $._do_let_binding,
      optional($._do_let_alternative),
    ),

    // `let rec f x := v`
    _do_let_rec: $ => seq(
      'let', 'rec',
      $._do_let_binding,
      repeat(seq(optional($._indent), choice($.termination_by, $.decreasing_by))),
    ),

    _do_let_binding: $ => seq(
      choice(
        seq(field('pattern', $._term), optional(seq(nl(':'), field('type', $._term)))),
        seq(nl(':'), field('type', $._term)),
      ),
      choice(
        seq(nl(':='), field('value', $._body)),
        seq(choice('←', '<-'), field('value', $._do_element)),
        field('value', alias($._alternatives_term, $.match_alternatives)),
      ),
    ),

    // `| alt`, on the line of the `let` or on its own. There the alternative
    // starts two columns after the bar.
    _do_let_alternative: $ => closed($, $._do_let_alternative_all),
    _do_let_alternative_all: $ => choice(
      seq('|', field('alternative', $._do_seq)),
      ...INDENTS.map((w) => seq(
        $[`_nl_${w}`], '|', field('alternative', choice(
          alias($[`_do_block_${plus2(w)}`], $.do_sequence),
          $._do_newline_block,
        )),
      )),
    ),

    do_have: $ => $._have_declaration,

    do_reassign: $ => choice(
      prec(1, seq(field('target', $._operand_term), $._do_assigned)),
      seq(field('target', $._operand_term), nl(':'), field('type', $._term), $._do_assigned),
    ),

    _do_assigned: $ => choice(
      seq(nl(':='), field('value', $._body)),
      seq(choice('←', '<-'), field('value', $._do_element)),
    ),

    do_unless: $ => seq('unless', field('condition', $._head), 'do', field('body', $._do_seq)),

    do_for: $ => seq(
      'for',
      sep1(seq(
        field('pattern', $._inner),
        optional(seq(nl(':'), field('pattern', $._inner))),
        'in',
        field('collection', $._head),
      ), nl(',')),
      'do',
      field('body', $._do_seq),
    ),

    do_while: $ => seq(
      'while',
      choice(
        seq(optional(seq(field('name', $._head), nl(':'))), field('condition', $._head)),
        seq('let', field('pattern', $._inner), choice(nl(':='), '←', '<-'), field('value', $._head)),
      ),
      'do',
      field('body', $._do_seq),
    ),

    do_repeat: $ => seq('repeat', field('body', $._do_seq)),

    do_try: $ => seq(
      'try',
      field('body', $._do_seq),
      repeat1(seq(optional($._glue), choice($.do_catch, $.do_finally))),
    ),

    do_catch: $ => seq(
      'catch',
      choice(
        seq(
          field('pattern', $._inner),
          optional(seq(nl(':'), field('type', $._inner))),
          nl('=>'),
          field('body', $._do_seq),
        ),
        field('body', alias($._alternatives_do, $.match_alternatives)),
      ),
    ),

    do_finally: $ => seq('finally', field('body', $._do_seq)),

    do_return: $ => choice(
      seq('return', optional(field('value', $._term))),
      prec.dynamic(-1, seq('return', $._indent, field('value', $._term))),
    ),

    do_break: _ => 'break',

    do_continue: _ => 'continue',

    do_match: $ => seq(
      $._match_head,
      field('alternatives', alias($._alternatives_do, $.match_alternatives)),
    ),

    // Quotations
    // ----------

    // Quotations may hold syntax this grammar does not know, and names for
    // tokens (`in%$tk`), so a quotation that does not parse is read as mere
    // tokens. The parser tries both from the opening token on: that token is
    // both a `_quote_*` and a `_quote_*_tokens`.
    quotation: $ => choice(
      seq($._quote, optional(choice($._inner, $._quoted_commands)), nl(')')),
      seq($._quote_term, $._inner, nl(')')),
      seq($._quote_tactic, $._tactic_seq, nl(')')),
      seq($._quote_do, $._do_seq, nl(')')),
      seq($._quote_command, $._quoted_commands, nl(')')),
      seq(choice(...QUOTES.map((name) => $[`_quote${name}_tokens`])), optional($._glue), repeat($._token_soup), nl(')')),
      seq(
        alias(token(new RegExp(`\`\\(${IDENT}\\|`, 'u')), $.quotation_category),
        repeat($._token_soup), nl(')'),
      ),
    ),

    ...Object.fromEntries(QUOTES.flatMap((name) => ['', '_tokens'].map((suffix) => [
      `_quote${name}${suffix}`, $ => prec.dynamic(suffix ? -20 : 0, name
        ? alias($[`_quote_open${name}`], $.quotation_category)
        : choice('`(', '``(')),
    ]))),
    _quote_open_term: _ => token(prec(1, /`\(term\|/)),
    _quote_open_tactic: _ => token(prec(1, /`\((tactic|tacticSeq|conv|convSeq)\|/)),
    _quote_open_do: _ => token(prec(1, /`\((doElem|doSeq)\|/)),
    _quote_open_command: _ => token(prec(1, /`\(command\|/)),

    _quoted_commands: $ => seq(
      optional($._glue),
      choice($._known_command, $.in_command),
      repeat(seq($._glue, choice($._known_command, $.in_command))),
      optional($._glue),
    ),

    // The text of a quotation whose syntax category this grammar does not
    // know.
    _token_soup: $ => choice(
      $._any_name,
      $.number,
      $.scientific,
      $.char,
      $.interpolated_string,
      $.quotation,
      $.string,
      $.name_literal,
      $.term_macro,
      $.synthetic_hole,
      alias($.hash_keyword, $.identifier),
      $.antiquotation,
      alias(choice($._soup_symbol, $._op_add, '`', '``', ...TERM_SYMBOLS.map(nl)), $.operator),
      alias(choice(...TACTIC_WORDS, ...MODIFIERS, ...MESSAGES, ...MESSAGES_AT, ...CONTEXTUAL_WORDS, ...RUN_COMMANDS), $.identifier),
      seq($._trace, repeat($._token_soup), nl(']')),
      seq('(', repeat($._token_soup), nl(')')),
      seq(choice(...LIST_OPENERS, '@['), repeat($._token_soup), nl(']')),
      seq('{', repeat($._token_soup), nl('}')),
      seq('⟨', repeat($._token_soup), nl('⟩')),
    ),

    _soup_symbol: _ => token(prec(-2, /[^\s()\[\]{}⟨⟩"`$A-Za-z0-9_]/)),

    antiquotation: $ => choice(
      token(seq(
        /\$+/,
        new RegExp(IDENT, 'u'),
        optional(seq(':', /[a-zA-Z_][a-zA-Z0-9_.]*/)),
        optional(choice('*', '?', ',*', ',+', ',*,?', ';*')),
      )),
      seq(
        '$(', $._inner, nl(')'),
        optional(token.immediate(seq(':', /[a-zA-Z_][a-zA-Z0-9_.]*/))),
      ),
      seq(
        '$[',
        repeat($._token_soup),
        nl(']'),
        optional(token.immediate(choice('*', '?', ',*', ',+', ',*,?', ';*'))),
      ),
    ),

    // Literals and names
    // ------------------

    // A name where keywords are names too.
    _any_name: $ => choice($.identifier, alias(choice(...RESERVED), $.identifier)),

    identifier: _ => token(new RegExp(IDENT, 'u')),

    name_literal: _ => token(new RegExp(`\`\`?${IDENT}`, 'u')),

    // ``` ``$x ```
    _quoted_name: $ => seq(choice('`', '``'), $.antiquotation),

    number: _ => token(choice(
      /[0-9][0-9_]*/,
      /0[xX][0-9a-fA-F_]+/,
      /0[bB][01_]+/,
      /0[oO][0-7_]+/,
    )),

    scientific: _ => token(choice(
      /[0-9]+\.[0-9]+([eE][+-]?[0-9]+)?/,
      /[0-9]+[eE][+-]?[0-9]+/,
    )),

    char: _ => token(/'([^'\\\r\n]|\\[\\"'nrt0]|\\x[0-9a-fA-F]{2}|\\u[0-9a-fA-F]{4})'/),

    string: $ => seq(
      '"',
      repeat(choice($._string_content, $.escape_sequence)),
      token.immediate('"'),
    ),

    interpolated_string: $ => seq(
      alias(token(/[a-z]+!"/), '"'),
      repeat(choice($._interpolated_content, $.escape_sequence, $.interpolation)),
      token.immediate('"'),
    ),

    interpolation: $ => seq(token.immediate('{'), $._inner, nl('}')),

    _string_content: _ => token.immediate(prec(3, /[^"\\]+/)),

    _interpolated_content: _ => token.immediate(prec(3, /[^"\\{]+/)),

    escape_sequence: _ => token.immediate(prec(3, choice(
      /\\[\\"'nrt{}0]/,
      /\\x[0-9a-fA-F]{2}/,
      /\\u[0-9a-fA-F]{4}/,
      // A string gap: a backslash at the end of a line skips the line break
      // and the indentation after it.
      /\\\r?\n[ \t]*/,
    ))),

    raw_string: _ => token(choice(
      /r"[^"]*"/,
      /r#"([^"]|"[^#])*"#/,
      /r##"([^"]|"[^#]|"#[^#])*"##/,
    )),
  },
});
