using namespace System.Text
# <- keyword.import
#     ^ keyword.import

function Get-Thing {
# <- keyword.function
#        ^ function
  [CmdletBinding()]
  #^ attribute
  param(
  # <- keyword
    [Parameter(Mandatory = $true)]
    #           ^ variable.parameter
    #                      ^ boolean
    [string]$Name
    #^ type
    #       ^ variable.parameter
  )
  process {
  # <- keyword
    Get-ChildItem -Path $env:TEMP\x -Recurse | ForEach-Object { $_.FullName }
    # <- function.call
    #             ^ variable.parameter
    #                   ^ variable.builtin
    #                                        ^ operator
    #                                                           ^ variable.builtin
    #                                                              ^ property
  }
}

if ($x -eq $null -and -not $Force) {
# <- keyword.conditional
#      ^ operator
#          ^ constant.builtin
#                ^ operator
#                     ^ operator
  $list.Add("a $name `t $(1 + 2)")
  #     ^ function.method.call
  #         ^ string
  #            ^ variable
  #                  ^ string.escape
  #                     ^ punctuation.special
  #                       ^ number
}
elseif ($y) { return }
# <- keyword.conditional
#             ^ keyword.return
else { exit 1 }
# <- keyword.conditional

foreach ($i in 1..10) { continue }
# <- keyword.repeat
#           ^ keyword.repeat
#               ^ operator

try { throw "x" } catch [System.Exception] { $_ } finally { }
# <- keyword.exception
#     ^ keyword.exception
#                 ^ keyword.exception
#                        ^ type
#                                                 ^ keyword.exception

$h = @{ Name = 'x'; Count = 0x1F }
#       ^ property
#              ^ string
#                           ^ number

[Math]::Round(1.5)
#^ type
#       ^ function.method.call

class Point : Base {
# <- keyword.type
#     ^ type.definition
  hidden [int]$X
  # <- keyword.modifier
  #           ^ property
  [string] Show() { return "$($this.X)" }
  #        ^ function.method
}

:outer while ($true) { break outer }
# <- label
#      ^ keyword.repeat

$v = @'
literal $x
'@
# <- string

& $cmd @args > out.txt 2>&1
# <- operator
#      ^ variable
#            ^ operator
#                      ^ operator
