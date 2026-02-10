-- Migration: Locations-Tabelle erstellen
-- Datum: 2026-02-10
-- Beschreibung: Erstellt die Tabelle für interne Standorte/Zielorte

CREATE TABLE IF NOT EXISTS locations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  type TEXT NOT NULL,
  address TEXT,
  active INTEGER DEFAULT 1,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Index für aktive Standorte
CREATE INDEX IF NOT EXISTS idx_locations_active ON locations(active);

-- Seed-Daten: Die festen Standorte der Vollpension
INSERT INTO locations (name, type, address, active) VALUES
  ('Cafe Prater', 'cafe', 'Prater Hauptallee, 1020 Wien', 1),
  ('Cafe Schoenbrunn', 'cafe', 'Schlosspark Schoenbrunn, 1130 Wien', 1),
  ('Event', 'event', NULL, 1),
  ('Sales', 'sales', NULL, 1),
  ('Backstube', 'produktion', 'Schleifmuehlgasse 16, 1040 Wien', 1);
