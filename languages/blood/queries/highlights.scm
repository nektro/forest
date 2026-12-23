; Highlights for Blood.
;
; When several patterns match a node, the last one wins, so general patterns
; come first and more specific ones after them.

; General
; -------

(identifier) @variable

; Types, variants and namespaces of types are capitalised.
((identifier) @type
  (#match? @type "^[A-Z]"))

((identifier) @constant
  (#match? @constant "^[A-Z][A-Z0-9_]+$"))

(self) @variable.builtin

(self_type) @type.builtin

(wildcard) @variable

[
  (string)
  (raw_string)
  (byte_string)
  (c_string)
] @string

(character) @character

(escape_sequence) @string.escape

(interpolation
  [
    "$"
    "${"
    "}"
  ] @punctuation.special)

(number) @number

(boolean) @boolean

[
  (comment)
  (shebang)
] @comment

(doc_comment) @comment.documentation

; Types
; -----

(scoped_identifier
  path: (identifier) @module
  (#match? @module "^[a-z_]"))

(scoped_identifier
  path: (scoped_identifier
    name: (identifier) @module)
  (#match? @module "^[a-z_]"))

(namespace
  name: (identifier) @module)

(namespace
  name: (scoped_identifier
    name: (identifier) @module))

(type
  name: (identifier) @type)

(type
  name: (scoped_identifier
    name: (identifier) @type))

((type
  name: (identifier) @type.builtin)
  (#any-of? @type.builtin
    "bool" "str" "u8" "u16" "u32" "u64" "i8" "i16" "i32" "i64" "f32" "f64"))

(type_parameter
  name: (identifier) @type)

(inferred_type) @type

; Definitions
; -----------

(function
  name: (identifier) @function)

(function
  name: (scoped_identifier
    name: (identifier) @function))

(constant
  name: (identifier) @constant)

(constant
  name: (scoped_identifier
    name: (identifier) @constant))

(struct
  name: (identifier) @type.definition)

(struct
  name: (scoped_identifier
    name: (identifier) @type.definition))

(enum
  name: (identifier) @type.definition)

(enum
  name: (scoped_identifier
    name: (identifier) @type.definition))

(type_alias
  name: (identifier) @type.definition)

(type_alias
  name: (scoped_identifier
    name: (identifier) @type.definition))

(trait
  name: (identifier) @type.definition)

(trait
  name: (scoped_identifier
    name: (identifier) @type.definition))

(service
  name: (identifier) @type.definition)

(service
  name: (scoped_identifier
    name: (identifier) @type.definition))

(layer
  name: (identifier) @type.definition)

(layer
  name: (scoped_identifier
    name: (identifier) @type.definition))

(bundle
  name: (identifier) @type.definition)

(bundle
  name: (scoped_identifier
    name: (identifier) @type.definition))

(variant
  name: (identifier) @constructor)

(field
  name: (identifier) @property)

(parameter
  name: (identifier) @variable.parameter)

(closure_parameter
  name: (identifier) @variable.parameter)

; `from` names the parameters a result borrows from.
(from_clause
  (identifier) @variable.parameter)

(attribute
  "@" @attribute
  name: (identifier) @attribute)

(attribute
  name: (scoped_identifier) @attribute)

(pin) @attribute

; Expressions and patterns
; ------------------------

(member_expression
  member: (identifier) @property)

((member_expression
  member: (identifier) @constructor)
  (#match? @constructor "^[A-Z]"))

(member_expression
  member: (number) @property)

(call_expression
  function: (identifier) @function.call)

(call_expression
  function: (member_expression
    member: (identifier) @function.method.call))

(call_expression
  function: (generic_expression
    value: (identifier) @function.call))

(call_expression
  function: (generic_expression
    value: (member_expression
      member: (identifier) @function.method.call)))

; `Option.Some(x)`
((call_expression
  function: (member_expression
    member: (identifier) @constructor))
  (#match? @constructor "^[A-Z]"))

(struct_expression
  type: (identifier) @constructor)

(struct_expression
  type: (member_expression
    member: (identifier) @constructor))

(struct_expression
  type: (generic_expression
    value: (identifier) @constructor))

(struct_expression
  type: (generic_expression
    value: (member_expression
      member: (identifier) @constructor)))

(implicit_variant
  name: (identifier) @constructor)

(field_initializer
  name: (identifier) @property)

(argument
  label: (identifier) @label)

(tagged_string
  tag: (identifier) @function.call)

(struct_pattern
  name: (identifier) @constructor)

(struct_pattern
  name: (scoped_identifier
    name: (identifier) @constructor))

(variant_pattern
  name: (identifier) @constructor)

(variant_pattern
  name: (scoped_identifier
    name: (identifier) @constructor))

; `Option.None`
(match_arm
  pattern: (scoped_identifier
    name: (identifier) @constructor))

(is_expression
  pattern: (scoped_identifier
    name: (identifier) @constructor))

(or_pattern
  (scoped_identifier
    name: (identifier) @constructor))

(field_pattern
  name: (identifier) @property)

; `{ width }` is a variable as well.
(field_pattern
  name: (identifier) @variable
  !pattern)

(splice
  "$" @punctuation.special)

(hole_name) @variable.builtin

; Keywords
; --------

[
  "default"
  "defer"
  "dyn"
  "ensures"
  "errdefer"
  "fails"
  "from"
  "impl"
  "is"
  "let"
  "move"
  "mut"
  "needs"
  "prop"
  "provide"
  "quote"
  "requires"
  "test"
  "view"
  "where"
] @keyword

[
  "bundle"
  "enum"
  "layer"
  "service"
  "struct"
  "trait"
  "type"
] @keyword.type

[
  "const"
  "extern"
  "linear"
  "shareable"
  (visibility)
] @keyword.modifier

"fn" @keyword.function

"namespace" @keyword.import

[
  "else"
  "if"
  "match"
] @keyword.conditional

[
  "break"
  "continue"
  "for"
  "in"
  "loop"
  "while"
] @keyword.repeat

"return" @keyword.return

[
  "all"
  "fork"
  "race"
  "race_ok"
  "scope"
] @keyword.coroutine

[
  "assert"
  "catch"
  "fail"
  "try"
] @keyword.exception

; Operators and punctuation
; -------------------------

[
  "="
  "+="
  "-="
  "*="
  "/="
  "%="
  "&="
  "|="
  "^="
  "<<="
  ">>="
  "->"
  "=>"
  "||"
  "&&"
  "=="
  "!="
  "<"
  "<="
  ">"
  ">="
  "|"
  "^"
  "&"
  "<<"
  ">>"
  "+"
  "-"
  "*"
  "/"
  "%"
  "!"
  "~"
  "?"
  "??"
  ".."
  "..="
  "..."
  (forward)
  (pass_on)
  (rest_pattern)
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

(closure_parameters
  [
    "|"
    "||"
  ] @punctuation.bracket)

(interpolation
  "}" @punctuation.special)

[
  ","
  "."
  ":"
  "::"
  ";"
] @punctuation.delimiter
