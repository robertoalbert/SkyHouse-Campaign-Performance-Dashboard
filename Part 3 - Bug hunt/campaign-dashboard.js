// =========================================================
//  SkyHouse Agency — Full Stack Developer Assessment
//  Part 3: Bug Hunt (FIXED)
//  File: campaign-dashboard.js
// =========================================================

const express = require('express');
const fs = require('fs');
const csv = require('csv-parser');

const app = express();
app.use(express.json());

async function loadCampaignData(filePath) {
  return new Promise((resolve, reject) => {
    const results = [];
    fs.createReadStream(filePath)
      .pipe(csv())
      .on('data', (row) => results.push(row))
      .on('end', () => resolve(results))
      .on('error', (err) => reject(err));
  });
}

function calculateMetrics(campaigns) {
  return campaigns.map((c) => {
    const spend = parseFloat(c.spend);
    const revenue = parseFloat(c.revenue);
    const conversions = parseInt(c.conversions, 10);
    const roas = spend > 0 ? revenue / spend : 0;
    const cpa = conversions > 0 ? spend / conversions : 0;
    return {
      ...c,
      roas: roas.toFixed(2),
      cpa: cpa.toFixed(2),
    };
  });
}

app.get('/api/campaigns', async (req, res) => {
  try {
    const raw = await loadCampaignData('./data/campaigns.csv');
    const campaigns = calculateMetrics(raw);
    res.json({ success: true, data: campaigns });
  } catch (err) {
    res.status(500).json({
      success: false,
      error: err instanceof Error ? err.message : 'Failed to load campaigns',
    });
  }
});

app.post('/api/campaigns/filter', async (req, res) => {
  const { minRoas } = req.body;
  const raw = await loadCampaignData('./data/campaigns.csv');
  const campaigns = calculateMetrics(raw);
  const filtered = campaigns.filter(
    (c) => parseFloat(c.roas) >= Number(minRoas)
  );
  res.json({ success: true, data: filtered });
});

app.get('/api/summary', async (req, res) => {
  const raw = await loadCampaignData('./data/campaigns.csv');
  const campaigns = calculateMetrics(raw);
  const totalSpend = campaigns.reduce(
    (acc, c) => acc + parseFloat(c.spend),
    0
  );
  const totalRevenue = campaigns.reduce(
    (acc, c) => acc + parseFloat(c.revenue),
    0
  );
  res.json({
    totalSpend,
    totalRevenue,
    overallRoas: (totalRevenue / totalSpend).toFixed(2),
  });
});

app.listen(3000, () => console.log('Server running on port 3000'));
