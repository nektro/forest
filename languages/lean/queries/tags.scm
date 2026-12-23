(definition
  name: (identifier) @name) @definition.function

(theorem
  name: (identifier) @name) @definition.function

(abbrev
  name: (identifier) @name) @definition.function

(opaque
  name: (identifier) @name) @definition.function

(axiom
  name: (identifier) @name) @definition.function

(instance
  name: (identifier) @name) @definition.function

(inductive
  name: (identifier) @name) @definition.class

(structure
  name: (identifier) @name) @definition.class

(constructor
  name: (identifier) @name) @definition.method

(structure_field
  name: (identifier) @name) @definition.field

(namespace
  name: (identifier) @name) @definition.module

(application
  function: (identifier) @name) @reference.call

(application
  function: (projection
    field: (field_identifier) @name)) @reference.call
