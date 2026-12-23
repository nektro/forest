; Highlights for Kotlin.
;
; When several patterns match a node, the last one wins, so general patterns
; come first and more specific ones after them.

; General
; -------

(identifier) @variable

(type_identifier) @type

((type_identifier) @type.builtin
  (#any-of? @type.builtin
    "Any" "Array" "Boolean" "BooleanArray" "Byte" "ByteArray" "Char" "CharArray" "Double"
    "DoubleArray" "Float" "FloatArray" "Int" "IntArray" "Long" "LongArray" "Nothing" "Number"
    "Short" "ShortArray" "String" "UByte" "UInt" "ULong" "UShort" "Unit"))

; Only the compiler knows what a name in an expression is; by convention,
; capitalised ones are types and objects, or constants.
((identifier) @type
  (#match? @type "^[A-Z]"))

((identifier) @constant
  (#match? @constant "^[A-Z][A-Z0-9_]+$"))

; Literals
; --------

(integer_literal) @number

(float_literal) @number.float

(boolean_literal) @boolean

(null_literal) @constant.builtin

(character_literal) @character

[
  (string_literal)
  (multiline_string_literal)
] @string

(escape_sequence) @string.escape

(interpolated_identifier) @variable

(interpolation
  [
    "${"
    "}"
  ] @punctuation.special)

[
  (line_comment)
  (block_comment)
  ; Mostly a comment, and then an operator.
  (commented_token)
] @comment

((block_comment) @comment.documentation
  (#match? @comment.documentation "^/[*][*][^*/]"))

(shebang) @keyword.directive

; Packages and imports
; --------------------

(package_header
  name: (qualified_identifier
    (identifier) @module))

(import
  name: (qualified_identifier
    (identifier) @module))

((import
  name: (qualified_identifier
    (identifier) @type))
  (#match? @type "^[A-Z]"))

((import
  alias: (identifier) @type)
  (#match? @type "^[A-Z]"))

(wildcard_import) @operator

; Definitions
; -----------

(class_declaration
  name: (type_identifier) @type.definition)

(object_declaration
  name: (type_identifier) @type.definition)

(companion_object
  name: (type_identifier) @type.definition)

(type_alias
  name: (type_identifier) @type.definition)

(enum_entry
  name: (identifier) @constant)

(function_declaration
  name: (identifier) @function)

(property_declaration
  name: (identifier) @variable)

(class_body
  (property_declaration
    name: (identifier) @property))

((property_declaration
  (modifiers
    (modifier) @_const)
  name: (identifier) @constant)
  (#eq? @_const "const"))

(parameter
  name: (identifier) @variable.parameter)

(class_parameter
  name: (identifier) @variable.parameter)

; `val` or `var` makes it a property as well.
(class_parameter
  [
    "val"
    "var"
  ]
  name: (identifier) @property)

(lambda_parameters
  (variable_declaration
    name: (identifier) @variable.parameter))

(lambda_parameters
  (multi_variable_declaration
    (variable_declaration
      name: (identifier) @variable.parameter)))

; Expressions
; -----------

(navigation_expression
  name: (identifier) @property)

((navigation_expression
  name: (identifier) @type)
  (#match? @type "^[A-Z]"))

((navigation_expression
  name: (identifier) @constant)
  (#match? @constant "^[A-Z][A-Z0-9_]+$"))

(call_expression
  function: (identifier) @function.call)

(call_expression
  function: (navigation_expression
    name: (identifier) @function.method.call))

((call_expression
  function: (identifier) @constructor)
  (#match? @constructor "^[A-Z]"))

((call_expression
  function: (navigation_expression
    name: (identifier) @constructor))
  (#match? @constructor "^[A-Z]"))

(infix_expression
  function: (identifier) @function.call)

(callable_reference
  name: (identifier) @function)

((callable_reference
  name: (identifier) @keyword)
  (#eq? @keyword "class"))

; `val (a = b) = c`
(variable_declaration
  property: (identifier) @property)

(value_argument
  name: (identifier) @variable.parameter)

; The implicit parameter of a lambda, and the value behind a property.
((identifier) @variable.builtin
  (#eq? @variable.builtin "it"))

((getter
  body: (identifier) @variable.builtin)
  (#eq? @variable.builtin "field"))

((getter
  body: (_
    (identifier) @variable.builtin))
  (#eq? @variable.builtin "field"))

((setter
  body: (block
    (assignment
      left: (identifier) @variable.builtin)))
  (#eq? @variable.builtin "field"))

(label) @label

; Annotations
; -----------

(annotation
  "@" @attribute)

(file_annotation
  "@" @attribute)

(annotation
  (user_type
    (type_identifier) @attribute))

(annotation
  (constructor_invocation
    type: (user_type
      (type_identifier) @attribute)))

(file_annotation
  (user_type
    (type_identifier) @attribute))

(file_annotation
  (constructor_invocation
    type: (user_type
      (type_identifier) @attribute)))

[
  (use_site_target)
  "file"
] @attribute

; Keywords
; --------

[
  "as"
  "as?"
  "by"
  "companion"
  "constructor"
  "context"
  "get"
  "in"
  "!in"
  "init"
  "is"
  "!is"
  "set"
  "val"
  "var"
  "where"
] @keyword

[
  "class"
  "interface"
  "object"
  "typealias"
] @keyword.type

"fun" @keyword.function

[
  "import"
  "package"
] @keyword.import

(backing_field
  "field" @keyword)

(import
  "as" @keyword.import)

[
  "else"
  "if"
  "when"
] @keyword.conditional

[
  "break"
  "break@"
  "continue"
  "continue@"
  "do"
  "for"
  "while"
] @keyword.repeat

(for_statement
  "in" @keyword.repeat)

[
  "return"
  "return@"
] @keyword.return

[
  "catch"
  "finally"
  "throw"
  "try"
] @keyword.exception

(modifier) @keyword.modifier

((modifier) @keyword.coroutine
  (#eq? @keyword.coroutine "suspend"))

[
  "this"
  "this@"
  "super"
  "super@"
] @variable.builtin

; Operators and punctuation
; -------------------------

[
  "="
  "+="
  "-="
  "*="
  "/="
  "%="
  "||"
  "&&"
  "=="
  "!="
  "==="
  "!=="
  "<"
  "<="
  ">"
  ">="
  "+"
  "-"
  "*"
  "/"
  "%"
  "++"
  "--"
  "!"
  "!!"
  "?"
  "?:"
  "&"
  "|"
  ".."
  "..<"
  "->"
  (star_projection)
] @operator

[
  "("
  ")"
  "["
  "]"
  "{"
  "}"
] @punctuation.bracket

(type_arguments
  [
    "<"
    ">"
  ] @punctuation.bracket)

(type_parameters
  [
    "<"
    ">"
  ] @punctuation.bracket)

(super_expression
  [
    "<"
    ">"
  ] @punctuation.bracket)

(interpolation
  "}" @punctuation.special)

[
  ","
  "."
  "?."
  ":"
  "::"
  "?::"
  ";"
] @punctuation.delimiter
