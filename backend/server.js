require('dotenv').config();

const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');
const { enrichCampaign, calculateSummary } = require('./metrics');
const {
  filterCampaigns,
  paginateCampaigns,
  parseCampaignQuery,
} = require('./campaignQuery');
const { createIntegrationsRouter } = require('./routes/integrations');
const config = require('./config');

const app = express();
const PORT = config.port;
const CSV_PATH = path.join(__dirname, 'data', 'campaigns.csv');

app.use(cors());
app.use(express.json());

function loadCampaignData(filePath) {
  return new Promise((resolve, reject) => {
    const results = [];
    fs.createReadStream(filePath)
      .pipe(csv())
      .on('data', (row) => results.push(row))
      .on('end', () => resolve(results))
      .on('error', reject);
  });
}

async function getCampaigns() {
  const raw = await loadCampaignData(CSV_PATH);
  return raw.map(enrichCampaign);
}

app.get('/api/campaigns', async (req, res) => {
  try {
    const { search, minRoas, page, limit } = parseCampaignQuery(req.query);
    const all = await getCampaigns();
    const filtered = filterCampaigns(all, { search, minRoas });
    const { data, pagination } = paginateCampaigns(filtered, page, limit);

    res.json({ success: true, data, pagination });
  } catch (err) {
    res.status(500).json({
      success: false,
      error: err instanceof Error ? err.message : 'Failed to load campaigns',
    });
  }
});

app.get('/api/summary', async (_req, res) => {
  try {
    const campaigns = await getCampaigns();
    const summary = calculateSummary(campaigns);
    res.json({ success: true, data: summary });
  } catch (err) {
    res.status(500).json({
      success: false,
      error: err instanceof Error ? err.message : 'Failed to load summary',
    });
  }
});

app.use('/api', createIntegrationsRouter(getCampaigns));

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`API running on http://localhost:${PORT}`);
  });
}

module.exports = app;
