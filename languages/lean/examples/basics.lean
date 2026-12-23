/-
A tour of Lean 4 syntax.
-/
import Std.Data.HashMap

namespace Demo

open Std (HashMap)

/-- A binary tree. -/
inductive Tree (α : Type u) where
  | leaf : Tree α
  | node (left : Tree α) (value : α) (right : Tree α) : Tree α
  deriving Repr, BEq

structure Point where
  x : Float
  y : Float := 0
  deriving Repr

class Shape (α : Type) where
  area : α → Float

instance : Shape Point where
  area _ := 0

/-- Insert into a binary search tree. -/
def Tree.insert [Ord α] (t : Tree α) (v : α) : Tree α :=
  match t with
  | .leaf => .node .leaf v .leaf
  | .node l x r =>
    match compare v x with
    | .lt => .node (l.insert v) x r
    | .gt => .node l x (r.insert v)
    | .eq => t

def sumTo : Nat → Nat
  | 0 => 0
  | n + 1 => (n + 1) + sumTo n

theorem sumTo_eq (n : Nat) : 2 * sumTo n = n * (n + 1) := by
  induction n with
  | zero => rfl
  | succ n ih =>
    simp only [sumTo, Nat.mul_add, ih]
    omega

theorem and_swap (p q : Prop) (h : p ∧ q) : q ∧ p := by
  obtain ⟨hp, hq⟩ := h
  constructor
  · exact hq
  · exact hp

def countWords (s : String) : IO (HashMap String Nat) := do
  let mut counts : HashMap String Nat := {}
  for word in s.splitOn " " do
    if word.isEmpty then
      continue
    else
      counts := counts.insert word (counts.getD word 0 + 1)
  IO.println s!"{counts.size} distinct words"
  return counts

def main : IO Unit := do
  let counts ← countWords "a b a"
  for (w, n) in counts.toList do
    IO.println s!"{w}: {n}"

macro "my_trivial" : tactic => `(tactic| first | rfl | trivial)

#eval sumTo 10

end Demo
