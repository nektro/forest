((comment) @injection.content
  (#set! injection.language "comment"))

; `~r/.../`: Elixir regexes are PCRE.
(sigil
  (sigil_name) @_name
  (quoted_content) @injection.content
  (#any-of? @_name "r" "R")
  (#set! injection.language "regex"))
