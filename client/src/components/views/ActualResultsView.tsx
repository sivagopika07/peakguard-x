import React, { useState, useEffect } from 'react';
import type { ActualResultItem } from '../../types';
import { api } from '../../services/api';

interface ActualResultsViewProps {
  customerId: string;
}

export const ActualResultsView: React.FC<ActualResultsViewProps> = ({ customerId }) => {
  const [result, setResult] = useState<ActualResultItem | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchActual = async () => {
      setLoading(true);
      try {
        const data = await api.getActualResult(customerId);
        setResult(data);
      } catch (err: any) {
        console.error('Error fetching actual results:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchActual();
  }, [customerId]);

  if (loading || !result) {
    return <div className="empty-state">Loading actual vs predicted smart meter verification...</div>;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header */}
      <div className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">🔍 Actual vs Predicted Post-Event Verification</h3>
            <div className="card-subtitle">
              Ground-truth smart meter validation of intervention performance for {customerId}
            </div>
          </div>
          <span className="badge badge-safe">Post-Event Audit</span>
        </div>

        {/* Verification Status Banner */}
        <div
          style={{
            padding: '16px 20px',
            borderRadius: '12px',
            backgroundColor: result.reboundOccurred ? 'rgba(239, 68, 68, 0.12)' : 'rgba(16, 185, 129, 0.12)',
            border: `1px solid ${result.reboundOccurred ? 'rgba(239, 68, 68, 0.35)' : 'rgba(16, 185, 129, 0.35)'}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '16px',
            marginTop: '12px'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span style={{ fontSize: '1.8rem' }}>{result.reboundOccurred ? '⚠️' : '✅'}</span>
            <div>
              <div style={{ fontSize: '1rem', fontWeight: 700, color: result.reboundOccurred ? '#ef4444' : '#10b981' }}>
                {result.reboundOccurred
                  ? 'Secondary Rebound Peak Observed Post-Intervention'
                  : 'Rebound-Free Intervention Verified — Circuit Margin Preserved'}
              </div>
              <div style={{ fontSize: '0.8rem', color: '#94a3b8', marginTop: '2px' }}>
                Event Date: {result.eventDate} | Actual Peak Time: {result.actualPeakTime}
              </div>
            </div>
          </div>

          <span className="badge badge-safe">
            STATUS: {result.status}
          </span>
        </div>

        {/* Metrics Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '16px',
            marginTop: '20px'
          }}
        >
          <div className="metric-card">
            <div className="metric-header">
              <span>Predicted Peak</span>
              <span>🔮</span>
            </div>
            <div className="metric-value">
              {result.predictedPeakKw.toFixed(2)}
              <span className="metric-unit">kW</span>
            </div>
            <div className="metric-sub">Pre-event ML forecast</div>
          </div>

          <div className="metric-card safe">
            <div className="metric-header">
              <span>Actual Peak Recorded</span>
              <span>⚡</span>
            </div>
            <div className="metric-value">
              {result.actualPeakKw.toFixed(2)}
              <span className="metric-unit">kW</span>
            </div>
            <div className="metric-sub">Metered at {result.actualPeakTime}</div>
          </div>

          <div className="metric-card safe">
            <div className="metric-header">
              <span>Peak Shaving Achieved</span>
              <span>📉</span>
            </div>
            <div className="metric-value">
              {result.peakReductionAchievedKw.toFixed(2)}
              <span className="metric-unit">kW</span>
            </div>
            <div className="metric-sub">Relieved from distribution feeder</div>
          </div>

          <div className="metric-card">
            <div className="metric-header">
              <span>Forecast Error (MAE)</span>
              <span>🎯</span>
            </div>
            <div className="metric-value">
              {result.predictionErrorKw.toFixed(2)}
              <span className="metric-unit">kW</span>
            </div>
            <div className="metric-sub">Deviation between actual and predicted</div>
          </div>

          <div className="metric-card">
            <div className="metric-header">
              <span>Load Transferred</span>
              <span>🔄</span>
            </div>
            <div className="metric-value">
              {result.actualLoadTransferredKw.toFixed(2)}
              <span className="metric-unit">kW</span>
            </div>
            <div className="metric-sub">Shifted to off-peak valley</div>
          </div>
        </div>
      </div>

      {/* Comparison Explanation Card */}
      <div className="card">
        <h3 className="card-title" style={{ marginBottom: '12px' }}>
          📊 Post-Intervention Smart Meter Analysis
        </h3>
        <p style={{ fontSize: '0.84rem', color: '#94a3b8', lineHeight: 1.6 }}>
          By shifting 0.9 kW from the critical 8:00 PM window to 9:30 PM, actual recorded circuit stress dropped from a predicted 5.4 kW to <strong>{result.actualPeakKw.toFixed(2)} kW</strong>. The destination feeder successfully accommodated the transferred load at 3.25 kW without crossing the 4.8 kW rebound threshold.
        </p>
        <div className="academic-callout" style={{ marginTop: '16px' }}>
          <strong>Academic Benchmarking:</strong> Ground truth verification provides training labels for backpropagation into the customer elasticity matrix, refining future predictive uncertainty bounds.
        </div>
      </div>
    </div>
  );
};
