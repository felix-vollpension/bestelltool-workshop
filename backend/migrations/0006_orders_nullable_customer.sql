-- Migration: Make customer fields nullable for internal orders
-- Datum: 2026-02-10
-- Beschreibung: customer_name und customer_email muessen nullable sein fuer interne Bestellungen

-- SQLite erfordert Neuanlage der Tabelle um NOT NULL zu entfernen
-- 1. Temporaere Tabelle erstellen
CREATE TABLE orders_new (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  customer_name TEXT,
  customer_email TEXT,
  customer_phone TEXT,
  customer_address TEXT,
  total_price REAL NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  notes TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  order_type TEXT DEFAULT 'external',
  location_id INTEGER REFERENCES locations(id),
  delivery_date TEXT,
  delivery_time TEXT,
  orderer_name TEXT
);

-- 2. Daten kopieren
INSERT INTO orders_new
SELECT id, customer_name, customer_email, customer_phone, customer_address,
       total_price, status, notes, created_at, updated_at,
       order_type, location_id, delivery_date, delivery_time, orderer_name
FROM orders;

-- 3. Alte Tabelle loeschen
DROP TABLE orders;

-- 4. Neue Tabelle umbenennen
ALTER TABLE orders_new RENAME TO orders;

-- 5. Indizes neu erstellen
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_created ON orders(created_at);
CREATE INDEX IF NOT EXISTS idx_orders_delivery_date ON orders(delivery_date);
CREATE INDEX IF NOT EXISTS idx_orders_order_type ON orders(order_type);
CREATE INDEX IF NOT EXISTS idx_orders_location ON orders(location_id);
