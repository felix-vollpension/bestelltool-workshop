# 📂 Projekt-Struktur

```
pensn_tortenbestellung/
│
├── 📄 package.json              # Root package mit workspaces
├── 📄 README.md                 # Haupt-Dokumentation
├── 📄 QUICKSTART.md             # Schnellstart-Guide
├── 📄 setup.sh                  # Setup-Script
├── 📄 .gitignore               # Git ignore rules
│
├── 🔧 backend/                  # Cloudflare Workers API
│   ├── 📄 package.json          # Backend dependencies
│   ├── 📄 tsconfig.json         # TypeScript config
│   ├── 📄 wrangler.toml         # Cloudflare Workers config
│   ├── 📄 .dev.vars.example     # Environment variables template
│   │
│   ├── 📁 src/
│   │   ├── 📄 index.ts          # Main entry point (Hono app setup)
│   │   ├── 📄 types.ts          # TypeScript interfaces & types
│   │   │
│   │   ├── 📁 routes/
│   │   │   ├── 📄 products.ts   # Torten API (CRUD)
│   │   │   ├── 📄 orders.ts     # Bestellungen API
│   │   │   └── 📄 auth.ts       # Authentication & User Management
│   │   │
│   │   └── 📁 middleware/
│   │       └── 📄 auth.ts       # Auth middleware für geschützte Routes
│   │
│   └── 📁 migrations/
│       └── 📄 0001_initial_schema.sql  # Database schema & seed data
│
├── 🎨 frontend/                 # React Frontend
│   ├── 📄 package.json          # Frontend dependencies
│   ├── 📄 tsconfig.json         # TypeScript config
│   ├── 📄 tsconfig.node.json    # Node TypeScript config
│   ├── 📄 vite.config.ts        # Vite bundler config
│   ├── 📄 tailwind.config.js    # Tailwind CSS config
│   ├── 📄 postcss.config.js     # PostCSS config
│   ├── 📄 index.html            # HTML entry point
│   │
│   ├── 📁 public/
│   │   ├── 📄 _redirects        # Cloudflare Pages routing
│   │   └── 📄 cake.svg          # Favicon
│   │
│   └── 📁 src/
│       ├── 📄 main.tsx          # React entry point
│       ├── 📄 App.tsx           # Main App component (Router, Layout)
│       ├── 📄 index.css         # Global styles (Tailwind)
│       ├── 📄 types.ts          # TypeScript interfaces & types
│       │
│       ├── 📁 pages/
│       │   ├── 📄 HomePage.tsx      # Tortenübersicht mit Filter
│       │   ├── 📄 ProductPage.tsx   # Einzelne Torte Detailansicht
│       │   ├── 📄 CartPage.tsx      # Warenkorb
│       │   ├── 📄 CheckoutPage.tsx  # Checkout & Bestellformular
│       │   ├── 📄 LoginPage.tsx     # Admin Login
│       │   └── 📄 AdminPage.tsx     # Admin Panel (Torten, Bestellungen, User)
│       │
│       ├── 📁 store/
│       │   ├── 📄 cartStore.ts      # Zustand Store für Warenkorb
│       │   └── 📄 authStore.ts      # Zustand Store für Authentication
│       │
│       └── 📁 api/
│           └── 📄 client.ts         # API Client mit allen Endpoints
│
└── 📝 Zusätzliche Dateien (nicht getrackt):
    ├── backend/.dev.vars        # Lokale environment variables
    ├── backend/.wrangler/       # Wrangler dev files
    ├── frontend/.env            # Frontend environment variables
    ├── node_modules/            # Dependencies (3x: root, backend, frontend)
    └── dist/                    # Build outputs
```

## 🎯 Key Files Erklärt

### Backend

| Datei                                | Beschreibung                                            |
| ------------------------------------ | ------------------------------------------------------- |
| `src/index.ts`                       | Haupt-Entry Point, definiert alle Routes & CORS         |
| `src/routes/products.ts`             | CRUD für Torten (public GET, protected POST/PUT/DELETE) |
| `src/routes/orders.ts`               | Bestellungen erstellen (public) & verwalten (protected) |
| `src/routes/auth.ts`                 | Login, User-Management                                  |
| `src/middleware/auth.ts`             | Authorization middleware für Admin-Routes               |
| `migrations/0001_initial_schema.sql` | Database Schema + Seed Data (6 Torten, 1 Admin)         |
| `wrangler.toml`                      | Cloudflare Workers config (inkl. D1 binding)            |

### Frontend

| Datei                    | Beschreibung                                        |
| ------------------------ | --------------------------------------------------- |
| `App.tsx`                | Main layout mit Header, Navigation, Footer & Router |
| `pages/HomePage.tsx`     | Tortenübersicht mit Kategoriefilter                 |
| `pages/ProductPage.tsx`  | Einzelprodukt mit Quantity Selector                 |
| `pages/CartPage.tsx`     | Warenkorb mit Quantity Controls                     |
| `pages/CheckoutPage.tsx` | Checkout-Formular & Bestellabschluss                |
| `pages/AdminPage.tsx`    | Admin-Panel mit Tabs (Products, Orders, Users)      |
| `pages/LoginPage.tsx`    | Login-Formular für Admins                           |
| `store/cartStore.ts`     | Warenkorb State Management (persisted)              |
| `store/authStore.ts`     | Auth State Management (persisted)                   |
| `api/client.ts`          | Zentrale API-Kommunikation mit Backend              |

## 🔄 Data Flow

```
User interagiert mit Frontend (React)
          ↓
Zustand Store (cartStore/authStore)
          ↓
API Client (fetch zu Backend)
          ↓
Cloudflare Workers (Hono Router)
          ↓
Route Handler (products/orders/auth)
          ↓
D1 Database (SQLite)
```

## 🗄️ Database Schema

### Tables

1. **users** - Admin-Benutzer

   - id, email, password_hash, name, role, created_at

2. **products** - Torten/Produkte

   - id, name, description, price, image_url, category, available, created_at, updated_at

3. **orders** - Bestellungen

   - id, customer_name, customer_email, customer_phone, customer_address, total_price, status, notes, created_at, updated_at

4. **order_items** - Bestellpositionen
   - id, order_id, product_id, product_name, quantity, price

## 🚀 Deployment-Übersicht

### Development

```bash
npm run dev              # Startet Backend (8787) + Frontend (3000)
```

### Production

**Backend (Workers):**

```bash
cd backend
npm run db:migrate:prod  # Migration ausführen
npm run deploy           # Workers deployen
```

**Frontend (Pages):**

```bash
cd frontend
npm run build            # Vite Build
npm run deploy           # Cloudflare Pages Deploy
```

## 📦 Dependencies Übersicht

### Backend

- `hono` - Web Framework
- `bcryptjs` - Password Hashing
- `@cloudflare/workers-types` - TypeScript Types
- `wrangler` - Cloudflare CLI

### Frontend

- `react` + `react-dom` - UI Library
- `react-router-dom` - Routing
- `zustand` - State Management
- `vite` - Build Tool
- `tailwindcss` - CSS Framework
- `typescript` - Type Safety

### Root

- `concurrently` - Run multiple scripts
