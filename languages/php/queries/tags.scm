(namespace_definition
  name: (_) @name) @definition.module

(class_declaration
  name: (name) @name) @definition.class

(interface_declaration
  name: (name) @name) @definition.interface

(trait_declaration
  name: (name) @name) @definition.interface

(enum_declaration
  name: (name) @name) @definition.enum

(function_definition
  name: (name) @name) @definition.function

(method_declaration
  name: (name) @name) @definition.method

(property_declaration
  (property_element
    name: (variable_name) @name)) @definition.field

(const_declaration
  (const_element
    name: (name) @name)) @definition.constant

(enum_case
  name: (name) @name) @definition.constant

(function_call_expression
  function: [
    (name) @name
    (qualified_name
      (name) @name)
  ]) @reference.call

(member_call_expression
  name: (name) @name) @reference.call

(nullsafe_member_call_expression
  name: (name) @name) @reference.call

(scoped_call_expression
  name: (name) @name) @reference.call

(object_creation_expression
  class: [
    (name) @name
    (qualified_name
      (name) @name)
  ]) @reference.class

(base_clause
  [
    (name) @name
    (qualified_name
      (name) @name)
  ]) @reference.class

(class_interface_clause
  [
    (name) @name
    (qualified_name
      (name) @name)
  ]) @reference.implementation
