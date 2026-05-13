<div align="center">

<img src="https://img.shields.io/badge/SmartPharma-Stock%20AI-0ea5e9?style=for-the-badge&logo=data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI+PHBhdGggZmlsbD0id2hpdGUiIGQ9Ik0xMiAyQzYuNDggMiAyIDYuNDggMiAxMnM0LjQ4IDEwIDEwIDEwIDEwLTQuNDggMTAtMTBTMTcuNTIgMiAxMiAyek0xMyAxN2gtMnYtNmgydjZ6bTAtOGgtMlY3aDJ2MnoiLz48L3N2Zz4=" />

# 💊 SmartPharma Stock AI

### Intelligent pharmacy stock management powered by predictive AI

[![Next.js](https://img.shields.io/badge/Next.js_14-black?style=flat-square&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=flat-square&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Prisma](https://img.shields.io/badge/Prisma-2D3748?style=flat-square&logo=prisma&logoColor=white)](https://prisma.io/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=flat-square&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Docker](https://img.shields.io/badge/Docker-2496ED?style=flat-square&logo=docker&logoColor=white)](https://www.docker.com/)
[![MIT License](https://img.shields.io/badge/License-MIT-green?style=flat-square)](LICENSE)

**SmartPharma** helps pharmacists detect low stock, track expiration risk, predict shortages, and make smarter restocking decisions — all from a single intelligent dashboard.

[🚀 Quick Start](#-quick-start) · [🐳 Docker](#-docker-setup) · [📡 API](#-api-routes) · [🤖 AI Engine](#-ai-engine) · [📸 Screenshots](#-screenshots)

</div>

---

## 📋 Table of Contents

- [About](#-about)
- [Key Features](#-key-features)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Quick Start](#-quick-start)
- [Docker Setup](#-docker-setup)
- [Environment Variables](#-environment-variables)
- [Demo Account](#-demo-account)
- [AI Engine](#-ai-engine)
- [API Routes](#-api-routes)
- [Roles & Permissions](#-roles--permissions)
- [Roadmap](#-roadmap)

---

## 🏥 About

SmartPharma Stock AI is a focused MVP SaaS built for pharmacy stock management. It transforms passive inventory data into an **actionable intelligence layer** — surfacing critical risks before they become stockouts or financial losses.

> 💡 **No physical hardware required.** The app ships with realistic demo data so you can explore every feature without a database connection.

A stockout isn't just a missed sale — it's a patient who leaves without treatment. An expired medicine isn't just waste — it's a direct financial loss. SmartPharma turns reactive management into proactive decision-making.

---

## ✨ Key Features

| Feature | Description |
|---|---|
| 📊 **Command Center Dashboard** | Real-time KPIs, open alerts, AI risk scores, and today's top priority — all above the fold |
| 🤖 **Predictive AI Engine** | Weighted moving average demand model, days-until-stockout, risk score (0–100), and plain-language explanations |
| 🔔 **Priority Alert System** | Automatic alerts for low stock, stockout risk, expiring soon, and expired medicines — with severity levels (INFO → CRITICAL) |
| 💬 **AI Stock Assistant** | Floating chat assistant powered by OpenRouter (GPT-4o-mini) with a local fallback — answers questions strictly from your stock data |
| 📦 **Inventory Explorer** | Full-text search, category filters, risk-level filters, inline AI risk badge, and CSV export |
| 📈 **Analytics & Predictions** | Per-medicine prediction cards with demand curve, order pressure, risk heatmap, and reorder quantity |
| 💊 **Medicine CRUD** | Add, edit, and delete medicines with full validation — SKU uniqueness, expiration date checks, threshold controls |
| 🌓 **Demo Mode** | Works entirely without PostgreSQL using rich built-in demo data |

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| **Framework** | Next.js 14 (App Router) |
| **Language** | TypeScript 5 |
| **Styling** | Tailwind CSS 3 |
| **ORM** | Prisma 5 |
| **Database** | PostgreSQL (with demo fallback) |
| **Auth** | bcryptjs + JWT cookie |
| **Charts** | Recharts (lazy-loaded) |
| **AI Assistant** | OpenRouter API (GPT-4o-mini) |
| **Validation** | Zod |
| **Icons** | Lucide React |
| **Containers** | Docker + Docker Compose |

---

## 📁 Project Structure

```
smartpharma/
│
├── app/                          # Next.js App Router
│   ├── api/
│   │   ├── auth/login/           # POST — authentication
│   │   ├── medicines/            # GET, POST, PUT, DELETE
│   │   ├── alerts/               # GET — alert feed
│   │   ├── analytics/            # GET — stock analytics
│   │   ├── predictions/          # GET — AI predictions
│   │   └── assistant/            # POST — AI chat assistant
│   ├── dashboard/                # Command center
│   ├── medicines/                # Inventory explorer + CRUD
│   ├── alerts/                   # Alert management
│   ├── analytics/                # Predictions & risk heatmap
│   └── login/
│
├── components/
│   ├── AppShell.tsx              # Layout shell + sidebar
│   ├── MedicineExplorer.tsx      # Searchable inventory table
│   ├── MedicineForm.tsx          # Add / edit form
│   ├── Charts.tsx                # Recharts components
│   ├── assistant/                # Floating AI chat widget
│   ├── ui/                       # Reusable UI primitives
│   └── premium/                  # Premium feature gates
│
├── lib/
│   ├── prediction.ts             # Core AI prediction algorithm
│   ├── ai-insights.ts            # Dashboard insight builder
│   ├── alerts.ts                 # Alert generation logic
│   ├── analytics.ts              # Stock analytics helpers
│   ├── assistant-prompts.ts      # LLM system prompts
│   ├── openrouter.ts             # OpenRouter API client
│   ├── demo-store.ts             # In-memory demo data
│   └── db.ts                     # Prisma client singleton
│
├── prisma/
│   ├── schema.prisma             # Database schema
│   └── seed.ts                   # Seed script
│
├── hooks/
│   └── use-auth.tsx              # Auth hook
│
├── docker-compose.yml
├── next.config.mjs
└── package.json
```

---

## 🚀 Quick Start

### Prerequisites

- Node.js >= 18.x
- npm or yarn
- PostgreSQL >= 14 *(optional — app works without it in demo mode)*

### 1. Clone the repository

```bash
git clone https://github.com/your-org/smartpharma-stock.git
cd smartpharma-stock
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment

```bash
cp .env.example .env
```

### 4. Run in demo mode (no database needed)

```bash
npm run dev
```

Open [http://localhost:3001](http://localhost:3001) — the app runs fully on built-in demo data.

### 5. Full setup with PostgreSQL

```bash
# Start PostgreSQL
docker compose up -d

# Run migrations
npm run prisma:migrate

# Seed the database
npm run seed

# Start the app
npm run dev
```

---

## 🐳 Docker Setup

```bash
# Start all services (PostgreSQL + app)
docker compose up -d

# Run database migrations
docker exec smartpharma-app npm run prisma:migrate

# Seed initial data
docker exec smartpharma-app npm run seed
```

---

## 🔧 Environment Variables

Copy `.env.example` to `.env`:

```env
# Database (required for full mode — skip for demo mode)
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/smartpharma_stock?schema=public"

# App URL
NEXT_PUBLIC_APP_URL="http://localhost:3001"

# AI Assistant (optional — local fallback activates if missing)
OPENROUTER_API_KEY=sk-or-...
OPENROUTER_MODEL=openai/gpt-4o-mini
```

> ⚠️ **Security note:** `OPENROUTER_API_KEY` is a server-only variable — it is never exposed to the browser.

---

## 🔑 Demo Account

| Role | Email | Password |
|---|---|---|
| 👑 Admin | `admin@smartpharma.ai` | `admin1234` |

> ⚠️ Change these credentials before any production deployment.

---

## 🤖 AI Engine

The prediction engine in `lib/prediction.ts` is fully **explainable** — no black boxes.

### Algorithm

```
1. Weighted Moving Average
   └── demand = daily_avg_7d × 0.6 + daily_avg_30d × 0.4

2. Days Until Stockout
   └── days = stock_quantity / avg_daily_demand

3. Risk Score (0–100)
   ├── Threshold pressure  (+25 if below minimum)
   ├── Stockout pressure   (45 − min(days_until_stockout, 45)) × 1.25
   └── Expiration pressure (30 − days_until_expiry) × 1.1  [if < 30 days]

4. Risk Level
   ├── 🔴 Critique   ≥ 80
   ├── 🟠 Élevé      ≥ 60
   ├── 🟡 Modéré     ≥ 35
   └── 🟢 Faible     < 35

5. Recommended Order Quantity
   └── ceil(avg_daily × 30 × 1.2 + min_threshold − current_stock)
```

Every prediction includes a **plain-language explanation** displayed directly in the UI — pharmacists always know *why* a recommendation was made.

### AI Assistant

`POST /api/assistant` builds a compact stock context (medicines, alerts, predictions, analytics) and sends it to OpenRouter. The system prompt constrains the assistant to answer **only from app data** — it never gives medical diagnoses, dosage advice, or treatment recommendations.

If `OPENROUTER_API_KEY` is absent, the endpoint returns a structured local fallback answer based on current stock state.

---

## 📡 API Routes

Base URL: `http://localhost:3001/api`

### Authentication

```
POST   /api/auth/login          Login — returns session cookie
```

### Medicines

```
GET    /api/medicines            List all medicines (search, category, risk filters)
POST   /api/medicines            Create a new medicine
GET    /api/medicines/:id        Get a single medicine
PUT    /api/medicines/:id        Update a medicine
DELETE /api/medicines/:id        Delete a medicine
```

### Alerts

```
GET    /api/alerts               All open alerts (severity + type)
```

### Analytics & Predictions

```
GET    /api/analytics            Stock analytics summary
GET    /api/predictions          AI predictions for all medicines
```

### AI Assistant

```
POST   /api/assistant            Chat with the AI stock assistant
```

**Request body:**
```json
{ "message": "Which medicines are about to expire?" }
```

---

## 👥 Roles & Permissions

| Role | Capabilities |
|---|---|
| 👑 **Admin** | Full access — manage medicines, view all analytics, export data, access all API routes |
| 💊 **Pharmacist** | View dashboard, browse inventory, consult alerts and predictions, use AI assistant |

---

## 📊 Data Model

```
User ──────────────────────────────────────────
  id, name, email, passwordHash, role

Medicine ──────────────────────────────────────
  id, name, sku (unique), category, supplier
  stockQuantity, minimumThreshold
  expirationDate, unitPrice

  ├── StockMovement (IN / OUT / ADJUSTMENT)
  ├── Alert (LOW_STOCK / STOCKOUT_RISK / EXPIRED / EXPIRING_SOON)
  └── Prediction (riskScore, daysUntilStockout, recommendedOrderQty, explanation)
```

---

## 🗺️ Roadmap

- [ ] Multi-pharmacy network support
- [ ] Automated supplier order generation
- [ ] POS / ERP integration connectors
- [ ] Seasonal demand forecasting
- [ ] SMS / email alert notifications
- [ ] Role-based audit trail
- [ ] Mobile-first PWA

---

## 🛡️ Quality

```bash
# Lint
npm run lint

# Type check + production build
npm run build

# Prisma Studio (visual DB browser)
npm run prisma:studio
```

---

## 📄 License

MIT License — see [LICENSE](LICENSE) for details.

---

<div align="center">

Built with ❤️ — **SmartPharma Stock AI**

*Turning pharmaceutical inventory from a passive file into an intelligent operational copilot.*

</div>
