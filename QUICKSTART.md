# 🚀 Quickstart Guide

## Schnellstart (5 Minuten)

### 1. Dependencies installieren

```bash
./setup.sh
```

Oder manuell:

```bash
npm install
cd backend && npm install
cd ../frontend && npm install
cd ..
```

### 2. Cloudflare D1 Database erstellen

```bash
cd backend
npx wrangler login
npx wrangler d1 create tortenbestellung-db
```

**Wichtig:** Kopiere die `database_id` aus dem Output!

### 3. Database ID konfigurieren

Öffne `backend/wrangler.toml` und ersetze:

```toml
[[d1_databases]]
binding = "DB"
database_name = "tortenbestellung-db"
database_id = "HIER_DEINE_DATABASE_ID"  # ← Hier einfügen!
```

### 4. Database Migration ausführen

```bash
# Noch im backend/ Verzeichnis:
npm run db:migrate
```

Dies erstellt die Tabellen und fügt Beispieldaten ein (6 Torten + 1 Admin-User).

### 5. Development Server starten

```bash
cd ..  # zurück zum Root
npm run dev
```

Das startet:

- **Backend** auf `http://localhost:8787`
- **Frontend** auf `http://localhost:3000`

### 6. App testen

Öffne im Browser: `http://localhost:3000`

#### Öffentlicher Bereich:

- ✅ Tortenübersicht anschauen
- ✅ Torte in Warenkorb legen
- ✅ Checkout testen

#### Admin-Bereich:

1. Klicke auf "Login"
2. Verwende Demo-Zugangsdaten:
   - **E-Mail:** `admin@pensn.at`
   - **Passwort:** `admin123`
3. Im Admin-Panel kannst du:
   - Torten erstellen/bearbeiten/löschen
   - Bestellungen ansehen
   - Benutzer verwalten

## 🎯 Nächste Schritte

### Für Production-Deployment:

1. **Backend deployen:**

```bash
cd backend
npm run db:migrate:prod  # Production DB migrieren
npm run deploy           # Workers deployen
```

2. **Frontend deployen:**

```bash
cd frontend
# Erstmal API URL in .env setzen:
# VITE_API_URL=https://deine-worker-url.workers.dev/api
npm run build
npm run deploy
```

## 🐛 Troubleshooting

### "Database not found"

→ Hast du die `database_id` in `backend/wrangler.toml` gesetzt?

### "Failed to fetch products"

→ Läuft der Backend-Server? Check `http://localhost:8787/`

### "Unauthorized" im Admin-Panel

→ Hast du die Database Migration ausgeführt? Der Admin-User wird dort erstellt.

### Port 3000 bereits belegt

→ Ändere den Port in `frontend/vite.config.ts`:

```ts
server: {
  port: 3001,  // oder ein anderer freier Port
}
```

## 📚 Mehr Info

Siehe [README.md](./README.md) für:

- Detaillierte Projekt-Struktur
- API Dokumentation
- Deployment Guide
- Production Todos
