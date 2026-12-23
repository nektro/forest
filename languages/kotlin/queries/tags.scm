; Definitions
; -----------

(class_declaration
  "class"
  name: (type_identifier) @name) @definition.class

(class_declaration
  "interface"
  name: (type_identifier) @name) @definition.interface

(object_declaration
  name: (type_identifier) @name) @definition.class

(companion_object
  name: (type_identifier) @name) @definition.class

(type_alias
  name: (type_identifier) @name) @definition.type

(source_file
  (function_declaration
    name: (identifier) @name) @definition.function)

(class_body
  (function_declaration
    name: (identifier) @name) @definition.method)

(source_file
  (property_declaration
    name: (identifier) @name) @definition.variable)

(class_body
  (property_declaration
    name: (identifier) @name) @definition.field)

(class_parameter
  [
    "val"
    "var"
  ]
  name: (identifier) @name) @definition.field

(enum_entry
  name: (identifier) @name) @definition.constant

; References
; ----------

(call_expression
  function: (identifier) @name) @reference.call

(call_expression
  function: (navigation_expression
    name: (identifier) @name)) @reference.call

(infix_expression
  function: (identifier) @name) @reference.call

(delegation_specifiers
  (user_type
    (type_identifier) @name)) @reference.implementation

(constructor_invocation
  type: (user_type
    (type_identifier) @name)) @reference.class
