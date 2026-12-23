(header
  module: (module) @name) @definition.module

(haskell (signature
  name: (variable) @name) @definition.function)

(declarations (signature
  name: (variable) @name) @definition.method)

(haskell (equation
  left: (variable) @name) @definition.function)

(haskell (equation
  left: (apply
    function: (variable) @name)) @definition.function)

(data_type
  head: [(name) @name (type_apply constructor: (name) @name)]) @definition.class

(newtype
  head: [(name) @name (type_apply constructor: (name) @name)]) @definition.class

(type_synonym
  name: [(name) @name (type_apply constructor: (name) @name)]) @definition.type

(type_family
  head: [(name) @name (type_apply constructor: (name) @name)]) @definition.type

(class
  head: [
    (type_apply constructor: (name) @name)
    (constrained_type type: (type_apply constructor: (name) @name))
  ]) @definition.interface

(data_constructor
  [(name) @name (type_apply constructor: (name) @name)]) @definition.constructor

(field
  name: (variable) @name) @definition.field

(apply
  function: (variable) @name) @reference.call

(apply
  function: (qualified
    name: (variable) @name)) @reference.call
