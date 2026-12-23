defmodule Shop.Inventory do
  @moduledoc """
  Keeps track of stock, one `GenServer` per warehouse.

  ## Examples

      iex> {:ok, pid} = Shop.Inventory.start_link(name: :east)
      iex> Shop.Inventory.add(pid, "apple", 3)
      :ok
  """
  use GenServer

  alias Shop.{Item, Warehouse}

  @type sku :: String.t()
  @type state :: %{optional(sku) => non_neg_integer()}

  @low_stock 5
  @sku_format ~r/^[A-Z]{3}-\d{4}$/

  # Client

  @spec start_link(keyword) :: GenServer.on_start()
  def start_link(opts \\ []) do
    {name, opts} = Keyword.pop(opts, :name, __MODULE__)
    GenServer.start_link(__MODULE__, opts, name: name)
  end

  def add(server, sku, count) when is_integer(count) and count > 0,
    do: GenServer.cast(server, {:add, sku, count})

  def low_stock(server) do
    server
    |> GenServer.call(:all)
    # Only what needs reordering
    |> Enum.filter(fn {_sku, count} -> count < @low_stock end)
    |> Enum.map(&elem(&1, 0))
  end

  # Server

  @impl true
  def init(_opts), do: {:ok, %{}}

  @impl true
  def handle_cast({:add, sku, count}, state) do
    unless sku =~ @sku_format do
      raise ArgumentError, "bad SKU: #{inspect(sku)}"
    end

    {:noreply, Map.update(state, sku, count, &(&1 + count))}
  end

  @impl true
  def handle_call(:all, _from, state) do
    reply =
      for {sku, count} <- state, into: [] do
        {sku, count}
      end

    {:reply, reply, state}
  end

  defp describe(%Item{name: name, price: price} = item) do
    case Warehouse.locate(item) do
      {:ok, shelf} when is_binary(shelf) -> "#{name} (#{price}) on #{shelf}"
      {:error, reason} -> "#{name}: #{reason}"
      _ -> name
    end
  end
end
