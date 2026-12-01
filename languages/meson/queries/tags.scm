; Variables a build file assigns, and the functions and methods it calls.

(assignment
  left: (identifier) @name) @definition.constant

(foreach_statement
  variable: (identifier) @name) @definition.constant

(call_expression
  function: (identifier) @name) @reference.call

(method_call
  method: (identifier) @name) @reference.call
