// A small inventory: records, generics, LINQ, pattern matching and async.
using System.Collections.Concurrent;
using System.Text.Json;
using Money = decimal;

namespace Shop.Inventory;

/// <summary>Where an item is kept.</summary>
public enum Warehouse : byte
{
    North = 1,
    South = 1 << 1,
}

public readonly record struct Sku(string Value)
{
    public static implicit operator Sku(string value) => new(value);

    public override string ToString() => Value.ToUpperInvariant();
}

public abstract record Item(Sku Sku, string Name, Money Price);

public sealed record Book(Sku Sku, string Name, Money Price, string? Author = null)
    : Item(Sku, Name, Price);

public sealed record Gadget(Sku Sku, string Name, Money Price, params string[] Tags)
    : Item(Sku, Name, Price);

public interface IStore<TKey, TItem> : IAsyncDisposable
    where TKey : notnull
    where TItem : class
{
    int Count { get; }

    TItem? this[TKey key] { get; }

    ValueTask<bool> AddAsync(TItem item, int quantity, CancellationToken token = default);
}

[Serializable]
public class OutOfStockException(Sku sku) : Exception($"No stock left of {sku}")
{
    public Sku Sku { get; } = sku;
}

public class Store : IStore<Sku, Item>
{
    private const int MAX_QUANTITY = 10_000;
    private static readonly JsonSerializerOptions s_options = new() { WriteIndented = true };

    private readonly ConcurrentDictionary<Sku, (Item Item, int Quantity)> _items = [];

    public event EventHandler<Sku>? Changed;

    public int Count => _items.Count;

    public string Name
    {
        get;
        set => field = value?.Trim() ?? throw new ArgumentNullException(nameof(value));
    } = "main";

    public Item? this[Sku key] => _items.TryGetValue(key, out var entry) ? entry.Item : null;

    public async ValueTask<bool> AddAsync(Item item, int quantity, CancellationToken token = default)
    {
        if (quantity is <= 0 or > MAX_QUANTITY)
            return false;

        await Task.Delay(TimeSpan.FromMilliseconds(5), token).ConfigureAwait(false);
        _items.AddOrUpdate(item.Sku, (item, quantity), (_, old) => (item, old.Quantity + quantity));
        Changed?.Invoke(this, item.Sku);
        return true;
    }

    public void Take(Sku sku)
    {
        while (true)
        {
            if (!_items.TryGetValue(sku, out var entry) || entry is { Quantity: 0 })
                throw new OutOfStockException(sku);
            if (_items.TryUpdate(sku, entry with { Quantity = entry.Quantity - 1 }, entry))
                break;
        }
        Changed?.Invoke(this, sku);
    }

    public static Money Discount(Item item) => item switch
    {
        Book { Author: null } => 0m,
        Book { Price: > 50 and < 100 } book when book.Name.Length > 3 => book.Price * 0.1m,
        Gadget { Tags: ["sale", .. var rest] } => 0.25m + rest.Length,
        _ => 0,
    };

    public IEnumerable<string> Report()
    {
        var rows =
            from entry in _items.Values
            where entry.Quantity > 0
            let total = entry.Item.Price * entry.Quantity
            orderby total descending, entry.Item.Name
            select new { entry.Item.Name, Total = total };

        foreach (var row in rows)
            yield return $"{row.Name,-20} {row.Total:N2}";
    }

    public string ToJson() => JsonSerializer.Serialize<object>(_items.Values, s_options);

    public ValueTask DisposeAsync()
    {
        _items.Clear();
        GC.SuppressFinalize(this);
        return default;
    }
}

public static class ItemExtensions
{
    extension(Item item)
    {
        public bool IsCheap => item.Price < 5;
    }
}

public static class Program
{
    public static async Task Main(string[] args)
    {
        await using var store = new Store { Name = args is [var first, ..] ? first : "demo" };

        List<Item> items =
        [
            new Book("bk-1", "Dune", 9.99m, "Frank Herbert"),
            new Gadget("gd-1", "Lamp", 25, "sale", "home"),
        ];
        foreach (var item in items)
            await store.AddAsync(item, quantity: 3);

#if DEBUG
        store.Changed += (sender, sku) => Console.WriteLine($"changed: {sku}");
#endif

        try
        {
            store.Take("bk-1");
        }
        catch (OutOfStockException e) when (e.Sku == "bk-1")
        {
            Console.Error.WriteLine(e.Message);
        }

        Console.WriteLine($$"""
            { "store": "{{store.Name}}", "count": {{store.Count}} }
            """);
        Console.WriteLine(string.Join('\n', store.Report()));
    }
}
