import React, { useState, useEffect } from 'react';
import type { FlexibilityFingerprint } from '../../types';
import { api } from '../../services/api';
import { FlexibilityRadarChart } from '../charts/FlexibilityRadarChart';

interface FlexibilityFingerprintViewProps {
  customerId: string;
}

export const FlexibilityFingerprintView: React.FC<FlexibilityFingerprintViewProps> = ({ customerId }) => {
  const [fingerprint, setFingerprint] = useState<FlexibilityFingerprint | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchFingerprint = async () => {
      setLoading(true);
      try {
        const fp = await api.getFlexibilityFingerprint(customerId);
        setFingerprint(fp);
      } catch (err: any) {
        console.error('Error loading fingerprint:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchFingerprint();
  }, [customerId]);

  if (loading || !fingerprint) {
    return <div className="empty-state">Loading Flexibility Fingerprint...</div>;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header */}
      <div className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">🕸️ Customer Flexibility Fingerprint & Constraint Radar</h3>
            <div className="card-subtitle">
              Multi-dimensional behavioural elasticity model for {customerId}
            </div>
          </div>
          <span className="badge badge-safe">Optimization Constraint</span>
        </div>

        {/* Radar & Metrics Breakdown */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', alignItems: 'center', marginTop: '12px' }}>
          {/* Radar Chart */}
          <div style={{ display: 'flex', justifyContent: 'center', padding: '10px' }}>
            <FlexibilityRadarChart scores={fingerprint.radarScores} size={340} />
          </div>

          {/* Profile Dimensions */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '14px',
                background: 'rgba(255, 255, 255, 0.03)',
                borderRadius: '8px',
                borderLeft: '4px solid #ef4444'
              }}
            >
              <div>
                <div style={{ fontSize: '0.86rem', fontWeight: 600, color: '#f8fafc' }}>Peak Tendency</div>
                <div style={{ fontSize: '0.74rem', color: '#94a3b8' }}>Propensity to generate concurrent evening surges</div>
              </div>
              <span className={`badge ${fingerprint.peakTendency === 'High' ? 'badge-high' : 'badge-medium'}`}>
                {fingerprint.peakTendency} Tendency
              </span>
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '14px',
                background: 'rgba(255, 255, 255, 0.03)',
                borderRadius: '8px',
                borderLeft: '4px solid #10b981'
              }}
            >
              <div>
                <div style={{ fontSize: '0.86rem', fontWeight: 600, color: '#f8fafc' }}>Shiftable Flexible Load</div>
                <div style={{ fontSize: '0.74rem', color: '#94a3b8' }}>EV, laundry & pre-cooling demand available for shifting</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '1.1rem', fontWeight: 700, color: '#10b981' }}>
                  {fingerprint.flexibleLoadKw} kW
                </div>
                <div style={{ fontSize: '0.74rem', color: '#94a3b8' }}>({fingerprint.flexibleLoadPct}%)</div>
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '14px',
                background: 'rgba(255, 255, 255, 0.03)',
                borderRadius: '8px',
                borderLeft: '4px solid #38bdf8'
              }}
            >
              <div>
                <div style={{ fontSize: '0.86rem', fontWeight: 600, color: '#f8fafc' }}>Optimal Destination Window</div>
                <div style={{ fontSize: '0.74rem', color: '#94a3b8' }}>Target period with minimal grid congestion & max comfort</div>
              </div>
              <span className="badge badge-safe" style={{ fontSize: '0.82rem' }}>
                {fingerprint.bestShiftWindow}
              </span>
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '14px',
                background: 'rgba(255, 255, 255, 0.03)',
                borderRadius: '8px',
                borderLeft: '4px solid #f59e0b'
              }}
            >
              <div>
                <div style={{ fontSize: '0.86rem', fontWeight: 600, color: '#f8fafc' }}>Rebound Vulnerability</div>
                <div style={{ fontSize: '0.74rem', color: '#94a3b8' }}>Risk of creating an uncontrolled secondary spike</div>
              </div>
              <span className={`badge ${fingerprint.reboundSensitivity === 'High' ? 'badge-high' : 'badge-medium'}`}>
                {fingerprint.reboundSensitivity} Sensitivity
              </span>
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '14px',
                background: 'rgba(255, 255, 255, 0.03)',
                borderRadius: '8px',
                borderLeft: '4px solid #8b5cf6'
              }}
            >
              <div>
                <div style={{ fontSize: '0.86rem', fontWeight: 600, color: '#f8fafc' }}>Comfort & Feasibility Index</div>
                <div style={{ fontSize: '0.74rem', color: '#94a3b8' }}>Household readiness for non-disruptive automated intervention</div>
              </div>
              <span className="badge badge-safe">
                {fingerprint.comfortFeasibilityLevel} Readiness
              </span>
            </div>
          </div>
        </div>

        {/* Research Context Callout */}
        <div className="academic-callout" style={{ marginTop: '20px' }}>
          <strong>Research Principle:</strong> In PeakGuard-X, the Flexibility Fingerprint is not treated merely as an isolated k-means or t-SNE clustering visualization. It establishes the <em>mathematical constraint boundaries</em> passed directly into the Safe Peak Score optimization solver:
          <br />
          <code style={{ color: '#38bdf8', display: 'inline-block', marginTop: '6px' }}>
            max [ w1 * PeakReduction - w2 * ReboundRisk - w3 * DiscomfortPenalty - w4 * Infeasibility ]
          </code>
          <br />
          ensuring interventions are mathematically guaranteed not to violate customer comfort or create secondary grid congestion.
        </div>
      </div>
    </div>
  );
};
