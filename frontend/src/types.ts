export interface Campaign {
  campaign_id: string;
  campaign_name: string;
  spend: number;
  revenue: number;
  conversions: number;
  platform: string;
  roas: number | null;
  cpa: number | null;
}

export interface Summary {
  totalSpend: number;
  totalRevenue: number;
  overallRoas: number | null;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  error?: string;
}

export interface CampaignsApiResponse extends ApiResponse<Campaign[]> {
  pagination: Pagination;
}

export interface CampaignInsightsData {
  insight: string;
}

export interface ExchangeRateRow {
  currency: string;
  rate: number;
  perOneUsd: number;
}

export interface MarketRatesData {
  source: string;
  sourceUrl: string;
  description: string;
  base: string;
  date: string;
  rates: ExchangeRateRow[];
  usdReferenceAmount: number | null;
  convertedAmounts: Record<string, number> | null;
  fetchedAt: string;
  campaignContext: {
    totalSpendUsd: number;
    totalRevenueUsd: number;
    overallRoas: number | null;
  };
}
