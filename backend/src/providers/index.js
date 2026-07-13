const { aiProvider } = require('../config/env');

let provider;

switch (aiProvider) {
  case 'groq':
    provider = require('./groqProvider');
    break;

  case 'ollama':
    provider = require('./ollamaProvider');
    break;

  default:
    throw new Error(`Unsupported AI provider: ${aiProvider}`);
}

module.exports = provider;