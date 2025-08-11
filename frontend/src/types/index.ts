export interface Donation {
  id: string;
  donorId: string;
  donorName: string;
  amount: number;
  message?: string;
  timestamp: number;
}

export interface LeaderboardEntry {
  rank: number;
  donorId: string;
  donorName: string;
  totalAmount: number;
  lastDonation?: number;
}

export interface DonationRequest {
  donorName: string;
  amount: number;
  message?: string;
}

export interface PredictionData {
  risingStars: RisingStar[];
  dailyTotal: DailyTotalPrediction;
}

export interface RisingStar {
  donorId: string;
  donorName: string;
  currentAmount: number;
  predictedGrowth: number;
  confidence: number;
}

export interface DailyTotalPrediction {
  currentTotal: number;
  predictedTotal: number;
  confidence: number;
  timeRemaining: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  timestamp: number;
}

export interface LeaderboardResponse {
  success: boolean;
  leaderboard: LeaderboardEntry[];
  timestamp: number;
}

export interface PredictionsResponse {
  success: boolean;
  predictions: PredictionData;
  timestamp: number;
}

export interface DonationResponse {
  success: boolean;
  donation: {
    id: string;
    donorName: string;
    amount: number;
    message?: string;
    timestamp: number;
  };
}
