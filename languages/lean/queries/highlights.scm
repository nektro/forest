; Highlights for Lean 4.
;
; When several patterns capture the same node, the last one wins, so general
; patterns come first and more specific ones after them.

; Punctuation and operators
; -------------------------

["(" ")" "[" "]" "{" "}" "⟨" "⟩" "⦃" "⦄" "‹" "›" "#[" "#v[" ".{"] @punctuation.bracket

["," ":" ";"] @punctuation.delimiter

(operator) @operator
(unary_expression operator: _ @operator)

["=>" "↦" "←" "<-" ":=" "|>." "<;>" "|" "@" "↑" "⇑" "↥" "↓"] @operator

(range ["...*" "*..." "*...=" "*...<" "*...*"] @operator)

; Names
; -----

(identifier) @variable

; Names that look like types or namespaces: `Nat`, `Std.HashMap`.
((identifier) @type
  (#match? @type "^([A-Z][^.]*\\.)*[A-Z][^.]*$"))

(application
  function: (identifier) @function.call)

; `List α`
((application
  function: (identifier) @type)
  (#match? @type "^([A-Z][^.]*\\.)*[A-Z][^.]*$"))

(application
  function: (projection
    field: (field_identifier) @function.method.call))

(pipe_projection
  field: (identifier) @function.method.call)

(pipe_projection
  field: (application
    function: (identifier) @function.method.call))

(projection
  field: (field_identifier) @property)

(field_index) @number

; `.some`, `.node l x r`
(dot_identifier) @constructor

(field_assignment
  name: (identifier) @property)

(named_argument
  name: (identifier) @variable.parameter)

(option
  name: (identifier) @variable.parameter)

(match_discriminant
  name: (identifier) @variable.parameter)

; Definitions
; -----------

(definition name: (identifier) @function)
(theorem name: (identifier) @function)
(abbrev name: (identifier) @function)
(opaque name: (identifier) @function)
(axiom name: (identifier) @function)
(instance name: (identifier) @function)
(initialize name: (identifier) @function)
(where_declaration name: (identifier) @function)

(inductive name: (identifier) @type.definition)
(structure name: (identifier) @type.definition)
(constructor name: (identifier) @constructor)
(structure_constructor name: (identifier) @constructor)
(structure_field name: (identifier) @property)
(structure projection: (identifier) @property)

; Parameters
; ----------

(explicit_binder (identifier) @variable.parameter)
(implicit_binder (identifier) @variable.parameter)
(strict_implicit_binder (identifier) @variable.parameter)
(instance_binder name: (identifier) @variable.parameter)
(fun parameter: (identifier) @variable.parameter)
(quantifier (identifier) @variable.parameter)

; A binder's type is not one of its names.
(explicit_binder type: (identifier) @variable)
(implicit_binder type: (identifier) @variable)
(strict_implicit_binder type: (identifier) @variable)
(quantifier type: (identifier) @variable)
(quantifier domain: (identifier) @variable)
(quantifier body: (identifier) @variable)

((explicit_binder type: (identifier) @type)
  (#match? @type "^([A-Z][^.]*\\.)*[A-Z][^.]*$"))
((implicit_binder type: (identifier) @type)
  (#match? @type "^([A-Z][^.]*\\.)*[A-Z][^.]*$"))
((strict_implicit_binder type: (identifier) @type)
  (#match? @type "^([A-Z][^.]*\\.)*[A-Z][^.]*$"))
((quantifier type: (identifier) @type)
  (#match? @type "^([A-Z][^.]*\\.)*[A-Z][^.]*$"))

(universe (identifier) @type)
(universe_parameters (identifier) @type)

; Commands
; --------

(namespace name: (identifier) @module)
(section name: (identifier) @module)
(end name: (identifier) @module)
(import module: (identifier) @module)
(open (identifier) @module)
(export (identifier) @module)

(attribute_instance name: (identifier) @attribute)
(attributes ["@[" "]"] @attribute)

(set_option name: (identifier) @property)

(generic_command name: (identifier) @keyword)
(run_command command: (identifier) @keyword)
(hash_keyword) @keyword.directive

(syntax_variable name: (identifier) @variable.parameter)
(syntax_atom name: (identifier) @variable.parameter)
(syntax_group name: (identifier) @variable.parameter)
(syntax_variable category: (identifier) @type)
(syntax category: (identifier) @type)
(macro category: (identifier) @type)
(elab category: (identifier) @type)
(elab_rules category: (identifier) @type)
(declare_syntax_cat name: (identifier) @type)

; Tactics
; -------

(tactic name: (identifier) @function.macro)
; `intro x y` names x and y; it does not call x.
((tactic
  name: (identifier) @_name
  (application function: (identifier) @variable))
  (#any-of? @_name "intro" "intros" "rintro" "rename_i" "ext" "funext"))

(tactic_combinator name: (identifier) @keyword)
(tactic_first name: (identifier) @keyword)
(keyword) @keyword
(goal) @operator
(star) @operator
(bullet ["·" "."] @punctuation.special)

; Literals
; --------

[
  (number)
  (scientific)
] @number

(char) @character

[
  (string)
  (raw_string)
  (interpolated_string)
] @string

(escape_sequence) @string.escape
(interpolation ["{" "}"] @punctuation.special)

; `` `foo ``
(name_literal) @string.special.symbol

((identifier) @boolean
  (#any-of? @boolean "true" "false"))

(sort) @type.builtin

[
  (hole)
  (synthetic_hole)
  (cdot)
] @variable.builtin

(constant) @constant.builtin

; `sorry` leaves a proof out.
((identifier) @keyword.exception
  (#eq? @keyword.exception "sorry"))
((tactic name: (identifier) @keyword.exception)
  (#eq? @keyword.exception "sorry"))

; Quotations
; ----------

(quotation ["`(" "``(" ")"] @punctuation.special)
(quotation_category) @punctuation.special
(antiquotation) @string.special
(term_macro) @function.macro

; Comments
; --------

[
  (comment)
  (block_comment)
  (shebang)
] @comment

[
  (doc_comment)
  (module_doc)
] @comment.documentation

; Keywords
; --------

[
  "def" "theorem" "lemma" "abbrev" "example" "instance" "opaque" "axiom"
  "fun" "λ" "macro" "macro_rules" "elab" "elab_rules"
] @keyword.function

[
  "inductive" "coinductive" "structure" "class" "extends" "deriving"
] @keyword.type

[
  "namespace" "section" "end" "variable" "universe" "mutual" "set_option"
  "attribute" "omit" "include" "seal" "unseal" "hiding" "renaming"
  "notation" "notation3" "infix" "infixl" "infixr" "prefix" "postfix"
  "syntax" "declare_syntax_cat" "initialize" "builtin_initialize"
  "termination_by" "termination_by?" "decreasing_by" "partial_fixpoint"
  "inductive_fixpoint" "coinductive_fixpoint" "monotonicity"
  "structural" "leading_parser" "trailing_parser"
  "let" "letI" "let_fun" "let_expr" "have" "haveI" "suffices" "show" "from"
  "by" "do" "do←" "calc" "nomatch" "in" "where" "with" "mut" "rec"
] @keyword

(nofun) @keyword

["import" "open" "export" "all" (prelude) (module_header)] @keyword.import

(modifier) @keyword.modifier
(open ["scoped" "private"] @keyword.modifier)
(private_term "private" @keyword.modifier)
(unsafe_term "unsafe" @keyword.modifier)

["if" "bif" "then" "else" "match" "match_expr" "unless"] @keyword.conditional

[
  "for" "while" "repeat"
  (do_break)
  (do_continue)
] @keyword.repeat

(do_for "in" @keyword.repeat)

"return" @keyword.return

["try" "catch" "finally"] @keyword.exception

["assert!" "debug_assert!" "dbg_trace"] @keyword.debug

"matches" @keyword.operator

(quantifier quantifier: _ @keyword.operator)
