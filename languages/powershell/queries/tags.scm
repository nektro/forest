; Functions, classes and enums a script defines, and the commands and methods
; it calls.

(function_definition
  name: (function_name) @name) @definition.function

(class_definition
  name: (type_name) @name) @definition.class

(enum_definition
  name: (type_name) @name) @definition.enum

(class_method
  name: (member_name) @name) @definition.method

(command
  name: (command_name) @name) @reference.call

(invocation_expression
  function: (member_access
    member: (member_name) @name)) @reference.call
