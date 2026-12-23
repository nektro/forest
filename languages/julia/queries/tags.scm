(function_definition
  signature: [
    (identifier) @name
    (call_expression
      function: [
        (identifier) @name
        (field_expression
          field: (_) @name)
      ])
    (typed_expression
      value: (call_expression
        function: (identifier) @name))
    (where_expression
      body: [
        (call_expression
          function: [
            (identifier) @name
            (field_expression
              field: (_) @name)
          ])
        (typed_expression
          value: (call_expression
            function: (identifier) @name))
      ])
  ]) @definition.function

; `f(x) = ...`
(assignment
  left: [
    (call_expression
      function: [
        (identifier) @name
        (field_expression
          field: (_) @name)
      ])
    (typed_expression
      value: (call_expression
        function: (identifier) @name))
    (where_expression
      body: (call_expression
        function: [
          (identifier) @name
          (field_expression
            field: (_) @name)
        ]))
  ]) @definition.function

(macro_definition
  signature: (call_expression
    function: (identifier) @name)) @definition.macro

(struct_definition
  name: [
    (identifier) @name
    (parametrized_type_expression
      value: (identifier) @name)
    (binary_expression
      left: [
        (identifier) @name
        (parametrized_type_expression
          value: (identifier) @name)
      ])
  ]) @definition.class

(abstract_definition
  name: [
    (identifier) @name
    (parametrized_type_expression
      value: (identifier) @name)
    (binary_expression
      left: [
        (identifier) @name
        (parametrized_type_expression
          value: (identifier) @name)
      ])
  ]) @definition.interface

(module_definition
  name: (identifier) @name) @definition.module

(const_statement
  (assignment
    left: (identifier) @name)) @definition.constant

(call_expression
  function: [
    (identifier) @name
    (field_expression
      field: (identifier) @name)
  ]) @reference.call

(macrocall_expression
  macro: (macro_identifier) @name) @reference.call
