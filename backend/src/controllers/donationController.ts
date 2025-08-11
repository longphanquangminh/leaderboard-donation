import { Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import redisService from '../services/redisService';
import aiService from '../services/aiService';
import { DonationRequest, Donation } from '../types';

export class DonationController {
  async submitDonation(req: Request, res: Response): Promise<void> {
    try {
      const { donorName, amount, message }: DonationRequest = req.body;

      // Validation
      if (!donorName || typeof donorName !== 'string' || donorName.trim().length === 0) {
        res.status(400).json({ error: 'Donor name is required' });
        return;
      }

      if (!amount || typeof amount !== 'number' || amount <= 0) {
        res.status(400).json({ error: 'Valid donation amount is required' });
        return;
      }

      if (amount > 10000) {
        res.status(400).json({ error: 'Donation amount cannot exceed $10,000' });
        return;
      }

      // Create donation object
      const donation: Donation = {
        id: uuidv4(),
        donorId: donorName.toLowerCase().replace(/\s+/g, '_'),
        donorName: donorName.trim(),
        amount: Math.round(amount * 100) / 100, // Round to 2 decimal places
        message: message?.trim(),
        timestamp: Date.now(),
      };

      // Save to Redis
      await redisService.addDonation(donation);

      res.status(201).json({
        success: true,
        donation: {
          id: donation.id,
          donorName: donation.donorName,
          amount: donation.amount,
          message: donation.message,
          timestamp: donation.timestamp,
        },
      });
    } catch (error) {
      console.error('Error submitting donation:', error);
      res.status(500).json({ detail: error, error: 'Internal server error' });
    }
  }

  async getLeaderboard(req: Request, res: Response): Promise<void> {
    try {
      const limit = parseInt(req.query.limit as string) || 10;

      if (limit > 50) {
        res.status(400).json({ error: 'Limit cannot exceed 50' });
        return;
      }

      const leaderboard = await redisService.getLeaderboard(limit);

      res.json({
        success: true,
        leaderboard,
        timestamp: Date.now(),
      });
    } catch (error) {
      console.error('Error fetching leaderboard:', error);
      res.status(500).json({ detail: error, error: 'Internal server error' });
    }
  }

  async getPredictions(req: Request, res: Response): Promise<void> {
    try {
      const predictions = await aiService.generatePredictions();

      res.json({
        success: true,
        predictions,
        timestamp: Date.now(),
      });
    } catch (error) {
      console.error('Error generating predictions:', error);
      res.status(500).json({ detail: error, error: 'Internal server error' });
    }
  }

  async getDonationHistory(req: Request, res: Response): Promise<void> {
    try {
      const { donorId } = req.params;

      if (!donorId) {
        res.status(400).json({ error: 'Donor ID is required' });
        return;
      }

      const history = await redisService.getDonationHistory(donorId);

      res.json({
        success: true,
        history,
        timestamp: Date.now(),
      });
    } catch (error) {
      console.error('Error fetching donation history:', error);
      res.status(500).json({ detail: error, error: 'Internal server error' });
    }
  }

  async getStats(req: Request, res: Response): Promise<void> {
    try {
      const [totalDonations, recentDonations] = await Promise.all([
        redisService.getTotalDonations(),
        redisService.getRecentDonations(24),
      ]);

      const stats = {
        totalDonations,
        donationsToday: recentDonations.length,
        averageDonation:
          recentDonations.length > 0
            ? recentDonations.reduce((sum, d) => sum + d.amount, 0) / recentDonations.length
            : 0,
      };

      res.json({
        success: true,
        stats,
        timestamp: Date.now(),
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
      res.status(500).json({ detail: error, error: 'Internal server error' });
    }
  }
}

export default new DonationController();
