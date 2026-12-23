; Definitions
; -----------

(function
  name: (_) @name) @definition.function

(struct
  name: (_) @name) @definition.type

(enum
  name: (_) @name) @definition.type

(type_alias
  name: (_) @name) @definition.type

(trait
  name: (_) @name) @definition.interface

(service
  name: (_) @name) @definition.interface

(layer
  name: (_) @name) @definition.type

(bundle
  name: (_) @name) @definition.type

(constant
  name: (_) @name) @definition.constant

(variant
  name: (identifier) @name) @definition.constant

(namespace
  name: (_) @name) @definition.module

; References
; ----------

(call_expression
  function: (identifier) @name) @reference.call

(call_expression
  function: (member_expression
    member: (identifier) @name)) @reference.call

(call_expression
  function: (generic_expression
    value: (identifier) @name)) @reference.call

(call_expression
  function: (generic_expression
    value: (member_expression
      member: (identifier) @name))) @reference.call

(type
  name: (_) @name) @reference.type

(impl
  trait: (type
    name: (_) @name)) @reference.implementation
