export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
  }).format(value);
}

export function formatRatio(value: number | null): string {
  if (value == null || Number.isNaN(value)) return '—';
  return value.toFixed(2);
}

export function getRoasRowClass(roas: number | null): string {
  if (roas == null || Number.isNaN(roas)) {
    return 'bg-slate-50';
  }
  if (roas >= 3) return 'bg-emerald-50';
  if (roas >= 1.5) return 'bg-amber-50';
  return 'bg-red-50';
}
