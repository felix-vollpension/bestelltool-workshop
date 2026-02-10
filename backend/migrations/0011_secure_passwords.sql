-- Migration: Sichere Passwörter setzen
-- Datum: 2026-02-10
-- WICHTIG: Diese Migration nur einmal auf Production ausführen!

-- Admin: Vollpension2026!
UPDATE users SET password_hash = '$2a$10$9iHo2K.Pyql7clipTALKCeuKweazeacezC3Q.db47PlJfE/TeBR9y'
WHERE email = 'admin@vollpension.wien';

-- Backstube: Backstube2026!
UPDATE users SET password_hash = '$2a$10$0cOZoOa3NvtI2hayz9KjquiNdRxvKg.ax9P.l75LzGJvqdci8p0bC'
WHERE email = 'backstube@vollpension.wien';

-- Besteller: Besteller2026!
UPDATE users SET password_hash = '$2a$10$EQVsdQdHjn13CPLsXE6Rnudvd4Sx4AARH0J.DFfRBIIztFrZ8tPGW'
WHERE email = 'besteller@vollpension.wien';
