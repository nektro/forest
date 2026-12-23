{-# LANGUAGE LambdaCase #-}
-- <- keyword.directive
module Data.Demo (Tree (..), size) where
-- <- keyword.import
--     ^ module
--                ^ type
--                           ^ function
--                                 ^ keyword

import qualified Data.Map as Map
-- <- keyword.import
--     ^ keyword.import
--               ^ module
--                           ^ module

-- | A binary tree.
data Tree a
-- <- keyword.type
--   ^ type.definition
--        ^ variable.parameter
  = Leaf
--  ^ constructor
  | Node { left :: Tree a, value :: !a }
--  ^ constructor
--         ^ property
--                 ^ type
  deriving stock (Show)
  -- <- keyword.type
--                ^ type

class Monoid m => Sized m where
--    ^ type
--                ^ type.definition
  size :: m -> Int
  -- <- function
--        ^ variable.parameter
--             ^ type.builtin

count :: Tree a -> Int
-- <- function
count Leaf = 0
-- <- function
--    ^ constructor
--           ^ number
count t@(Node l x) = 1 + sum (map go [l])
--    ^ variable.parameter
--                     ^ operator
--                            ^ function.call
  where
  -- <- keyword
    go = \case
    -- <- function
--       ^ operator
      y | otherwise -> 'c'
--        ^ boolean
--                     ^ character

main :: IO ()
main = do
--     ^ keyword
  let s = "a\n" <> [name|quasi|]
--  ^ keyword
--        ^ string
--          ^ string.escape
--              ^ operator
--                 ^ string.special
  x `elem` y
--  ^ operator
  if True then pure () else M.run t { value = 3 }
  -- <- keyword.conditional
--   ^ boolean
--                            ^ function.call
--                                    ^ property
  print $ f @Int 0x1F
  -- <- function.call
--          ^ operator
--           ^ type.builtin
--               ^ number
