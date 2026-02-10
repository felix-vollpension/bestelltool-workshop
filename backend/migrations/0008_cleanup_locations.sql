-- Migration: Cleanup locations - deactivate old, ensure new ones exist
-- Datum: 2026-02-10

-- Deaktiviere alte Standorte (koennen nicht geloescht werden wegen FK constraints)
UPDATE locations SET active = 0 WHERE name = 'Cafe Prater';
UPDATE locations SET active = 0 WHERE name = 'Cafe Schoenbrunn';

-- Stelle sicher dass nur diese 5 aktiven Standorte existieren
INSERT OR IGNORE INTO locations (name, type, address, active) VALUES
  ('Johannesgasse', 'theke', NULL, 1),
  ('Schleifmuehlgasse', 'theke', NULL, 1),
  ('Studio', 'standort', NULL, 1),
  ('Buero', 'standort', NULL, 1),
  ('Anderer', 'partner', NULL, 1);
