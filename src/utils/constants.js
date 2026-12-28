// Office address
const ADDRESS_LINES = [
  'Angel One Ltd. - Tanaji Rau Patil',
  'Orange Color Building, Ground Floor',
  'Sahyadri, near Sainagar',
  'Kopargaon, Maharashtra 423601',
];
// What Google Maps is asked to find
const MAP_QUERY = encodeURIComponent('Angel One Ltd Tanaji Rau Patil, Sahyadri, Sainagar, Kopargaon, Maharashtra 423601');

// Business contact details
export const CONTACT = {
  PHONE_DISPLAY: '+91 90281 23995',
  PHONE_HREF: 'tel:+919028123995',
  WHATSAPP_HREF: 'https://wa.me/919028123995',
  EMAIL: 'sharadafinancialofficial@gmail.com',
  ADDRESS_LINES,
  MAP_HREF: `https://www.google.com/maps/search/?api=1&query=${MAP_QUERY}`,
  MAP_EMBED: `https://www.google.com/maps?q=${MAP_QUERY}&z=16&output=embed`,
};

export const DEMAT_LINK = 'https://angel-one.onelink.me/Wjgr/3mc0nam3';

// Market Symbols
export const MARKET_SYMBOLS = {
  NIFTY: 'NIFTY',
  SENSEX: 'SENSEX',
  BANKNIFTY: 'BANKNIFTY',
  GOLD: 'GOLD',
  SILVER: 'SILVER',
};

// News Categories
export const NEWS_CATEGORIES = {
  MARKET_UPDATE: 'Market Update',
  POLICY: 'Policy',
  FII_DII: 'FII/DII',
  COMPANY_NEWS: 'Company News',
  ECONOMIC_INDICATORS: 'Economic Indicators',
};

// Service Types
export const SERVICE_TYPES = {
  DEMAT_ACCOUNT: 'Demat Account Opening',
  INSURANCE: 'Insurance Services',
  MUTUAL_FUNDS: 'Mutual Funds',
  LOANS: 'Loans',
  RESEARCH: 'Financial Research',
};

// WhatsApp Share Configuration
export const WHATSAPP_CONFIG = {
  BASE_URL: 'https://api.whatsapp.com/send',
  DEFAULT_MESSAGE: 'Check out this market update from Sharada Financial Services:',
};

// Form Validation
export const VALIDATION_RULES = {
  EMAIL: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  PHONE: /^[6-9]\d{9}$/,
  REQUIRED_FIELDS: ['name', 'email', 'message'],
};

// Chart Configuration
export const CHART_CONFIG = {
  COLORS: {
    PRIMARY: '#1f4e85',
    SECONDARY: '#b08a34',
    SUCCESS: '#10b981',
    DANGER: '#ef4444',
    WARNING: '#f59e0b',
    INFO: '#1f4e85',
  },
  ANIMATION_DURATION: 1000,
  RESPONSIVE: true,
};

// Local Storage Keys
export const STORAGE_KEYS = {
  USER_PREFERENCES: 'sharada_user_preferences',
  MARKET_DATA_CACHE: 'sharada_market_data_cache',
  NEWS_CACHE: 'sharada_news_cache',
};

// Cache Duration (in milliseconds)
export const CACHE_DURATION = {
  MARKET_DATA: 5 * 60 * 1000, // 5 minutes
  NEWS: 15 * 60 * 1000, // 15 minutes
  USER_DATA: 24 * 60 * 60 * 1000, // 24 hours
};
