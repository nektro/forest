; Highlights for PowerShell.
;
; When several patterns match a node, the last one wins, so general patterns
; come first and more specific ones after them. Arguments without a role
; (most words) are left plain.

(comment) @comment

; Keywords
; --------

[
  "if"
  "elseif"
  "else"
  "switch"
  "default"
] @keyword.conditional

[
  "foreach"
  "for"
  "in"
  "while"
  "do"
  "until"
  "break"
  "continue"
] @keyword.repeat

[
  "try"
  "catch"
  "finally"
  "trap"
  "throw"
] @keyword.exception

[
  "return"
  "exit"
] @keyword.return

[
  "function"
  "filter"
  "workflow"
] @keyword.function

[
  "param"
  "begin"
  "process"
  "end"
  "dynamicparam"
  "clean"
] @keyword

[
  "class"
  "enum"
] @keyword.type

[
  "hidden"
  "static"
] @keyword.modifier

"base" @variable.builtin

[
  "using"
  "namespace"
  "module"
  "assembly"
] @keyword.import

; Literals
; --------

[
  (expandable_string)
  (verbatim_string)
  (expandable_here_string)
  (verbatim_here_string)
] @string

(escape_sequence) @string.escape

(number) @number

; Arguments
; ---------

; Paths and other bare arguments are left plain; parameters stand out.
(command_parameter) @variable.parameter

(switch_parameter) @variable.parameter

(stop_parsing) @string.special

; Variables
; ---------

(variable) @variable

(splat_variable) @variable

; PowerShell's own variables, as they are usually spelled.
((variable) @variable.builtin
  (#any-of? @variable.builtin
    "$_" "$$" "$?" "$^" "$args" "$this" "$input" "$PSItem" "$PSScriptRoot"
    "$PSCommandPath" "$PSBoundParameters" "$MyInvocation" "$LASTEXITCODE"
    "$Error" "$Host" "$HOME" "$PID" "$PWD" "$PSVersionTable" "$PSCulture"
    "$PSUICulture" "$PSHOME" "$ExecutionContext" "$Matches" "$IsWindows"
    "$IsLinux" "$IsMacOS" "$IsCoreCLR" "$ErrorActionPreference"
    "$VerbosePreference" "$DebugPreference" "$WarningPreference"
    "$InformationPreference" "$ProgressPreference" "$ConfirmPreference"
    "$WhatIfPreference" "$OFS" "$StackTrace"))

; Scope and drive qualifiers: $env:PATH, $script:x
((variable) @variable.builtin
  (#match? @variable.builtin "^\\$([eE][nN][vV]|[gG][lL][oO][bB][aA][lL]|[sS][cC][rR][iI][pP][tT]|[lL][oO][cC][aA][lL]|[pP][rR][iI][vV][aA][tT][eE]|[uU][sS][iI][nN][gG]|[vV][aA][rR][iI][aA][bB][lL][eE]|[fF][uU][nN][cC][tT][iI][oO][nN]|[aA][lL][iI][aA][sS]):"))

((variable) @boolean
  (#match? @boolean "^\\$[tT][rR][uU][eE]$|^\\$[fF][aA][lL][sS][eE]$"))

((variable) @constant.builtin
  (#match? @constant.builtin "^\\$[nN][uU][lL][lL]$"))

(parameter
  name: (variable) @variable.parameter)

; Members
; -------

(member_access
  member: (member_name) @property)

(invocation_expression
  function: (member_access
    member: (member_name) @function.method.call))

(hash_entry
  key: (key) @property)

(class_property
  name: (variable) @property)

(class_method
  name: (member_name) @function.method)

(enum_member
  name: (member_name) @constant)

; Commands and functions
; ----------------------

(command
  name: (command_name) @function.call)

(function_definition
  name: (function_name) @function)

; Types and attributes
; --------------------

(type_name) @type

(attribute
  name: (type_name) @attribute)

(attribute_argument
  name: (argument_name) @variable.parameter)

(class_definition
  name: (type_name) @type.definition)

(enum_definition
  name: (type_name) @type.definition)

; Labels
; ------

(label) @label

; Operators and punctuation
; -------------------------

[
  "=" "+=" "-=" "*=" "/=" "%=" "??="
  "+" "-" "*" "/" "%" "!" "++" "--" ".." "??" "?" ":"
  "-and" "-or" "-xor" "-not" "-band" "-bor" "-bxor" "-bnot" "-shl" "-shr"
  "-eq" "-ieq" "-ceq" "-ne" "-ine" "-cne"
  "-gt" "-igt" "-cgt" "-ge" "-ige" "-cge"
  "-lt" "-ilt" "-clt" "-le" "-ile" "-cle"
  "-like" "-ilike" "-clike" "-notlike" "-inotlike" "-cnotlike"
  "-match" "-imatch" "-cmatch" "-notmatch" "-inotmatch" "-cnotmatch"
  "-replace" "-ireplace" "-creplace"
  "-contains" "-icontains" "-ccontains" "-notcontains" "-inotcontains" "-cnotcontains"
  "-in" "-iin" "-cin" "-notin" "-inotin" "-cnotin"
  "-split" "-isplit" "-csplit" "-join" "-is" "-isnot" "-as" "-f"
  "|" "&&" "||"
  (redirection_operator)
] @operator

(command
  invocation: _ @operator)

[
  "(" ")" "[" "]" "{" "}" "@(" "@{" "$(" "?["
] @punctuation.bracket

(sub_expression
  ")" @punctuation.special)

(sub_expression
  "$(" @punctuation.special)

[
  ";"
  ","
  "."
  "?."
  "::"
] @punctuation.delimiter
