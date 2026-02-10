-- Migration: Orders-Tabelle erweitern
-- Datum: 2026-02-10
-- Beschreibung: Erweitert orders um interne Bestellfelder

-- Neue Felder fuer interne/externe Bestellungen
ALTER TABLE orders ADD COLUMN order_type TEXT DEFAULT 'external';
ALTER TABLE orders ADD COLUMN location_id INTEGER REFERENCES locations(id);
ALTER TABLE orders ADD COLUMN delivery_date TEXT;
ALTER TABLE orders ADD COLUMN delivery_time TEXT;
ALTER TABLE orders ADD COLUMN orderer_name TEXT;

-- Index fuer Lieferdatum (wichtig fuer Tagesansicht)
CREATE INDEX IF NOT EXISTS idx_orders_delivery_date ON orders(delivery_date);

-- Index fuer Bestelltyp
CREATE INDEX IF NOT EXISTS idx_orders_order_type ON orders(order_type);

-- Index fuer Location
CREATE INDEX IF NOT EXISTS idx_orders_location ON orders(location_id);
