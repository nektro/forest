{-# LANGUAGE LambdaCase #-}
-- | A small inventory, to show off the grammar.
module Inventory
  ( Item (..)
  , Inventory
  , restock
  , report
  ) where

import qualified Data.Map.Strict as Map
import Data.List (sortOn)
import Text.Printf (printf)

data Item = Item
  { itemName  :: String
  , itemCount :: !Int
  , itemPrice :: Double
  } deriving (Show, Eq)

type Inventory = Map.Map String Item

data Change
  = Added Int
  | Removed Int
  | Repriced Double
  deriving stock (Show)

class Priced a where
  price :: a -> Double
  total :: [a] -> Double
  total = sum . map price

instance Priced Item where
  price item = fromIntegral (itemCount item) * itemPrice item

-- | Apply a change to one item, if it is in stock.
restock :: String -> Change -> Inventory -> Inventory
restock name change = Map.adjust apply name
  where
    apply item = case change of
      Added n    -> item { itemCount = itemCount item + n }
      Removed n
        | n > itemCount item -> item { itemCount = 0 }
        | otherwise          -> item { itemCount = itemCount item - n }
      Repriced p -> item { itemPrice = p }

report :: Inventory -> IO ()
report inv = do
  let items = sortOn itemName (Map.elems inv)
      worth = total items
  mapM_ line items
  printf "total: %.2f\n" worth
  where
    line Item {..} =
      printf "%-10s %4d\n" itemName itemCount

main :: IO ()
main = report $ foldr (\(n, c) -> restock n c) stock
  [ ("apple", Added 3)
  , ("pear", Removed 1)
  ]
  where stock = Map.fromList [(itemName i, i) | i <- items]
        items = [Item "apple" 4 0.5, Item "pear" 2 0.75]
