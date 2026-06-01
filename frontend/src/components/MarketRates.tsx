import { useEffect, useState } from 'react';
import type { ApiResponse, MarketRatesData } from '../types';
import { formatCurrency } from '../utils';

export default function MarketRates() {
  const [data, setData] = useState<MarketRatesData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    const controller = new AbortController();

    async function load() {
      try {
        const res = await fetch('/api/market-rates', {
          signal: controller.signal,
        });
        if (!mounted) return;

        const json = (await res.json()) as ApiResponse<MarketRatesData>;
        if (!mounted) return;

        if (!res.ok || !json.success) {
          throw new Error(json.error ?? 'Failed to load market rates');
        }

        setData(json.data);
      } catch (err) {
        if (!mounted || (err instanceof DOMException && err.name === 'AbortError')) {
          return;
        }
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        if (mounted) setLoading(false);
      }
    }

    void load();

    return () => {
      mounted = false;
      controller.abort();
    };
  }, []);

  if (loading) {
    return (
      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <p className="text-sm text-slate-500">Loading market rates…</p>
      </section>
    );
  }

  if (error || !data) {
    return (
      <section className="rounded-xl border border-red-200 bg-red-50 p-4">
        <p className="text-sm text-red-800">{error ?? 'No data'}</p>
      </section>
    );
  }

  const spendUsd = data.campaignContext.totalSpendUsd;

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="mb-3">
        <h2 className="text-base font-bold text-slate-900">USD Market Rates</h2>
        <p className="mt-0.5 text-sm text-slate-500">
          {data.source} API · updated {data.date}
        </p>
      </div>

      <p className="mb-4 text-sm text-slate-600">{data.description}</p>

      <p className="mb-3 text-sm text-slate-700">
        Total ad spend ({formatCurrency(spendUsd)} USD) in other currencies:
      </p>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-left text-xs uppercase tracking-wide text-slate-500">
              <th className="py-2 pr-4">Currency</th>
              <th className="py-2 pr-4 text-right">Rate (per $1 USD)</th>
              <th className="py-2 text-right">Spend equivalent</th>
            </tr>
          </thead>
          <tbody>
            {data.rates.map((row) => (
              <tr key={row.currency} className="border-b border-slate-100">
                <td className="py-2 pr-4 font-medium text-slate-800">
                  {row.currency}
                </td>
                <td className="py-2 pr-4 text-right tabular-nums text-slate-700">
                  {row.rate.toFixed(4)}
                </td>
                <td className="py-2 text-right tabular-nums text-slate-800">
                  {data.convertedAmounts?.[row.currency] != null
                    ? new Intl.NumberFormat('en-US', {
                        style: 'currency',
                        currency: row.currency,
                      }).format(data.convertedAmounts[row.currency])
                    : '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
