defmodule Shop.Cart do
# <- keyword.function
#         ^ module
  @moduledoc """
# ^ constant
#  ^ constant
#            ^ comment.documentation
  A cart.
  """

  @type item :: {String.t(), pos_integer()}
# ^ constant
#  ^ constant
#                ^ module
#                       ^ function.call

  alias Shop.{Item, Price}
# ^ keyword
#       ^ module

  def total(items, opts \\ []) when is_list(items) do
# ^ keyword.function
#     ^ function
#           ^ variable
#                       ^ operator
#                              ^ keyword.operator
#                                   ^ function.call
#                                                  ^ keyword
    items
    |> Enum.map(&price/1)
    |> Enum.reduce(0, fn {_, p}, acc -> p + acc end)
# ^ operator
#                     ^ keyword
#                                    ^ operator
#                                                ^ keyword
  end

  defp price(%Item{price: p, qty: q}), do: p * q
# ^ keyword.function
#      ^ function
#            ^ punctuation.bracket
#             ^ module
#                  ^ string.special.symbol
#                                      ^ string.special.symbol

  def label(x) do
    case x do
#   ^ keyword
      :none -> nil
#     ^ string.special.symbol
#           ^ operator
#              ^ constant.builtin
      {:ok, n} when n > 0 -> "#{n} items\n"
#              ^ keyword.operator
#                            ^ string
#                             ^ punctuation.special
#                               ^ variable
#                                       ^ string.escape
      _ -> ~r/^\d+$/i
#          ^ string.special
#           ^ function.macro
#            ^ string.special
#             ^ string.regexp
    end
  end

  def check(x), do: if(x, do: true, else: false)
#                   ^ keyword
#                         ^ string.special.symbol
#                               ^ boolean

  def chars, do: [?a, 0x1F, 1.5e3, &1, __MODULE__]
#                 ^ character
#                     ^ number
#                           ^ number
#                                   ^ variable.parameter
#                                      ^ constant.builtin
  # A comment
# ^ comment
end
