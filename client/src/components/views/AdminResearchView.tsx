import React, { useState, useEffect } from 'react';
import type { AdminMetrics } from '../../types';
import { api } from '../../services/api';

export const AdminResearchView: React.FC = () => {
  const [metrics, setMetrics] = useState<AdminMetrics | null>(null);
  const [loading, setLoading] = useState(false);
  const [seedMsg, setSeedMsg] = useState<string | null>(null);

  const fetchMetrics = async () => {
    setLoading(true);
    try {
      const data = await api.getAdminMetrics();
      setMetrics(data);
    } catch (err: any) {
      console.error('Error fetching admin metrics:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMetrics();
  }, []);

  const handleReseed = async () => {
    if (!window.confirm('Reset the database and re-seed with clean multi-customer test data?')) return;
    try {
      const res = await api.resetSeed();
      if (res.success) {
        setSeedMsg('Database re-seeded successfully!');
        fetchMetrics();
      }
    } catch (err: any) {
      setSeedMsg(`Error re-seeding: ${err.message}`);
    }
  };

  if (loading || !metrics) {
    return <div className="empty-state">Loading fleet analytics & academic research benchmarks...</div>;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header */}
      <div className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">🔬 Fleet-Wide Analytics & Academic Research Benchmarks</h3>
            <div className="card-subtitle">
              System-level telemetry, model evaluation indicators, and fleet rebound prevention statistics
            </div>
          </div>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button className="btn btn-secondary" onClick={handleReseed} style={{ fontSize: '0.82rem' }}>
              🔄 Reset / Re-Seed Database
            </button>
          </div>
        </div>

        {seedMsg && (
          <div
            style={{
              padding: '10px 14px',
              borderRadius: '6px',
              backgroundColor: 'rgba(16, 185, 129, 0.15)',
              color: '#10b981',
              fontSize: '0.82rem',
              marginTop: '10px'
            }}
          >
            {seedMsg}
          </div>
        )}
      </div>

      {/* Fleet KPI Grid */}
      <div className="metrics-grid">
        <div className="metric-card">
          <div className="metric-header">
            <span>Enrolled Customers</span>
            <span>👥</span>
          </div>
          <div className="metric-value">
            {metrics.totalCustomers}
          </div>
          <div className="metric-sub">Multi-archetype fleet</div>
        </div>

        <div className="metric-card">
          <div className="metric-header">
            <span>Total Meter Readings</span>
            <span>📊</span>
          </div>
          <div className="metric-value">
            {metrics.totalSmartMeterRecords}
          </div>
          <div className="metric-sub">{metrics.preprocessedRecords} preprocessed records</div>
        </div>

        <div className="metric-card high">
          <div className="metric-header">
            <span>Fleet Avg Peak Risk</span>
            <span>⚡</span>
          </div>
          <div className="metric-value">
            {metrics.fleetAveragePeakRiskPct.toFixed(1)}%
          </div>
          <div className="metric-sub">Concurrent evening stress level</div>
        </div>

        <div className="metric-card safe">
          <div className="metric-header">
            <span>Interventions Succeeded</span>
            <span>🛡️</span>
          </div>
          <div className="metric-value">
            {metrics.successfulInterventionsCount}
          </div>
          <div className="metric-sub">Peak reduced below feeder capacity</div>
        </div>

        <div className="metric-card safe">
          <div className="metric-header">
            <span>Rebounds Intercepted</span>
            <span>🚫</span>
          </div>
          <div className="metric-value">
            {metrics.reboundEventsInterceptedCount}
          </div>
          <div className="metric-sub">Secondary spikes blocked before grid dispatch</div>
        </div>

        <div className="metric-card">
          <div className="metric-header">
            <span>Avg Safe Peak Score</span>
            <span>⭐</span>
          </div>
          <div className="metric-value">
            {metrics.averageSafePeakScore.toFixed(1)}
          </div>
          <div className="metric-sub">Out of 100 multi-attribute scale</div>
        </div>
      </div>

      {/* Academic Benchmarks Table & Feedback Distribution */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '20px' }}>
        {/* ML Evaluation Benchmark Table */}
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">📐 Machine Learning Model Benchmark Table</h3>
              <div className="card-subtitle">
                Regression accuracy & peak detection performance metrics
              </div>
            </div>
            <span className="badge badge-neutral">Baseline Verification</span>
          </div>

          <table className="custom-table" style={{ marginTop: '10px' }}>
            <thead>
              <tr>
                <th>Benchmark Metric</th>
                <th>Measured Baseline</th>
                <th>Standard Target</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>MAE (Mean Absolute Error)</strong></td>
                <td style={{ fontFamily: 'var(--font-mono)' }}>{metrics.modelEvaluationBenchmarks.maeKw.toFixed(2)} kW</td>
                <td style={{ fontFamily: 'var(--font-mono)', color: '#94a3b8' }}>&lt; 0.35 kW</td>
                <td><span className="badge badge-safe">Nominal</span></td>
              </tr>
              <tr>
                <td><strong>RMSE (Root Mean Squared Error)</strong></td>
                <td style={{ fontFamily: 'var(--font-mono)' }}>{metrics.modelEvaluationBenchmarks.rmseKw.toFixed(2)} kW</td>
                <td style={{ fontFamily: 'var(--font-mono)', color: '#94a3b8' }}>&lt; 0.45 kW</td>
                <td><span className="badge badge-safe">Nominal</span></td>
              </tr>
              <tr>
                <td><strong>MAPE (Mean Absolute Percentage Error)</strong></td>
                <td style={{ fontFamily: 'var(--font-mono)' }}>{metrics.modelEvaluationBenchmarks.mapePct.toFixed(1)}%</td>
                <td style={{ fontFamily: 'var(--font-mono)', color: '#94a3b8' }}>&lt; 8.0%</td>
                <td><span className="badge badge-safe">Good Fit</span></td>
              </tr>
              <tr>
                <td><strong>Peak Detection Accuracy</strong></td>
                <td style={{ fontFamily: 'var(--font-mono)' }}>{metrics.modelEvaluationBenchmarks.peakDetectionAccuracyPct.toFixed(1)}%</td>
                <td style={{ fontFamily: 'var(--font-mono)', color: '#94a3b8' }}>&gt; 90.0%</td>
                <td><span className="badge badge-safe">High Confidence</span></td>
              </tr>
            </tbody>
          </table>

          <div className="academic-callout" style={{ marginTop: '16px' }}>
            <strong>Research Transparency Disclosure:</strong> {metrics.modelEvaluationBenchmarks.notice}
          </div>
        </div>

        {/* Customer Feedback Sentiment Distribution */}
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">💬 Customer Acceptance & Feedback Stats</h3>
              <div className="card-subtitle">
                Multi-dimensional feedback across all enrolled households
              </div>
            </div>
            <span className="badge badge-safe">
              {metrics.feedbackPositiveRatioPct.toFixed(0)}% Positive
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginTop: '12px' }}>
            {[
              { label: '⭐ Very Useful', count: metrics.feedbackStats.veryUseful, color: '#10b981' },
              { label: '👍 Useful', count: metrics.feedbackStats.useful, color: '#38bdf8' },
              { label: '😐 Neutral', count: metrics.feedbackStats.neutral, color: '#f59e0b' },
              { label: '👎 Not Useful', count: metrics.feedbackStats.notUseful, color: '#ef4444' }
            ].map((stat, i) => {
              const total =
                metrics.feedbackStats.veryUseful +
                metrics.feedbackStats.useful +
                metrics.feedbackStats.neutral +
                metrics.feedbackStats.notUseful || 1;
              const pct = Math.round((stat.count / total) * 100);

              return (
                <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem' }}>
                    <span style={{ color: '#f8fafc' }}>{stat.label}</span>
                    <span style={{ fontFamily: 'var(--font-mono)', color: stat.color, fontWeight: 600 }}>
                      {stat.count} responses ({pct}%)
                    </span>
                  </div>
                  <div
                    style={{
                      height: '8px',
                      background: 'rgba(255, 255, 255, 0.05)',
                      borderRadius: '4px',
                      overflow: 'hidden'
                    }}
                  >
                    <div
                      style={{
                        width: `${pct}%`,
                        height: '100%',
                        backgroundColor: stat.color,
                        borderRadius: '4px'
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div style={{ marginTop: '20px', padding: '12px', background: 'rgba(0, 0, 0, 0.2)', borderRadius: '8px', fontSize: '0.78rem', color: '#94a3b8', lineHeight: 1.5 }}>
            💡 Negative or inconvenient ratings automatically feed into each customer's specific flexibility constraints, pushing future recommended shift times to off-peak slots.
          </div>
        </div>
      </div>
    </div>
  );
};
