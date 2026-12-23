; Scopes
; ------

[
  (compilation_unit)
  (declaration_list)
  (block)
  (class_declaration)
  (struct_declaration)
  (record_declaration)
  (method_declaration)
  (constructor_declaration)
  (operator_declaration)
  (conversion_operator_declaration)
  (indexer_declaration)
  (accessor_declaration)
  (local_function_statement)
  (lambda_expression)
  (anonymous_method_expression)
  (for_statement)
  (foreach_statement)
  (using_statement)
  (fixed_statement)
  (catch_clause)
  (switch_section)
  (switch_expression_arm)
  (query_expression)
] @local.scope

; Definitions
; -----------

(variable_declarator
  name: (identifier) @local.definition.var)

(field_declaration
  (variable_declaration
    (variable_declarator
      name: (identifier) @local.definition.field)))

(declaration_expression
  name: (identifier) @local.definition.var)

(declaration_pattern
  name: (identifier) @local.definition.var)

(recursive_pattern
  name: (identifier) @local.definition.var)

(list_pattern
  name: (identifier) @local.definition.var)

(parenthesized_variable_designation
  (identifier) @local.definition.var)

(foreach_statement
  left: (identifier) @local.definition.var)

(catch_declaration
  name: (identifier) @local.definition.var)

(from_clause
  name: (identifier) @local.definition.var)

(let_clause
  name: (identifier) @local.definition.var)

(join_clause
  name: (identifier) @local.definition.var)

(join_clause
  into: (identifier) @local.definition.var)

(query_continuation
  name: (identifier) @local.definition.var)

(parameter
  name: (identifier) @local.definition.parameter)

(method_declaration
  name: (identifier) @local.definition.method)

(local_function_statement
  name: (identifier) @local.definition.function)

(type_parameter
  name: (_) @local.definition.type)

; References
; ----------

(identifier) @local.reference

(type_identifier) @local.reference
