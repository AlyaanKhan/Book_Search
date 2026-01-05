// API configuration for different environments
const API_BASE_URL = process.env.NODE_ENV === 'production'
    ? '/api'  // Vercel deployment
    : 'http://localhost:8000';  // Local development

export default API_BASE_URL;