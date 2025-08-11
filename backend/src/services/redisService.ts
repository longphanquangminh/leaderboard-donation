import dotenv from 'dotenv';
import { createClient, RedisClientType } from 'redis';
import { Donation, LeaderboardEntry, DonationHistory } from '../types';

dotenv.config();

class RedisService {
  private client: RedisClientType;
  private isConnected: boolean = false;

  constructor() {
    this.client = createClient({
      username: process.env.REDIS_USERNAME || 'default',
      password: process.env.REDIS_PASSWORD || '',
      socket: {
        host: process.env.REDIS_URL || 'localhost',
        port: parseInt(process.env.REDIS_PORT || '6379'),
      },
    });

    this.client.on('connect', () => {
      console.log('🔗 Connecting to Redis...');
    });

    this.client.on('ready', () => {
      console.log('✅ Connected to Redis successfully');
      this.isConnected = true;
    });

    this.client.on('error', err => {
      console.error('❌ Redis connection error:', err);
      this.isConnected = false;
    });

    this.client.on('end', () => {
      console.log('🔌 Redis connection closed');
      this.isConnected = false;
    });

    // Connect to Redis
    this.connect();
  }

  private async connect(): Promise<void> {
    try {
      if (!this.isConnected) {
        await this.client.connect();
      }
    } catch (error) {
      console.error('Failed to connect to Redis:', error);
      throw error;
    }
  }

  private async ensureConnection(): Promise<void> {
    if (!this.isConnected) {
      await this.connect();
    }
  }

  async addDonation(donation: Donation): Promise<void> {
    await this.ensureConnection();

    try {
      // Use multi for atomic operations
      const multi = this.client.multi();

      // Add to streams for event history
      multi.xAdd('donations:stream', '*', {
        donorId: donation.donorId,
        donorName: donation.donorName,
        amount: donation.amount.toString(),
        message: donation.message || '',
        timestamp: donation.timestamp.toString(),
      });

      // Update leaderboard (sorted set)
      multi.zIncrBy('leaderboard', donation.amount, donation.donorId);

      // Store donor name mapping
      multi.hSet('donor:names', donation.donorId, donation.donorName);

      // Execute all commands
      await multi.exec();

      console.log(`✅ Added donation: ${donation.donorName} - $${donation.amount}`);
    } catch (error) {
      console.error('Error adding donation:', error);
      throw error;
    }
  }

  async getLeaderboard(limit: number = 10): Promise<LeaderboardEntry[]> {
    await this.ensureConnection();

    try {
      // Get top donors with scores (descending order)
      const results = await this.client.zRangeWithScores('leaderboard', 0, limit - 1, {
        REV: true,
      });

      if (results.length === 0) {
        return [];
      }

      // Get donor names
      const donorIds = results.map(item => item.value);
      const names = await this.client.hmGet('donor:names', donorIds);

      const leaderboard: LeaderboardEntry[] = [];

      for (let i = 0; i < results.length; i++) {
        const { value: donorId, score: totalAmount } = results[i];
        const donorName = names[i] || donorId;

        // Get last donation timestamp from stream
        let lastDonation: number | undefined;
        try {
          const lastDonations = await this.client.xRevRange('donations:stream', '+', '-', {
            COUNT: 100,
          });

          for (const donation of lastDonations) {
            if (donation.message.donorId === donorId) {
              lastDonation = parseInt(donation.message.timestamp);
              break;
            }
          }
        } catch (error) {
          console.warn('Could not fetch last donation timestamp:', error);
        }

        leaderboard.push({
          rank: i + 1,
          donorId,
          donorName,
          totalAmount,
          lastDonation,
        });
      }

      return leaderboard;
    } catch (error) {
      console.error('Error fetching leaderboard:', error);
      throw error;
    }
  }

  async getDonationHistory(donorId: string): Promise<DonationHistory> {
    await this.ensureConnection();

    try {
      // Get donations from stream for this donor
      const streamData = await this.client.xRange('donations:stream', '-', '+');

      const donations = streamData
        .filter(entry => entry.message.donorId === donorId)
        .map(entry => ({
          amount: parseFloat(entry.message.amount),
          timestamp: parseInt(entry.message.timestamp),
          message: entry.message.message || undefined,
        }))
        .sort((a, b) => b.timestamp - a.timestamp);

      return {
        donorId,
        donations,
      };
    } catch (error) {
      console.error('Error fetching donation history:', error);
      throw error;
    }
  }

  async getRecentDonations(hours: number = 24): Promise<Donation[]> {
    await this.ensureConnection();

    try {
      const cutoffTime = Date.now() - hours * 60 * 60 * 1000;
      const streamData = await this.client.xRange('donations:stream', '-', '+');

      return streamData
        .map(entry => ({
          id: entry.id,
          donorId: entry.message.donorId,
          donorName: entry.message.donorName,
          amount: parseFloat(entry.message.amount),
          message: entry.message.message || undefined,
          timestamp: parseInt(entry.message.timestamp),
        }))
        .filter(donation => donation.timestamp >= cutoffTime)
        .sort((a, b) => b.timestamp - a.timestamp);
    } catch (error) {
      console.error('Error fetching recent donations:', error);
      throw error;
    }
  }

  async getTotalDonations(): Promise<number> {
    await this.ensureConnection();

    try {
      // Get all members with scores and sum them
      const members = await this.client.zRangeWithScores('leaderboard', 0, -1);

      const total = members.reduce((sum, member) => sum + member.score, 0);
      return total;
    } catch (error) {
      console.error('Error calculating total donations:', error);
      return 0;
    }
  }

  async close(): Promise<void> {
    if (this.isConnected) {
      await this.client.quit();
      this.isConnected = false;
    }
  }

  // Health check method
  async ping(): Promise<boolean> {
    try {
      await this.ensureConnection();
      const result = await this.client.ping();
      return result === 'PONG';
    } catch (error) {
      console.error('Redis ping failed:', error);
      return false;
    }
  }
}

export default new RedisService();
