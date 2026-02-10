-- Migration: Product_type Feld zu products hinzufuegen
-- Datum: 2026-02-10
-- Beschreibung: Erweitert products um Produkttyp (backwerk/merch)

ALTER TABLE products ADD COLUMN product_type TEXT DEFAULT 'backwerk';

-- Bestehende Produkte als Backwerk markieren
UPDATE products SET product_type = 'backwerk' WHERE product_type IS NULL;
