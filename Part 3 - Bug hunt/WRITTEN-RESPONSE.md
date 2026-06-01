# Part 3 — Bug Hunt (Written Response)

## Bug 1 — `express.json` middleware not invoked

**Location:** `app.use(express.json);`

**What it was:** The code passed the `express.json` function reference to `app.use` without calling it.

**Why it's a problem:** Express never installs the JSON body parser. `POST /api/campaigns/filter` cannot read `req.body`, so `minRoas` is `undefined` and filtering breaks.

**Correct behavior:** Call the middleware: `app.use(express.json());` so JSON request bodies are parsed.

---

## Bug 2 — ROAS formula inverted

**Location:** `calculateMetrics` — `const roas = spend / revenue;`

**What it was:** ROAS was calculated as spend divided by revenue.

**Why it's a problem:** ROAS (Return on Ad Spend) must be **revenue ÷ spend**. The inverted formula produces values much less than 1 for profitable campaigns (e.g. C001 would show ~0.22 instead of 4.5), breaking reporting and any ROAS-based decisions.

**Correct behavior:** `const roas = spend > 0 ? revenue / spend : 0;`

---

## Bug 3 — Full Error object returned to clients

**Location:** `GET /api/campaigns` catch block — `error: err`

**What it was:** The handler sent the entire `Error` object in the JSON response.

**Why it's a problem:** Serialized errors can expose stack traces and internal details. Clients only need a safe message; logging should stay server-side.

**Correct behavior:** Return a string message, e.g. `error: err.message`, not the raw `Error` instance.

---

## Bug 4 — String vs number comparison when filtering by ROAS

**Location:** `POST /api/campaigns/filter` — `c.roas >= minRoas`

**What it was:** `roas` was stored as a string (`toFixed(2)`), then compared to numeric `minRoas` with `>=`.

**Why it's a problem:** JavaScript compares mixed types inconsistently. String comparison can rank `"9.00"` above `"10.00"` and produce wrong filter results.

**Correct behavior:** Compare numbers: `parseFloat(c.roas) >= Number(minRoas)`.

---

## Bug 5 — String concatenation instead of numeric sum for total spend

**Location:** `GET /api/summary` — `acc + c.spend`

**What it was:** `c.spend` remained a string from the CSV while `totalRevenue` used `parseFloat`.

**Why it's a problem:** `+` with strings concatenates (`"4200.00" + "3100.50"` → `"4200.003100.50"`), so total spend and overall ROAS are wrong.

**Correct behavior:** Parse before summing: `acc + parseFloat(c.spend)`.
