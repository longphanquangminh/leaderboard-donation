import dotenv from 'dotenv';
import OpenAI from 'openai';
import { PredictionData, LeaderboardEntry, Donation } from '../types';
import redisService from './redisService';

dotenv.config();

class AIService {
  private openai: OpenAI;

  constructor() {
    this.openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });
  }

  async generatePredictions(): Promise<PredictionData> {
    try {
      // Get current leaderboard and recent donations
      const [leaderboard, recentDonations, totalDonations] = await Promise.all([
        redisService.getLeaderboard(20),
        redisService.getRecentDonations(24),
        redisService.getTotalDonations(),
      ]);

      // Prepare data for AI analysis
      const donationTrends = this.analyzeDonationTrends(recentDonations);
      const leaderboardData = leaderboard.slice(0, 10);

      // Generate AI predictions
      const prompt = this.buildPredictionPrompt(leaderboardData, donationTrends, totalDonations);

      const completion = await this.openai.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content:
              'You are an AI analyst specializing in donation pattern analysis and predictions. Provide accurate, data-driven predictions in the exact JSON format requested.',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        temperature: 0.3,
        max_tokens: 1000,
      });

      const response = completion.choices[0]?.message?.content;
      if (!response) {
        throw new Error('No response from AI service');
      }

      // Parse AI response
      const predictions = JSON.parse(response);

      // Validate and enhance predictions
      return this.validateAndEnhancePredictions(predictions, leaderboard, totalDonations);
    } catch (error) {
      console.error('AI prediction error:', error);
      // Return fallback predictions based on simple heuristics
      return this.generateFallbackPredictions();
    }
  }

  private analyzeDonationTrends(donations: Donation[]): any {
    const hourlyTrends: { [hour: string]: number } = {};
    const donorActivity: { [donorId: string]: { count: number; total: number; recent: number } } = {};

    const now = Date.now();
    const oneHour = 60 * 60 * 1000;

    donations.forEach(donation => {
      const hour = Math.floor(donation.timestamp / oneHour);
      hourlyTrends[hour] = (hourlyTrends[hour] || 0) + donation.amount;

      if (!donorActivity[donation.donorId]) {
        donorActivity[donation.donorId] = { count: 0, total: 0, recent: 0 };
      }

      donorActivity[donation.donorId].count++;
      donorActivity[donation.donorId].total += donation.amount;

      // Count recent activity (last 6 hours)
      if (now - donation.timestamp < 6 * oneHour) {
        donorActivity[donation.donorId].recent += donation.amount;
      }
    });

    return {
      hourlyTrends,
      donorActivity,
      totalDonations: donations.length,
      totalAmount: donations.reduce((sum, d) => sum + d.amount, 0),
    };
  }

  private buildPredictionPrompt(leaderboard: LeaderboardEntry[], trends: any, totalDonations: number): string {
    return `
Analyze the following donation data and provide predictions in JSON format:

CURRENT LEADERBOARD:
${leaderboard.map(entry => `${entry.rank}. ${entry.donorName}: $${entry.totalAmount}`).join('\n')}

DONATION TRENDS:
- Total donations today: $${totalDonations}
- Recent donor activity: ${JSON.stringify(trends.donorActivity, null, 2)}
- Hourly trends: ${JSON.stringify(trends.hourlyTrends, null, 2)}

Please provide predictions in this EXACT JSON format:
{
  "risingStars": [
    {
      "donorId": "donor_id",
      "donorName": "Donor Name",
      "currentAmount": 100,
      "predictedGrowth": 25.5,
      "confidence": 0.75
    }
  ],
  "dailyTotal": {
    "currentTotal": ${totalDonations},
    "predictedTotal": estimated_end_of_day_total,
    "confidence": 0.8,
    "timeRemaining": "X hours remaining"
  }
}

Focus on:
1. Donors with recent activity increases
2. Realistic growth predictions based on patterns
3. Confidence scores between 0.1-0.9
4. Rising stars should be donors likely to move up in rankings
`;
  }

  private validateAndEnhancePredictions(
    predictions: any,
    leaderboard: LeaderboardEntry[],
    totalDonations: number,
  ): PredictionData {
    // Ensure rising stars exist and are valid
    const risingStars = (predictions.risingStars || [])
      .filter((star: any) => star.donorId && star.donorName)
      .slice(0, 5)
      .map((star: any) => ({
        donorId: star.donorId,
        donorName: star.donorName,
        currentAmount: Math.max(0, star.currentAmount || 0),
        predictedGrowth: Math.max(0, Math.min(1000, star.predictedGrowth || 0)),
        confidence: Math.max(0.1, Math.min(0.9, star.confidence || 0.5)),
      }));

    // Validate daily total prediction
    const currentHour = new Date().getHours();
    const hoursRemaining = 24 - currentHour;

    const dailyTotal = {
      currentTotal: totalDonations,
      predictedTotal: Math.max(totalDonations, predictions.dailyTotal?.predictedTotal || totalDonations * 1.2),
      confidence: Math.max(0.1, Math.min(0.9, predictions.dailyTotal?.confidence || 0.6)),
      timeRemaining: `${hoursRemaining} hours remaining`,
    };

    return {
      risingStars,
      dailyTotal,
    };
  }

  private async generateFallbackPredictions(): Promise<PredictionData> {
    const [leaderboard, totalDonations] = await Promise.all([
      redisService.getLeaderboard(10),
      redisService.getTotalDonations(),
    ]);

    // Simple heuristic-based predictions
    const risingStars = leaderboard
      .slice(3, 8) // Pick middle-ranking donors as potential rising stars
      .map(entry => ({
        donorId: entry.donorId,
        donorName: entry.donorName,
        currentAmount: entry.totalAmount,
        predictedGrowth: Math.random() * 50 + 10, // Random growth between 10-60
        confidence: 0.5,
      }));

    const currentHour = new Date().getHours();
    const hoursRemaining = 24 - currentHour;
    const growthFactor = 1 + (Math.random() * 0.4 + 0.1); // 10-50% growth

    return {
      risingStars,
      dailyTotal: {
        currentTotal: totalDonations,
        predictedTotal: Math.round(totalDonations * growthFactor),
        confidence: 0.6,
        timeRemaining: `${hoursRemaining} hours remaining`,
      },
    };
  }
}

export default new AIService();
