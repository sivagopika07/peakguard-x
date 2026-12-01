import React, { useState } from 'react';
import type { CustomerProfile } from '../../types';
import { api } from '../../services/api';

interface FeedbackViewProps {
  customer: CustomerProfile;
  onProfileUpdated: (updated: CustomerProfile) => void;
}

export const FeedbackView: React.FC<FeedbackViewProps> = ({ customer, onProfileUpdated }) => {
  const [rating, setRating] = useState('VERY_USEFUL');
  const [feedbackTag, setFeedbackTag] = useState('TIMING_CONVENIENT');
  const [userNotes, setUserNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [resultMsg, setResultMsg] = useState<{ text: string; updated: boolean } | null>(null);

  const tags = [
    { key: 'PEAK_REDUCED', label: '✅ Peak reduced successfully' },
    { key: 'TIMING_CONVENIENT', label: '👍 Timing was convenient' },
    { key: 'TIMING_INCONVENIENT', label: '⏰ Timing was inconvenient (Triggers Learning!)' },
    { key: 'SHIFTING_DIFFICULT', label: '⚠️ Load shifting was difficult' },
    { key: 'REBOUND_PEAK', label: '📈 New rebound peak occurred' },
    { key: 'RECOMMENDATION_NOT_FOLLOWED', label: '🚫 Recommendation was not followed' }
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setResultMsg(null);

    try {
      const res = await api.submitFeedback({
        customerId: customer.customer_id,
        recommendationId: 1,
        rating,
        feedbackTag,
        userNotes: userNotes.trim() || undefined
      });

      if (res.success) {
        setResultMsg({
          text: res.message,
          updated: res.profileUpdated
        });
        if (res.customer) {
          onProfileUpdated(res.customer);
        }
      }
    } catch (err: any) {
      setResultMsg({ text: `Error: ${err.message}`, updated: false });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '850px', margin: '0 auto' }}>
      {/* Header */}
      <div className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">📝 Post-Event Customer Feedback & Adaptive Learning Loop</h3>
            <div className="card-subtitle">
              Customer input continuously adapts household comfort weights and shift windows in real-time
            </div>
          </div>
          <span className="badge badge-safe">Closed-Loop Learning</span>
        </div>

        {/* Feedback Form */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px', marginTop: '16px' }}>
          {/* Recommendation Rating */}
          <div className="form-group">
            <label className="form-label">How useful was today's demand management recommendation?</label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px' }}>
              {[
                { id: 'VERY_USEFUL', label: '⭐ Very Useful' },
                { id: 'USEFUL', label: '👍 Useful' },
                { id: 'NEUTRAL', label: '😐 Neutral' },
                { id: 'NOT_USEFUL', label: '👎 Not Useful' }
              ].map((r) => (
                <button
                  type="button"
                  key={r.id}
                  className={`btn ${rating === r.id ? 'btn-primary' : 'btn-secondary'}`}
                  style={{ fontSize: '0.84rem' }}
                  onClick={() => setRating(r.id)}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>

          {/* Feedback Tag Chips */}
          <div className="form-group">
            <label className="form-label">What best describes what happened during today's peak event?</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {tags.map((t) => (
                <button
                  type="button"
                  key={t.key}
                  onClick={() => setFeedbackTag(t.key)}
                  style={{
                    padding: '8px 14px',
                    borderRadius: '8px',
                    fontSize: '0.82rem',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    background: feedbackTag === t.key ? 'rgba(56, 189, 248, 0.2)' : 'rgba(255, 255, 255, 0.04)',
                    color: feedbackTag === t.key ? '#38bdf8' : '#94a3b8',
                    border: `1px solid ${feedbackTag === t.key ? 'rgba(56, 189, 248, 0.5)' : 'rgba(148, 163, 184, 0.15)'}`,
                    fontWeight: feedbackTag === t.key ? 600 : 400
                  }}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* User Notes */}
          <div className="form-group">
            <label className="form-label">Additional Observations or Notes (Optional):</label>
            <textarea
              className="form-control"
              rows={3}
              placeholder="e.g. EV had to be charged earlier due to unexpected evening trip..."
              value={userNotes}
              onChange={(e) => setUserNotes(e.target.value)}
              style={{ resize: 'vertical' }}
            />
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className="btn btn-primary"
            disabled={isSubmitting}
            style={{ padding: '12px 24px', fontSize: '0.92rem', alignSelf: 'flex-start' }}
          >
            {isSubmitting ? 'Processing Learning Update...' : '🚀 Submit Feedback & Trigger Learning Engine'}
          </button>
        </form>

        {/* Feedback Response & Learning Callout */}
        {resultMsg && (
          <div
            style={{
              marginTop: '20px',
              padding: '16px 20px',
              borderRadius: '10px',
              backgroundColor: resultMsg.updated ? 'rgba(16, 185, 129, 0.12)' : 'rgba(56, 189, 248, 0.12)',
              border: `1px solid ${resultMsg.updated ? 'rgba(16, 185, 129, 0.35)' : 'rgba(56, 189, 248, 0.35)'}`,
              color: '#f8fafc',
              fontSize: '0.86rem',
              lineHeight: 1.5
            }}
          >
            <div style={{ fontWeight: 700, color: resultMsg.updated ? '#10b981' : '#38bdf8', marginBottom: '4px' }}>
              {resultMsg.updated ? '⚡ Feedback-Driven Profile Adaptation Triggered!' : '✅ Feedback Recorded'}
            </div>
            {resultMsg.text}
            {resultMsg.updated && (
              <div style={{ marginTop: '8px', fontSize: '0.8rem', color: '#94a3b8' }}>
                Customer Profile now updated: Preferred Shift Window: <strong>{customer.preferred_shift_window_start} – {customer.preferred_shift_window_end}</strong> | Comfort Tolerance: <strong>{customer.base_comfort_tolerance}</strong>. Future recommendations will automatically conform to this new window!
              </div>
            )}
          </div>
        )}
      </div>

      {/* Profile Learning Mechanism Card */}
      <div className="card">
        <h3 className="card-title" style={{ marginBottom: '12px' }}>
          🧠 Dynamic Customer Profile Adaptation Architecture
        </h3>
        <p style={{ fontSize: '0.84rem', color: '#94a3b8', lineHeight: 1.6 }}>
          PeakGuard-X closes the loop between grid analytics and actual human behavior. Traditional demand response assumes static elasticity. When a customer marks <strong>"Timing was inconvenient"</strong>:
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginTop: '12px' }}>
          <div style={{ background: 'rgba(0, 0, 0, 0.25)', padding: '14px', borderRadius: '8px' }}>
            <div style={{ fontSize: '0.86rem', fontWeight: 600, color: '#38bdf8' }}>1. Window Relocation</div>
            <div style={{ fontSize: '0.78rem', color: '#94a3b8', marginTop: '4px' }}>
              Pushes preferred shift window 30 minutes later (from 9:00 PM to 9:30 PM or 10:00 PM) to bypass evening domestic routines.
            </div>
          </div>
          <div style={{ background: 'rgba(0, 0, 0, 0.25)', padding: '14px', borderRadius: '8px' }}>
            <div style={{ fontSize: '0.86rem', fontWeight: 600, color: '#10b981' }}>2. Discomfort Weight Escalation</div>
            <div style={{ fontSize: '0.78rem', color: '#94a3b8', marginTop: '4px' }}>
              Increases the discomfort penalty weight $w_3$ in the Safe Peak Score optimizer, filtering out aggressive multi-kW shifts.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
