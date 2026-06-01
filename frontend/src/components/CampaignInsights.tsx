import { useState } from 'react';
import type { ApiResponse, CampaignInsightsData } from '../types';

export default function CampaignInsights() {
  const [insight, setInsight] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);

  async function handleGenerate() {
    setLoading(true);
    setError(null);
    setInsight(null);
    setOpen(true);

    try {
      const res = await fetch('/api/campaigns/insights', { method: 'POST' });
      const json = (await res.json()) as ApiResponse<CampaignInsightsData> & {
        error?: string;
      };

      if (!res.ok || !json.success || !json.data?.insight) {
        throw new Error(json.error ?? 'Failed to generate insights');
      }

      setInsight(json.data.insight);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => void handleGenerate()}
        disabled={loading}
        className="rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? 'Generating…' : 'Campaign Insights'}
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="insights-title"
        >
          <div className="max-h-[80vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                <h2
                  id="insights-title"
                  className="text-lg font-bold text-slate-900"
                >
                  Campaign Insights
                </h2>
                <p className="mt-0.5 text-sm text-slate-500">
                  Powered by AI
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                aria-label="Close"
              >
                ✕
              </button>
            </div>

            {loading && (
              <p className="text-sm text-slate-600">Analyzing campaigns…</p>
            )}

            {error && (
              <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">
                {error}
              </p>
            )}

            {insight && !loading && (
              <p className="text-sm leading-relaxed text-slate-800">{insight}</p>
            )}

            <div className="mt-6 flex justify-end gap-2">
              {!loading && (
                <button
                  type="button"
                  onClick={() => void handleGenerate()}
                  className="rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Regenerate
                </button>
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-md bg-slate-800 px-3 py-1.5 text-sm font-medium text-white hover:bg-slate-900"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
