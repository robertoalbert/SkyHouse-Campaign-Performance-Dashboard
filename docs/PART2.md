# Part 2 — API Integration (Written Notes)

## Option A — OpenAI Campaign Insights

**Endpoint:** `POST /api/campaigns/insights`

Sends all campaign CSV data to the OpenAI Chat Completions API and returns a 2–3 sentence summary covering strong performers, weak performers, and one recommended action.

**Configuration:** Set `OPENAI_API_KEY` (and optionally `OPENAI_MODEL`, default `gpt-4o-mini`) in `backend/.env`.

**Error handling:** Returns `503` if the key is missing, `401` for invalid keys, `429` for rate limits, and `502` for upstream failures.

---

## Option B — Frankfurter Exchange Rates API

**Endpoint:** `GET /api/market-rates`

**API used:** [Frankfurter](https://www.frankfurter.app) — free, no API key, ECB reference FX rates.

**Why this API:** SkyHouse runs ads in multiple regions. Converting total USD ad spend into EUR, GBP, CAD, MXN, and JPY gives quick context for international budget discussions without building a full finance stack.

**Transformation:** The backend fetches live USD base rates, joins them with aggregate campaign spend from the CSV, and returns both raw rates and converted spend equivalents.

**Optional query:** `?amount=5000` overrides the USD amount used for conversions (defaults to total campaign spend).
