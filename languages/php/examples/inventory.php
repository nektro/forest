<?php

declare(strict_types=1);

namespace Shop\Inventory;

use InvalidArgumentException;
use Shop\{Clock, Database as Db};
use function array_filter, array_map;

/** How an item is kept in stock. */
enum Storage: string
{
    case Shelf = 'shelf';
    case Cold = 'cold';

    public const DEFAULT = self::Shelf;

    public function label(): string
    {
        return match ($this) {
            self::Shelf => 'On the shelf',
            self::Cold => 'Kept cold',
        };
    }
}

interface Priced
{
    public function price(int $quantity = 1): float;
}

#[\Attribute(\Attribute::TARGET_CLASS)]
final readonly class Table
{
    public function __construct(public string $name) {}
}

#[Table(name: 'items')]
class Item implements Priced
{
    public private(set) int $count = 0;

    public string $title {
        get => ucfirst($this->title);
        set(string $value) {
            if (trim($value) === '') {
                throw new InvalidArgumentException("Empty title for #{$this->id}");
            }
            $this->title = $value;
        }
    }

    public function __construct(
        public readonly int $id,
        string $title,
        private float $unitPrice,
        protected ?Storage $storage = null,
    ) {
        $this->title = $title;
        $this->storage ??= Storage::DEFAULT;
    }

    public function price(int $quantity = 1): float
    {
        // Ten or more are 5% cheaper.
        $discount = $quantity >= 10 ? 0.05 : 0;

        return round($quantity * $this->unitPrice * (1 - $discount), 2);
    }

    public function restock(int ...$amounts): static
    {
        foreach ($amounts as $amount) {
            $this->count += max($amount, 0);
        }

        return $this;
    }
}

function find_items(Db $db, string $table, int|array $ids): \Generator
{
    $marks = implode(', ', array_map(fn($id) => '?', (array) $ids));
    $rows = $db->query(<<<SQL
        SELECT id, title, price -- in cents
        FROM {$table}
        WHERE id IN ($marks) AND deleted_at IS NULL
        SQL, $ids);

    foreach ($rows as ['id' => $id, 'title' => $title, 'price' => $cents]) {
        yield $id => new Item($id, $title, $cents / 100)->restock(1_0, 0x1F);
    }
}

$items = find_items(new Db('sqlite::memory:'), 'items', [1, 2, 3]);
$titles = $items |> iterator_to_array(...) |> (fn($xs) => array_filter($xs, fn($x) => $x->count));
$total = 0;
?>
<!DOCTYPE html>
<title>Inventory</title>
<ul class="items">
<?php foreach ($titles as $id => $item): ?>
  <li id="item-<?= $id ?>">
    <?= htmlspecialchars($item->title) ?>:
    <?php if ($item->count > 0): ?>
      <b><?= $item->count ?></b> left
    <?php else: ?>
      <i>Sold out</i>
    <?php endif ?>
  </li>
<?php $total += $item->price(); endforeach; ?>
</ul>
<p>Total: <?= number_format($total, 2), ' €' ?></p>
<script>
  // Don't close the list.
  document.querySelector('.items').hidden = false;
</script>
