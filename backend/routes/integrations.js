const express = require('express');
const config = require('../config');
const { calculateSummary } = require('../metrics');
const { generateCampaignInsights } = require('../services/openaiInsights');
const { getMarketRates } = require('../services/exchangeRates');

function createIntegrationsRouter(getCampaigns) {
  const router = express.Router();

  /** Option A — OpenAI Campaign Insights */
  router.post('/campaigns/insights', async (_req, res) => {
    try {
      const campaigns = await getCampaigns();
      const insight = await generateCampaignInsights(
        campaigns,
        config.openaiApiKey,
        config.openaiModel
      );

      res.json({ success: true, data: { insight } });
    } catch (err) {
      const status = err.statusCode ?? 500;
      res.status(status).json({
        success: false,
        error: err instanceof Error ? err.message : 'Failed to generate insights',
      });
    }
  });

  /** Option B — Public REST API (Frankfurter exchange rates) */
  router.get('/market-rates', async (req, res) => {
    try {
      const campaigns = await getCampaigns();
      const summary = calculateSummary(campaigns);

      const amountParam = req.query.amount;
      const usdAmount =
        amountParam !== undefined
          ? parseFloat(String(amountParam))
          : summary.totalSpend;

      const data = await getMarketRates(
        Number.isFinite(usdAmount) ? usdAmount : summary.totalSpend
      );

      res.json({
        success: true,
        data: {
          ...data,
          campaignContext: {
            totalSpendUsd: summary.totalSpend,
            totalRevenueUsd: summary.totalRevenue,
            overallRoas: summary.overallRoas,
          },
        },
      });
    } catch (err) {
      const status = err.statusCode ?? 500;
      res.status(status).json({
        success: false,
        error: err instanceof Error ? err.message : 'Failed to fetch market rates',
      });
    }
  });

  return router;
}

module.exports = { createIntegrationsRouter };
