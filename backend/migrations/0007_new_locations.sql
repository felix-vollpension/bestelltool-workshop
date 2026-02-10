-- Migration: Neue Standorte
-- Datum: 2026-02-10

-- Alte Standorte loeschen (nur die ohne Bestellungen)
DELETE FROM locations WHERE id NOT IN (SELECT DISTINCT location_id FROM orders WHERE location_id IS NOT NULL);

-- Neue Standorte einfuegen
INSERT INTO locations (name, type, address, active) VALUES
  ('Johannesgasse', 'theke', NULL, 1),
  ('Schleifmuehlgasse', 'theke', NULL, 1),
  ('Studio', 'standort', NULL, 1),
  ('Buero', 'standort', NULL, 1),
  ('Anderer', 'partner', NULL, 1);
