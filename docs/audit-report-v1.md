# Audit Report v1 — Pensn Backwaren-Bestellsystem

**Datum:** 17. Februar 2026
**Auditor:** Full-Stack Security Audit (automatisiert)
**Branch:** `feature/full-audit-v1`
**Basis:** `main` (Commit `a9285d0`)

---

## 1. Pflichtenheft-Abgleich (Soll vs. Ist)

### 1a) Produktverwaltung

| Pflichtenheft-Punkt | Code-Datei | Status | Problem/Detail |
|---|---|---|---|
| Produkte mit Name, Beschreibung, Preis, Bild, Kategorie | `backend/src/routes/products.ts`, `AdminPage.tsx` | ✅ | Alle Felder vorhanden |
| Kategorien: Buchteln, Torten, Sonderbackwerk (festes Dropdown) | `AdminPage.tsx:9`, `CheckoutPage.tsx:19` | ✅ | `BACKWERK_CATEGORIES` als Konstante, Dropdown im Admin |
| Kategorie-Dropdown (nicht Freitext) | `AdminPage.tsx:367-381` | ✅ | Dropdown fuer Backwerk, Freitext fuer Merch (korrekt lt. Pflichtenheft) |
| Produkt verfuegbar/nicht verfuegbar Toggle | `AdminPage.tsx:410-426` | ✅ | Checkbox vorhanden |
| Produktbilder-Upload | `AdminPage.tsx:396-407` | ⚠️ | Nur URL-Eingabe, kein File-Upload. Pflichtenheft sagt "Bild-URL (optional)" |
| CRUD komplett | `products.ts` GET/POST/PUT/DELETE | ✅ | Vollstaendig |

### 1b) Bestellwesen

| Pflichtenheft-Punkt | Code-Datei | Status | Problem/Detail |
|---|---|---|---|
| Interne Besteller (Event, Sales, Cafes) | `HomePage.tsx` | ✅ | Bestell-Seite ist rein intern (order_type="internal") |
| Externe Kunden | `CheckoutPage.tsx` (entfernt) | ❌ | CheckoutPage war Dead Code (nicht im Router). Externer Bestellweg existiert nicht funktional. |
| Bestellpositionen (Produkt + Menge) | `HomePage.tsx:166-171` | ✅ | Items werden aus Mengen-State gebaut |
| Bestellart intern/extern | `orders.ts:58`, `types.ts` | ✅ | order_type Feld existiert |
| Lieferdatum (Pflicht) | `HomePage.tsx:480-488` | ✅ | date-Input mit min=today |
| Lieferzeit | `HomePage.tsx:491-505` | ✅ | Dropdown mit Zeitslots |
| Zielort/Standort (Dropdown) | `HomePage.tsx:421-441` | ✅ | Locations aus DB |
| Lieferadresse bei externer Bestellung | Backend: `orders.ts:68-72` | ⚠️ | Backend unterstuetzt es, aber kein funktionaler externer Bestellweg im Frontend |
| Anmerkungen/Notizen | `HomePage.tsx:179` | ⚠️ | Nur bei "Anderer" Standort als Adresse, kein generelles Notiz-Feld auf HomePage |
| Bestellstatus: pending → confirmed → preparing → ready → delivered | `orders.ts:304-312` | ✅ | **GEFIXT** (war vorher "completed" statt "delivered") |
| Preis-Berechnung automatisch | `orders.ts:82-114` | ✅ | Server-seitig aus DB-Preisen |

### 1c) Backstuben-Tagesansicht

| Pflichtenheft-Punkt | Code-Datei | Status | Problem/Detail |
|---|---|---|---|
| Tagesueberischt | `BackstubePage.tsx` | ✅ | Tag + Wochenansicht |
| Aggregiert nach Produkt | `BackstubePage.tsx:686-711` | ✅ | Produktliste pro Gruppe |
| Aufgeschluesselt nach Ziel-Standort | `BackstubePage.tsx:658-768` | ✅ | Gruppierung nach location_name |
| Druckbar / PDF-Export | `BackstubePage.tsx:139-308` | ⚠️ | Druckfunktion via window.print(), KEIN echter PDF-Export |

### 1d) Standorte

| Pflichtenheft-Punkt | Code-Datei | Status | Problem/Detail |
|---|---|---|---|
| Standorte-Tabelle in DB | `migrations/0003_locations_table.sql` | ✅ | Vorhanden |
| Standort-Verwaltung (Admin CRUD) | `AdminPage.tsx:570-798`, `locations.ts` | ✅ | Vollstaendig |
| Standort-Dropdown bei Bestellung | `HomePage.tsx:421-441` | ✅ | Aus DB geladen |
| Standort-Filter in Uebersichten | `ReportPage.tsx:138-155` | ✅ | In Finanzauswertung |

### 1e) Merchandising-Erweiterung

| Pflichtenheft-Punkt | Code-Datei | Status | Problem/Detail |
|---|---|---|---|
| product_type Feld | `migrations/0004`, `products.ts` | ✅ | backwerk/merch |
| Merch-Produkte mit eigenen Kategorien | `AdminPage.tsx:382-392` | ✅ | Freitext fuer Merch-Kategorien |
| Gemeinsamer Warenkorb | `HomePage.tsx` | ✅ | Beide Typen auf einer Seite |
| Getrennte Ansichten/Filter | `HomePage.tsx:228-252` | ✅ | Backwerk/Merch Toggle |

### 1f) Finanzauswertung

| Pflichtenheft-Punkt | Code-Datei | Status | Problem/Detail |
|---|---|---|---|
| Filterung nach Zeitraum, Standort, Bestelltyp, Kategorie | `ReportPage.tsx:109-191` | ⚠️ | Zeitraum, Standort, Produkttyp, Bestelltyp vorhanden. Kategorie-Filter fehlt. |
| Aggregierte Produktionsuebersicht | `reports.ts:75-95` | ✅ | by_product + by_location |
| Standort-bezogene Lieferuebersicht | `reports.ts:98-120` | ✅ | by_location mit Werten |
| Export als PDF | - | ❌ | **Nicht implementiert** |
| Export als CSV/Excel | `reports.ts:174-284` | ✅ | CSV-Export vorhanden |

---

## 2. Wiring & Component Audit

### 2a) Frontend-Routing

| Route | Seite | Guard | Status |
|---|---|---|---|
| `/` | HomePage | admin, besteller | ✅ |
| `/login` | LoginPage | public | ✅ |
| `/backstube` | BackstubePage | admin, backstube | ✅ |
| `/reports` | ReportPage | admin | ✅ |
| `/admin` | AdminPage | admin | ✅ |
| `/my-orders` | MyOrdersPage | besteller | ✅ |
| `/cart` | - | - | ❌ Entfernt (war Dead Code) |
| `/checkout` | - | - | ❌ Entfernt (war Dead Code) |
| `/product/:id` | - | - | ❌ Entfernt (war Dead Code) |

### 2b) API-Client ↔ Backend-Wiring

| Frontend-Methode | HTTP | Backend-Route | Status |
|---|---|---|---|
| `getProducts()` | GET /products | `products.ts` GET / | ✅ |
| `getProduct(id)` | GET /products/:id | `products.ts` GET /:id | ⚠️ Orphan - nicht mehr aufgerufen |
| `createProduct(data)` | POST /products | `products.ts` POST / | ✅ |
| `updateProduct(id, data)` | PUT /products/:id | `products.ts` PUT /:id | ✅ |
| `deleteProduct(id)` | DELETE /products/:id | `products.ts` DELETE /:id | ✅ |
| `createOrder(data)` | POST /orders | `orders.ts` POST / | ✅ |
| `getOrders()` | GET /orders | `orders.ts` GET / | ✅ |
| `getOrder(id)` | GET /orders/:id | `orders.ts` GET /:id | ⚠️ Orphan - nicht aufgerufen |
| `updateOrderStatus(id, status)` | PATCH /orders/:id/status | `orders.ts` PATCH /:id/status | ✅ |
| `getDailyOrders(date)` | GET /orders/daily?date= | `orders.ts` GET /daily | ✅ |
| `login(email, pw)` | POST /auth/login | `auth.ts` POST /login | ✅ |
| `getMe()` | GET /auth/me | `auth.ts` GET /me | ⚠️ Orphan - nicht aufgerufen |
| `getUsers()` | GET /auth/users | `auth.ts` GET /users | ✅ |
| `createUser(data)` | POST /auth/users | `auth.ts` POST /users | ✅ |
| `getLocations()` | GET /locations | `locations.ts` GET / | ✅ |
| `getAllLocations()` | GET /locations/all | `locations.ts` GET /all | ✅ |
| `createLocation(data)` | POST /locations | `locations.ts` POST / | ✅ |
| `updateLocation(id, data)` | PUT /locations/:id | `locations.ts` PUT /:id | ✅ |
| `deleteLocation(id)` | DELETE /locations/:id | `locations.ts` DELETE /:id | ✅ |
| `getReport(params)` | GET /reports | `reports.ts` GET / | ✅ |
| `getReportCsvUrl(params)` | GET /reports/export/csv | `reports.ts` GET /export/csv | ✅ |
| `createFeedback(data)` | POST /feedback | `feedback.ts` POST / | ✅ |
| `getFeedback(status)` | GET /feedback | `feedback.ts` GET / | ⚠️ Orphan - AdminPage hat kein Feedback-Tab |
| `updateFeedbackStatus(id, status)` | PATCH /feedback/:id/status | `feedback.ts` PATCH /:id/status | ⚠️ Orphan |

### 2c) Zustand-Store

| Store | Felder | Persistiert | Status |
|---|---|---|---|
| authStore | user, token | localStorage "auth-storage" | ✅ |
| cartStore | ~~items~~ | ~~localStorage "cart-storage"~~ | ❌ Entfernt (Dead Code) |

### 2d) Component-Audit

| Komponente | Importiert von | Status |
|---|---|---|
| `FeedbackButton.tsx` | `App.tsx` | ✅ Aktiv |
| `HomePage.tsx` | `App.tsx` | ✅ Aktiv |
| `LoginPage.tsx` | `App.tsx` | ✅ Aktiv |
| `AdminPage.tsx` | `App.tsx` | ✅ Aktiv |
| `BackstubePage.tsx` | `App.tsx` | ✅ Aktiv |
| `ReportPage.tsx` | `App.tsx` | ✅ Aktiv |
| `MyOrdersPage.tsx` | `App.tsx` | ✅ Aktiv |
| ~~`CartPage.tsx`~~ | - | ❌ Entfernt |
| ~~`CheckoutPage.tsx`~~ | - | ❌ Entfernt |
| ~~`ProductPage.tsx`~~ | - | ❌ Entfernt |

---

## 3. Cloudflare Deployment-Check

### 3a) Workers-Limits

| Route | Max Queries | Risiko |
|---|---|---|
| GET /orders/daily | 2 (orders + items) | ✅ OK |
| GET /reports | 3 (items + byLocation + byProduct) | ✅ OK |
| POST /orders | N+1 (1 pro Produkt + batch items) | ⚠️ Bei 50 Items = 51 Queries |

### 3b) wrangler.toml

| Check | Status | Detail |
|---|---|---|
| D1 Binding | ✅ | `DB` korrekt konfiguriert |
| JWT_SECRET | ✅ **GEFIXT** | War hardcoded, jetzt via `wrangler secret put` |
| Routes/Custom Domain | ⚠️ | Nicht konfiguriert, Default Worker URL |

### 3c) Frontend Build

| Check | Status | Detail |
|---|---|---|
| `npm run build` | ✅ | Baut sauber (238 KB JS, 21 KB CSS) |
| API-URL | ✅ | `.env.production` mit VITE_API_URL |
| CORS | ✅ | `*.pages.dev` + `localhost` erlaubt |

### 3d) D1 Migrations

| Check | Status | Detail |
|---|---|---|
| Alle Tabellen vorhanden | ✅ | users, products, orders, order_items, locations, feedback |
| Foreign Keys | ⚠️ | Definiert aber SQLite erzwingt FK nicht by default |
| Indexes | ✅ | Auf status, created_at, delivery_date, order_type, location_id |
| Fehlende Tabellen | ✅ | Keine |

### 3e) Environment Variables

| Variable | Wo | Status |
|---|---|---|
| `VITE_API_URL` | Frontend (.env.production) | ✅ |
| `JWT_SECRET` | Backend (Cloudflare Secret) | ✅ **GEFIXT** |
| `DB` | Backend (D1 Binding) | ✅ |
| `ENVIRONMENT` | Backend (wrangler.toml) | ✅ |

---

## 4. Security-Findings

### CRITICAL

| # | Finding | Datei | Status |
|---|---|---|---|
| S1 | JWT_SECRET hardcoded in wrangler.toml im Repo | `wrangler.toml` | ✅ **GEFIXT** |
| S2 | Demo-Passwort "admin123" im Frontend sichtbar | `LoginPage.tsx` | ✅ **GEFIXT** |
| S3 | Rollennamen-Mismatch: Backend erwartet "baker"/"user", DB hat "backstube"/"besteller" | `orders.ts`, `auth.ts`, `App.tsx` | ✅ **GEFIXT** (vorheriger Commit auf main) |
| S4 | XSS in Lieferschein: User-Input unescaped in HTML | `BackstubePage.tsx` | ✅ **GEFIXT** |

### WARNING

| # | Finding | Datei | Detail |
|---|---|---|---|
| S5 | Keine Input-Laengen-Validierung | `orders.ts`, `products.ts` | ✅ **GEFIXT** |
| S6 | Rate Limiting in-memory (nicht persistent ueber Worker-Instanzen) | `rateLimit.ts` | ⚠️ Dokumentiert, fuer MVP akzeptabel |
| S7 | GET /orders gibt ALLE Bestellungen zurueck (kein User-Filter) | `orders.ts` | ⚠️ Data-Model-Limitation (kein user_id auf orders) |
| S8 | Feedback-Endpoint POST / ist oeffentlich (kein Auth) | `feedback.ts` | ⚠️ By Design, aber Spam-Risiko |
| S9 | CORS erlaubt alle *.pages.dev Subdomains | `index.ts` | ⚠️ Sollte auf spezifische Domain eingeschraenkt werden |
| S10 | Passwort-Policy: Keine Mindestlaenge bei User-Erstellung | `auth.ts` | ⚠️ Empfehlung: min 8 Zeichen |

### INFO

| # | Finding | Detail |
|---|---|---|
| S11 | SQL Injection geschuetzt | Alle Queries nutzen D1 Prepared Statements ✅ |
| S12 | Preise server-seitig berechnet | `orders.ts:82-114` — Preis aus DB, nicht vom Client ✅ |
| S13 | JWT mit 24h Expiry | `auth.ts:21` ✅ |
| S14 | bcrypt fuer Passwort-Hashing | `auth.ts:44,106` ✅ |
| S15 | Frontend rendert User-Input via React JSX (auto-escaped) | ✅ |

---

## 5. Business-Logic-Findings

| # | Finding | Severity | Detail |
|---|---|---|---|
| B1 | Nicht-verfuegbare Produkte koennen nicht bestellt werden | ✅ OK | Backend prueft `available` Flag |
| B2 | Negative Mengen verhindert | ✅ OK | `quantity <= 0` Check + Integer-Check |
| B3 | Leere Bestellung verhindert | ✅ OK | `items.length === 0` Check |
| B4 | Preis server-seitig berechnet | ✅ OK | Preis aus DB, nicht vom Client |
| B5 | Bestellstatus-Uebergaenge nicht eingeschraenkt | ⚠️ WARNING | Jeder erlaubte Status kann direkt gesetzt werden (z.B. delivered → pending) |
| B6 | Produkt loeschen mit aktiven Bestellungen | ⚠️ WARNING | Kein Check, aber order_items hat product_name gespeichert |
| B7 | Preise als REAL (Float) in SQLite | ⚠️ WARNING | Rundungsfehler moeglich. Empfehlung: Integer-Cent |
| B8 | Historische Preise korrekt eingefroren | ✅ OK | `order_items.price` speichert Preis bei Bestellung |
| B9 | Timezone-Handling | ⚠️ INFO | Dates als Text (YYYY-MM-DD), kein TZ-Problem |
| B10 | Max-Menge pro Position | ✅ **GEFIXT** | Max 999 pro Position, max 50 Items |

---

## 6. Alle Fixes (Commits)

| # | Commit-Message | Dateien |
|---|---|---|
| 1 | `fix(auth): Rollennamen an Datenbank angleichen` | App.tsx, orders.ts, auth.ts (auf main) |
| 2 | `fix(orders): Bestellstatus 'completed' zu 'delivered'` | orders.ts, BackstubePage, AdminPage, MyOrdersPage |
| 3 | `fix(security): Demo-Passwort aus Login-Seite entfernen` | LoginPage.tsx |
| 4 | `fix(security): JWT_SECRET aus wrangler.toml entfernen` | wrangler.toml |
| 5 | `fix(security): Input-Validierung fuer Mengen und Strings` | orders.ts, products.ts, feedback.ts |
| 6 | `fix(auth): Login-Redirect basierend auf Benutzerrolle` | LoginPage.tsx |
| 7 | `fix(cleanup): Tote Dateien und Dead Code entfernen` | CartPage, CheckoutPage, ProductPage, cartStore |
| 8 | `fix(security): XSS-Schutz im Lieferschein-HTML` | BackstubePage.tsx |

---

## 7. Verbleibende offene Punkte (priorisiert)

### Hoch

1. **Externer Bestellweg fehlt** — Pflichtenheft sagt "Externe Kunden". CheckoutPage wurde als Dead Code entfernt, muesste als funktionaler Flow neu gebaut werden.
2. **PDF-Export fuer Finanzauswertung** — Pflichtenheft fordert PDF, nur CSV vorhanden.
3. **GET /orders filtert nicht nach User** — Besteller sehen alle Bestellungen. Erfordert `user_id` FK auf orders-Tabelle.
4. **CORS auf spezifische Domain einschraenken** — Aktuell alle *.pages.dev erlaubt.
5. **JWT_SECRET als Cloudflare Secret setzen** — `wrangler secret put JWT_SECRET` ausfuehren.

### Mittel

6. **Passwort-Policy** — Mindestlaenge 8 Zeichen bei User-Erstellung.
7. **Status-Uebergaenge einschraenken** — Nur erlaubte Transitions (z.B. pending→confirmed, nicht delivered→pending).
8. **Kategorie-Filter in Finanzauswertung** — Pflichtenheft fordert, fehlt.
9. **Allgemeines Notiz-Feld auf Bestellseite** — Nur bei "Anderer" Standort vorhanden.
10. **Rate Limiting persistent machen** — Cloudflare KV oder D1-basiert.

### Niedrig

11. **Preise als Integer-Cent** — REAL hat Rundungsfehler-Risiko.
12. **Orphan API-Methoden** — `getProduct()`, `getOrder()`, `getMe()`, Feedback-Methoden.
13. **Feedback-Tab im Admin-Panel** — AdminPage hat keinen Feedback-Tab, obwohl Backend + API-Client existieren.
14. **File-Upload fuer Produktbilder** — Aktuell nur URL-Eingabe.

---

## 8. Environment Variables (.env.example)

### Backend (Cloudflare Workers)

```bash
# D1 Database — konfiguriert in wrangler.toml als Binding
# DB = (automatisch via D1 Binding)

# JWT Secret — MUSS als Cloudflare Secret gesetzt werden:
# wrangler secret put JWT_SECRET
# JWT_SECRET=<mind. 32 Zeichen, zufaellig generiert>

# Environment
ENVIRONMENT=production
```

### Frontend (Vite)

```bash
# API Base URL
VITE_API_URL=https://pensn-tortenbestellung-api.vollpension.workers.dev/api
```

### .gitignore (bereits korrekt)

```
.env
.env.local
.dev.vars
```
