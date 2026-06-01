function parseNumber(value) {
  const n = parseFloat(value);
  return Number.isFinite(n) ? n : 0;
}

function parseConversions(value) {
  const n = parseInt(value, 10);
  return Number.isFinite(n) && n >= 0 ? n : 0;
}

function calculateRoas(revenue, spend) {
  if (spend <= 0) return null;
  return revenue / spend;
}

function calculateCpa(spend, conversions) {
  if (conversions <= 0) return null;
  return spend / conversions;
}

function enrichCampaign(row) {
  const spend = parseNumber(row.spend);
  const revenue = parseNumber(row.revenue);
  const conversions = parseConversions(row.conversions);

  return {
    campaign_id: row.campaign_id ?? '',
    campaign_name: row.campaign_name ?? '',
    spend,
    revenue,
    conversions,
    platform: row.platform ?? '',
    roas: calculateRoas(revenue, spend),
    cpa: calculateCpa(spend, conversions),
  };
}

function calculateSummary(campaigns) {
  const totalSpend = campaigns.reduce((sum, c) => sum + c.spend, 0);
  const totalRevenue = campaigns.reduce((sum, c) => sum + c.revenue, 0);
  const overallRoas =
    totalSpend > 0 ? totalRevenue / totalSpend : null;

  return { totalSpend, totalRevenue, overallRoas };
}

module.exports = {
  enrichCampaign,
  calculateSummary,
};
