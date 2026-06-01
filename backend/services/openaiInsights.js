const OPENAI_URL = 'https://api.openai.com/v1/chat/completions';

function buildPrompt(campaigns) {
  const rows = campaigns.map((c) => ({
    id: c.campaign_id,
    name: c.campaign_name,
    platform: c.platform,
    spend: c.spend,
    revenue: c.revenue,
    conversions: c.conversions,
    roas: c.roas,
    cpa: c.cpa,
  }));

  return `Analyze this advertising campaign data and respond in exactly 2-3 sentences of plain English:
1) Which campaigns are performing well
2) Which are underperforming
3) One specific suggested action

Campaign data (JSON):
${JSON.stringify(rows, null, 2)}`;
}

async function generateCampaignInsights(campaigns, apiKey, model) {
  if (!apiKey) {
    const err = new Error('OPENAI_API_KEY is not configured');
    err.statusCode = 503;
    throw err;
  }

  const response = await fetch(OPENAI_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: model || 'gpt-4o-mini',
      temperature: 0.4,
      max_tokens: 220,
      messages: [
        {
          role: 'system',
          content:
            'You are a concise performance marketing analyst for a digital agency. Be specific and actionable.',
        },
        { role: 'user', content: buildPrompt(campaigns) },
      ],
    }),
  });

  if (response.status === 429) {
    const err = new Error('OpenAI rate limit reached. Please try again shortly.');
    err.statusCode = 429;
    throw err;
  }

  if (response.status === 401) {
    const err = new Error('Invalid OpenAI API key.');
    err.statusCode = 401;
    throw err;
  }

  if (!response.ok) {
    const body = await response.text();
    const err = new Error(`OpenAI request failed: ${response.status} ${body}`);
    err.statusCode = 502;
    throw err;
  }

  const json = await response.json();
  const insight = json.choices?.[0]?.message?.content?.trim();

  if (!insight) {
    const err = new Error('OpenAI returned an empty response');
    err.statusCode = 502;
    throw err;
  }

  return insight;
}

module.exports = { generateCampaignInsights };
