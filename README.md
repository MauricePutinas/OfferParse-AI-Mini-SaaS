<div align="center">

# 🔷 OfferParse AI <sub>(Mini-SaaS)</sub>

### Anfragen automatisch in strukturierte Angebotsdaten verwandeln.

Eine lokal lauffähige B2B-SaaS-Web-App, die Angebotsanfragen, E-Mails, PDF- oder Rohtexte
in saubere, strukturierte Felder verwandelt – inklusive Erkennung **fehlender Angaben** und
eines **Confidence-Scores**. Für Handwerk, Produktion, Einkauf und Vertrieb.

![Next.js](https://img.shields.io/badge/Next.js-15-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3-06b6d4?logo=tailwindcss&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-6-2d3748?logo=prisma&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-local-003b57?logo=sqlite&logoColor=white)
![Status](https://img.shields.io/badge/Status-MVP%20%E2%9C%85-22c55e)

<br>

<img src="docs/screenshots/demo.gif" alt="OfferParse AI – Anfrage einfügen, analysieren und strukturieren" width="860">

<sub>🎬 Anfrage einfügen → analysieren → strukturierte Angebotsdaten in Sekunden.</sub>

</div>

---

## 📖 Worum geht es?

Kleine Betriebe bekommen Anfragen als chaotische E-Mails, PDFs oder Rohtext. Das manuelle
Abtippen von Kunde, Material, Maßen, Menge und Liefertermin kostet Zeit und ist
fehleranfällig – wichtige Angaben fehlen oft.

**OfferParse AI** liest diesen Text und extrahiert automatisch strukturierte Angebotsdaten:

| Feld            | Beispiel                  | Feld            | Beispiel              |
| --------------- | ------------------------- | --------------- | --------------------- |
| `companyName`   | Mustermann Anlagenbau GmbH| `length`        | 6000 mm               |
| `contactName`   | Thomas Berger             | `quantity`      | 120 Stück             |
| `email`         | t.berger@…                | `deliveryDate`  | 15.08.2026            |
| `phone`         | +49 711 4567890           | `standard`      | DIN EN 10216-5        |
| `material`      | Edelstahl 1.4571 (V4A)    | `notes`         | geschliffen, 3.1-Zeug.|
| `diameter`      | 42,4 mm                   | `missingFields` | z. B. „quantity"      |
| `wallThickness` | 2,6 mm                    | `confidenceScore`| 0–100 %              |

---

## 📸 Screenshots

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/landing.png" alt="Landingpage"><br><sub><b>Landingpage</b> — Headline, Vorher/Nachher, Preise</sub></td>
    <td width="50%"><img src="docs/screenshots/parse-result.png" alt="Analyse & Bearbeitung"><br><sub><b>Analyse</b> — erkannte Felder bearbeiten & exportieren</sub></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/dashboard.png" alt="Dashboard"><br><sub><b>Dashboard</b> — Kennzahlen & letzte Anfragen</sub></td>
    <td><img src="docs/screenshots/history.png" alt="Verlauf"><br><sub><b>Verlauf</b> — Volltextsuche & Filter</sub></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/billing.png" alt="Abo & Tarife"><br><sub><b>Abo &amp; Tarife</b> — Lemon-Squeezy-Tarife</sub></td>
    <td><img src="docs/screenshots/admin.png" alt="Adminbereich"><br><sub><b>Adminbereich</b> — Nutzer, Abos, Aktivierung</sub></td>
  </tr>
</table>

---

## ✨ Funktionen & Features

### 🏠 Landingpage
- Headline, Problem­erklärung, **Vorher/Nachher-Beispiel**, Preise und CTA „Demo starten"
- Dunkles Premium-Design mit Cyan/Blau-Akzenten, voll responsive

### 🔐 Auth & Demo-Modus
- Schlanker eigener Login (signierte Session-Cookies, `scrypt`-Passwort-Hashing)
- **Demo-Zugang** mit einem Klick · Nutzer sehen nur ihre eigenen Analysen · Admin sieht alle

### 📥 Eingabe & Upload
- Textfeld für E-Mail/Rohtext · Datei-Upload für `.txt` (PDF als Platzhalter vorbereitet)
- Quelle wählbar (E-Mail / Text / PDF / Datei) · 5 Beispielanfragen per Klick ladbar
- Eingabe-Sanitisierung & Größenlimit (max. 2 MB)

### 🤖 Parser
- **Regelbasierter Parser** – sofort einsatzbereit, **ohne externe Dienste**
  - Label-Erkennung, Material-/Norm-Wörterbücher, Maß- & Einheiten-Normalisierung (mm/cm/m, Komma)
  - Confidence-Score gewichtet nach Pflichtfeldern
- **Vorbereitete KI-Schnittstelle** (`aiParserAdapter.ts`) – aktivierbar per `.env`, fällt sonst sauber auf den regelbasierten Parser zurück

### 📊 Ergebnisansicht
- Strukturierte, **bearbeitbare** Felder · fehlende Pflichtangaben **rot markiert**
- Confidence-Meter · Status (Neu / Geprüft / Angeboten) · Originaltext einblendbar
- **Export als CSV** · **Export als JSON** · **„Als Angebotsnotiz kopieren"**

### 🗂️ Verlauf
- Liste aller Anfragen · **Volltextsuche** · **Filter „nur mit fehlenden Angaben"** · Detailansicht

### 💳 Lemon-Squeezy-Abo (vorbereitet)
- Tarife **Starter 19 €/100**, **Pro 49 €/500**, **Business 99 €/∞** + Demo (5 gratis)
- Checkout-Link-Felder · **Webhook-Route** `/api/webhooks/lemon-squeezy` (HMAC-Signatur­prüfung)
- **Demo-Limit:** ohne aktives Abo max. **5 Analysen**

### 🛠️ Adminbereich
- Nutzerliste · Anzahl Analysen · Abo-Status · letzte Uploads · **manuelle Plan-Aktivierung**

### 🔒 Sicherheit & Datenschutz
- Keine API-Keys im Code (alles via `.env`) · Input-Sanitisierung · Upload-Limit
- Open-Redirect-Schutz beim Login · Datenschutz-Hinweis-Seite (`/privacy`)

---

## 🧱 Tech-Stack

| Bereich     | Technologie                              |
| ----------- | ---------------------------------------- |
| Framework   | **Next.js 15** (App Router) + React 19   |
| Sprache     | **TypeScript**                           |
| Styling     | **Tailwind CSS** + eigenes UI-Kit        |
| Datenbank   | **Prisma** + **SQLite** (lokal)          |
| Validierung | **Zod**                                  |
| Auth        | Signierte Cookies (HMAC) + `scrypt`      |
| Billing     | **Lemon Squeezy** (Webhook + Platzhalter)|

---

## 🚀 Quickstart

```bash
# 1. Abhängigkeiten installieren
npm install

# 2. Umgebung anlegen
cp .env.example .env
#   AUTH_SECRET generieren:
#   node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"

# 3. Datenbank + Seed (Tarife, 3 Demo-Nutzer, 5 Beispielanfragen)
npm run setup

# 4. Entwicklungsserver
npm run dev          # → http://localhost:3000
```

### 👤 Demo-Logins

| Rolle  | E-Mail                  | Passwort   | Hinweis                  |
| ------ | ----------------------- | ---------- | ------------------------ |
| Demo   | `demo@offerparse.ai`    | `demo1234` | 5-Analysen-Demo-Limit    |
| Nutzer | `max@betrieb.de`        | `max12345` | Pro-Abo (500/Monat)      |
| Admin  | `admin@offerparse.ai`   | `admin1234`| Admin + Business-Abo (∞) |

---

## 📜 Skripte

| Befehl                | Beschreibung                                |
| --------------------- | ------------------------------------------- |
| `npm run dev`         | Entwicklungsserver                          |
| `npm run build`       | Produktions-Build (inkl. `prisma generate`) |
| `npm run start`       | Produktionsserver                           |
| `npm run typecheck`   | TypeScript-Prüfung                          |
| `npm run setup`       | DB anlegen + seeden                         |
| `npm run db:seed`     | Seed-Daten (idempotent) neu einspielen      |
| `npm run db:studio`   | Prisma Studio (DB-GUI)                      |
| `npm run test:parser` | Parser gegen die 5 Beispiele testen         |

---

## 🗄️ Datenmodelle (Prisma)

`User` · `Plan` · `Subscription` · `ParsedRequest` · `ExportLog`
→ siehe [`prisma/schema.prisma`](prisma/schema.prisma)

---

## 🤖 Parser erweitern

Der Parser liegt unter [`src/lib/parser/`](src/lib/parser):

| Datei                | Aufgabe                                                  |
| -------------------- | -------------------------------------------------------- |
| `ruleBasedParser.ts` | Regelbasierte Extraktion (Labels, Keywords, Maße)        |
| `normalizeUnits.ts`  | Zahlen-/Einheiten-Normalisierung                         |
| `validation.ts`      | Zod-Schemas + Feld-Validatoren                           |
| `aiParserAdapter.ts` | **Vorbereitete LLM-Schnittstelle** (standardmäßig aus)   |
| `index.ts`           | Orchestrator `parseRequest(text, { mode })`              |

**Neues Feld hinzufügen:** Feld in `src/lib/types.ts` → Spalte im Schema (`npm run db:push`) →
`extractXxx()` in `ruleBasedParser.ts` → `npm run test:parser`.

**KI aktivieren:** in `.env` `AI_PARSER_ENABLED="true"` + API-Key setzen und den `fetch`-Aufruf in
`aiParserAdapter.ts` implementieren. Ohne Key bleibt der regelbasierte Parser aktiv.

---

## 💳 Lemon Squeezy konfigurieren

Standardmäßig läuft die App im **Demo-Abrechnungsmodus** (keine echte Zahlung). Für echte Abos:

1. Produkt mit 3 Varianten (Starter/Pro/Business) anlegen.
2. In `.env`: `LEMON_SQUEEZY_API_KEY`, `…_STORE_ID`, `…_WEBHOOK_SECRET`,
   `…_VARIANT_STARTER/PRO/BUSINESS`, `NEXT_PUBLIC_LEMON_CHECKOUT_STARTER/PRO/BUSINESS`.
3. Webhook im Dashboard: **URL** `https://<domain>/api/webhooks/lemon-squeezy`,
   **Secret** = `LEMON_SQUEEZY_WEBHOOK_SECRET`, beim Checkout `custom_data.user_id` mitgeben.

---

## 📁 Projektstruktur

```
src/
  app/
    page.tsx                  Landingpage
    login/ register/ privacy/ Auth & Datenschutz
    (app)/                    Geschützter Bereich (Sidebar-Layout)
      dashboard/ parse/ history/ billing/ admin/
    api/                      auth · parse · requests · export · admin · webhooks
  components/ui/              UI-Primitives (Button, Card, Input, Badge, …)
  components/app/             ResultEditor, ParseWorkspace, AppShell, …
  lib/parser/                 ruleBasedParser, aiParserAdapter, normalizeUnits, validation
  lib/                        auth, db, usage, plans, exporters, lemonsqueezy, types
prisma/  schema.prisma · seed.ts
```

---

## ☁️ Deployment

1. Für Produktion SQLite → PostgreSQL/MySQL tauschen (`provider` + `DATABASE_URL`).
2. `npm run build` → `npm run start`.
3. Vor dem ersten Start: `prisma migrate deploy` (bzw. `prisma db push`).

---

## ✅ Akzeptanzkriterien

- [x] Text einfügen & strukturierte Daten extrahieren
- [x] Ergebnis bearbeiten & speichern
- [x] CSV-/JSON-Export + Angebotsnotiz
- [x] Verlauf mit Suche & Filter
- [x] Demo-Limit (5 Analysen)
- [x] Lemon-Squeezy-Abo-Struktur vorbereitet
- [x] Adminbereich
- [x] `npm run build` ohne Fehler

---

<div align="center">

**© 2026 OfferParse AI — Alle Rechte vorbehalten.**
Proprietäre Software · MVP-Demo

</div>
