((comment) @injection.content
  (#set! injection.language "comment"))

; The text around the code is HTML, parsed as one document.
((text) @injection.content
  (#set! injection.language "html")
  (#set! injection.combined))

; Heredocs and nowdocs whose delimiter names a language. Each is one region,
; without its interpolations.
;
; In SQL, the variable that an interpolation starts with stays, as a
; parameter: without it, `FROM {$table} WHERE` would be `FROM WHERE`, with a
; table named WHERE. The braces and what follows the variable are left out.
((heredoc
  (heredoc_start) @_start
  (heredoc_body
    [
      (string_content) @injection.content
      (variable_name) @injection.content
      (_ . (variable_name) @injection.content)
      (_ . (_ . (variable_name) @injection.content))
      (_ . (_ . (_ . (variable_name) @injection.content)))
      (escape_sequence)
      (dynamic_variable_name)
    ]+))
  (#match? @_start "<<<[ \t]*\"?(EO)?(SQL|QUERY)\\b")
  (#set! injection.language "sql"))

((nowdoc
  (heredoc_start) @_start
  (nowdoc_body) @injection.content)
  (#match? @_start "<<<[ \t]*'(EO)?(SQL|QUERY)\\b")
  (#set! injection.language "sql")
  (#set! injection.include-children))

((heredoc
  (heredoc_start) @_start
  (heredoc_body
    [
      (string_content) @injection.content
      (_)
    ]+))
  (#match? @_start "<<<[ \t]*\"?(EO)?HTML\\b")
  (#set! injection.language "html"))

((nowdoc
  (heredoc_start) @_start
  (nowdoc_body) @injection.content)
  (#match? @_start "<<<[ \t]*'(EO)?HTML\\b")
  (#set! injection.language "html")
  (#set! injection.include-children))

((heredoc
  (heredoc_start) @_start
  (heredoc_body
    [
      (string_content) @injection.content
      (_)
    ]+))
  (#match? @_start "<<<[ \t]*\"?(EO)?(XML|XLIFF|SVG)\\b")
  (#set! injection.language "xml"))

((nowdoc
  (heredoc_start) @_start
  (nowdoc_body) @injection.content)
  (#match? @_start "<<<[ \t]*'(EO)?(XML|XLIFF|SVG)\\b")
  (#set! injection.language "xml")
  (#set! injection.include-children))

((heredoc
  (heredoc_start) @_start
  (heredoc_body
    [
      (string_content) @injection.content
      (_)
    ]+))
  (#match? @_start "<<<[ \t]*\"?(EO)?(JS|JAVASCRIPT)\\b")
  (#set! injection.language "typescript"))

((nowdoc
  (heredoc_start) @_start
  (nowdoc_body) @injection.content)
  (#match? @_start "<<<[ \t]*'(EO)?(JS|JAVASCRIPT)\\b")
  (#set! injection.language "typescript")
  (#set! injection.include-children))

((heredoc
  (heredoc_start) @_start
  (heredoc_body
    [
      (string_content) @injection.content
      (_)
    ]+))
  (#match? @_start "<<<[ \t]*\"?(EO)?CSS\\b")
  (#set! injection.language "css"))

((nowdoc
  (heredoc_start) @_start
  (nowdoc_body) @injection.content)
  (#match? @_start "<<<[ \t]*'(EO)?CSS\\b")
  (#set! injection.language "css")
  (#set! injection.include-children))

((heredoc
  (heredoc_start) @_start
  (heredoc_body
    [
      (string_content) @injection.content
      (_)
    ]+))
  (#match? @_start "<<<[ \t]*\"?(EO)?JSON\\b")
  (#set! injection.language "json"))

((nowdoc
  (heredoc_start) @_start
  (nowdoc_body) @injection.content)
  (#match? @_start "<<<[ \t]*'(EO)?JSON\\b")
  (#set! injection.language "json")
  (#set! injection.include-children))

((heredoc
  (heredoc_start) @_start
  (heredoc_body
    [
      (string_content) @injection.content
      (_)
    ]+))
  (#match? @_start "<<<[ \t]*\"?(EO)?YA?ML\\b")
  (#set! injection.language "yaml"))

((nowdoc
  (heredoc_start) @_start
  (nowdoc_body) @injection.content)
  (#match? @_start "<<<[ \t]*'(EO)?YA?ML\\b")
  (#set! injection.language "yaml")
  (#set! injection.include-children))

((heredoc
  (heredoc_start) @_start
  (heredoc_body
    [
      (string_content) @injection.content
      (_)
    ]+))
  (#match? @_start "<<<[ \t]*\"?(EO)?LUA\\b")
  (#set! injection.language "lua"))

((nowdoc
  (heredoc_start) @_start
  (nowdoc_body) @injection.content)
  (#match? @_start "<<<[ \t]*'(EO)?LUA\\b")
  (#set! injection.language "lua")
  (#set! injection.include-children))

((heredoc
  (heredoc_start) @_start
  (heredoc_body
    [
      (string_content) @injection.content
      (_)
    ]+))
  (#match? @_start "<<<[ \t]*\"?(EO)?(SH|SHELL|BASH)\\b")
  (#set! injection.language "bash"))

((nowdoc
  (heredoc_start) @_start
  (nowdoc_body) @injection.content)
  (#match? @_start "<<<[ \t]*'(EO)?(SH|SHELL|BASH)\\b")
  (#set! injection.language "bash")
  (#set! injection.include-children))

((nowdoc
  (heredoc_start) @_start
  (nowdoc_body) @injection.content)
  (#match? @_start "<<<[ \t]*'(EO)?PHP\\b")
  (#set! injection.language "php")
  (#set! injection.include-children))

((shell_command_expression
  [
    (string_content) @injection.content
    (_)
  ]+)
  (#set! injection.language "bash"))
