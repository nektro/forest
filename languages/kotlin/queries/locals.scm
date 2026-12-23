; Scopes
; ------

[
  (source_file)
  (block)
  (class_body)
  (class_declaration)
  (function_declaration)
  (secondary_constructor)
  (anonymous_function)
  (lambda_literal)
  (getter)
  (setter)
  (for_statement)
  (when_expression)
  (catch_block)
] @local.scope

; Definitions
; -----------

(property_declaration
  name: (identifier) @local.definition.var)

(variable_declaration
  name: (identifier) @local.definition.var)

(for_statement
  name: (identifier) @local.definition.var)

(when_subject
  name: (identifier) @local.definition.var)

(catch_block
  name: (identifier) @local.definition.var)

(function_declaration
  name: (identifier) @local.definition.function)

(parameter
  name: (identifier) @local.definition.parameter)

(class_parameter
  name: (identifier) @local.definition.parameter)

(type_parameter
  name: (type_identifier) @local.definition.type)

; References
; ----------

(identifier) @local.reference

(type_identifier) @local.reference
