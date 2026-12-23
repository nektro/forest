#nullable enable
// <- keyword.directive

/// <summary>Documentation.</summary>
// <- comment.documentation

/* A comment. */
// <- comment

using System.Text;
// <- keyword.import
//    ^ module
//           ^ module
using Json = System.Object;
//    ^ type.definition

[assembly: CLSCompliant(true)]
//         ^ attribute
//                      ^ boolean

namespace Shop.Cart;
// <- keyword.import
//        ^ module

[Serializable]
// <- punctuation.bracket
//^ attribute
public sealed class Line<T>(int id) : Base<T>(id), IOther
// <- keyword.modifier
//            ^ keyword.type
//                  ^ type.definition
//                      ^ punctuation.bracket
//                       ^ type
//                          ^ type.builtin
//                              ^ variable.parameter
//                                    ^ type
    where T : struct
//  ^ keyword
//        ^ type
//            ^ keyword.type
{
    private const int LIMIT = 0xFF;
//          ^ keyword.modifier
//                    ^ constant
//                          ^ operator
//                            ^ number
    private readonly double _ratio = 1.5;
//                          ^ property
//                                   ^ number.float
    public event Action? Changed;
//         ^ keyword.type
//               ^ type
//                     ^ operator
//                       ^ property

    public string Name { get; set => field = value; } = "a\n";
//                ^ property
//                       ^ keyword
//                                           ^ variable.builtin
//                                                       ^ string
//                                                        ^ string.escape

    public Line(string name) : this(1) => Name = name;
//         ^ constructor
//                             ^ variable.builtin

    public async Task<int> Run<U>(ref U item, char c = 'c')
//         ^ keyword.coroutine
//               ^ type
//                         ^ function.method
//                                ^ keyword.modifier
//                                      ^ variable.parameter
//                                                     ^ character
    {
        var total = await item.Load<int>(count: 1);
//      ^ keyword
//          ^ variable
//                  ^ keyword.coroutine
//                         ^ variable
//                              ^ function.method.call
//                                   ^ type.builtin
//                                       ^ variable.parameter
        if (total is > 1 and < LIMIT || item is null)
//      ^ keyword.conditional
//                ^ keyword.operator
//                   ^ operator
//                       ^ keyword.operator
//                             ^ constant
//                                              ^ constant.builtin
            throw new ArgumentException(nameof(item));
//          ^ keyword.exception
//                ^ keyword.operator
//                    ^ constructor
//                                      ^ function.builtin
        foreach (var x in Items) Console.WriteLine($"{x:N2} and {{");
//      ^ keyword.repeat
//                     ^ keyword.repeat
//                               ^ type
//                                       ^ function.method.call
//                                                 ^ string
//                                                   ^ punctuation.special
//                                                    ^ variable
//                                                      ^ string.special
//                                                            ^ string
//                                                               ^ string.escape
        var p = new { X = total.Length }.X ?? default;
//                    ^ property
//                              ^ property
//                                         ^ operator
//                                            ^ keyword
        end: goto end;
//      ^ label
//           ^ keyword.repeat
//                ^ label
        return x switch { A { B: 1 } b when b.C => 1, _ => Compute(2) };
//      ^ keyword.return
//               ^ keyword.conditional
//                        ^ type
//                            ^ property
//                                     ^ keyword.conditional
//                                                         ^ function.call
    }
}

enum Color : byte { Red = 1 }
// <- keyword.type
//           ^ type.builtin
//                  ^ constant
