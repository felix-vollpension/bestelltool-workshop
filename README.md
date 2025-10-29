# Pensn Tortenbestellung

Ein modernes Full-Stack Projekt für Tortenbestellungen, optimiert für Cloudflare Workers und Pages.

## 🏗️ Tech Stack

### Backend

- **Cloudflare Workers** - Serverless Backend
- **Hono** - Schnelles Web Framework
- **D1 Database** - Cloudflare's SQLite Database
- **TypeScript** - Type Safety

### Frontend

- **Vite + React** - Modern Frontend Setup
- **TypeScript** - Type Safety
- **Tailwind CSS** - Utility-first CSS
- **Zustand** - State Management
- **React Router** - Routing

## 📁 Projekt-Struktur

```
pensn_tortenbestellung/
├── backend/                  # Cloudflare Workers API
│   ├── src/
│   │   ├── routes/          # API Routes (products, orders, auth)
│   │   ├── middleware/      # Auth Middleware
│   │   ├── types.ts         # TypeScript Types
│   │   └── index.ts         # Main Entry Point
│   ├── migrations/          # D1 Database Migrations
│   ├── wrangler.toml        # Cloudflare Configuration
│   └── package.json
│
├── frontend/                 # React Frontend
│   ├── src/
│   │   ├── pages/           # Page Components
│   │   ├── store/           # Zustand Stores
│   │   ├── api/             # API Client
│   │   ├── types.ts         # TypeScript Types
│   │   └── App.tsx          # Main App Component
│   ├── public/
│   └── package.json
│
└── package.json             # Root Package (Workspaces)
```

## 🚀 Installation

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

Kopiere die `database_id` aus dem Output und füge sie in `backend/wrangler.toml` ein:

```toml
[[d1_databases]]
binding = "DB"
database_name = "tortenbestellung-db"
database_id = "deine-database-id-hier"
```

### 3. Database Migrations ausführen

Lokal (für Development):

```bash
cd backend
npm run db:migrate
```

Für Production:

```bash
cd backend
npm run db:migrate:prod
```

### 4. Environment Variables

**Backend** (`backend/.dev.vars`):

```
ENVIRONMENT=development
```

**Frontend** (`frontend/.env`):

```
VITE_API_URL=http://localhost:8787/api
```

Für Production (Cloudflare Pages):

```
VITE_API_URL=https://deine-api.workers.dev/api
```

## 🏃 Development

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

Frontend ist dann verfügbar unter: `http://localhost:3000`
Backend API unter: `http://localhost:8787`

## 📦 Features

### Öffentliche Features

- ✅ Tortenübersicht mit Bildern
- ✅ Kategorien-Filter
- ✅ Detailansicht für jede Torte
- ✅ Warenkorb mit LocalStorage Persistierung
- ✅ Checkout-Prozess mit Kundenformular
- ✅ Responsive Design

### Admin Features (geschützt)

- ✅ Produkt-Verwaltung (CRUD)
- ✅ Bestellungs-Übersicht
- ✅ Bestellstatus-Verwaltung
- ✅ User-Verwaltung

### Demo Admin-Zugangsdaten

```
E-Mail: admin@pensn.at
Passwort: admin123
```

## 🚀 Deployment auf Cloudflare

### Backend (Workers) deployen

1. Bei Cloudflare anmelden:

```bash
cd backend
npx wrangler login
```

2. Database ID in `wrangler.toml` aktualisieren (siehe Installation Schritt 2)

3. Production Database migrieren:

```bash
npm run db:migrate:prod
```

4. Backend deployen:

```bash
npm run deploy
```

Die Worker URL notieren (z.B. `https://pensn-tortenbestellung-api.your-subdomain.workers.dev`)

### Frontend (Pages) deployen

1. Frontend bauen:

```bash
cd frontend
npm run build
```

2. Zu Cloudflare Pages deployen:

```bash
npx wrangler pages deploy dist
```

3. Bei Cloudflare Pages die Environment Variable setzen:
   - Gehe zu deinem Pages Projekt
   - Settings → Environment Variables
   - Füge hinzu: `VITE_API_URL` = `https://deine-worker-url.workers.dev/api`
   - Rebuild auslösen

## 📊 Database Schema

### Tables

- **users** - Admin Benutzer
- **products** - Torten/Produkte
- **orders** - Bestellungen
- **order_items** - Bestellpositionen

Siehe `backend/migrations/0001_initial_schema.sql` für das komplette Schema.

## 🔧 API Endpoints

### Öffentlich

- `GET /api/products` - Alle Produkte
- `GET /api/products/:id` - Einzelnes Produkt
- `POST /api/orders` - Bestellung erstellen

### Geschützt (Auth erforderlich)

- `POST /api/products` - Produkt erstellen
- `PUT /api/products/:id` - Produkt aktualisieren
- `DELETE /api/products/:id` - Produkt löschen
- `GET /api/orders` - Alle Bestellungen
- `GET /api/orders/:id` - Einzelne Bestellung
- `PATCH /api/orders/:id/status` - Bestellstatus ändern
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Aktueller User
- `GET /api/auth/users` - Alle Users
- `POST /api/auth/users` - User erstellen

## 🛠️ Development Scripts

### Root

- `npm run dev` - Backend + Frontend gleichzeitig
- `npm run build` - Alles bauen
- `npm run deploy` - Alles deployen

### Backend

- `npm run dev` - Development Server
- `npm run deploy` - Zu Cloudflare Workers deployen
- `npm run db:migrate` - Lokale DB Migration
- `npm run db:migrate:prod` - Production DB Migration

### Frontend

- `npm run dev` - Development Server
- `npm run build` - Production Build
- `npm run preview` - Preview Production Build
- `npm run deploy` - Zu Cloudflare Pages deployen

## 📝 Todos für Production

- [ ] JWT statt Basic Auth implementieren
- [ ] Rate Limiting hinzufügen
- [ ] Bilder-Upload Funktion (z.B. Cloudflare Images)
- [ ] E-Mail Benachrichtigungen (z.B. mit Resend)
- [ ] Zahlungsintegration (z.B. Stripe)
- [ ] Analytics (z.B. Cloudflare Web Analytics)
- [ ] SEO Optimierung
- [ ] Sitemap Generator

## 📄 Lizenz

MIT

## 👤 Autor

Pensn Team
