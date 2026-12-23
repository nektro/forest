<?php
// <- tag
namespace App\Models;
// <- keyword
//        ^ module
//            ^ module
use App\{Clock as Time, Db};
// <- keyword.import
//  ^ module
//       ^ type
//             ^ keyword.import
//                ^ type
use function App\now;
//  ^ keyword.function
//               ^ function
/** Docs. */
// <- comment.documentation
#[Table(name: 'users')]
// <- attribute
//^ attribute
//      ^ variable.parameter
//            ^ string
final class User extends Model implements \JsonSerializable {
// <- keyword.modifier
//    ^ keyword.type
//          ^ type
//               ^ keyword.type
//                       ^ type
//                                         ^ type
  use HasName;
//^ keyword.import
//    ^ type
  const int LIMIT = 10 + self::BASE;
//^ keyword.modifier
//      ^ type.builtin
//          ^ constant
//                  ^ number
//                       ^ variable.builtin
//                             ^ constant
  private static ?string $name = null;
//^ keyword.modifier
//        ^ keyword.modifier
//               ^ operator
//                ^ type.builtin
//                       ^ property
//                               ^ constant.builtin
  public string $full { get => $this->first; }
//                      ^ function.method
//                             ^ variable.builtin
//                                    ^ property
  public function __construct(private Db $db, int $n = PHP_INT_MAX) {}
//       ^ keyword.function
//                ^ constructor
//                                    ^ type
//                                       ^ property
//                                                ^ variable.parameter
//                                                     ^ constant
  public function find(int|Id $id): static {
//                ^ function.method
//                         ^ type
//                            ^ variable.parameter
//                                  ^ type.builtin
    return $this->db->get(static::class, $id)?->first() ?? new Time(1.5);
//  ^ keyword.return
//                ^ property
//                    ^ function.method.call
//                        ^ variable.builtin
//                                ^ constant
//                                           ^ operator
//                                              ^ function.method.call
//                                                         ^ keyword.operator
//                                                             ^ constructor
//                                                                  ^ number.float
  }
}
foreach ($list as $key => $value) {
// <- keyword.repeat
//       ^ variable
//             ^ keyword.repeat
//                     ^ operator
  if ($value instanceof User && !isset($seen[$key])) continue;
//^ keyword.conditional
//           ^ keyword.operator
//                      ^ type
//                               ^ function.builtin
//                                                   ^ keyword
}
$text = "a {$b->c}\n$d[key] #";
//      ^ string
//         ^ punctuation.special
//              ^ property
//                ^ string.escape
//                  ^ variable
//                     ^ string
//                          ^ string
$sum = \strlen($text) |> dump(...) ?: true;
//      ^ function.call
//                    ^ operator
//                       ^ function.call
//                            ^ operator
//                                    ^ boolean
$sql = <<<SQL
//     ^ label
  SELECT $id
  SQL;
//^ label
$x = $a ? (int) $b : fn($y) => $y;
//      ^ operator
//        ^ type.builtin
//                 ^ operator
//                   ^ keyword.function
//                      ^ variable.parameter
