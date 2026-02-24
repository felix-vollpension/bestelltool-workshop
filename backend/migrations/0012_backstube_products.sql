-- Migration: Vollständige Produktliste Backstube
-- Datum: 2026-02-24
-- Beschreibung: Alle Backstuben-Produkte laut Produktauflistung einfuegen

-- =============================================
-- FUER CAFES
-- =============================================

-- Buchteln & Beilagen
INSERT INTO products (name, description, price, category, product_type, available) VALUES
  ('Buchteln', 'Klassische Wiener Buchteln', 0, 'Buchteln', 'backwerk', 1),
  ('Vanillesauce', 'Haugemachte Vanillesauce zu Buchteln', 0, 'Buchteln', 'backwerk', 1);

-- Sonderbackwerk
INSERT INTO products (name, description, price, category, product_type, available) VALUES
  ('Apfelstrudel', 'Klassischer Apfelstrudel', 0, 'Sonderbackwerk', 'backwerk', 1);

-- Torten (fuer Cafes)
INSERT INTO products (name, description, price, category, product_type, available) VALUES
  ('Sacher', 'Sachertorte fuer Cafe-Verkauf', 0, 'Torten', 'backwerk', 1);

-- Rohlinge (zum Fertigstellen im Cafe)
INSERT INTO products (name, description, price, category, product_type, available) VALUES
  ('Karottenkuchen (Rohling)', 'Rohling zum Fertigstellen im Cafe', 0, 'Rohlinge', 'backwerk', 1),
  ('Zitronenkuchen (Rohling)', 'Rohling zum Fertigstellen im Cafe', 0, 'Rohlinge', 'backwerk', 1),
  ('Mohntorte (Rohling)', 'Rohling zum Fertigstellen im Cafe', 0, 'Rohlinge', 'backwerk', 1),
  ('Eierlikoertorte (Rohling)', 'Rohling zum Fertigstellen im Cafe', 0, 'Rohlinge', 'backwerk', 1);

-- Fertige Kuchen (fertig geliefert)
INSERT INTO products (name, description, price, category, product_type, available) VALUES
  ('Linzertorte', 'Fertig geliefert', 0, 'Fertige Kuchen', 'backwerk', 1),
  ('Apfel-Streusel Kuchen', 'Fertig geliefert. Vegan moeglich.', 0, 'Fertige Kuchen', 'backwerk', 1),
  ('Zupftorte', 'Fertig geliefert', 0, 'Fertige Kuchen', 'backwerk', 1),
  ('Topfentorte', 'Fertig geliefert', 0, 'Fertige Kuchen', 'backwerk', 1);

-- =============================================
-- TORTENBESTELLUNGEN (Kunden/Abos) — 18cm
-- =============================================
INSERT INTO products (name, description, price, category, product_type, available) VALUES
  ('Sachertorte 18cm', 'Kundenbestellung 18cm. Vegan moeglich.', 0, 'Tortenbestellungen 18cm', 'backwerk', 1),
  ('Karottenkuchen (vegan) 18cm', 'Kundenbestellung 18cm. Vegan.', 0, 'Tortenbestellungen 18cm', 'backwerk', 1),
  ('Zupftorte 18cm', 'Kundenbestellung 18cm', 0, 'Tortenbestellungen 18cm', 'backwerk', 1),
  ('Linzertorte 18cm', 'Kundenbestellung 18cm', 0, 'Tortenbestellungen 18cm', 'backwerk', 1),
  ('Apfel-Streusel Kuchen 18cm', 'Kundenbestellung 18cm. Vegan moeglich.', 0, 'Tortenbestellungen 18cm', 'backwerk', 1),
  ('Topfentorte 18cm', 'Kundenbestellung 18cm', 0, 'Tortenbestellungen 18cm', 'backwerk', 1),
  ('Eierlikoer-Schoko Torte 18cm', 'Kundenbestellung 18cm', 0, 'Tortenbestellungen 18cm', 'backwerk', 1),
  ('Kindergeburtstagstorte 18cm', 'Kundenbestellung 18cm', 0, 'Tortenbestellungen 18cm', 'backwerk', 1);

-- =============================================
-- TORTENBESTELLUNGEN (Kunden/Abos) — 26cm
-- =============================================
INSERT INTO products (name, description, price, category, product_type, available) VALUES
  ('Sachertorte 26cm', 'Kundenbestellung 26cm. Vegan moeglich.', 0, 'Tortenbestellungen 26cm', 'backwerk', 1),
  ('Karottenkuchen (vegan) 26cm', 'Kundenbestellung 26cm. Vegan.', 0, 'Tortenbestellungen 26cm', 'backwerk', 1),
  ('Zupftorte 26cm', 'Kundenbestellung 26cm', 0, 'Tortenbestellungen 26cm', 'backwerk', 1),
  ('Linzertorte 26cm', 'Kundenbestellung 26cm', 0, 'Tortenbestellungen 26cm', 'backwerk', 1),
  ('Apfel-Streusel Kuchen 26cm', 'Kundenbestellung 26cm. Vegan moeglich.', 0, 'Tortenbestellungen 26cm', 'backwerk', 1),
  ('Topfentorte 26cm', 'Kundenbestellung 26cm', 0, 'Tortenbestellungen 26cm', 'backwerk', 1),
  ('Eierlikoer-Schoko Torte 26cm', 'Kundenbestellung 26cm', 0, 'Tortenbestellungen 26cm', 'backwerk', 1),
  ('Kindergeburtstagstorte 26cm', 'Kundenbestellung 26cm', 0, 'Tortenbestellungen 26cm', 'backwerk', 1);
