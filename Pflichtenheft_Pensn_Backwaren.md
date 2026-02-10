# Pflichtenheft – Pensn Backwaren-Bestellsystem

**Projekt:** Internes Backwaren- & Merchandising-Bestellsystem der Vollpension
**Version:** 1.1
**Datum:** 26. Januar 2026 (ergänzt 10. Februar 2026)
**Status:** Entwurf
**Autor:** Vollpension IT
**Repository:** https://github.com/it-pense-2025/pensn_tortenbestellung
**Hosting:** Cloudflare Pages + Workers

---

## B.1 Einleitung

### B.1.1 Zweck des Dokuments
Dieses Pflichtenheft beschreibt die funktionalen und nicht-funktionalen Anforderungen an das interne Backwaren-Bestellsystem der Vollpension. Es dient als verbindliche Grundlage für die Entwicklung und Abnahme des Systems.

### B.1.2 Projektübersicht
Das System ermöglicht internen Bestellern (Event, Sales, Cafés) sowie externen Kunden die Bestellung von Backwaren bei der zentralen Backstube. Die Seniorinnen in der Backstube erhalten eine Tagesübersicht aller zu produzierenden und auszuliefernden Waren.

### B.1.3 Ausgangssituation
Es existiert bereits ein Frontend-Prototyp (pensn-frontend.pages.dev) mit folgenden Komponenten:
- Produktverwaltung (Torten)
- Warenkorb und Checkout (für externe Kunden)
- Admin-Bereich mit Bestellübersicht
- Benutzerverwaltung

### B.1.4 Projektstruktur
```
pensn_tortenbestellung/
├── backend/              → Cloudflare Workers API (Hono + TypeScript)
│   ├── src/routes/       → API-Endpunkte (auth, orders, products)
│   ├── migrations/       → Datenbank-Schema (SQLite/D1)
│   └── wrangler.toml     → Cloudflare-Konfiguration
├── frontend/             → React + Vite + Tailwind
│   ├── src/pages/        → Seiten (Home, Cart, Checkout, Admin)
│   └── src/store/        → Zustand State Management
└── README.md             → Setup-Anleitung
```

---

## B.2 Zielgruppen und Akteure

| Akteur | Beschreibung | Hauptaktionen |
|--------|-------------|---------------|
| Interne Besteller | Event-Team, Sales, Café-Leitungen | Backwaren für Standorte bestellen |
| Externe Kunden | Privatpersonen, Firmenkunden | Backwaren mit Lieferadresse bestellen |
| Backstube (Seniorinnen) | Produktion in der Backstube | Tagesübersicht einsehen, Lieferscheine drucken |
| Administrator | IT / Management | Stammdaten pflegen, Auswertungen erstellen |

---

## B.3 Funktionale Anforderungen

### B.3.1 Produktverwaltung (Backwaren & Merchandising)

#### Produkttypen
Das System unterscheidet zwei Hauptprodukttypen:
- **Backwerk** – Buchteln, Torten, Sonderbackwerk
- **Merchandising** – T-Shirts, Tassen, etc. (frei definierbar)

#### Backwaren-Kategorien (festes Dropdown)
| Kategorie | Beschreibung |
|-----------|-------------|
| Buchteln | Klassische Buchteln in verschiedenen Varianten |
| Torten | Torten und Kuchen aller Art |
| Sonderbackwerk | Frei definierbare Backwaren (z.B. Strudel, Mehlspeisen) |

#### Merchandising-Kategorien (frei definierbar)
z.B. T-Shirts, Tassen, Accessoires – vom Admin anlegbar.

#### Produktattribute
- Name (Pflichtfeld)
- Kategorie (Dropdown: Buchteln, Torten, Sonderbackwerk bzw. Merch-Kategorien)
- Produkttyp: backwerk / merch (NEU)
- Beschreibung (optional)
- Preis (für Verrechnung zwischen Gesellschaften)
- Bild-URL (optional)
- Verfügbarkeit (aktiv/inaktiv)

CRUD-Operationen für Admins.

**STATUS:** Grundfunktion vorhanden. Anpassung: Kategorien als festes Dropdown + Produkttyp-Feld ergänzen.

---

### B.3.2 Standorte (Zielorte)

Für interne Bestellungen werden folgende feste Standorte definiert:

| Standort | Typ |
|----------|-----|
| Café Prater | Café |
| Café Schönbrunn | Café |
| Event | Event-Team |
| Sales | Vertrieb |
| Backstube | Produktion |

**STATUS:** Nicht vorhanden. Einfache Umsetzung: Einmalig in Datenbank einfügen.

---

### B.3.3 Bestellwesen

#### Bestelltypen
| Typ | Besteller | Ziel |
|-----|-----------|------|
| Intern | Event, Sales, Café-Leitungen | Standort (Dropdown-Auswahl) |
| Extern | Privatpersonen, Firmen | Lieferadresse (Freitext) |

#### Bestellformular – Gemeinsame Felder
- Bestellart (Toggle: Intern / Extern)
- Lieferdatum (Datepicker, Pflichtfeld)
- Lieferzeit (Dropdown oder Timepicker, Pflichtfeld)
- Backwaren-Auswahl: Kategorie → Produkt → Stückzahl
- Möglichkeit mehrere Positionen hinzuzufügen
- Anmerkungen (Freitext, optional)

#### Bestellformular – Interne Bestellung
- Besteller-Name (Pflichtfeld)
- Zielstandort (Dropdown mit aktiven Standorten)

#### Bestellformular – Externe Bestellung
- Kundenname (Pflichtfeld)
- E-Mail (Pflichtfeld)
- Telefon (Pflichtfeld)
- Lieferadresse (Pflichtfeld)

#### Bestellstatus
pending → confirmed → preparing → ready → delivered

**STATUS:** Teilweise vorhanden (Externe Bestellung). Erweiterung erforderlich.

---

### B.3.4 Backstuben-Ansicht (Tagesübersicht)

Die Backstube benötigt eine übersichtliche Darstellung aller Bestellungen für einen bestimmten Tag.

#### Funktionen
- Datumsauswahl (Kalender oder Vor/Zurück-Navigation)
- Gruppierung nach Zielort/Lieferadresse
- Anzeige der Lieferzeit pro Bestellung
- Auflistung aller Backwaren mit Stückzahl
- Trennung: Interne vs. Externe Bestellungen

#### Lieferschein
- Button "Lieferschein drucken" pro Zielort
- PDF mit: Logo, Datum/Zeit, Zielort, Backwaren-Liste, Unterschriftsfeld

**STATUS:** Nicht vorhanden. Komplett neue Funktion.

---

### B.3.5 Finanzauswertung / Reporting

Einfache Auswertung für die Verrechnung zwischen Gesellschaften und Standorten.

#### Filterkriterien
- Zeitraum (Von-Bis Datum)
- Zielstandort (optional)
- Bestelltyp: intern/extern (optional)
- Produkttyp: Backwerk/Merchandising (optional)
- Kategorie (optional)

#### Ausgabe
- Tabelle: Was wurde wohin geliefert (Produkt, Menge, Wert)
- Was wurde produziert (aggregiert nach Produkt/Kategorie)
- Summe pro Standort
- Export als Excel/CSV und PDF

**STATUS:** Nicht vorhanden. Neue Funktion.

---

### B.3.6 Benutzerverwaltung

Die bestehende Benutzerverwaltung wird um Rollen erweitert.

| Rolle | Berechtigungen |
|-------|---------------|
| Admin | Vollzugriff: Stammdaten, Bestellungen, Auswertungen, Benutzerverwaltung |
| Backstube | Tagesansicht, Lieferscheine drucken, Bestellstatus ändern |
| Besteller | Bestellungen aufgeben, eigene Bestellungen einsehen |

**STATUS:** Grundfunktion vorhanden. Erweiterung um Rollen erforderlich.

---

## B.4 Datenmodell

### B.4.1 Tabelle: products (erweitert)
| Feld | Typ | Anmerkung |
|------|-----|-----------|
| id | INTEGER | PK |
| name | TEXT | Pflichtfeld |
| description | TEXT | Optional |
| price | REAL | Pflichtfeld |
| category | TEXT | Dropdown: Buchteln/Torten/Sonderbackwerk bzw. Merch-Kategorien |
| product_type | TEXT | NEU: 'backwerk' oder 'merch' |
| image_url | TEXT | Optional |
| available | INTEGER | 0/1 |

### B.4.2 Tabelle: orders (erweitert)
| Feld | Typ | Anmerkung |
|------|-----|-----------|
| id | INTEGER | PK |
| order_type | TEXT | NEU: 'internal' oder 'external' |
| location_id | INTEGER FK | NEU: Für interne Bestellungen → locations.id |
| delivery_date | DATE | NEU: Lieferdatum |
| delivery_time | TEXT | NEU: Lieferzeit (z.B. '08:30') |
| orderer_name | TEXT | NEU: Wer hat bestellt (intern) |
| customer_name | TEXT | Für extern |
| customer_email | TEXT | Für extern |
| customer_phone | TEXT | Für extern |
| customer_address | TEXT | Lieferadresse (extern) |
| total_price | REAL | |
| status | TEXT | pending, confirmed, ready, etc. |
| notes | TEXT | Anmerkungen |
| created_at | DATETIME | |

### B.4.3 Tabelle: order_items (bestehend)
| Feld | Typ | Anmerkung |
|------|-----|-----------|
| id | INTEGER | PK |
| order_id | INTEGER FK | → orders.id |
| product_id | INTEGER FK | → products.id |
| quantity | INTEGER | |
| price | REAL | |

### B.4.4 Neue Tabelle: locations
| Feld | Typ | Anmerkung |
|------|-----|-----------|
| id | INTEGER | PK |
| name | TEXT | z.B. 'Café Prater' |
| type | TEXT | cafe, event, sales, sonstiges |
| address | TEXT | Optional |
| active | INTEGER | 0/1 |

### B.4.5 Tabelle: users (bestehend)
| Feld | Typ | Anmerkung |
|------|-----|-----------|
| id | INTEGER | PK |
| username | TEXT | |
| password_hash | TEXT | |
| role | TEXT | admin, backstube, besteller |

---

## B.5 Technische Anforderungen

### B.5.1 Architektur (bestehend)
| Komponente | Technologie |
|-----------|-------------|
| Frontend | React + TypeScript + Vite + Tailwind CSS |
| Backend | Cloudflare Workers + Hono Framework |
| Datenbank | Cloudflare D1 (SQLite) |
| State Management | Zustand |
| Hosting | Cloudflare Pages + Workers |

### B.5.2 Sicherheitsanforderungen
- JWT-basierte Authentifizierung (statt Basic Auth)
- Rate Limiting für API-Endpunkte
- HTTPS-only
- Sichere Passwort-Richtlinien
- ACHTUNG: Aktuelles Admin-Passwort 'admin123' muss sofort geändert werden!

---

## B.6 Zusammenfassung Umsetzungsaufwand

| Arbeitspaket | Status | Aufwand |
|-------------|--------|---------|
| Kategorien fixieren (Dropdown) | Anpassung | 5 Min |
| Produkttyp-Feld ergänzen (backwerk/merch) | Neu | 30 Min |
| Merch-Toggle/Tabs im Frontend | Neu | 1-2h |
| Merch-Produkte anlegen (UI) | Neu | 1h |
| Standorte einfügen (5 feste) | Neu | 5 Min |
| Datenbank-Migration (orders erweitern) | Neu | 15 Min |
| Bestellformular erweitern (intern/extern, Datum, Zeit) | Anpassung | 1-1.5h |
| Backstuben-Tagesansicht | Neu | 1h |
| Lieferschein PDF | Neu | 45 Min |
| Finanzauswertung / Reporting | Neu | 30-45 Min |
| Rollen und Berechtigungen | Anpassung | 30 Min |
| JWT Auth + Sicherheit | Neu | 1h |
| Testing und Bugfixes | - | 1h |
| **GESAMT** | | **~8-12 Stunden** |

---

## B.7 Abnahmekriterien

1. Admin kann Produkte (Backwerk + Merch) mit Kategorien anlegen und verwalten
2. Admin kann Standorte anlegen und verwalten
3. Interner Besteller kann Backwaren für einen Standort mit Datum und Zeit bestellen
4. Externer Kunde kann Backwaren mit Lieferadresse und Datum/Zeit bestellen
5. Backstube kann Tagesübersicht für beliebiges Datum einsehen
6. Lieferschein kann als PDF generiert und gedruckt werden
7. Finanzauswertung zeigt Produktion und Lieferungen für frei wählbaren Zeitraum
8. Export der Auswertung als Excel/CSV möglich
9. Sichere Authentifizierung (kein Standardpasswort)
10. Rollen steuern Zugriff korrekt (Admin, Backstube, Besteller)

---

## B.8 Ansprechpartner

| Thema | Person |
|-------|--------|
| Funktionalität des Tools | Dilawar |
| Finanzberichte | Julia |
| Technische Infrastruktur (GitHub, Cloudflare) | Vanessa |
