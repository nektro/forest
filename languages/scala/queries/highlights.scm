; Highlights for Scala.
;
; When several patterns match a node, the last one wins, so general patterns
; come first and more specific ones after them.

; General
; -------

(identifier) @variable

(type_identifier) @type

((type_identifier) @type.builtin
  (#any-of? @type.builtin
    "Any" "AnyKind" "AnyRef" "AnyVal" "Array" "Boolean" "Byte" "Char" "Double" "Float" "Int"
    "Long" "Matchable" "Nothing" "Null" "Short" "String" "Unit"))

(operator_identifier) @operator

; Only the compiler knows what a name in an expression is; by convention,
; capitalised ones are types, objects or constants.
((identifier) @type
  (#match? @type "^[A-Z]"))

((identifier) @constant
  (#match? @constant "^[A-Z][A-Z0-9_]+$"))

; Literals
; --------

(integer_literal) @number

(floating_point_literal) @number.float

(boolean_literal) @boolean

(null_literal) @constant.builtin

(character_literal) @character

(symbol_literal) @string.special.symbol

(unit) @constant.builtin

[
  (string)
  (interpolated_string)
] @string

(interpolated_string_expression
  interpolator: (identifier) @function.call)

(escape_sequence) @string.escape

(interpolation
  [
    "$"
    "${"
    "}"
  ] @punctuation.special)

[
  (comment)
  (block_comment)
] @comment

((block_comment) @comment.documentation
  (#match? @comment.documentation "^\\s*/[*][*][^*/]"))

(shebang) @keyword.directive

; Packages and imports
; --------------------

(package_identifier
  (identifier) @module)

(package_object
  name: (identifier) @module)

(import_declaration
  path: (identifier) @module)

((import_declaration
  path: (identifier) @type)
  (#match? @type "^[A-Z]"))

(export_declaration
  path: (identifier) @module)

((export_declaration
  path: (identifier) @type)
  (#match? @type "^[A-Z]"))

(stable_identifier
  (identifier) @module)

((stable_identifier
  (identifier) @type)
  (#match? @type "^[A-Z]"))

(stable_type_identifier
  .
  (identifier) @module)

((stable_type_identifier
  .
  (identifier) @type)
  (#match? @type "^[A-Z]"))

(namespace_wildcard) @operator

; Definitions
; -----------

(class_definition
  name: (identifier) @type.definition)

(trait_definition
  name: (identifier) @type.definition)

(enum_definition
  name: (identifier) @type.definition)

(object_definition
  name: (identifier) @type.definition)

(type_definition
  name: (identifier) @type.definition)

(enum_case
  name: (identifier) @constant)

; `case A(b: Int)`
(enum_case
  name: (identifier) @type.definition
  class_parameters: (class_parameters))

(function_definition
  name: (_) @function)

(function_declaration
  name: (_) @function)

(function_definition
  name: (this) @constructor)

(function_declaration
  name: (this) @constructor)

(template_body
  (function_definition
    name: (identifier) @function.method))

(template_body
  (function_declaration
    name: (identifier) @function.method))

(given_definition
  name: (_) @variable)

(val_definition
  pattern: (identifier) @variable)

(var_definition
  pattern: (identifier) @variable)

(template_body
  (val_definition
    pattern: (identifier) @property))

(template_body
  (val_declaration
    pattern: (identifier) @property))

(template_body
  (var_definition
    pattern: (identifier) @property))

(template_body
  (var_declaration
    pattern: (identifier) @property))

; A constant, by convention.
((val_definition
  pattern: (identifier) @constant)
  (#match? @constant "^[A-Z]"))

(parameter
  name: (identifier) @variable.parameter)

(class_parameter
  name: (identifier) @variable.parameter)

; `val` or `var` makes it a member as well.
(class_parameter
  [
    "val"
    "var"
  ]
  name: (identifier) @property)

(binding
  name: (identifier) @variable.parameter)

(lambda_expression
  parameters: (identifier) @variable.parameter)

(named_parameter_type
  name: (identifier) @variable.parameter)

(type_parameter
  name: (identifier) @type)

(type_parameter
  [
    "+"
    "-"
  ] @operator)

; Expressions
; -----------

(field_expression
  field: (identifier) @property)

((field_expression
  field: (identifier) @type)
  (#match? @type "^[A-Z]"))

((field_expression
  field: (identifier) @constant)
  (#match? @constant "^[A-Z][A-Z0-9_]+$"))

(call_expression
  function: (identifier) @function.call)

(call_expression
  function: (field_expression
    field: (identifier) @function.method.call))

(call_expression
  function: (generic_function
    function: (identifier) @function.call))

(call_expression
  function: (generic_function
    function: (field_expression
      field: (identifier) @function.method.call)))

((call_expression
  function: (identifier) @constructor)
  (#match? @constructor "^[A-Z]"))

((call_expression
  function: (field_expression
    field: (identifier) @constructor))
  (#match? @constructor "^[A-Z]"))

((call_expression
  function: (generic_function
    function: (identifier) @constructor))
  (#match? @constructor "^[A-Z]"))

; `a max b`
(infix_expression
  operator: (identifier) @function.method.call)

(postfix_expression
  operator: (identifier) @function.method.call)

; `f(a = b)`
(arguments
  (assignment_expression
    left: (identifier) @variable.parameter))

; Patterns
; --------

(case_class_pattern
  type: (type_identifier) @constructor)

(infix_pattern
  operator: (identifier) @constructor)

(named_pattern
  name: (identifier) @variable.parameter)

; Annotations
; -----------

(annotation
  "@" @attribute)

(annotation
  name: (type_identifier) @attribute)

(annotation
  name: (stable_type_identifier
    name: (type_identifier) @attribute))

; Keywords
; --------

[
  "as"
  "case"
  "derives"
  "end"
  "extends"
  "given"
  "implicit"
  "macro"
  "match"
  "new"
  "using"
  "val"
  "var"
  "with"
] @keyword

[
  "class"
  "enum"
  "extension"
  "object"
  "trait"
  "type"
] @keyword.type

"def" @keyword.function

[
  "export"
  "import"
  "package"
] @keyword.import

(import_declaration
  "as" @keyword.import)

(as_renamed_identifier
  "as" @keyword.import)

[
  "else"
  "if"
  "then"
] @keyword.conditional

(match_expression
  "match" @keyword.conditional)

(case_clause
  "case" @keyword.conditional)

[
  "do"
  "for"
  "while"
  "yield"
] @keyword.repeat

"return" @keyword.return

[
  "catch"
  "finally"
  "throw"
  "try"
] @keyword.exception

[
  "abstract"
  "erased"
  "final"
  "infix"
  "inline"
  "into"
  "lazy"
  "opaque"
  "open"
  "override"
  "private"
  "protected"
  "sealed"
  "tracked"
  "transparent"
  "update"
] @keyword.modifier

(modifiers
  "implicit" @keyword.modifier)

[
  "uses"
  "uses_init"
] @keyword

; The name of what ends is a keyword as well (`end if`).
(end_marker
  [
    "extension"
    "for"
    "given"
    "if"
    "match"
    "new"
    "this"
    "try"
    "val"
    "while"
  ] @keyword)

(end_marker
  name: (identifier) @variable)

((end_marker
  name: (identifier) @type)
  (#match? @type "^[A-Z]"))

[
  (this)
  (super)
] @variable.builtin

[
  (wildcard)
  (wildcard_type)
] @character.special

; Punctuation
; -----------

[
  "("
  ")"
  "["
  "]"
  "{"
  "}"
  "'{"
  "'["
] @punctuation.bracket

(splice_expression
  "${" @punctuation.special)

(interpolation
  "}" @punctuation.special)

[
  ","
  "."
  ";"
] @punctuation.delimiter

":" @punctuation.delimiter

[
  "="
  "=>"
  "?=>"
  "=>>"
  "->"
  "?->"
  "<-"
  "<:"
  ">:"
  "#"
  "@"
  "^"
] @operator

(annotation
  "@" @attribute)

(alternative_pattern
  "|" @operator)

[
  (repeat_pattern
    "*" @operator)
  (repeated_parameter_type
    "*" @operator)
  (spread_argument
    "*" @operator)
  (negative_literal
    "-" @number)
]
