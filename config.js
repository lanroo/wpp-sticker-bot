require('dotenv').config();

module.exports = {
  // API Keys
  GIPHY_API_KEY: process.env.GIPHY_API_KEY || 'GlVGYHkr3WSBnllca54iNt0yFbjz7L65',
  TENOR_API_KEY: process.env.TENOR_API_KEY || 'AIzaSyAyimkuYQYF_FXVALexPuGQctUWRURdCYQ',
  TENOR_CLIENT_KEY: process.env.TENOR_CLIENT_KEY || 'whatsapp_sticker_bot',

  MAX_STICKERS_PER_REQUEST: parseInt(process.env.MAX_STICKERS_PER_REQUEST) || 10,
  STICKER_SIZE: parseInt(process.env.STICKER_SIZE) || 512,

  QUALITY: {
    MIN_WIDTH: parseInt(process.env.MIN_WIDTH) || 250,
    MIN_HEIGHT: parseInt(process.env.MIN_HEIGHT) || 250,
    COMPRESSION: parseInt(process.env.COMPRESSION) || 95,
    MAX_DURATION: parseInt(process.env.MAX_DURATION) || 10
  },

  MIN_TIME_BETWEEN_REQUESTS: parseInt(process.env.MIN_TIME_BETWEEN_REQUESTS) || 5000,
  STICKER_CACHE_TIME: parseInt(process.env.STICKER_CACHE_TIME) || 3600000,
  TEMP_CLEANUP_INTERVAL: parseInt(process.env.TEMP_CLEANUP_INTERVAL) || 3600000,
  MAX_TEMP_FILE_AGE: parseInt(process.env.MAX_TEMP_FILE_AGE) || 86400000,

  STICKER_HISTORY_SIZE: parseInt(process.env.STICKER_HISTORY_SIZE) || 1000,
  STICKER_HISTORY_FILE: process.env.STICKER_HISTORY_FILE || './sticker_history.json',

  MAX_RETRIES: parseInt(process.env.MAX_RETRIES) || 3,
  RETRY_DELAY: parseInt(process.env.RETRY_DELAY) || 1000,

  REQUEST_TIMEOUT: parseInt(process.env.REQUEST_TIMEOUT) || 15000,
  DOWNLOAD_TIMEOUT: parseInt(process.env.DOWNLOAD_TIMEOUT) || 30000,

  RATE_LIMIT: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 60000,
    max: parseInt(process.env.RATE_LIMIT_MAX) || 30
  },

  LOG_LEVEL: process.env.LOG_LEVEL || 'info'
}; 