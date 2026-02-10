# Pensn Tortenbestellung

Ein modernes Full-Stack Bestellsystem fuer Vollpension-Backwaren, optimiert fuer Cloudflare Workers und Pages.

## Tech Stack

### Backend

- **Cloudflare Workers** - Serverless Backend
- **Hono** - Schnelles Web Framework
- **D1 Database** - Cloudflare's SQLite Database
- **JWT (jose)** - Token-basierte Authentifizierung
- **bcryptjs** - Passwort-Hashing
- **TypeScript** - Type Safety

### Frontend

- **Vite + React** - Modern Frontend Setup
- **TypeScript** - Type Safety
- **Tailwind CSS** - Utility-first CSS
- **Zustand** - State Management
- **React Router** - Routing

## Projekt-Struktur

```
pensn_tortenbestellung/
├── backend/                  # Cloudflare Workers API
│   ├── src/
│   │   ├── routes/          # API Routes
│   │   │   ├── auth.ts      # Authentifizierung
│   │   │   ├── products.ts  # Produkte CRUD
│   │   │   ├── orders.ts    # Bestellungen
│   │   │   ├── locations.ts # Standorte
│   │   │   └── reports.ts   # Finanzauswertungen
│   │   ├── middleware/
│   │   │   ├── auth.ts      # JWT Auth + Role-based Access
│   │   │   └── rateLimit.ts # Rate Limiting
│   │   ├── types.ts         # TypeScript Types
│   │   └── index.ts         # Main Entry Point
│   ├── migrations/          # D1 Database Migrations
│   ├── wrangler.toml        # Cloudflare Configuration
│   └── package.json
│
├── frontend/                 # React Frontend
│   ├── src/
│   │   ├── pages/           # Page Components
│   │   │   ├── HomePage.tsx       # Produktuebersicht
│   │   │   ├── ProductPage.tsx    # Produktdetails
│   │   │   ├── CartPage.tsx       # Warenkorb
│   │   │   ├── CheckoutPage.tsx   # Bestellung aufgeben
│   │   │   ├── LoginPage.tsx      # Login
│   │   │   ├── AdminPage.tsx      # Admin Dashboard
│   │   │   ├── BackstubePage.tsx  # Backstube Tagesuebersicht
│   │   │   └── ReportPage.tsx     # Finanzauswertungen
│   │   ├── store/           # Zustand Stores
│   │   │   ├── authStore.ts # Auth State
│   │   │   └── cartStore.ts # Warenkorb State
│   │   ├── api/
│   │   │   └── client.ts    # Typisierter API Client
│   │   ├── types.ts         # Gemeinsame TypeScript Types
│   │   └── App.tsx          # Main App mit Routing
│   ├── public/
│   └── package.json
│
├── Pflichtenheft_Pensn_Backwaren.md  # Anforderungsdokumentation
├── OFFENE_FRAGEN.md                   # Offene Fragen & Status
├── CHANGELOG.md                       # Aenderungsprotokoll
└── package.json                       # Root Package (Workspaces)
```

## Installation

### 1. Repository klonen und Dependencies installieren

```bash
cd pensn_tortenbestellung
npm install
cd backend && npm install
cd ../frontend && npm install
cd ..
```

### 2. Cloudflare D1 Database erstellen

```bash
cd backend
npx wrangler d1 create tortenbestellung-db
```

Kopiere die `database_id` aus dem Output und fuege sie in `backend/wrangler.toml` ein:

```toml
[[d1_databases]]
binding = "DB"
database_name = "tortenbestellung-db"
database_id = "deine-database-id-hier"
```

### 3. Database Migrations ausfuehren

Lokal (fuer Development):

```bash
cd backend
npm run db:migrate
```

Fuer Production:

```bash
cd backend
npm run db:migrate:prod
```

### 4. Environment Variables

**Backend** (`backend/.dev.vars`):

```
ENVIRONMENT=development
JWT_SECRET=your-secret-key-here
```

**Frontend** (`frontend/.env`):

```
VITE_API_URL=http://localhost:8787/api
```

## Development

### Alles gleichzeitig starten (vom Root):

```bash
npm run dev
```

### Oder einzeln:

**Backend** (Port 8787):

```bash
cd backend
npm run dev
```

**Frontend** (Port 3000):

```bash
cd frontend
npm run dev
```

## Features

### Oeffentliche Features

- Produktuebersicht (Backwerk / Merchandising)
- Kategorien-Filter
- Detailansicht fuer jedes Produkt
- Warenkorb mit LocalStorage Persistierung
- Checkout-Prozess (intern & extern)
- Responsive Design

### Admin Features

- Produkt-Verwaltung (CRUD)
- Bestellungs-Uebersicht mit Statusverwaltung
- Standort-Verwaltung
- User-Verwaltung mit Rollen

### Backstube Features

- Tagesuebersicht aller Bestellungen
- Gruppierung nach Lieferort und -zeit
- Lieferschein-Druck
- Status-Updates fuer einzelne Bestellungen

### Finanzauswertung (Admin)

- Flexible Zeitraum-Filter
- Filter nach Standort, Produkttyp, Bestelltyp
- Aggregation nach Standort und Produkt
- CSV-Export

## Benutzerrollen

| Rolle     | Rechte                                           |
|-----------|--------------------------------------------------|
| admin     | Vollzugriff auf alle Funktionen                  |
| backstube | Tagesuebersicht, Bestellstatus aendern           |
| besteller | Interne Bestellungen aufgeben                    |

### Demo Admin-Zugangsdaten

```
E-Mail: admin@pensn.at
Passwort: admin123
```

## API Endpoints

### Oeffentlich

| Methode | Endpoint            | Beschreibung           |
|---------|---------------------|------------------------|
| GET     | /api/products       | Alle Produkte          |
| GET     | /api/products/:id   | Einzelnes Produkt      |
| POST    | /api/orders         | Bestellung erstellen   |

### Authentifizierung

| Methode | Endpoint           | Beschreibung     |
|---------|--------------------|------------------|
| POST    | /api/auth/login    | Login (JWT)      |
| GET     | /api/auth/me       | Aktueller User   |

### Geschuetzt (Auth erforderlich)

| Methode | Endpoint                | Rolle        | Beschreibung                  |
|---------|-------------------------|--------------|-------------------------------|
| POST    | /api/products           | admin        | Produkt erstellen             |
| PUT     | /api/products/:id       | admin        | Produkt aktualisieren         |
| DELETE  | /api/products/:id       | admin        | Produkt loeschen              |
| GET     | /api/orders             | alle         | Alle Bestellungen             |
| GET     | /api/orders/:id         | alle         | Einzelne Bestellung           |
| GET     | /api/orders/daily       | admin/back.  | Tagesbestellungen             |
| PATCH   | /api/orders/:id/status  | admin/back.  | Bestellstatus aendern         |
| GET     | /api/locations          | alle         | Aktive Standorte              |
| GET     | /api/locations/all      | admin        | Alle Standorte                |
| POST    | /api/locations          | admin        | Standort erstellen            |
| PUT     | /api/locations/:id      | admin        | Standort aktualisieren        |
| DELETE  | /api/locations/:id      | admin        | Standort loeschen             |
| GET     | /api/auth/users         | admin        | Alle Users                    |
| POST    | /api/auth/users         | admin        | User erstellen                |
| GET     | /api/reports            | admin        | Finanzauswertung              |
| GET     | /api/reports/export/csv | admin        | CSV-Export                    |

## Database Schema

### Tables

- **users** - Benutzer mit Rollen
- **products** - Produkte (Backwerk, Merch)
- **locations** - Standorte/Theken
- **orders** - Bestellungen (intern/extern)
- **order_items** - Bestellpositionen

Siehe `backend/migrations/` fuer das komplette Schema.

## Development Scripts

### Backend

```bash
npm run dev        # Development Server
npm run build      # TypeScript pruefen
npm run deploy     # Zu Cloudflare Workers deployen
npm run db:migrate # Lokale DB Migration
```

### Frontend

```bash
npm run dev     # Development Server
npm run build   # Production Build
npm run preview # Preview Production Build
```

## Deployment auf Cloudflare

### Backend (Workers)

```bash
cd backend
npx wrangler login
npm run db:migrate:prod
npm run deploy
```

### Frontend (Pages)

```bash
cd frontend
npm run build
npx wrangler pages deploy dist
```

Environment Variable `VITE_API_URL` in Cloudflare Pages setzen.

## Lizenz

MIT

## Autor

Pensn Team
