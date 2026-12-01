; Highlights for Gleam.
;
; When several patterns match a node, the last one wins, so general patterns
; come first and more specific ones after them.

; General
; -------

(identifier) @variable

(discard) @variable

(type_identifier) @type

(type_variable) @type

(type_hole) @variable

(constructor) @constructor

(string) @string

(escape_sequence) @string.escape

(integer) @number

(float) @number.float

(comment) @comment

[
  (doc_comment)
  (module_comment)
] @comment.documentation

; Modules
; -------

(module
  (identifier) @module)

(import
  alias: (identifier) @module)

(type
  module: (identifier) @module)

(record_pattern
  module: (identifier) @module)

; `module.Constructor`. A lower-case name before `.name` is a record or a
; module, which only the type checker can tell apart.
(field_access
  record: (identifier) @module
  field: (constructor))

(unqualified_import
  name: (identifier) @function)

(unqualified_import
  alias: (identifier) @function)

(unqualified_import
  name: (type_identifier) @constructor)

(unqualified_import
  alias: (type_identifier) @constructor)

(unqualified_import
  "type"
  name: (type_identifier) @type)

(unqualified_import
  "type"
  alias: (type_identifier) @type)

; Definitions
; -----------

(function
  name: (identifier) @function)

(constant
  name: (identifier) @constant)

(type_definition
  name: (type_identifier) @type.definition)

(type_alias
  name: (type_identifier) @type.definition)

(type_parameters
  (identifier) @type)

(variant
  name: (type_identifier) @constructor)

(parameter
  name: (identifier) @variable.parameter)

(parameter
  label: (identifier) @label)

(variant_field
  label: (identifier) @label)

(attribute
  "@" @attribute
  name: (identifier) @attribute)

; Expressions and patterns
; ------------------------

(record_pattern
  name: (type_identifier) @constructor)

(field_access
  field: (identifier) @property)

(tuple_access
  index: (integer) @property)

(call
  function: (identifier) @function.call)

(call
  function: (field_access
    field: (identifier) @function.call))

(argument
  label: (identifier) @label)

(record_pattern_argument
  label: (identifier) @label)

(bit_array_option
  name: (identifier) @function.builtin)

([
  (constructor)
  (type_identifier)
] @boolean
  (#any-of? @boolean "True" "False"))

([
  (constructor)
  (type_identifier)
] @constant.builtin
  (#eq? @constant.builtin "Nil"))

; Keywords
; --------

[
  "as"
  "const"
  "let"
  "type"
  "use"
  (opaque)
  (visibility)
] @keyword

"fn" @keyword.function

"import" @keyword.import

[
  "case"
  "if"
] @keyword.conditional

[
  "assert"
  "panic"
  "todo"
] @keyword.exception

"echo" @function.builtin

; Operators and punctuation
; -------------------------

[
  "="
  "->"
  "<-"
  "||"
  "&&"
  "=="
  "!="
  "<"
  "<="
  ">"
  ">="
  "<."
  "<=."
  ">."
  ">=."
  "<>"
  "|>"
  "+"
  "-"
  "*"
  "/"
  "%"
  "+."
  "-."
  "*."
  "/."
  "!"
  "|"
  ".."
  (spread)
] @operator

[
  "("
  ")"
  "["
  "]"
  "{"
  "}"
  "#("
  "<<"
  ">>"
] @punctuation.bracket

[
  ","
  "."
  ":"
] @punctuation.delimiter

(module
  "/" @punctuation.delimiter)
