# Pre-Launch Checklist — Pensn Tortenbestellung

**Erstellt:** 2026-02-25
**Ziel:** Go-Live auf pensn-frontend.pages.dev

---

## Kritisch (MUSS vor Launch)

- [x] Default Admin-Passwort geaendert (Migration 0011 setzt `Vollpension2026!`)
- [ ] JWT_SECRET als starkes Secret in Cloudflare gesetzt (`wrangler secret put JWT_SECRET` — min. 32 Zeichen, zufaellig generiert)
- [ ] Prod-Datenbank-Migration durchgefuehrt (`npm run db:migrate:prod` im backend/)
- [x] CORS nur auf bekannte Origins beschraenkt (Fix: `ALLOWED_ORIGINS` Array in index.ts)
- [x] Credentials aus Login-Screen entfernt (Fix: LoginPage.tsx)
- [x] Error-Messages zeigen keine Stack-Traces im Frontend (Backend gibt nur generische Messages zurueck)
- [x] Security Headers gesetzt (Fix: X-Content-Type-Options, X-Frame-Options, etc. in index.ts)
- [x] RBAC-Luecke geschlossen: Besteller sieht nur eigene Orders (Fix: orders.ts GET /orders)
- [x] bcrypt Cost Factor auf 12 erhoeht (Fix: auth.ts)

## Wichtig (SOLLTE vor Launch)

- [x] Passwort-Validierung: Mindestlaenge 8 Zeichen (Fix: auth.ts)
- [x] Benutzer-Feedback bei Fehler ist sprechend (Fix: AdminPage.tsx UsersTab zeigt Backend-Fehlermeldung)
- [x] Wochenansicht resilient gegen einzelne API-Fehler (Fix: Promise.allSettled in BackstubePage.tsx)
- [x] ISO-8601 Kalenderwoche korrekt berechnet (Fix: getWeekNumber in BackstubePage.tsx)
- [x] Rate Limit Memory Leak behoben (Fix: periodisches Cleanup statt >1000 Threshold in rateLimit.ts)
- [x] `delivery_date` Format-Validierung YYYY-MM-DD im Backend (Fix: orders.ts POST + GET /daily)
- [x] `customer_email` Format-Validierung im Backend (Fix: orders.ts POST)
- [x] Pagination fuer GET /orders mit LIMIT/OFFSET (Fix: orders.ts, default 100, max 500)
- [x] Order-Erstellung atomar: Order + Items in single batch() (Fix: orders.ts)
- [x] PUT /products: Existenz-Check + partielle Updates (Fix: products.ts)
- [x] PUT /locations: Existenz-Check (Fix: locations.ts)
- [x] PATCH /orders/:id/status: Existenz-Check (Fix: orders.ts)
- [x] PATCH /feedback/:id/status: Existenz-Check (Fix: feedback.ts)
- [x] Feedback mailto: Input-Sanitization gegen Header-Injection (Fix: feedback.ts)
- [x] Feedback: String-Laengen-Validierung fuer reported_by + page (Fix: feedback.ts)
- [x] Reports: Date-Format-Validierung fuer from/to (Fix: reports.ts)
- [x] Client-seitige JWT-Expiry-Pruefung (Fix: authStore.ts)
- [ ] Rate Limiting auf Cloudflare KV umstellen (aktuell in-memory, nicht distributed — funktioniert aber fuer Single-Instance)

## Nice to Have (nach Launch)

- [ ] E-Mail-Benachrichtigungen bei neuer Bestellung
- [ ] Distributed Rate Limiting via Cloudflare KV
- [ ] Produkt-Varianten (glutenfrei, vegan)
- [ ] DSGVO-Loeschfunktion fuer Kundendaten (DELETE /api/orders/:id/gdpr)
- [ ] Product Image Upload (Cloudflare R2 statt URL)
- [ ] console.error Calls im Frontend durch Error-Boundary ersetzen
- [ ] ESLint + Prettier als CI-Gate (Configs erstellt, noch nicht als Pipeline)
- [ ] Playwright E2E Tests in CI integrieren
- [ ] CSV-Export: Auth-Token im URL mitgeben (aktuell kein Auth bei window.open)

---

## Aenderungen in diesem Audit

### Dateien geaendert:
| Datei | Aenderung |
|-------|-----------|
| `backend/src/index.ts` | CORS auf ALLOWED_ORIGINS, Security Headers |
| `backend/src/routes/auth.ts` | Passwort min. 8 Zeichen, bcrypt Cost 12, deutsche Fehlermeldungen |
| `backend/src/routes/orders.ts` | RBAC fix, atomare Order-Erstellung, Pagination, Date-Validierung, Email-Validierung, Existenz-Check |
| `backend/src/routes/products.ts` | Existenz-Check + partielle Updates bei PUT |
| `backend/src/routes/locations.ts` | Existenz-Check bei PUT |
| `backend/src/routes/feedback.ts` | Existenz-Check, mailto-Sanitization, String-Laengen-Validierung |
| `backend/src/routes/reports.ts` | Date-Format-Validierung fuer from/to |
| `backend/src/middleware/rateLimit.ts` | Memory Leak Fix: periodisches Cleanup |
| `frontend/src/pages/BackstubePage.tsx` | Promise.allSettled, ISO-KW-Berechnung |
| `frontend/src/pages/AdminPage.tsx` | Sprechende Fehlermeldung bei User-Erstellung |
| `frontend/src/pages/LoginPage.tsx` | Credentials entfernt, leeres Email-Feld |
| `frontend/src/store/authStore.ts` | JWT-Expiry-Pruefung client-seitig |

### Dateien erstellt:
| Datei | Zweck |
|-------|-------|
| `.prettierrc` | Einheitliche Code-Formatierung |
| `frontend/.eslintrc.json` | TypeScript + React Linting Rules |
| `backend/.eslintrc.json` | TypeScript Linting Rules |
| `e2e/playwright.config.ts` | E2E Test-Konfiguration |
| `e2e/tests/pages/*.ts` | Page Object Models (4 Dateien) |
| `e2e/tests/01-05-*.spec.ts` | 5 Test-Suites (Auth, Ordering, Backstube, Users, Products) |
| `e2e/package.json` | E2E Dependencies |
| `docs/PRE_LAUNCH_CHECKLIST.md` | Diese Datei |

---

## Deploy-Schritte

```bash
# 1. JWT_SECRET setzen (einmalig)
cd backend
wrangler secret put JWT_SECRET
# Mindestens 32 zufaellige Zeichen eingeben

# 2. Migrationen auf Prod-DB ausfuehren
npm run db:migrate:prod

# 3. Backend deployen
npm run deploy

# 4. Frontend bauen und deployen
cd ../frontend
npm run build
npx wrangler pages deploy dist

# 5. E2E Tests laufen lassen
cd ../e2e
npm install
npx playwright install
npx playwright test
```
