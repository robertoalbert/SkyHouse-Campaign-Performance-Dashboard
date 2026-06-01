const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const port = parseInt(process.env.PORT ?? '', 10);

module.exports = {
  port: Number.isFinite(port) ? port : 3001,
  nodeEnv: process.env.NODE_ENV ?? 'development',
  openaiApiKey: process.env.OPENAI_API_KEY ?? '',
  openaiModel: process.env.OPENAI_MODEL ?? 'gpt-4o-mini',
};
