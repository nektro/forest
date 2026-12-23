((comment) @injection.content
  (#set! injection.language "comment"))

; The pattern of -match, -replace and -split is a .NET regular expression.
((binary_expression
  operator: ["-match" "-imatch" "-cmatch" "-notmatch" "-inotmatch" "-cnotmatch"
             "-replace" "-ireplace" "-creplace" "-split" "-isplit" "-csplit"]
  right: (verbatim_string) @injection.content)
  (#set! injection.language "regex"))
