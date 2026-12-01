; Definitions
; -----------

(function
  name: (identifier) @name) @definition.function

(type_definition
  name: (type_identifier) @name) @definition.type

(type_alias
  name: (type_identifier) @name) @definition.type

(variant
  name: (type_identifier) @name) @definition.constant

(constant
  name: (identifier) @name) @definition.constant

(import
  module: (module) @name) @reference.module

; References
; ----------

(call
  function: (identifier) @name) @reference.call

(call
  function: (field_access
    field: (identifier) @name)) @reference.call

(type
  name: (type_identifier) @name) @reference.type
