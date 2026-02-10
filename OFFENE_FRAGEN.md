# Offene Fragen & Umsetzungsstatus

Letzte Aktualisierung: 10. Februar 2026

---

## Fragen an Dilawar (Funktionalitaet)

### Bestellwesen
- [ ] **Bestellfristen:** Bis wann muss eine Bestellung fuer den naechsten Tag spaetestens aufgegeben werden? (z.B. 16:00 Uhr am Vortag?)
- [ ] **Sperrzeiten:** Sollen Bestellungen nur fuer bestimmte Tage moeglich sein? (z.B. keine Bestellungen fuer Sonntag/Feiertage?)
- [ ] **Mindestbestellmenge:** Gibt es Mindestbestellmengen pro Produkt oder Mindestbestellwerte?
- [ ] **Stornierung:** Wer darf Bestellungen stornieren? Nur Admin oder auch der urspruengliche Besteller?
- [ ] **Status-Workflow:** Ist der aktuelle Workflow (pending → confirmed → preparing → ready → delivered) ausreichend?

### Produkte
- [ ] **Saisonale Produkte:** Sollen Produkte zeitgesteuert aktiviert/deaktiviert werden koennen?
- [ ] **Produktvarianten:** Werden Varianten benoetigt? (z.B. glutenfrei, vegan)
- [ ] **Merch-Kategorien:** Welche Merchandising-Kategorien sollen initial angelegt werden?

### Standorte
- [ ] **Weitere Standorte:** Gibt es weitere Standorte ausser Cafe Prater, Cafe Schoenbrunn, Event, Sales, Backstube?
- [ ] **Lieferzeiten pro Standort:** Sollen Standorte spezifische Lieferzeiten haben?

---

## Fragen an Julia (Finanzen)

### Verrechnung
- [ ] **Unterschiedliche Preise:** Sind unterschiedliche Preise fuer interne vs. externe Bestellungen gewuenscht?
- [ ] **Rechnungserstellung:** Soll das System Rechnungen generieren oder reicht die CSV-Exportfunktion?
- [ ] **Buchhaltungsintegration:** Gibt es eine Buchhaltungssoftware, mit der die Daten kompatibel sein muessen?
- [ ] **MwSt-Behandlung:** Wie soll die Mehrwertsteuer in den Reports ausgewiesen werden?

### Reports
- [ ] **Zusaetzliche Exportformate:** Wird Excel (XLSX) oder PDF zusaetzlich zu CSV benoetigt?
- [ ] **Automatische Reports:** Sollen Reports automatisch per Email versendet werden? (z.B. woechentlich/monatlich)
- [ ] **Zusaetzliche Metriken:** Welche weiteren Kennzahlen werden benoetigt?

---

## Fragen an Vanessa (Technik)

### Infrastruktur
- [ ] **Domain:** Welche Domain soll fuer Production verwendet werden?
- [ ] **Cloudflare Zugaenge:** Sind alle notwendigen Cloudflare-Zugaenge eingerichtet?
- [ ] **D1 Database:** Soll eine separate Production-Datenbank erstellt werden?
- [ ] **Environment Variables:** JWT_SECRET fuer Production festlegen

### Bilder
- [ ] **Bildspeicherung:** Wo sollen Produktbilder gespeichert werden? (Cloudflare R2, Images, extern?)
- [ ] **Bildupload:** Soll ein direkter Upload im Admin-Panel moeglich sein?

### Benachrichtigungen
- [ ] **E-Mail Provider:** Welcher E-Mail-Service soll fuer Benachrichtigungen verwendet werden? (Resend, SendGrid, etc.)
- [ ] **Welche E-Mails:** Bestellbestaetigung? Status-Updates? Tages-Zusammenfassung fuer Backstube?

### Sicherheit
- [ ] **Admin-Passwort:** Standardpasswort 'admin123' muss fuer Production geaendert werden!
- [ ] **Backup-Strategie:** Sollen regelmaessige Datenbank-Backups eingerichtet werden?

---

## Technische Entscheidungen

### Bereits umgesetzt

| Entscheidung | Loesung | Begruendung |
|--------------|---------|-------------|
| Authentifizierung | JWT (jose) | Standardisiert, stateless, gut fuer Cloudflare Workers |
| Passwort-Hashing | bcryptjs | Bewährter Standard, funktioniert in Workers |
| Rate Limiting | Eigene Middleware | Einfache Implementierung fuer D1 |
| State Management | Zustand | Leichtgewichtig, TypeScript-Support |
| Styling | Tailwind CSS | Schnelle Entwicklung, konsistentes Design |

### Noch zu entscheiden

| Thema | Optionen | Empfehlung |
|-------|----------|------------|
| Bildspeicherung | Cloudflare R2 / Images | R2 fuer mehr Flexibilitaet |
| E-Mail | Resend / SendGrid | Resend (einfache API) |
| PDF-Generierung | Browser-Print / jsPDF | Browser-Print (bereits implementiert) |
| Monitoring | Cloudflare Analytics | Bereits in Cloudflare enthalten |

---

## Umsetzungsstatus

Basierend auf Pflichtenheft v1.1 vom 10. Februar 2026

### B.3.1 Produktverwaltung

| Anforderung | Status | Anmerkung |
|-------------|--------|-----------|
| Produkttypen (Backwerk/Merch) | Umgesetzt | product_type Feld vorhanden |
| Backwaren-Kategorien (Dropdown) | Umgesetzt | Buchteln, Torten, Sonderbackwerk |
| Merch-Kategorien (frei definierbar) | Umgesetzt | Im Admin anlegbar |
| CRUD-Operationen | Umgesetzt | Admin-Panel vollstaendig |
| Produktbilder | Teilweise | Nur URL-Eingabe, kein Upload |

### B.3.2 Standorte

| Anforderung | Status | Anmerkung |
|-------------|--------|-----------|
| Locations-Tabelle | Umgesetzt | Mit type, address, active |
| Feste Standorte | Offen | Muessen initial eingefuegt werden |
| CRUD fuer Standorte | Umgesetzt | Im Admin-Panel |

### B.3.3 Bestellwesen

| Anforderung | Status | Anmerkung |
|-------------|--------|-----------|
| Interne Bestellungen | Umgesetzt | Mit Standort-Auswahl |
| Externe Bestellungen | Umgesetzt | Mit Lieferadresse |
| Bestellformular (gemeinsame Felder) | Umgesetzt | Datum, Zeit, Anmerkungen |
| Bestellstatus-Workflow | Umgesetzt | 6 Status verfuegbar |
| Mehrere Positionen | Umgesetzt | Dynamisch hinzufuegbar |

### B.3.4 Backstuben-Ansicht

| Anforderung | Status | Anmerkung |
|-------------|--------|-----------|
| Datumsauswahl | Umgesetzt | Kalender + Vor/Zurueck |
| Gruppierung nach Zielort | Umgesetzt | Mit Lieferzeit |
| Backwaren-Aggregation | Umgesetzt | Summe pro Produkt |
| Trennung intern/extern | Umgesetzt | In Gruppierung |
| Lieferschein-Druck | Umgesetzt | Browser-Print |
| Status-Aenderung | Umgesetzt | Dropdown pro Bestellung |

### B.3.5 Finanzauswertung

| Anforderung | Status | Anmerkung |
|-------------|--------|-----------|
| Zeitraum-Filter | Umgesetzt | Von/Bis Datum |
| Standort-Filter | Umgesetzt | Dropdown |
| Bestelltyp-Filter | Umgesetzt | intern/extern |
| Produkttyp-Filter | Umgesetzt | Backwerk/Merch |
| Tabelle mit Details | Umgesetzt | Nach Standort/Produkt |
| CSV-Export | Umgesetzt | Button vorhanden |
| Excel-Export | Offen | Nicht implementiert |
| PDF-Export | Offen | Nicht implementiert |

### B.3.6 Benutzerverwaltung

| Anforderung | Status | Anmerkung |
|-------------|--------|-----------|
| Rollen (Admin/Backstube/Besteller) | Umgesetzt | In auth.ts |
| Rollenbasierte Zugriffskontrolle | Umgesetzt | requireRole Middleware |
| User-CRUD | Umgesetzt | Im Admin-Panel |
| Passwort-Aenderung | Offen | Nicht implementiert |

### B.5 Technische Anforderungen

| Anforderung | Status | Anmerkung |
|-------------|--------|-----------|
| JWT-Authentifizierung | Umgesetzt | jose Library |
| Rate Limiting | Umgesetzt | Middleware vorhanden |
| HTTPS-only | Umgesetzt | Cloudflare Standard |
| Sichere Passwoerter | Offen | bcrypt vorhanden, aber Standardpasswort noch aktiv |

### B.7 Abnahmekriterien

| Nr. | Kriterium | Status |
|-----|-----------|--------|
| 1 | Produkte (Backwerk + Merch) anlegen/verwalten | Erfuellt |
| 2 | Standorte anlegen/verwalten | Erfuellt |
| 3 | Interne Bestellung mit Standort/Datum/Zeit | Erfuellt |
| 4 | Externe Bestellung mit Adresse/Datum/Zeit | Erfuellt |
| 5 | Backstube Tagesuebersicht | Erfuellt |
| 6 | Lieferschein drucken | Erfuellt (Browser-Print) |
| 7 | Finanzauswertung mit Zeitraum | Erfuellt |
| 8 | Export als CSV | Erfuellt |
| 9 | Sichere Authentifizierung | Teilweise (JWT ja, Passwort aendern!) |
| 10 | Rollen-Zugriffssteuerung | Erfuellt |

---

## Naechste Schritte

### Prioritaet Hoch
1. [ ] Admin-Passwort fuer Production aendern
2. [ ] Initiale Standorte in Datenbank einfuegen
3. [ ] Production Deployment auf Cloudflare

### Prioritaet Mittel
4. [ ] Produktbilder-Upload implementieren
5. [ ] E-Mail-Benachrichtigungen einrichten
6. [ ] Passwort-Aenderung fuer Benutzer

### Prioritaet Niedrig
7. [ ] Excel-Export (XLSX)
8. [ ] PDF-Export fuer Reports
9. [ ] Automatische Tages-Reports per E-Mail
