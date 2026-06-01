# Part 3 — Bug Hunt

Standalone fix for the assessment `campaign-dashboard.js` file (five intentional bugs).

## Contents

| Path | Description |
|------|-------------|
| `original/campaign-dashboard.js` | Buggy version from the assessment (for comparison) |
| `campaign-dashboard.js` | **Fixed** version (submission file) |
| `WRITTEN-RESPONSE.md` | Explanations of all 5 bugs (for Word/PDF submission) |
| `data/campaigns.csv` | Sample campaign data |

## Run the fixed server

```bash
cd part3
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

Compare behavior with the fixed file to see incorrect ROAS, spend totals, filter, and error responses.
