import React from 'react';
import { LeaderboardEntry } from '../types';

interface LeaderboardProps {
  entries: LeaderboardEntry[];
  loading: boolean;
  error: string | null;
}

const Leaderboard: React.FC<LeaderboardProps> = ({ entries, loading, error }) => {
  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const formatTimeAgo = (timestamp?: number): string => {
    if (!timestamp) return 'Never';
    
    const now = Date.now();
    const diff = now - timestamp;
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return `${days}d ago`;
  };

  const getRankBadgeClass = (rank: number): string => {
    switch (rank) {
      case 1: return 'leaderboard__rank-badge--gold';
      case 2: return 'leaderboard__rank-badge--silver';
      case 3: return 'leaderboard__rank-badge--bronze';
      default: return 'leaderboard__rank-badge--default';
    }
  };

  if (loading) {
    return (
      <div className="card">
        <div className="card__header">
          <h2>🏆 Donation Leaderboard</h2>
          <p>Top donors making a difference</p>
        </div>
        <div className="card__content">
          <div className="loading">
            <div className="loading__spinner"></div>
            Loading leaderboard...
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="card">
        <div className="card__header">
          <h2>🏆 Donation Leaderboard</h2>
          <p>Top donors making a difference</p>
        </div>
        <div className="card__content">
          <div className="error">
            <div className="error__title">Failed to load leaderboard</div>
            <div className="error__message">{error}</div>
          </div>
        </div>
      </div>
    );
  }

  if (entries.length === 0) {
    return (
      <div className="card">
        <div className="card__header">
          <h2>🏆 Donation Leaderboard</h2>
          <p>Top donors making a difference</p>
        </div>
        <div className="card__content">
          <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
            <p>No donations yet. Be the first to make a difference! 🌟</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="card__header">
        <h2>🏆 Donation Leaderboard</h2>
        <p>Top {entries.length} donors making a difference</p>
      </div>
      <div className="card__content" style={{ padding: 0 }}>
        <table className="leaderboard__table">
          <thead>
            <tr className="leaderboard__row leaderboard__row--header">
              <th className="leaderboard__cell leaderboard__cell--header leaderboard__cell--rank">
                Rank
              </th>
              <th className="leaderboard__cell leaderboard__cell--header">
                Donor
              </th>
              <th className="leaderboard__cell leaderboard__cell--header leaderboard__cell--amount">
                Total
              </th>
              <th className="leaderboard__cell leaderboard__cell--header">
                Last Donation
              </th>
            </tr>
          </thead>
          <tbody>
            {entries.map((entry, index) => (
              <tr 
                key={entry.donorId} 
                className="leaderboard__row leaderboard__row--animate"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <td className="leaderboard__cell leaderboard__cell--rank">
                  <div className={`leaderboard__rank-badge ${getRankBadgeClass(entry.rank)}`}>
                    {entry.rank}
                  </div>
                </td>
                <td className="leaderboard__cell leaderboard__cell--name">
                  {entry.donorName}
                </td>
                <td className="leaderboard__cell leaderboard__cell--amount">
                  {formatCurrency(entry.totalAmount)}
                </td>
                <td className="leaderboard__cell">
                  <span style={{ 
                    fontSize: '0.875rem', 
                    color: 'var(--text-secondary)' 
                  }}>
                    {formatTimeAgo(entry.lastDonation)}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Leaderboard;
