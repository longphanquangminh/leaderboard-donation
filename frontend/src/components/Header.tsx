import React from 'react';

interface HeaderProps {
  totalDonations: number;
  donationsToday: number;
  averageDonation: number;
  loading: boolean;
}

const Header: React.FC<HeaderProps> = ({ 
  totalDonations, 
  donationsToday, 
  averageDonation, 
  loading 
}) => {
  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const formatNumber = (num: number): string => {
    return new Intl.NumberFormat('en-US').format(num);
  };

  return (
    <header className="header">
      <div className="container">
        <div className="header__content">
          <div>
            <h1 className="header__title">Donation Leaderboard</h1>
            <p className="header__subtitle">
              Real-time donations with AI-powered predictions
            </p>
          </div>
          
          <div className="header__stats">
            <div className="header__stat">
              <span className="header__stat-value">
                {loading ? '...' : formatCurrency(totalDonations)}
              </span>
              <span className="header__stat-label">Total Raised</span>
            </div>
            
            <div className="header__stat">
              <span className="header__stat-value">
                {loading ? '...' : formatNumber(donationsToday)}
              </span>
              <span className="header__stat-label">Donations Today</span>
            </div>
            
            <div className="header__stat">
              <span className="header__stat-value">
                {loading ? '...' : formatCurrency(averageDonation)}
              </span>
              <span className="header__stat-label">Average Donation</span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
