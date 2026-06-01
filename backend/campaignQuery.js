function filterCampaigns(campaigns, { search, minRoas }) {
  let result = campaigns;

  if (search) {
    const q = search.toLowerCase();
    result = result.filter(
      (c) =>
        c.campaign_id.toLowerCase().includes(q) ||
        c.campaign_name.toLowerCase().includes(q) ||
        c.platform.toLowerCase().includes(q)
    );
  }

  if (minRoas != null && !Number.isNaN(minRoas)) {
    result = result.filter((c) => c.roas != null && c.roas >= minRoas);
  }

  return result;
}

function paginateCampaigns(campaigns, page, limit) {
  const total = campaigns.length;
  const totalPages = Math.max(1, Math.ceil(total / limit) || 1);
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * limit;

  return {
    data: campaigns.slice(start, start + limit),
    pagination: {
      page: safePage,
      limit,
      total,
      totalPages,
    },
  };
}

function parseCampaignQuery(query) {
  const search = typeof query.search === 'string' ? query.search.trim() : '';

  const minRoasRaw = query.minRoas;
  const minRoas =
    minRoasRaw !== undefined && minRoasRaw !== ''
      ? parseFloat(String(minRoasRaw))
      : undefined;

  const page = Math.max(1, parseInt(String(query.page ?? '1'), 10) || 1);

  const limitRaw = parseInt(String(query.limit ?? '5'), 10) || 5;
  const limit = Math.min(100, Math.max(1, limitRaw));

  return {
    search,
    minRoas: Number.isFinite(minRoas) ? minRoas : undefined,
    page,
    limit,
  };
}

module.exports = {
  filterCampaigns,
  paginateCampaigns,
  parseCampaignQuery,
};
