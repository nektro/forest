; Scopes
; ------

[
  (source_file)
  (module_definition)
  (function_definition)
  (macro_definition)
  (struct_definition)
  (arrow_function_expression)
  (do_clause)
  (for_statement)
  (while_statement)
  (let_statement)
  (try_statement)
  (generator)
] @local.scope

; Definitions
; -----------

(function_definition
  signature: (call_expression
    function: (identifier) @local.definition.function))

(macro_definition
  signature: (call_expression
    function: (identifier) @local.definition.macro))

(assignment
  left: (identifier) @local.definition.var)

(assignment
  left: [
    (open_tuple
      (identifier) @local.definition.var)
    (tuple_expression
      (identifier) @local.definition.var)
    (typed_expression
      value: (identifier) @local.definition.var)
  ])

(assignment
  left: (call_expression
    function: (identifier) @local.definition.function))

; Parameters
(function_definition
  signature: [
    (call_expression
      arguments: (argument_list
        [
          (identifier) @local.definition.parameter
          (typed_expression
            value: (identifier) @local.definition.parameter)
          (splat_expression
            (identifier) @local.definition.parameter)
          (assignment
            left: (typed_expression
              value: (identifier) @local.definition.parameter))
        ]))
    (where_expression
      body: (call_expression
        arguments: (argument_list
          [
            (identifier) @local.definition.parameter
            (typed_expression
              value: (identifier) @local.definition.parameter)
            (splat_expression
              (identifier) @local.definition.parameter)
            (assignment
              left: (typed_expression
                value: (identifier) @local.definition.parameter))
          ])))
  ])

(arrow_function_expression
  parameters: [
    (identifier) @local.definition.parameter
    (typed_expression
      value: (identifier) @local.definition.parameter)
    (tuple_expression
      [
        (identifier) @local.definition.parameter
        (typed_expression
          value: (identifier) @local.definition.parameter)
      ])
  ])

(do_parameters
  (identifier) @local.definition.parameter)

(for_binding
  left: [
    (identifier) @local.definition.var
    (tuple_expression
      (identifier) @local.definition.var)
  ])

(let_bindings
  (identifier) @local.definition.var)

(catch_clause
  exception: (identifier) @local.definition.var)

(struct_definition
  name: (identifier) @local.definition.type)

(import_alias
  (import_path)
  (identifier) @local.definition.import)

; References
; ----------

(identifier) @local.reference
