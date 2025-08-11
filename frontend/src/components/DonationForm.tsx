import React, { useState } from 'react';
import { DonationRequest } from '../types';

interface DonationFormProps {
  onSubmit: (donation: DonationRequest) => Promise<void>;
  loading: boolean;
}

interface FormErrors {
  donorName?: string;
  amount?: string;
  message?: string;
}

const DonationForm: React.FC<DonationFormProps> = ({ onSubmit, loading }) => {
  const [formData, setFormData] = useState<DonationRequest>({
    donorName: '',
    amount: 0,
    message: '',
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [success, setSuccess] = useState<string | null>(null);

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    // Validate donor name
    if (!formData.donorName.trim()) {
      newErrors.donorName = 'Donor name is required';
    } else if (formData.donorName.trim().length < 2) {
      newErrors.donorName = 'Donor name must be at least 2 characters';
    } else if (formData.donorName.trim().length > 50) {
      newErrors.donorName = 'Donor name must be less than 50 characters';
    }

    // Validate amount
    if (!formData.amount || formData.amount <= 0) {
      newErrors.amount = 'Please enter a valid donation amount';
    } else if (formData.amount < 1) {
      newErrors.amount = 'Minimum donation is $1';
    } else if (formData.amount > 10000) {
      newErrors.amount = 'Maximum donation is $10,000';
    }

    // Validate message (optional)
    if (formData.message && formData.message.length > 200) {
      newErrors.message = 'Message must be less than 200 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    try {
      await onSubmit({
        donorName: formData.donorName.trim(),
        amount: Math.round(formData.amount * 100) / 100, // Round to 2 decimal places
        message: formData.message?.trim() || undefined,
      });

      // Show success message
      setSuccess(`Thank you, ${formData.donorName}! Your donation of $${formData.amount} has been recorded.`);
      
      // Reset form
      setFormData({
        donorName: '',
        amount: 0,
        message: '',
      });
      setErrors({});

      // Clear success message after 5 seconds
      setTimeout(() => setSuccess(null), 5000);
    } catch (error) {
      console.error('Error submitting donation:', error);
    }
  };

  const handleInputChange = (field: keyof DonationRequest, value: string | number) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));

    // Clear error for this field when user starts typing
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: undefined,
      }));
    }

    // Clear success message when user starts editing
    if (success) {
      setSuccess(null);
    }
  };

  return (
    <div className="card">
      <div className="card__header">
        <h2>💝 Make a Donation</h2>
        <p>Support our cause and join the leaderboard</p>
      </div>
      <div className="card__content">
        {success && (
          <div className="success">
            <div className="success__message">{success}</div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="donation-form">
          <div className="donation-form__group">
            <label htmlFor="donorName" className="donation-form__label">
              Your Name *
            </label>
            <input
              type="text"
              id="donorName"
              value={formData.donorName}
              onChange={(e) => handleInputChange('donorName', e.target.value)}
              className={`donation-form__input ${errors.donorName ? 'donation-form__input--error' : ''}`}
              placeholder="Enter your name"
              disabled={loading}
              maxLength={50}
            />
            {errors.donorName && (
              <div className="donation-form__error">{errors.donorName}</div>
            )}
          </div>

          <div className="donation-form__group">
            <label htmlFor="amount" className="donation-form__label">
              Donation Amount ($) *
            </label>
            <input
              type="number"
              id="amount"
              value={formData.amount || ''}
              onChange={(e) => handleInputChange('amount', parseFloat(e.target.value) || 0)}
              className={`donation-form__input ${errors.amount ? 'donation-form__input--error' : ''}`}
              placeholder="0.00"
              min="1"
              max="10000"
              step="0.01"
              disabled={loading}
            />
            {errors.amount && (
              <div className="donation-form__error">{errors.amount}</div>
            )}
          </div>

          <div className="donation-form__group">
            <label htmlFor="message" className="donation-form__label">
              Message (Optional)
            </label>
            <textarea
              id="message"
              value={formData.message}
              onChange={(e) => handleInputChange('message', e.target.value)}
              className={`donation-form__input donation-form__textarea ${errors.message ? 'donation-form__input--error' : ''}`}
              placeholder="Share why you're donating (optional)"
              disabled={loading}
              maxLength={200}
              rows={3}
            />
            {errors.message && (
              <div className="donation-form__error">{errors.message}</div>
            )}
            <div style={{ 
              fontSize: '0.75rem', 
              color: 'var(--text-secondary)', 
              textAlign: 'right',
              marginTop: '0.25rem'
            }}>
              {formData.message?.length || 0}/200
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`donation-form__button ${loading ? 'donation-form__button--loading' : ''}`}
          >
            {loading ? 'Processing...' : 'Donate Now'}
          </button>
        </form>

        <div style={{ 
          marginTop: '1rem', 
          padding: '1rem', 
          background: 'var(--bg-tertiary)', 
          borderRadius: 'var(--radius-md)',
          fontSize: '0.875rem',
          color: 'var(--text-secondary)'
        }}>
          <p><strong>💡 Quick Tips:</strong></p>
          <ul style={{ marginLeft: '1rem', marginTop: '0.5rem' }}>
            <li>Donations are processed instantly</li>
            <li>Your name will appear on the leaderboard</li>
            <li>Messages are optional but encouraged</li>
            <li>Minimum donation: $1, Maximum: $10,000</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default DonationForm;
