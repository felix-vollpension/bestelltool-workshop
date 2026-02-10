-- Migration: Sicheres Admin-Passwort setzen
-- Datum: 2026-02-10
-- Beschreibung: Ersetzt das unsichere Standard-Passwort 'admin123' durch ein sicheres Passwort
-- NEUES PASSWORT: Pensn2026!Sicher (dokumentiert in OFFENE_FRAGEN.md)

-- Hash generiert mit: bcrypt.hash('Pensn2026!Sicher', 10)
UPDATE users
SET password_hash = '$2a$10$hVeQaAjBJbjtm4ouXKxQKee.DGIMpdjrgWzrZ1payEsoPLkL8jm8C'
WHERE email = 'admin@pensn.at';
