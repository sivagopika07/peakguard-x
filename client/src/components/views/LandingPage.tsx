import React from 'react';
import type { CustomerProfile } from '../../types';

interface LandingPageProps {
  customers: CustomerProfile[];
  selectedCustomerId: string;
  onSelectCustomer: (id: string) => void;
  onEnterDashboard: (viewId?: string) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  customers,
  selectedCustomerId,
  onSelectCustomer,
  onEnterDashboard
}) => {
  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px 24px', display: 'flex', flexDirection: 'column', gap: '48px' }}>
      {/* Hero Section */}
      <div
        style={{
          background: 'linear-gradient(135deg, rgba(15, 26, 54, 0.9) 0%, rgba(10, 16, 33, 0.95) 100%)',
          border: '1px solid rgba(56, 189, 248, 0.2)',
          borderRadius: '24px',
          padding: '48px 40px',
          boxShadow: '0 20px 40px -15px rgba(0, 0, 0, 0.6)',
          position: 'relative',
          overflow: 'hidden'
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: '-50px',
            right: '-50px',
            width: '300px',
            height: '300px',
            background: 'radial-gradient(circle, rgba(56, 189, 248, 0.15) 0%, rgba(2, 132, 199, 0) 70%)',
            pointerEvents: 'none'
          }}
        />

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
          <span
            style={{
              fontSize: '0.75rem',
              fontWeight: 700,
              padding: '4px 12px',
              borderRadius: '9999px',
              backgroundColor: 'rgba(56, 189, 248, 0.15)',
              color: '#38bdf8',
              border: '1px solid rgba(56, 189, 248, 0.3)',
              textTransform: 'uppercase',
              letterSpacing: '0.05em'
            }}
          >
            Academic & Grid Research Platform
          </span>
          <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
            Version 1.0.0-academic
          </span>
        </div>

        <h1
          style={{
            fontSize: '2.8rem',
            fontWeight: 800,
            lineHeight: 1.15,
            color: '#f8fafc',
            maxWidth: '850px',
            marginBottom: '16px'
          }}
        >
          PeakGuard-X: Intelligent Electricity Peak Management & Safe Demand Shifting
        </h1>

        <p
          style={{
            fontSize: '1.15rem',
            color: '#94a3b8',
            maxWidth: '780px',
            lineHeight: 1.6,
            marginBottom: '32px'
          }}
        >
          A full-stack research system that models smart meter time-series, isolates flexible loads, detects secondary rebound peaks, and computes a multi-objective <strong style={{ color: '#38bdf8' }}>Safe Peak Score</strong> to deliver customer-centric, rebound-free demand response interventions.
        </p>

        {/* Customer Selector & Quick Launch */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: '16px',
            background: 'rgba(7, 11, 20, 0.6)',
            padding: '16px 24px',
            borderRadius: '16px',
            border: '1px solid rgba(148, 163, 184, 0.15)',
            width: 'fit-content'
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <span style={{ fontSize: '0.72rem', color: '#64748b', textTransform: 'uppercase', fontWeight: 600 }}>
              Select Customer Archetype:
            </span>
            <select
              value={selectedCustomerId}
              onChange={(e) => onSelectCustomer(e.target.value)}
              className="customer-select"
              style={{ minWidth: '260px' }}
            >
              {customers.map((c) => (
                <option key={c.customer_id} value={c.customer_id}>
                  {c.customer_name} ({c.connection_type} - {c.sanctioned_load_kw} kW)
                </option>
              ))}
            </select>
          </div>

          <button
            className="btn btn-primary"
            style={{ padding: '12px 28px', fontSize: '1rem', fontWeight: 600 }}
            onClick={() => onEnterDashboard('dashboard')}
          >
            ⚡ Launch Research Dashboard
          </button>

          <button
            className="btn btn-secondary"
            style={{ padding: '12px 20px', fontSize: '0.9rem' }}
            onClick={() => onEnterDashboard('simulator')}
          >
            🎛️ Open What-If Simulator
          </button>
        </div>
      </div>

      {/* 4 Core Pillars */}
      <div>
        <h2 style={{ fontSize: '1.4rem', fontWeight: 700, marginBottom: '20px', color: '#f8fafc' }}>
          Core Research Pillars
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '20px' }}>
          <div className="card">
            <div style={{ fontSize: '1.8rem', marginBottom: '12px' }}>📊</div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: '#38bdf8', marginBottom: '8px' }}>
              1. Peak Detection & Risk Scoring
            </h3>
            <p style={{ fontSize: '0.85rem', color: '#94a3b8', lineHeight: 1.5 }}>
              Continuous diurnal curve modeling isolates the highest evening stress periods (e.g. 5.4 kW at 8:00 PM) against sanctioned feeder limits. Computes 0–100% Risk Gauge with statistical confidence intervals.
            </p>
          </div>

          <div className="card">
            <div style={{ fontSize: '1.8rem', marginBottom: '12px' }}>🔍</div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: '#38bdf8', marginBottom: '8px' }}>
              2. Explainable Factor Attribution
            </h3>
            <p style={{ fontSize: '0.85rem', color: '#94a3b8', lineHeight: 1.5 }}>
              Answers <em>"Why did peak risk increase?"</em> by breaking down excessive demand into AC surges, EV charging overlap, concurrent culinary loads, and behavioral habit persistence.
            </p>
          </div>

          <div className="card">
            <div style={{ fontSize: '1.8rem', marginBottom: '12px' }}>🛡️</div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: '#38bdf8', marginBottom: '8px' }}>
              3. Rebound Peak Guard & Simulator
            </h3>
            <p style={{ fontSize: '0.85rem', color: '#94a3b8', lineHeight: 1.5 }}>
              Prevents the classic demand-response trap: shifting load only to create a dangerous secondary spike at the destination hour. Aggressive strategies are rejected automatically.
            </p>
          </div>

          <div className="card">
            <div style={{ fontSize: '1.8rem', marginBottom: '12px' }}>🔄</div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: '#38bdf8', marginBottom: '8px' }}>
              4. Safe Peak Score & Adaptive Loop
            </h3>
            <p style={{ fontSize: '0.85rem', color: '#94a3b8', lineHeight: 1.5 }}>
              Balances reduction magnitude against rebound risk and comfort penalties. Post-event customer feedback automatically updates the household's flexibility profile and future shift recommendations.
            </p>
          </div>
        </div>
      </div>

      {/* System Flow Diagram */}
      <div className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">🔬 PeakGuard-X End-to-End Analytics Workflow</h3>
            <div className="card-subtitle">
              From raw smart meter ingestion to dynamic profile adaptation
            </div>
          </div>
          <span className="badge badge-safe">Academic Architecture</span>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '12px',
            marginTop: '12px'
          }}
        >
          {[
            { step: '01', title: 'Data Preprocessing', desc: 'Impute missing values, deduplicate, clamp statistical outliers.' },
            { step: '02', title: 'Diurnal Analysis', desc: 'Evaluate baseload ratio, load factor & 4-quadrant time-of-use.' },
            { step: '03', title: 'Flexibility Radar', desc: 'Fingerprint household across 6 comfort & rebound dimensions.' },
            { step: '04', title: 'Consumption Forecast', desc: 'Heuristic time-series baseline + Python FastAPI ML connector.' },
            { step: '05', title: 'Peak Risk Gauge', desc: 'Severity detection, feeder margin alert & factor attribution.' },
            { step: '06', title: 'What-If Simulator', desc: 'Counterfactual load shifting with strict Rebound Peak Guard.' },
            { step: '07', title: 'Safe Recommendation', desc: 'Optimal multi-objective recommendation delivery.' },
            { step: '08', title: 'Feedback & Learning', desc: 'Dynamic customer profile adaptation based on real feedback.' }
          ].map((item) => (
            <div
              key={item.step}
              style={{
                background: 'rgba(255, 255, 255, 0.02)',
                border: '1px solid rgba(148, 163, 184, 0.12)',
                borderRadius: '10px',
                padding: '14px'
              }}
            >
              <div style={{ color: '#38bdf8', fontSize: '0.75rem', fontWeight: 700, fontFamily: 'var(--font-mono)' }}>
                STEP {item.step}
              </div>
              <div style={{ fontSize: '0.88rem', fontWeight: 600, color: '#f8fafc', margin: '4px 0' }}>
                {item.title}
              </div>
              <div style={{ fontSize: '0.75rem', color: '#94a3b8', lineHeight: 1.4 }}>
                {item.desc}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Academic Transparency Notice */}
      <div className="academic-callout">
        <strong>Academic / Research Baseline Transparency:</strong> All ML forecasting baselines in this reference platform are clearly identified as deterministic statistical benchmarks ready for production integration with external Python services (such as Random Forest, XGBoost, and LSTM/GRU models via FastAPI on port 8000). PeakGuard-X does not deceptively present mock data as black-box predictions.
      </div>
    </div>
  );
};
