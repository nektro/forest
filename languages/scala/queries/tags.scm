; Definitions
; -----------

(package_clause
  name: (package_identifier) @name) @definition.module

(class_definition
  name: (identifier) @name) @definition.class

(trait_definition
  name: (identifier) @name) @definition.interface

(enum_definition
  name: (identifier) @name) @definition.enum

(object_definition
  name: (identifier) @name) @definition.class

(package_object
  name: (identifier) @name) @definition.module

(type_definition
  name: (identifier) @name) @definition.type

(enum_case
  name: (identifier) @name) @definition.constant

(compilation_unit
  (function_definition
    name: (_) @name) @definition.function)

(template_body
  [
    (function_definition
      name: (_) @name)
    (function_declaration
      name: (_) @name)
  ] @definition.method)

(extension_definition
  body: (function_definition
    name: (_) @name) @definition.method)

(compilation_unit
  [
    (val_definition
      pattern: (identifier) @name)
    (var_definition
      pattern: (identifier) @name)
  ] @definition.variable)

(template_body
  [
    (val_definition
      pattern: (identifier) @name)
    (val_declaration
      pattern: (identifier) @name)
    (var_definition
      pattern: (identifier) @name)
    (var_declaration
      pattern: (identifier) @name)
  ] @definition.field)

(class_parameter
  [
    "val"
    "var"
  ]
  name: (identifier) @name) @definition.field

(given_definition
  name: (_) @name) @definition.variable

; References
; ----------

(call_expression
  function: (identifier) @name) @reference.call

(call_expression
  function: (field_expression
    field: (identifier) @name)) @reference.call

(infix_expression
  operator: (identifier) @name) @reference.call

(extends_clause
  type: (type_identifier) @name) @reference.implementation

(extends_clause
  type: (generic_type
    type: (type_identifier) @name)) @reference.implementation

(instance_expression
  type: (type_identifier) @name) @reference.class

(instance_expression
  type: (generic_type
    type: (type_identifier) @name)) @reference.class
