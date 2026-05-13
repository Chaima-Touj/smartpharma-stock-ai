# SmartPharma Stock AI

Focused MVP for intelligent pharmacy stock management.

SmartPharma Stock AI helps pharmacists manage medicines, detect low stock, track expiration risk, predict shortages, review analytics, and ask stock questions through an AI assistant.

## Core Screens

- `/login` - demo login
- `/dashboard` - stock KPIs, priority alerts, AI insights, charts
- `/medicines` - searchable inventory, filters, CSV export
- `/medicines/new` - add medicine
- `/medicines/[id]/edit` - edit medicine
- `/alerts` - low stock, shortage, expired and expiring-soon alerts
- `/analytics` - predictions, reorder quantities, risk heatmap and charts
- Floating Ask AI assistant - stock questions powered by OpenRouter or local fallback

## Stack

- Next.js App Router
- TypeScript
- Tailwind CSS
- Prisma ORM
- PostgreSQL for deployment
- Demo fallback data when PostgreSQL is not available
- Recharts loaded lazily for charts
- OpenRouter for the AI assistant

## Environment

Copy `.env.example` to `.env`:

```bash
copy .env.example .env
```

Required for PostgreSQL deployments:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/smartpharma_stock?schema=public"
```

Optional for the assistant:

```env
OPENROUTER_API_KEY="sk-or-..."
OPENROUTER_MODEL="openai/gpt-4o-mini"
```

If `OPENROUTER_API_KEY` is missing, `/api/assistant` returns a local fallback answer based on current stock data. The API key is never exposed to the browser.

## Run Locally

The app works without PostgreSQL by using demo fallback data:

```bash
npm install
npm run dev
```

Open:

```txt
http://localhost:3001
```

Demo credentials:

```txt
admin@smartpharma.ai / admin1234
```

## PostgreSQL Setup

If Docker is available:

```bash
docker compose up -d
npm run prisma:migrate
npm run seed
npm run dev
```

## API Routes

- `POST /api/auth/login`
- `GET /api/medicines`
- `POST /api/medicines`
- `GET /api/medicines/:id`
- `PUT /api/medicines/:id`
- `DELETE /api/medicines/:id`
- `GET /api/alerts`
- `GET /api/analytics`
- `GET /api/predictions`
- `POST /api/assistant`

## AI Assistant

`POST /api/assistant` builds a compact context from:

- medicines
- low stock medicines
- out-of-stock medicines
- expiring soon medicines
- expired medicines
- alerts
- predictions
- analytics summary

The assistant answers only from app data and avoids medical diagnosis, dosage, or treatment advice.

## Quality Checks

```bash
npm run lint
npm run build
```
