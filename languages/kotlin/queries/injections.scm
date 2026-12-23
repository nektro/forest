([
  (line_comment)
  (block_comment)
] @injection.content
  (#set! injection.language "comment"))

; Regex("..."), Regex("""..."""), "...".toRegex()
((call_expression
  function: (identifier) @_name
  arguments: (value_arguments
    .
    (value_argument
      value: (_
        (string_content) @injection.content))))
  (#eq? @_name "Regex")
  (#set! injection.language "regex"))

((call_expression
  function: (navigation_expression
    receiver: (_
      (string_content) @injection.content)
    name: (identifier) @_name))
  (#eq? @_name "toRegex")
  (#set! injection.language "regex"))
