import React, { useState, useEffect } from 'react';
import type { RecommendationItem } from '../../types';
import { api } from '../../services/api';

interface RecommendationViewProps {
  customerId: string;
  onNavigate: (viewId: string) => void;
}

export const RecommendationView: React.FC<RecommendationViewProps> = ({ customerId, onNavigate }) => {
  const [recommendation, setRecommendation] = useState<RecommendationItem | null>(null);
  const [loading, setLoading] = useState(false);
  const [actionStatus, setActionStatus] = useState<'PENDING' | 'ACCEPTED' | 'REJECTED'>('PENDING');
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    const fetchRec = async () => {
      setLoading(true);
      try {
        const data = await api.getRecommendation(customerId);
        setRecommendation(data);
        if (data.status) {
          setActionStatus(data.status);
        }
      } catch (err: any) {
        console.error('Error fetching recommendation:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchRec();
  }, [customerId]);

  const handleAction = async (action: 'ACCEPT' | 'REJECT') => {
    if (!recommendation) return;
    try {
      await api.updateRecommendationAction(recommendation.id || 1, action);
      setActionStatus(action === 'ACCEPT' ? 'ACCEPTED' : 'REJECTED');
      setMsg(
        action === 'ACCEPT'
          ? 'Recommendation accepted! Load shift scheduled for 8:00 PM – 9:30 PM.'
          : 'Recommendation rejected. You can customize parameters in the What-If Simulator.'
      );
    } catch (err: any) {
      console.error('Error updating recommendation action:', err);
    }
  };

  if (loading || !recommendation) {
    return <div className="empty-state">Loading optimal recommendation...</div>;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '900px', margin: '0 auto' }}>
      {/* Main Recommendation Hero Card */}
      <div
        className="card"
        style={{
          background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.1) 0%, rgba(15, 26, 54, 0.98) 100%)',
          border: '1px solid rgba(16, 185, 129, 0.35)',
          padding: '32px'
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: '1.8rem' }}>🛡️</span>
            <div>
              <h2 style={{ fontSize: '1.4rem', fontWeight: 700, color: '#f8fafc' }}>
                PeakGuard-X Safe Recommendation
              </h2>
              <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
                Customer {customerId} | Target Date: {recommendation.targetDate}
              </div>
            </div>
          </div>

          <span
            className={`badge ${actionStatus === 'ACCEPTED' ? 'badge-safe' : actionStatus === 'REJECTED' ? 'badge-high' : 'badge-neutral'}`}
            style={{ fontSize: '0.82rem', padding: '6px 14px' }}
          >
            {actionStatus === 'ACCEPTED' ? '✅ ACCEPTED' : actionStatus === 'REJECTED' ? '❌ REJECTED' : '⏳ PENDING REVIEW'}
          </span>
        </div>

        {/* Action Description */}
        <div
          style={{
            background: 'rgba(0, 0, 0, 0.3)',
            padding: '18px 22px',
            borderRadius: '12px',
            fontSize: '1.05rem',
            color: '#f8fafc',
            lineHeight: 1.6,
            borderLeft: '4px solid #10b981'
          }}
        >
          {recommendation.recommendedAction}
        </div>

        {/* Metric Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: '16px',
            marginTop: '24px'
          }}
        >
          <div style={{ background: 'rgba(255, 255, 255, 0.03)', padding: '16px', borderRadius: '10px' }}>
            <div style={{ fontSize: '0.74rem', color: '#94a3b8' }}>Expected Peak</div>
            <div style={{ fontSize: '1.3rem', fontWeight: 700, color: '#f8fafc', marginTop: '4px' }}>
              5.4 → {recommendation.expectedPeakKw} kW
            </div>
            <div style={{ fontSize: '0.72rem', color: '#10b981', marginTop: '2px' }}>
              -{recommendation.expectedReductionKw} kW net reduction
            </div>
          </div>

          <div style={{ background: 'rgba(255, 255, 255, 0.03)', padding: '16px', borderRadius: '10px' }}>
            <div style={{ fontSize: '0.74rem', color: '#94a3b8' }}>Rebound Risk</div>
            <div style={{ fontSize: '1.3rem', fontWeight: 700, color: '#10b981', marginTop: '4px' }}>
              {recommendation.reboundRiskLevel}
            </div>
            <div style={{ fontSize: '0.72rem', color: '#64748b', marginTop: '2px' }}>
              Destination load &lt; 3.5 kW
            </div>
          </div>

          <div style={{ background: 'rgba(255, 255, 255, 0.03)', padding: '16px', borderRadius: '10px' }}>
            <div style={{ fontSize: '0.74rem', color: '#94a3b8' }}>Comfort Impact</div>
            <div style={{ fontSize: '1.3rem', fontWeight: 700, color: '#10b981', marginTop: '4px' }}>
              {recommendation.comfortImpactLevel}
            </div>
            <div style={{ fontSize: '0.72rem', color: '#64748b', marginTop: '2px' }}>
              Non-disruptive schedule
            </div>
          </div>

          <div style={{ background: 'rgba(255, 255, 255, 0.03)', padding: '16px', borderRadius: '10px' }}>
            <div style={{ fontSize: '0.74rem', color: '#94a3b8' }}>Safe Peak Score</div>
            <div style={{ fontSize: '1.3rem', fontWeight: 700, color: '#38bdf8', marginTop: '4px' }}>
              {recommendation.safePeakScore.toFixed(1)} / 100
            </div>
            <div style={{ fontSize: '0.72rem', color: '#38bdf8', marginTop: '2px' }}>
              Confidence: {recommendation.confidencePct}%
            </div>
          </div>
        </div>

        {/* Buttons */}
        <div style={{ display: 'flex', gap: '14px', marginTop: '28px', flexWrap: 'wrap' }}>
          <button
            className="btn btn-success"
            style={{ padding: '12px 28px', fontSize: '0.95rem', fontWeight: 600 }}
            onClick={() => handleAction('ACCEPT')}
            disabled={actionStatus === 'ACCEPTED'}
          >
            ✅ Accept Recommendation
          </button>

          <button
            className="btn btn-danger"
            style={{ padding: '12px 24px', fontSize: '0.95rem' }}
            onClick={() => handleAction('REJECT')}
            disabled={actionStatus === 'REJECTED'}
          >
            ❌ Reject Recommendation
          </button>

          <button
            className="btn btn-secondary"
            style={{ padding: '12px 20px', fontSize: '0.95rem' }}
            onClick={() => onNavigate('simulator')}
          >
            🎛️ Simulate Another Option
          </button>
        </div>

        {msg && (
          <div
            style={{
              marginTop: '18px',
              padding: '12px 16px',
              borderRadius: '8px',
              backgroundColor: actionStatus === 'ACCEPTED' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
              color: actionStatus === 'ACCEPTED' ? '#10b981' : '#ef4444',
              border: `1px solid ${actionStatus === 'ACCEPTED' ? 'rgba(16, 185, 129, 0.3)' : 'rgba(239, 68, 68, 0.3)'}`,
              fontSize: '0.86rem'
            }}
          >
            {msg}
          </div>
        )}
      </div>

      {/* Rationale & Safety Callout */}
      <div className="card">
        <h3 className="card-title" style={{ marginBottom: '10px' }}>
          🔬 Decision Intelligence Rationale
        </h3>
        <p style={{ fontSize: '0.84rem', color: '#94a3b8', lineHeight: 1.6 }}>
          PeakGuard-X evaluated 18 discrete counterfactual load-shifting combinations for this customer. While an aggressive 35% load shift provided 1.5 kW peak shaving, it created a severe 5.1 kW rebound peak at 9:00 PM exceeding the feeder limit and heavily violated evening meal comfort.
        </p>
        <p style={{ fontSize: '0.84rem', color: '#94a3b8', lineHeight: 1.6, marginTop: '8px' }}>
          The selected 20% shift (0.9 kW) maximised the composite Safe Peak Score (84.5) by keeping destination power at 3.3 kW, offering a guaranteed rebound-safe margin of 1.7 kW.
        </p>
      </div>
    </div>
  );
};
