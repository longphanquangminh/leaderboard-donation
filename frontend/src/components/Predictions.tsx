import React from 'react';
import { PredictionData } from '../types';

interface PredictionsProps {
  predictions: PredictionData | null;
  loading: boolean;
  error: string | null;
}

const Predictions: React.FC<PredictionsProps> = ({ predictions, loading, error }) => {
  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const formatConfidence = (confidence: number): string => {
    return `${Math.round(confidence * 100)}%`;
  };

  const getConfidenceColor = (confidence: number): string => {
    if (confidence >= 0.8) return 'var(--secondary-color)';
    if (confidence >= 0.6) return 'var(--accent-color)';
    return 'var(--warning-color)';
  };

  if (loading) {
    return (
      <div className="card">
        <div className="card__header">
          <h2>🔮 AI Predictions</h2>
          <p>Data-driven insights and forecasts</p>
        </div>
        <div className="card__content">
          <div className="loading">
            <div className="loading__spinner"></div>
            Generating predictions...
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="card">
        <div className="card__header">
          <h2>🔮 AI Predictions</h2>
          <p>Data-driven insights and forecasts</p>
        </div>
        <div className="card__content">
          <div className="error">
            <div className="error__title">Prediction Error</div>
            <div className="error__message">{error}</div>
          </div>
        </div>
      </div>
    );
  }

  if (!predictions) {
    return (
      <div className="card">
        <div className="card__header">
          <h2>🔮 AI Predictions</h2>
          <p>Data-driven insights and forecasts</p>
        </div>
        <div className="card__content">
          <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
            <p>No prediction data available</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="card__header">
        <h2>🔮 AI Predictions</h2>
        <p>Data-driven insights and forecasts</p>
      </div>
      <div className="card__content">
        <div className="predictions">
          {/* Daily Total Prediction */}
          <div className="predictions__section">
            <div className="predictions__daily-total">
              <div className="predictions__current">
                Current Total: {formatCurrency(predictions.dailyTotal.currentTotal)}
              </div>
              <div className="predictions__predicted">
                {formatCurrency(predictions.dailyTotal.predictedTotal)}
              </div>
              <div className="predictions__time-remaining">
                {predictions.dailyTotal.timeRemaining}
              </div>
              <div style={{ 
                marginTop: '0.5rem', 
                fontSize: '0.75rem',
                opacity: 0.8
              }}>
                Confidence: {formatConfidence(predictions.dailyTotal.confidence)}
              </div>
            </div>
          </div>

          {/* Rising Stars */}
          {predictions.risingStars.length > 0 && (
            <div className="predictions__section">
              <h3 className="predictions__title">Rising Stars</h3>
              {predictions.risingStars.map((star, index) => (
                <div 
                  key={star.donorId} 
                  className="predictions__star"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <div className="predictions__star-info">
                    <div className="predictions__star-name">
                      {star.donorName}
                    </div>
                    <div className="predictions__star-growth">
                      +{formatCurrency(star.predictedGrowth)} predicted
                    </div>
                  </div>
                  <div className="predictions__confidence">
                    <div style={{ 
                      color: getConfidenceColor(star.confidence),
                      fontWeight: 600
                    }}>
                      {formatConfidence(star.confidence)}
                    </div>
                    <div style={{ fontSize: '0.625rem', opacity: 0.8 }}>
                      confidence
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Prediction Info */}
          <div style={{ 
            marginTop: '1.5rem',
            padding: '1rem',
            background: 'var(--bg-tertiary)',
            borderRadius: 'var(--radius-md)',
            fontSize: '0.75rem',
            color: 'var(--text-secondary)'
          }}>
            <p><strong>🤖 About AI Predictions:</strong></p>
            <ul style={{ marginLeft: '1rem', marginTop: '0.5rem', lineHeight: 1.4 }}>
              <li>Based on recent donation patterns and trends</li>
              <li>Rising stars are donors likely to climb the leaderboard</li>
              <li>Daily totals predict end-of-day donation amounts</li>
              <li>Confidence scores indicate prediction reliability</li>
              <li>Predictions update every few minutes</li>
            </ul>
          </div>

          {/* Confidence Legend */}
          <div style={{ 
            marginTop: '1rem',
            display: 'flex',
            justifyContent: 'space-around',
            fontSize: '0.75rem',
            color: 'var(--text-secondary)'
          }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ 
                width: '12px', 
                height: '12px', 
                background: 'var(--secondary-color)', 
                borderRadius: '50%',
                margin: '0 auto 0.25rem'
              }}></div>
              High (80%+)
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ 
                width: '12px', 
                height: '12px', 
                background: 'var(--accent-color)', 
                borderRadius: '50%',
                margin: '0 auto 0.25rem'
              }}></div>
              Medium (60%+)
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ 
                width: '12px', 
                height: '12px', 
                background: 'var(--warning-color)', 
                borderRadius: '50%',
                margin: '0 auto 0.25rem'
              }}></div>
              Low (&lt;60%)
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Predictions;
