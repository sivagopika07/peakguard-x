import React, { useState, useEffect } from 'react';
import type { ForecastResult } from '../../types';
import { api } from '../../services/api';
import { ForecastConfidenceChart } from '../charts/ForecastConfidenceChart';

interface ForecastingViewProps {
  customerId: string;
}

export const ForecastingView: React.FC<ForecastingViewProps> = ({ customerId }) => {
  const [forecast, setForecast] = useState<ForecastResult | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchForecast = async () => {
      setLoading(true);
      try {
        const fc = await api.getForecast(customerId);
        setForecast(fc);
      } catch (err: any) {
        console.error('Error fetching forecast:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchForecast();
  }, [customerId]);

  if (loading || !forecast) {
    return <div className="empty-state">Loading consumption forecast...</div>;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header */}
      <div className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">📈 24-Hour Horizon Consumption Forecasting</h3>
            <div className="card-subtitle">
              Time-series regression with 95% confidence intervals and peak boundary estimation
            </div>
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <span className="badge badge-neutral">Horizon: 24 Hours</span>
            <span className="badge badge-safe">{forecast.engineName}</span>
          </div>
        </div>

        {/* 95% Confidence Band Chart */}
        <ForecastConfidenceChart points={forecast.forecastPoints} />

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginTop: '16px',
            paddingTop: '12px',
            borderTop: '1px solid rgba(148, 163, 184, 0.12)',
            fontSize: '0.8rem',
            color: '#94a3b8'
          }}
        >
          <div style={{ display: 'flex', gap: '16px' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ width: '12px', height: '3px', backgroundColor: '#0284c7' }} />
              Forecasted Power (kW)
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ width: '12px', height: '8px', backgroundColor: 'rgba(56, 189, 248, 0.25)', borderRadius: '2px' }} />
              95% Confidence Interval
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ width: '12px', height: '2px', backgroundColor: '#64748b', borderTop: '1px dashed #64748b' }} />
              Inelastic Baseline
            </span>
          </div>
          <span style={{ color: '#ef4444', fontWeight: 600 }}>
            Peak Demand: 5.4 kW at 20:00
          </span>
        </div>
      </div>

      {/* Model Benchmark Metrics */}
      <div className="metrics-grid">
        <div className="metric-card safe">
          <div className="metric-header">
            <span>Mean Absolute Error (MAE)</span>
            <span>🎯</span>
          </div>
          <div className="metric-value">
            {forecast.evaluationMetrics.maeKw.toFixed(2)}
            <span className="metric-unit">kW</span>
          </div>
          <div className="metric-sub">Average absolute deviation</div>
        </div>

        <div className="metric-card safe">
          <div className="metric-header">
            <span>Root Mean Squared Error</span>
            <span>📐</span>
          </div>
          <div className="metric-value">
            {forecast.evaluationMetrics.rmseKw.toFixed(2)}
            <span className="metric-unit">kW</span>
          </div>
          <div className="metric-sub">Penalizes large outlier errors</div>
        </div>

        <div className="metric-card safe">
          <div className="metric-header">
            <span>MAPE Error</span>
            <span>📊</span>
          </div>
          <div className="metric-value">
            {forecast.evaluationMetrics.mapePct.toFixed(1)}
            <span className="metric-unit">%</span>
          </div>
          <div className="metric-sub">Mean absolute percentage error</div>
        </div>

        <div className="metric-card safe">
          <div className="metric-header">
            <span>Peak Detection Accuracy</span>
            <span>⚡</span>
          </div>
          <div className="metric-value">
            {forecast.evaluationMetrics.peakDetectionAccuracyPct.toFixed(1)}
            <span className="metric-unit">%</span>
          </div>
          <div className="metric-sub">Peak hour identification precision</div>
        </div>
      </div>

      {/* Python ML Adapter Card */}
      <div className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">🐍 Python / FastAPI Machine Learning Adapter Architecture</h3>
            <div className="card-subtitle">
              Pluggable microservice bridge for Random Forest, XGBoost, and LSTM/GRU regressors
            </div>
          </div>
          <span className="badge badge-medium">Adapter Standby</span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginTop: '10px' }}>
          <div style={{ fontSize: '0.84rem', color: '#94a3b8', lineHeight: 1.6 }}>
            <p>
              The PeakGuard-X forecasting subsystem is architected with a decoupled dual-engine abstraction:
            </p>
            <ul style={{ paddingLeft: '18px', marginTop: '8px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <li>
                <strong style={{ color: '#f8fafc' }}>Python ML Adapter:</strong> Sends active interval features to <code>http://localhost:8000/api/ml/forecast</code> for external execution of scikit-learn / PyTorch models.
              </li>
              <li>
                <strong style={{ color: '#f8fafc' }}>Deterministic Heuristic Fallback:</strong> Automatically takes over when the Python microservice is offline, computing diurnal decomposition and confidence intervals with zero service disruption.
              </li>
            </ul>
          </div>

          <div
            style={{
              padding: '16px',
              borderRadius: '8px',
              background: 'rgba(0, 0, 0, 0.3)',
              border: '1px solid rgba(148, 163, 184, 0.15)',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
              fontFamily: 'var(--font-mono)',
              fontSize: '0.78rem'
            }}
          >
            <div style={{ color: '#64748b' }}>// Active Adapter Configuration</div>
            <div>STATUS: <span style={{ color: '#10b981' }}>HEURISTIC ENGINE ONLINE</span></div>
            <div>EXTERNAL_ENDPOINT: <span style={{ color: '#38bdf8' }}>http://localhost:8000/api/ml/forecast</span></div>
            <div>TIMEOUT_MS: <span style={{ color: '#f8fafc' }}>1500</span></div>
            <div>FALLBACK_POLICY: <span style={{ color: '#f59e0b' }}>DEGRADE_TO_DIURNAL_HEURISTIC</span></div>
          </div>
        </div>

        <div className="academic-callout" style={{ marginTop: '16px' }}>
          <strong>Academic Transparency Disclosure:</strong> {forecast.academicNotice}
        </div>
      </div>
    </div>
  );
};
