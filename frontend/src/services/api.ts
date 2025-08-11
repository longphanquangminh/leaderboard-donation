import axios from 'axios';
import {
  DonationRequest,
  LeaderboardResponse,
  PredictionsResponse,
  DonationResponse,
} from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for logging
api.interceptors.request.use(
  (config) => {
    console.log(`🚀 API Request: ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    console.error('❌ API Request Error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => {
    console.log(`✅ API Response: ${response.status} ${response.config.url}`);
    return response;
  },
  (error) => {
    console.error('❌ API Response Error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

export const apiService = {
  // Submit a new donation
  async submitDonation(donation: DonationRequest): Promise<DonationResponse> {
    const response = await api.post<DonationResponse>('/api/donations', donation);
    return response.data;
  },

  // Get current leaderboard
  async getLeaderboard(limit: number = 10): Promise<LeaderboardResponse> {
    const response = await api.get<LeaderboardResponse>(`/api/leaderboard?limit=${limit}`);
    return response.data;
  },

  // Get AI predictions
  async getPredictions(): Promise<PredictionsResponse> {
    const response = await api.get<PredictionsResponse>('/api/predictions');
    return response.data;
  },

  // Get donation history for a specific donor
  async getDonationHistory(donorId: string) {
    const response = await api.get(`/api/donations/history/${donorId}`);
    return response.data;
  },

  // Get general stats
  async getStats() {
    const response = await api.get('/api/stats');
    return response.data;
  },

  // Health check
  async healthCheck() {
    const response = await api.get('/health');
    return response.data;
  },
};

export default apiService;
