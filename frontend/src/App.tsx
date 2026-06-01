import { useCallback, useEffect, useState } from 'react';
import CampaignInsights from './components/CampaignInsights';
import MarketRates from './components/MarketRates';
import Pagination from './components/Pagination';
import type {
  ApiResponse,
  Campaign,
  CampaignsApiResponse,
  Pagination as PaginationMeta,
  Summary,
} from './types';
import { formatCurrency, formatRatio, getRoasRowClass } from './utils';

const thClass =
  'px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500';
const tdClass = 'px-4 py-3 text-sm text-slate-800';
const tdNumClass = `${tdClass} text-right tabular-nums`;

const inputClass =
  'rounded-md border border-slate-300 px-2.5 py-2 text-sm shadow-sm focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20';

const defaultPagination: PaginationMeta = {
  page: 1,
  limit: 5,
  total: 0,
  totalPages: 1,
};

export default function App() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [pagination, setPagination] =
    useState<PaginationMeta>(defaultPagination);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [search, setSearch] = useState('');
  const [minRoas, setMinRoas] = useState('');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(5);
  const [loading, setLoading] = useState(true);
  const [tableLoading, setTableLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchCampaigns = useCallback(async (signal?: AbortSignal) => {
    const params = new URLSearchParams({
      page: String(page),
      limit: String(limit),
    });
    if (search.trim()) params.set('search', search.trim());
    if (minRoas !== '' && !Number.isNaN(parseFloat(minRoas))) {
      params.set('minRoas', minRoas);
    }

    const res = await fetch(`/api/campaigns?${params}`, { signal });
    if (!res.ok) throw new Error('Failed to load campaigns');

    const json = (await res.json()) as CampaignsApiResponse;
    if (!json.success) throw new Error('API returned an error');

    setCampaigns(json.data);
    setPagination(json.pagination);
  }, [page, limit, search, minRoas]);

  useEffect(() => {
    let mounted = true;
    const controller = new AbortController();

    async function loadSummary() {
      try {
        const summaryRes = await fetch('/api/summary', {
          signal: controller.signal,
        });
        if (!mounted) return;
        if (!summaryRes.ok) throw new Error('Failed to load summary');

        const summaryJson = (await summaryRes.json()) as ApiResponse<Summary>;
        if (!mounted) return;
        if (!summaryJson.success) throw new Error('API returned an error');

        setSummary(summaryJson.data);
      } catch (err) {
        if (!mounted || (err instanceof DOMException && err.name === 'AbortError')) {
          return;
        }
        setError(err instanceof Error ? err.message : 'Unknown error');
      }
    }

    void loadSummary();

    return () => {
      mounted = false;
      controller.abort();
    };
  }, []);

  useEffect(() => {
    let mounted = true;
    const controller = new AbortController();

    async function loadCampaigns() {
      setTableLoading(true);
      try {
        await fetchCampaigns(controller.signal);
        if (!mounted) return;
        setError(null);
      } catch (err) {
        if (!mounted || (err instanceof DOMException && err.name === 'AbortError')) {
          return;
        }
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        if (mounted) {
          setLoading(false);
          setTableLoading(false);
        }
      }
    }

    void loadCampaigns();

    return () => {
      mounted = false;
      controller.abort();
    };
  }, [fetchCampaigns]);

  function handleSearchChange(value: string) {
    setSearch(value);
    setPage(1);
  }

  function handleMinRoasChange(value: string) {
    setMinRoas(value);
    setPage(1);
  }

  function handleLimitChange(newLimit: number) {
    setLimit(newLimit);
    setPage(1);
  }

  if (loading && !summary) {
    return (
      <div className="mx-auto max-w-6xl px-5 py-16 text-center text-slate-500">
        Loading campaigns…
      </div>
    );
  }

  if (error && !summary) {
    return (
      <div className="mx-auto max-w-6xl px-5 py-16 text-center text-red-700">
        {error}
      </div>
    );
  }

  if (!summary) {
    return (
      <div className="mx-auto max-w-6xl px-5 py-16 text-center text-red-700">
        Failed to load summary
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-5 py-8 pb-12">
      <header className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Campaign Performance Dashboard
          </h1>
          <p className="mt-1 text-slate-500">
            SkyHouse Agency — advertising campaign metrics
          </p>
        </div>
        <CampaignInsights />
      </header>

      <section
        className="mb-6 grid gap-4 sm:grid-cols-3"
        aria-label="Summary metrics"
      >
        {[
          { label: 'Total Spend', value: formatCurrency(summary.totalSpend) },
          {
            label: 'Total Revenue',
            value: formatCurrency(summary.totalRevenue),
          },
          { label: 'Overall ROAS', value: formatRatio(summary.overallRoas) },
        ].map((card) => (
          <div
            key={card.label}
            className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
          >
            <div className="text-xs font-medium uppercase tracking-wide text-slate-500">
              {card.label}
            </div>
            <div className="mt-1 text-2xl font-bold text-slate-900">
              {card.value}
            </div>
          </div>
        ))}
      </section>

      <div className="mb-4 flex flex-wrap items-end gap-4">
        <div className="flex min-w-[200px] flex-1 flex-col gap-1">
          <label htmlFor="search" className="text-sm font-medium text-slate-700">
            Search
          </label>
          <input
            id="search"
            type="search"
            placeholder="Campaign name, ID, or platform…"
            value={search}
            onChange={(e) => handleSearchChange(e.target.value)}
            className={`${inputClass} w-full`}
          />
        </div>

        <div className="flex flex-col gap-1">
          <label
            htmlFor="min-roas"
            className="text-sm font-medium text-slate-700"
          >
            Minimum ROAS
          </label>
          <input
            id="min-roas"
            type="number"
            min={0}
            step={0.1}
            placeholder="e.g. 2.0"
            value={minRoas}
            onChange={(e) => handleMinRoasChange(e.target.value)}
            className={`${inputClass} w-28`}
          />
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {tableLoading && (
          <div className="border-b border-slate-200 bg-sky-50 px-4 py-2 text-sm text-sky-800">
            Updating results…
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-sm">
            <thead className="bg-slate-50">
              <tr>
                <th className={thClass}>ID</th>
                <th className={thClass}>Campaign</th>
                <th className={thClass}>Platform</th>
                <th className={`${thClass} text-right`}>Spend</th>
                <th className={`${thClass} text-right`}>Revenue</th>
                <th className={`${thClass} text-right`}>Conversions</th>
                <th className={`${thClass} text-right`}>ROAS</th>
                <th className={`${thClass} text-right`}>CPA</th>
              </tr>
            </thead>
            <tbody>
              {campaigns.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-4 py-10 text-center text-slate-500"
                  >
                    No campaigns match your filters.
                  </td>
                </tr>
              ) : (
                campaigns.map((c) => (
                  <tr
                    key={c.campaign_id}
                    className={`border-t border-slate-100 ${getRoasRowClass(c.roas)}`}
                  >
                    <td className={tdClass}>{c.campaign_id}</td>
                    <td className={tdClass}>{c.campaign_name}</td>
                    <td className={tdClass}>{c.platform}</td>
                    <td className={tdNumClass}>{formatCurrency(c.spend)}</td>
                    <td className={tdNumClass}>{formatCurrency(c.revenue)}</td>
                    <td className={tdNumClass}>{c.conversions}</td>
                    <td className={tdNumClass}>{formatRatio(c.roas)}</td>
                    <td className={tdNumClass}>
                      {c.cpa != null ? formatCurrency(c.cpa) : '—'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <Pagination
          page={pagination.page}
          totalPages={pagination.totalPages}
          total={pagination.total}
          limit={pagination.limit}
          onPageChange={setPage}
          onLimitChange={handleLimitChange}
        />
      </div>

      <div className="mt-6">
        <MarketRates />
      </div>
    </div>
  );
}
