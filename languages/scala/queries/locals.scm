; Scopes
; ------

[
  (compilation_unit)
  (block)
  (indented_block)
  (template_body)
  (class_definition)
  (trait_definition)
  (enum_definition)
  (function_definition)
  (extension_definition)
  (lambda_expression)
  (for_expression)
  (case_clause)
] @local.scope

; Definitions
; -----------

(val_definition
  pattern: (identifier) @local.definition.var)

(var_definition
  pattern: (identifier) @local.definition.var)

(generator
  pattern: (identifier) @local.definition.var)

(enumerator_binding
  pattern: (identifier) @local.definition.var)

(function_definition
  name: (identifier) @local.definition.function)

(parameter
  name: (identifier) @local.definition.parameter)

(class_parameter
  name: (identifier) @local.definition.parameter)

(binding
  name: (identifier) @local.definition.parameter)

(lambda_expression
  parameters: (identifier) @local.definition.parameter)

(type_parameter
  name: (identifier) @local.definition.type)

; A name in a pattern is a variable if it starts with a lower-case letter.
((case_clause
  pattern: (identifier) @local.definition.var)
  (#match? @local.definition.var "^[a-z_]"))

((case_class_pattern
  pattern: (identifier) @local.definition.var)
  (#match? @local.definition.var "^[a-z_]"))

((tuple_pattern
  (identifier) @local.definition.var)
  (#match? @local.definition.var "^[a-z_]"))

(typed_pattern
  pattern: (identifier) @local.definition.var)

(capture_pattern
  name: (identifier) @local.definition.var)

; References
; ----------

(identifier) @local.reference

(type_identifier) @local.reference
