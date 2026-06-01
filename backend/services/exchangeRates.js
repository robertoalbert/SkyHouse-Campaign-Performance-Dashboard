const FRANKFURTER_URL =
  'https://api.frankfurter.app/latest?from=USD&to=EUR,GBP,CAD,MXN,JPY';

/**
 * Option B — Frankfurter public API (no API key).
 * https://www.frankfurter.app/docs/
 * Useful for contextualizing USD ad spend across international markets.
 */
async function fetchUsdExchangeRates() {
  const response = await fetch(FRANKFURTER_URL, {
    headers: { Accept: 'application/json' },
  });

  if (response.status === 429) {
    const err = new Error('Exchange rate API rate limit reached.');
    err.statusCode = 429;
    throw err;
  }

  if (!response.ok) {
    const err = new Error(`Exchange rate API failed: ${response.status}`);
    err.statusCode = 502;
    throw err;
  }

  return response.json();
}

function transformRates(frankfurterData, usdAmount) {
  const { base, date, rates } = frankfurterData;

  const rateList = Object.entries(rates).map(([currency, rate]) => ({
    currency,
    rate,
    perOneUsd: rate,
  }));

  const conversions =
    usdAmount != null && usdAmount > 0
      ? Object.fromEntries(
          Object.entries(rates).map(([currency, rate]) => [
            currency,
            Math.round(usdAmount * rate * 100) / 100,
          ])
        )
      : null;

  return {
    source: 'Frankfurter',
    sourceUrl: 'https://www.frankfurter.app',
    description:
      'European Central Bank reference rates — no API key required. Rates help compare USD ad spend to other markets.',
    base: base ?? 'USD',
    date,
    rates: rateList,
    usdReferenceAmount: usdAmount ?? null,
    convertedAmounts: conversions,
    fetchedAt: new Date().toISOString(),
  };
}

async function getMarketRates(usdAmount) {
  const raw = await fetchUsdExchangeRates();
  return transformRates(raw, usdAmount);
}

module.exports = { getMarketRates };
