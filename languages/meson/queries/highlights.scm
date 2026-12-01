; Highlights for Meson build definitions (meson.build, meson.options).
;
; When several patterns match a node, the last one wins, so general patterns
; come first and more specific ones after them.

(comment) @comment

; Keywords
; --------

[
  "if"
  "elif"
  "else"
  "endif"
] @keyword.conditional

[
  "foreach"
  "endforeach"
  (break_statement)
  (continue_statement)
] @keyword.repeat

(foreach_statement
  ":" @punctuation.delimiter)

[
  "testcase"
  "endtestcase"
] @keyword

[
  "and"
  "or"
  "not"
  "in"
] @keyword.operator

; Names
; -----

(identifier) @variable

; The objects Meson defines before running a build file.
((identifier) @variable.builtin
  (#any-of? @variable.builtin "meson" "build_machine" "host_machine" "target_machine"))

(keyword_argument
  name: (identifier) @variable.parameter)

; Functions
; ---------

(call_expression
  function: (identifier) @function.call)

(call_expression
  function: (identifier) @function.builtin
  (#any-of? @function.builtin
    "add_global_arguments" "add_global_link_arguments" "add_languages"
    "add_project_arguments" "add_project_dependencies"
    "add_project_link_arguments" "add_test_setup" "alias_target" "assert"
    "benchmark" "both_libraries" "build_target" "configuration_data"
    "configure_file" "custom_target" "debug" "declare_dependency" "dependency"
    "disabler" "environment" "error" "executable" "expect_error" "files"
    "find_program" "generator" "get_option" "get_variable" "import"
    "include_directories" "install_data" "install_emptydir" "install_headers"
    "install_man" "install_subdir" "install_symlink" "is_disabler"
    "is_variable" "jar" "join_paths" "library" "message" "option" "project"
    "range" "run_command" "run_target" "set_variable" "shared_library"
    "shared_module" "static_library" "structured_sources" "subdir"
    "subdir_done" "subproject" "summary" "test" "unset_variable" "vcs_tag"
    "warning"))

(method_call
  method: (identifier) @function.method.call)

; Literals
; --------

(integer) @number

(boolean) @boolean

[
  (string)
  (format_string)
] @string

(escape_sequence) @string.escape

(interpolation) @string.special

; Operators and punctuation
; -------------------------

[
  "="
  "+="
  "=="
  "!="
  "<"
  "<="
  ">"
  ">="
  "+"
  "-"
  "*"
  "/"
  "%"
  "?"
] @operator

(conditional_expression
  ":" @operator)

[
  "("
  ")"
  "["
  "]"
  "{"
  "}"
] @punctuation.bracket

[
  ","
  "."
] @punctuation.delimiter

(keyword_argument
  ":" @punctuation.delimiter)

(pair
  ":" @punctuation.delimiter)
