# Changelog

Alle wesentlichen Aenderungen an diesem Projekt werden in dieser Datei dokumentiert.

Das Format basiert auf [Keep a Changelog](https://keepachangelog.com/de/1.0.0/).

## [Unreleased]

## [1.1.0] - 2026-02-10

### Phase 5: Qualitaetssicherung

#### Backend
- Build-Script (`npm run build`) fuer TypeScript-Pruefung hinzugefuegt
- Typecheck-Script fuer CI/CD-Integration

#### Frontend
- Zentralisierte Typdefinitionen in `src/types.ts`
- Alle `any`-Typen im API-Client durch konkrete Interfaces ersetzt
- Lokale Interfaces in Seiten durch importierte Typen ersetzt
- Neue Typen: `DailyOrderGroup`, `DailyOrdersResponse`, `ReportResponse`, `ReportParams`

#### Qualitaet
- Frontend Build erfolgreich ohne Warnungen
- Backend TypeScript-Check erfolgreich
- Keine impliziten `any`-Typen mehr

### Phase 6: Dokumentation

#### Dokumentation
- **README.md** komplett ueberarbeitet
  - Detaillierte Projektstruktur
  - Alle Frontend-Seiten dokumentiert
  - Vollstaendige API-Endpoint-Tabelle mit Rollen
  - Benutzerrollen-Uebersicht
  - Development- und Deployment-Anleitungen

- **OFFENE_FRAGEN.md** neu strukturiert
  - Fragen an Dilawar (Funktionalitaet)
  - Fragen an Julia (Finanzen)
  - Fragen an Vanessa (Technik)
  - Technische Entscheidungen (bereits umgesetzt / noch offen)
  - Umsetzungsstatus aller Pflichtenheft-Anforderungen
  - Abnahmekriterien-Checkliste
  - Naechste Schritte nach Prioritaet

- **CHANGELOG.md** erweitert
  - Phase 5 und 6 Aenderungen dokumentiert

---

## [1.0.0] - 2026-02-10

### Hinzugefuegt

#### Backend
- **Authentifizierung & Autorisierung**
  - JWT-basierte Authentifizierung mit jose Library
  - Rollenbasierte Zugriffskontrolle (admin, backstube, besteller)
  - `requireRole()` Middleware fuer Routenschutz
  - Rate Limiting Middleware

- **Standortverwaltung**
  - Neues `locations` Datenmodell
  - CRUD-Endpunkte fuer Standorte
  - Standorttypen: cafe, event, sales, produktion

- **Erweitertes Bestellwesen**
  - Unterscheidung interne/externe Bestellungen
  - Lieferdatum und -zeit fuer alle Bestellungen
  - Tagesansicht (`/orders/daily`) fuer Backstube
  - Atomare Transaktionen mit D1 batch()

- **Produkterweiterungen**
  - `product_type` Feld (backwerk, merch)
  - Validierung fuer negative Preise und Mengen

- **Finanzreports**
  - Report-Endpunkt mit Filtermoeglichkeiten
  - CSV-Export fuer Buchhaltung
  - Zusammenfassungen nach Standort und Produkt

#### Frontend
- **Checkout-Seite**
  - Umschaltung intern/extern Bestellung
  - Standort-Dropdown fuer interne Bestellungen
  - Kundendatenformular fuer externe Bestellungen
  - Lieferdatum und -zeit Auswahl

- **Backstube-Seite**
  - Tagesansicht aller Bestellungen
  - Bestellungen gruppiert nach Status
  - Statusaenderung mit einem Klick
  - Druckfunktion fuer Produktionsliste

- **Report-Seite**
  - Filterung nach Zeitraum, Standort, Produkttyp
  - Zusammenfassungstabellen
  - Detaillierte Auswertung
  - CSV-Export Button

- **Admin-Seite Erweiterungen**
  - Neuer Tab "Standorte"
  - Standort CRUD-Operationen
  - `product_type` Toggle bei Produkten

- **Homepage Erweiterungen**
  - Filter fuer Backwerk/Merchandising
  - Verbesserte Produktdarstellung

- **Navigation**
  - Rollenbasierte Menuepunkte
  - Backstube-Link fuer backstube/admin
  - Reports-Link nur fuer admin

### Sicherheit
- Sichere Admin-Passwort Migration
- CORS-Einschraenkung auf erlaubte Origins
- Input-Validierung auf allen Endpunkten
- SQL Injection Prevention durch Prepared Statements

### Technisch
- TypeScript Typisierung fuer Hono Context
- D1 Batch-Transaktionen fuer atomare Operationen
- Vite Environment Types konfiguriert

### Datenbank-Migrationen
- `0001_initial.sql` - Initiale Tabellen (users, products, orders, order_items)
- `0002_secure_admin_password.sql` - Sicheres Admin-Passwort
- `0003_locations_table.sql` - Standort-Tabelle mit Seed-Daten
- `0004_products_product_type.sql` - Produkttyp-Feld
- `0005_orders_extension.sql` - Bestellungserweiterungen

---

## Versionshistorie

| Version | Datum | Beschreibung |
|---------|-------|--------------|
| 1.1.0 | 2026-02-10 | Qualitaetssicherung und Dokumentation |
| 1.0.0 | 2026-02-10 | Initiales Release mit vollem Funktionsumfang |
