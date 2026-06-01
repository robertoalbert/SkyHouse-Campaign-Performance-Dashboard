# Part 3 — Bug Hunt

Standalone fix for the assessment `campaign-dashboard.js` file (five intentional bugs, plus one additional edge-case fix).

## Contents

| Path | Description |
|------|-------------|
| `original/campaign-dashboard.js` | Buggy version from the assessment (for comparison) |
| `campaign-dashboard.js` | **Fixed** version (submission file) |
| `WRITTEN-RESPONSE.md` | Explanations of all 5 bugs (for Word/PDF submission) |
| `data/campaigns.csv` | Sample campaign data |

## Fixes applied

All changes are in `campaign-dashboard.js` (compare with `original/campaign-dashboard.js`).

| # | Location | Original issue | Fix |
|---|----------|----------------|-----|
| 1 | `app.use(express.json)` | Middleware function passed without being called — JSON bodies never parsed | `app.use(express.json())` |
| 2 | `calculateMetrics` — ROAS | Formula inverted (`spend / revenue` instead of revenue ÷ spend) | `revenue / spend`, with `spend > 0` guard to avoid division by zero |
| 3 | `GET /api/campaigns` catch block | Full `Error` object sent to client (can expose stack traces) | Return `err.message` (or a safe fallback string) only |
| 4 | `POST /api/campaigns/filter` | `c.roas` is a string from `toFixed()`; `>= minRoas` uses unreliable mixed-type comparison | `parseFloat(c.roas) >= Number(minRoas)` |
| 5 | `GET /api/summary` — total spend | `c.spend` left as CSV string; `acc + c.spend` concatenates instead of adding | `acc + parseFloat(c.spend)` |
| 6 | `calculateMetrics` — CPA | `spend / parseInt(c.conversions)` yields `Infinity`/`NaN` when conversions is 0 | `conversions > 0 ? spend / conversions : 0`; use `parseInt(..., 10)` |

Bug 6 was not one of the five intentional bugs in the assessment, but it is a real edge case (called out in Part 1) and is fixed in the submission file.

## Run the fixed server

```bash
cd "Part 3 - Bug hunt"
npm install
npm start
```

Server: **http://localhost:3000**

## Quick checks

```bash
# All campaigns (ROAS should be revenue/spend, e.g. C001 ≈ 4.50)
curl http://localhost:3000/api/campaigns

# Summary (totalSpend should be 16800.5, not a concatenated string)
curl http://localhost:3000/api/summary

# Filter by min ROAS (requires JSON body parser)
curl -X POST http://localhost:3000/api/campaigns/filter \
  -H "Content-Type: application/json" \
  -d "{\"minRoas\": 3}"
```

## Run the original (buggy) version

```bash
npm run start:original
```

Compare behavior with the fixed file to see incorrect ROAS, spend totals, filter, error responses, and CPA edge cases.
