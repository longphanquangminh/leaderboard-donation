import React, { useState, useEffect, useCallback } from 'react';
import Header from './components/Header';
import Leaderboard from './components/Leaderboard';
import DonationForm from './components/DonationForm';
import Predictions from './components/Predictions';
import apiService from './services/api';
import { 
  LeaderboardEntry, 
  PredictionData, 
  DonationRequest 
} from './types';
import './styles/main.scss';

interface Stats {
  totalDonations: number;
  donationsToday: number;
  averageDonation: number;
}

const App: React.FC = () => {
  // State management
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [predictions, setPredictions] = useState<PredictionData | null>(null);
  const [stats, setStats] = useState<Stats>({
    totalDonations: 0,
    donationsToday: 0,
    averageDonation: 0,
  });

  // Loading states
  const [leaderboardLoading, setLeaderboardLoading] = useState(true);
  const [predictionsLoading, setPredictionsLoading] = useState(true);
  const [statsLoading, setStatsLoading] = useState(true);
  const [donationLoading, setDonationLoading] = useState(false);

  // Error states
  const [leaderboardError, setLeaderboardError] = useState<string | null>(null);
  const [predictionsError, setPredictionsError] = useState<string | null>(null);
  const [donationError, setDonationError] = useState<string | null>(null);

  // Fetch leaderboard data
  const fetchLeaderboard = useCallback(async () => {
    try {
      setLeaderboardError(null);
      const response = await apiService.getLeaderboard(10);
      setLeaderboard(response.leaderboard);
    } catch (error) {
      console.error('Failed to fetch leaderboard:', error);
      setLeaderboardError('Failed to load leaderboard. Please try again.');
    } finally {
      setLeaderboardLoading(false);
    }
  }, []);

  // Fetch predictions data
  const fetchPredictions = useCallback(async () => {
    try {
      setPredictionsError(null);
      const response = await apiService.getPredictions();
      setPredictions(response.predictions);
    } catch (error) {
      console.error('Failed to fetch predictions:', error);
      setPredictionsError('Failed to load predictions. Please try again.');
    } finally {
      setPredictionsLoading(false);
    }
  }, []);

  // Fetch stats data
  const fetchStats = useCallback(async () => {
    try {
      const response = await apiService.getStats();
      setStats(response.stats);
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    } finally {
      setStatsLoading(false);
    }
  }, []);

  // Submit donation
  const handleDonationSubmit = async (donation: DonationRequest) => {
    setDonationLoading(true);
    setDonationError(null);

    try {
      await apiService.submitDonation(donation);
      
      // Refresh data after successful donation
      await Promise.all([
        fetchLeaderboard(),
        fetchStats(),
      ]);

      // Refresh predictions after a short delay to allow AI processing
      setTimeout(() => {
        fetchPredictions();
      }, 2000);

    } catch (error: any) {
      console.error('Failed to submit donation:', error);
      const errorMessage = error.response?.data?.error || 'Failed to submit donation. Please try again.';
      setDonationError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setDonationLoading(false);
    }
  };

  // Initial data fetch
  useEffect(() => {
    const fetchInitialData = async () => {
      await Promise.all([
        fetchLeaderboard(),
        fetchStats(),
        fetchPredictions(),
      ]);
    };

    fetchInitialData();
  }, [fetchLeaderboard, fetchStats, fetchPredictions]);

  // Set up polling for real-time updates
  useEffect(() => {
    const pollInterval = setInterval(async () => {
      // Only poll if not currently loading
      if (!leaderboardLoading && !statsLoading) {
        await Promise.all([
          fetchLeaderboard(),
          fetchStats(),
        ]);
      }
    }, 3000); // Poll every 3 seconds

    return () => clearInterval(pollInterval);
  }, [fetchLeaderboard, fetchStats, leaderboardLoading, statsLoading]);

  // Set up predictions polling (less frequent)
  useEffect(() => {
    const predictionsInterval = setInterval(async () => {
      if (!predictionsLoading) {
        await fetchPredictions();
      }
    }, 30000); // Poll predictions every 30 seconds

    return () => clearInterval(predictionsInterval);
  }, [fetchPredictions, predictionsLoading]);

  // Health check on mount
  useEffect(() => {
    const checkHealth = async () => {
      try {
        await apiService.healthCheck();
        console.log('✅ Backend is healthy');
      } catch (error) {
        console.error('❌ Backend health check failed:', error);
      }
    };

    checkHealth();
  }, []);

  return (
    <div className="app">
      <Header
        totalDonations={stats.totalDonations}
        donationsToday={stats.donationsToday}
        averageDonation={stats.averageDonation}
        loading={statsLoading}
      />

      <main className="container">
        <div className="main-content">
          {/* Left column: Leaderboard */}
          <div>
            <Leaderboard
              entries={leaderboard}
              loading={leaderboardLoading}
              error={leaderboardError}
            />
          </div>

          {/* Right column: Donation form and predictions */}
          <div>
            <DonationForm
              onSubmit={handleDonationSubmit}
              loading={donationLoading}
            />
            
            <div style={{ marginTop: '2rem' }}>
              <Predictions
                predictions={predictions}
                loading={predictionsLoading}
                error={predictionsError}
              />
            </div>
          </div>
        </div>

        {/* Global error display */}
        {donationError && (
          <div style={{ 
            position: 'fixed', 
            top: '1rem', 
            right: '1rem', 
            zIndex: 1000,
            maxWidth: '400px'
          }}>
            <div className="error">
              <div className="error__title">Donation Failed</div>
              <div className="error__message">{donationError}</div>
            </div>
          </div>
        )}

        {/* Footer */}
        <footer style={{ 
          textAlign: 'center', 
          padding: '2rem 0', 
          color: 'var(--text-secondary)',
          fontSize: '0.875rem',
          borderTop: '1px solid var(--border-color)',
          marginTop: '3rem'
        }}>
          <p>
            🚀 Real-time Donation Leaderboard with AI Predictions
          </p>
          <p style={{ marginTop: '0.5rem', fontSize: '0.75rem' }}>
            Data updates every 3 seconds • AI predictions refresh every 30 seconds
          </p>
        </footer>
      </main>
    </div>
  );
};

export default App;
