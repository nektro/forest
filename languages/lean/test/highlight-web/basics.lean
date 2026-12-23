/-
A tour of Lean 4 syntax.
-/
import Std.Data.HashMap
-- <- keyword.import
--     ^ module

namespace Demo

open Std (HashMap)
-- <- keyword.import
--   ^ module

/-- A binary tree. -/
inductive Tree (α : Type u) where
-- <- keyword.type
--        ^ type.definition
--             ^ punctuation.bracket
--              ^ variable.parameter
--                  ^ type.builtin
--                          ^ keyword
  | leaf : Tree α
  | node (left : Tree α) (value : α) (right : Tree α) : Tree α
  --^ constructor
  --      ^ variable.parameter
  --             ^ type
  deriving Repr, BEq
  -- <- keyword.type
  --             ^ type

structure Point where
  x : Float
  y : Float := 0
  -- <- property
  --  ^ type
  --        ^ operator
  --           ^ number
  deriving Repr

class Shape (α : Type) where
  area : α → Float

instance : Shape Point where
  area _ := 0

/-- Insert into a binary search tree. -/
--  ^ comment.documentation
def Tree.insert [Ord α] (t : Tree α) (v : α) : Tree α :=
-- <- keyword.function
--  ^ function
--                       ^ variable.parameter
  match t with
  | .leaf => .node .leaf v .leaf
  --^ constructor
  --      ^ operator
  --                     ^ variable
  | .node l x r =>
    match compare v x with
    | .lt => .node (l.insert v) x r
    | .gt => .node l x (r.insert v)
    | .eq => t

def sumTo : Nat → Nat
  | 0 => 0
  | n + 1 => (n + 1) + sumTo n

theorem sumTo_eq (n : Nat) : 2 * sumTo n = n * (n + 1) := by
-- <- keyword.function
--      ^ function
--                             ^ operator
--                               ^ function.call
--                                                        ^ keyword
  induction n with
  | zero => rfl
  | succ n ih =>
    simp only [sumTo, Nat.mul_add, ih]
    -- <- function.macro
    --   ^ keyword
    --                             ^ variable
    omega

theorem and_swap (p q : Prop) (h : p ∧ q) : q ∧ p := by
  obtain ⟨hp, hq⟩ := h
  constructor
  · exact hq
  -- <- punctuation.special
  --^ function.macro
  · exact hp

def countWords (s : String) : IO (HashMap String Nat) := do
  let mut counts : HashMap String Nat := {}
  -- <- keyword
  --  ^ keyword
  --      ^ variable
  --               ^ type
  for word in s.splitOn " " do
  -- <- keyword.repeat
  --       ^ keyword.repeat
  --          ^ function.call
  --                    ^ string
    if word.isEmpty then
    -- <- keyword.conditional
    --              ^ keyword.conditional
      continue
    else
      counts := counts.insert word (counts.getD word 0 + 1)
  IO.println s!"{counts.size} distinct words"
  -- <- function.call
  --         ^ string
  --            ^ punctuation.special
  --             ^ variable
  --                          ^ string
  return counts
  -- <- keyword.return

def main : IO Unit := do
  let counts ← countWords "a b a"
  for (w, n) in counts.toList do
    IO.println s!"{w}: {n}"

macro "my_trivial" : tactic => `(tactic| first | rfl | trivial)
-- <- keyword.function
--                   ^ type
--                             ^ punctuation.special
--                                       ^ keyword
--                                               ^ function.macro
--                                                            ^ punctuation.special

#eval sumTo 10
-- <- keyword.directive
--          ^ number

@[simp, inline]
--^ attribute
-- <- attribute
private def half (n : Nat) : Option Nat :=
-- <- keyword.modifier
  if n % 2 == 0 && true then some (n / 2) else none
  --               ^ boolean

theorem todo {p : Prop} (f : Nat → p) : ∀ _ : Nat, p := by
--           ^ punctuation.bracket
--                ^ type.builtin
--                                      ^ keyword.operator
  intro m
  --    ^ variable
  exact sorry
  --    ^ keyword.exception

def name := (`foo, 'a', "\n", (· + 1), ?x)
--           ^ string.special.symbol
--                 ^ character
--                       ^ string.escape
--                             ^ variable.builtin
--                                     ^ variable.builtin

set_option maxRecDepth 100
--         ^ property
-- <- keyword

end Demo
