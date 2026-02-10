-- Migration: Update user emails from @pensn.at to @vollpension.wien
-- Datum: 2026-02-10

-- Update bestehende Benutzer
UPDATE users SET email = 'admin@vollpension.wien' WHERE email = 'admin@pensn.at';
UPDATE users SET email = 'backstube@vollpension.wien' WHERE email = 'backstube@pensn.at';
UPDATE users SET email = 'besteller@vollpension.wien' WHERE email = 'besteller@pensn.at';

-- Falls die neuen Emails noch nicht existieren, fuege sie hinzu
-- (nur falls die alten nicht gefunden wurden)
INSERT OR IGNORE INTO users (name, email, password_hash, role)
SELECT 'Admin', 'admin@vollpension.wien', password_hash, 'admin'
FROM users WHERE email = 'admin@pensn.at' AND NOT EXISTS (SELECT 1 FROM users WHERE email = 'admin@vollpension.wien');

INSERT OR IGNORE INTO users (name, email, password_hash, role)
SELECT 'Backstube Team', 'backstube@vollpension.wien', password_hash, 'backstube'
FROM users WHERE email = 'backstube@pensn.at' AND NOT EXISTS (SELECT 1 FROM users WHERE email = 'backstube@vollpension.wien');

INSERT OR IGNORE INTO users (name, email, password_hash, role)
SELECT 'Test Besteller', 'besteller@vollpension.wien', password_hash, 'besteller'
FROM users WHERE email = 'besteller@pensn.at' AND NOT EXISTS (SELECT 1 FROM users WHERE email = 'besteller@vollpension.wien');
