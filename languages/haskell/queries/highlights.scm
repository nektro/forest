; Highlights for Haskell.
;
; When several patterns capture the same node, the last one wins, so general
; patterns come first and more specific ones after them.

; Names
; -----

(variable) @variable
(constructor) @constructor
(name) @type
(module) @module
(wildcard) @variable.builtin
(implicit_variable) @variable.parameter
(label) @string.special.symbol

; Literals and comments
; ---------------------

[(integer) (float)] @number
(char) @character
(string) @string
(escape_sequence) @string.escape
(quasiquote) @string.special

((constructor) @boolean
  (#any-of? @boolean "True" "False"))

(comment) @comment
(haddock) @comment.documentation
[(pragma) (cpp) (shebang)] @keyword.directive

; Punctuation and operators
; -------------------------

["(" ")" "[" "]" "{" "}" "(#" "#)"] @punctuation.bracket
["," ";"] @punctuation.delimiter

[(operator) (constructor_operator) (qualified_operator)] @operator
(infix_name "`" @operator)
(infix_name (variable) @operator)
(infix_name (constructor) @operator)
(infix_name (qualified name: (_) @operator))
(prefix_operator) @operator
["=" "|" "->" "<-" "=>" "::" ".." "@" "\\"] @operator
(negation "-" @operator)
(star) @type.builtin
(forall_type "." @punctuation.delimiter)

["[|" "[||" "[e|" "[p|" "[t|" "[d|" "|]" "||]"] @punctuation.special

; Keywords
; --------

["import" "qualified" "as" "hiding" "safe" "module" "splice" "quote"] @keyword.import
["data" "newtype" "type" "class" "instance" "family" "deriving" "role"
 "stock" "anyclass" "via" "pattern" "default"] @keyword.type
["if" "then" "else" "case" "cases" "of"] @keyword.conditional
["where" "let" "in" "do" "mdo" "rec" "proc" "foreign" "export"
 "unsafe" "interruptible" "infix" "infixl" "infixr"] @keyword
["forall" "∀"] @keyword
(role) @keyword.modifier

; Built in by convention
; ----------------------

((variable) @function.builtin
  (#any-of? @function.builtin "error" "errorWithoutStackTrace" "undefined" "seq"))

((name) @type.builtin
  (#any-of? @type.builtin
    "Bool" "Char" "Double" "Float" "Int" "Integer" "Word" "String" "IO"
    "Maybe" "Either" "Ordering" "Type" "Constraint"))

((variable) @boolean
  (#eq? @boolean "otherwise"))

; Types
; -----

; `a` in `Maybe a`
(type_apply constructor: (variable) @variable.parameter)
(type_apply argument: (variable) @variable.parameter)
(function_type (variable) @variable.parameter)
(forall_type (variable) @variable.parameter)
(kind_annotation type: (variable) @variable.parameter)
(role_annotation type: (_) @type)

(type_synonym name: (name) @type.definition)
(type_synonym name: (type_apply constructor: (name) @type.definition))
(kind_signature name: (name) @type.definition)
(data_type head: (name) @type.definition)
(data_type head: (type_apply constructor: (name) @type.definition))
(newtype head: (name) @type.definition)
(newtype head: (type_apply constructor: (name) @type.definition))
(type_family head: (name) @type.definition)
(type_family head: (type_apply constructor: (name) @type.definition))
(class head: (name) @type.definition)
(class head: (type_apply constructor: (name) @type.definition))
(class head: (constrained_type type: (type_apply constructor: (name) @type.definition)))

(data_constructor (name) @constructor)
(data_constructor (type_apply constructor: (name) @constructor))
(data_constructor (constrained_type type: (type_apply constructor: (name) @constructor)))
(data_constructor (forall_type type: (type_apply constructor: (name) @constructor)))
(data_constructor (forall_type
  type: (constrained_type type: (type_apply constructor: (name) @constructor))))
(field name: (variable) @property)

; Functions
; ---------

(apply function: (variable) @function.call)
(apply function: (qualified name: (variable) @function.call))

; `f $ x`, `f <$> x`. An operator may hold the white space around it.
((infix
  left: (variable) @function.call
  operator: (operator) @_operator)
  (#match? @_operator "^\\s*(\\$!?|<\\$!?>|\\.)\\s*$"))

(signature name: (variable) @function)
(equation left: (variable) @function)
(equation left: (apply function: (variable) @function))
(equation left: (infix operator: (infix_name (variable) @function)))
(equation left: (apply
  function: (parenthesized_expression (infix operator: (infix_name (variable) @function)))))
(pattern_synonym left: (constructor) @constructor)
(pattern_synonym left: (apply function: (constructor) @constructor))
(splice (variable) @function.macro)

; Parameters
; ----------

(equation left: (apply argument: (variable) @variable.parameter))
(equation left: (apply argument: (strict_pattern (variable) @variable.parameter)))
(equation left: (apply argument: (lazy_pattern (variable) @variable.parameter)))
(equation left: (infix left: (variable) @variable.parameter))
(equation left: (infix right: (variable) @variable.parameter))
(parameters (variable) @variable.parameter)
(proc parameter: (variable) @variable.parameter)
(as_pattern name: (variable) @variable.parameter)

; Fields
; ------

(field_binding name: (variable) @property)

; Modules
; -------

(export_item name: (variable) @function)
(export_members (variable) @property)
(export_members (name) @constructor)
