# SkyHouse — Campaign Performance Dashboard

Part 1 of the SkyHouse Full Stack Developer technical assessment: a campaign performance dashboard that reads advertising CSV data via a Node/Express API and displays metrics in a React UI.

## Prerequisites

- [Node.js](https://nodejs.org/) 18+

## Project structure

```
backend/     Express API + campaigns.csv (Parts 1–2)
frontend/    React + TypeScript + Tailwind (Vite) dashboard UI
part3/       Bug Hunt — fixed campaign-dashboard.js + written responses
```

## Run locally

### 1. Start the API

```bash
cd backend
npm install
npm run dev
```

API runs at **http://localhost:3001** (`npm run dev` uses nodemon for auto-restart on file changes; use `npm start` for a plain Node run).

**Environment variables:** uses [dotenv](https://github.com/motdotla/dotenv). Copy `backend/.env.example` to `backend/.env` and add your keys; access them via `process.env` in code. `.env` is gitignored.

```bash
cp backend/.env.example backend/.env   # Windows: copy backend\.env.example backend\.env
```

### 2. Start the frontend

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

UI runs at **http://localhost:5173** (proxies `/api` requests to the backend).

## Features (Part 1)

- Express API loads `backend/data/campaigns.csv`
- Campaign table with **ROAS** (Revenue ÷ Spend) and **CPA** (Spend ÷ Conversions)
- Row color by ROAS: green (≥ 3.0), yellow (1.5–2.99), red (&lt; 1.5)
- Summary bar: Total Spend, Total Revenue, Overall ROAS
- Filter campaigns by minimum ROAS
- Edge cases: division by zero returns `null` and displays `—`

## API endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/campaigns` | Paginated campaigns (`search`, `minRoas`, `page`, `limit` query params) |
| GET | `/api/summary` | Aggregate spend, revenue, overall ROAS |
| POST | `/api/campaigns/insights` | **Part 2A** — OpenAI campaign summary (requires `OPENAI_API_KEY`) |
| GET | `/api/market-rates` | **Part 2B** — USD exchange rates + spend equivalents (Frankfurter API) |

## Part 2 — API Integration

See [docs/PART2.md](docs/PART2.md) for Option A/B rationale (for your written submission).

- **Option A:** Click **Campaign Insights** in the dashboard header (uses OpenAI).
- **Option B:** **USD Market Rates** panel at the bottom (Frankfurter API, no key required).

Set `OPENAI_API_KEY` in `backend/.env` before using Campaign Insights.

## Deploy to Vercel

Both the React UI and Express API deploy as a **single Vercel project** from the repo root.

1. Push the repo to GitHub (or GitLab/Bitbucket).
2. Import the project in [Vercel](https://vercel.com/new).
3. Leave **Root Directory** as `.` (repo root). Vercel reads `vercel.json` for build settings.
4. Add environment variables in **Project → Settings → Environment Variables**:
   - `OPENAI_API_KEY` — required for Campaign Insights (Part 2A)
   - `OPENAI_MODEL` — optional, defaults to `gpt-4o-mini`
5. Deploy.

Production requests to `/api/*` are handled by the serverless Express app; the static frontend is served from `frontend/dist`. Local dev still uses the Vite proxy to `localhost:3001`.

```bash
# Optional: deploy from CLI
npm i -g vercel
vercel
```
