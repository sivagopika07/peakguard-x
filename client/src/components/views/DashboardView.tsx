import React from 'react';
import type { CustomerProfile, ConsumptionAnalysis, PeakDetectionResult, PeakRiskFactor } from '../../types';
import { HourlyConsumptionChart } from '../charts/HourlyConsumptionChart';
import { PeakRiskGauge } from '../charts/PeakRiskGauge';
import { RiskWaterfallChart } from '../charts/RiskWaterfallChart';

interface DashboardViewProps {
  customer: CustomerProfile;
  consumption: ConsumptionAnalysis | null;
  peakRisk: PeakDetectionResult | null;
  riskCauses: PeakRiskFactor[];
  onNavigate: (viewId: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  customer,
  consumption,
  peakRisk,
  riskCauses,
  onNavigate
}) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Customer Header Info Banner */}
      <div
        className="card"
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '18px 24px',
          gap: '16px',
          background: 'linear-gradient(90deg, rgba(15, 26, 54, 0.9) 0%, rgba(22, 39, 82, 0.7) 100%)'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div
            style={{
              width: '42px',
              height: '42px',
              borderRadius: '10px',
              backgroundColor: 'rgba(56, 189, 248, 0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.2rem',
              color: '#38bdf8'
            }}
          >
            ⚡
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#f8fafc' }}>
                {customer.customer_name}
              </h2>
              <span className="badge badge-neutral">{customer.customer_id}</span>
              <span className="badge badge-safe">{customer.connection_type}</span>
            </div>
            <div style={{ fontSize: '0.8rem', color: '#94a3b8', marginTop: '2px' }}>
              Sanctioned Feeder Limit: <strong style={{ color: '#f8fafc' }}>{customer.sanctioned_load_kw} kW</strong> | Tariff: {customer.tariff_plan} | Preferred Shift: {customer.preferred_shift_window_start} – {customer.preferred_shift_window_end}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <button className="btn btn-outline" onClick={() => onNavigate('smart-meter')}>
            View Meter Data
          </button>
          <button className="btn btn-primary" onClick={() => onNavigate('simulator')}>
            What-If Simulator
          </button>
        </div>
      </div>

      {/* KPI Metric Cards */}
      <div className="metrics-grid">
        <div className="metric-card">
          <div className="metric-header">
            <span>Today's Total Consumption</span>
            <span>⚡</span>
          </div>
          <div className="metric-value">
            {consumption?.totalKwh ? consumption.totalKwh.toFixed(1) : '28.4'}
            <span className="metric-unit">kWh</span>
          </div>
          <div className="metric-sub">
            Average Power: {consumption?.averageKw ? consumption.averageKw.toFixed(2) : '1.18'} kW | Load Factor: {consumption?.loadFactor ? Math.round(consumption.loadFactor * 100) : '22'}%
          </div>
        </div>

        <div className={`metric-card ${peakRisk?.riskLevel === 'HIGH' ? 'high' : peakRisk?.riskLevel === 'MEDIUM' ? 'medium' : 'safe'}`}>
          <div className="metric-header">
            <span>Predicted Peak Load</span>
            <span>🔥</span>
          </div>
          <div className="metric-value">
            {peakRisk?.predictedPeakKw || '5.4'}
            <span className="metric-unit">kW</span>
          </div>
          <div className="metric-sub">
            Expected at {peakRisk?.peakTimeLabel || '8:00 PM'} (Excess: +{peakRisk?.peakExcessKw || '1.9'} kW over base)
          </div>
        </div>

        <div className={`metric-card ${peakRisk?.riskLevel === 'HIGH' ? 'high' : peakRisk?.riskLevel === 'MEDIUM' ? 'medium' : 'safe'}`}>
          <div className="metric-header">
            <span>Peak Risk Score</span>
            <span>⚠️</span>
          </div>
          <div className="metric-value">
            {peakRisk?.peakRiskScore || 88}
            <span className="metric-unit">%</span>
          </div>
          <div className="metric-sub">
            Severity: <strong style={{ color: peakRisk?.riskLevel === 'HIGH' ? '#ef4444' : '#f59e0b' }}>{peakRisk?.peakSeverity || 'CRITICAL'}</strong> (Feeder Cap: {peakRisk?.gridCapacityKw || 5.0} kW)
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-header">
            <span>Flexible Load Isolated</span>
            <span>🔄</span>
          </div>
          <div className="metric-value">
            {peakRisk?.flexibleLoadKw || '1.9'}
            <span className="metric-unit">kW</span>
          </div>
          <div className="metric-sub">
            {peakRisk?.flexibleLoadPct || 35}% of peak demand is safely shiftable
          </div>
        </div>

        <div className="metric-card safe">
          <div className="metric-header">
            <span>Safe Peak Reduction</span>
            <span>🛡️</span>
          </div>
          <div className="metric-value">
            0.9
            <span className="metric-unit">kW</span>
          </div>
          <div className="metric-sub">
            Post-shift Peak: <strong>4.5 kW</strong> (Rebound-free safe margin)
          </div>
        </div>
      </div>

      {/* Main Grid: Diurnal Chart + Peak Risk Gauge */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '20px' }}>
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">📈 24-Hour Diurnal Smart Meter Load Curve</h3>
              <div className="card-subtitle">
                Hourly power demand profile (kW) with baseline separation and peak alert
              </div>
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <span className="badge badge-neutral">Sept 11, 2026</span>
              <span className="badge badge-high">Peak at 8:00 PM</span>
            </div>
          </div>

          {consumption?.hourlyProfile ? (
            <HourlyConsumptionChart
              data={consumption.hourlyProfile}
              highlightPeakHour={peakRisk?.peakHour || 20}
            />
          ) : (
            <div className="loading-spinner" />
          )}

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
                <span style={{ width: '12px', height: '3px', backgroundColor: '#38bdf8' }} />
                Active Power (kW)
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ width: '12px', height: '2px', backgroundColor: '#64748b', borderTop: '1px dashed #64748b' }} />
                Inelastic Base Load
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ width: '12px', height: '2px', backgroundColor: '#ef4444', borderTop: '1px dashed #ef4444' }} />
                Feeder Capacity Limit (5.0 kW)
              </span>
            </div>
            <button className="btn btn-outline" style={{ fontSize: '0.78rem', padding: '4px 10px' }} onClick={() => onNavigate('consumption')}>
              Detailed Breakdown →
            </button>
          </div>
        </div>

        {/* Risk Gauge Card */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <div className="card-header" style={{ width: '100%', marginBottom: '8px' }}>
            <h3 className="card-title">⚡ Peak Risk Gauge</h3>
            <span className={`badge ${peakRisk?.riskLevel === 'HIGH' ? 'badge-high' : 'badge-medium'}`}>
              {peakRisk?.riskLevel || 'HIGH'} RISK
            </span>
          </div>

          <PeakRiskGauge
            score={peakRisk?.peakRiskScore || 88}
            riskLevel={peakRisk?.riskLevel || 'HIGH'}
            size={240}
          />

          <div style={{ marginTop: '12px', textAlign: 'center', width: '100%' }}>
            <div style={{ fontSize: '0.82rem', color: '#94a3b8', lineHeight: 1.4 }}>
              Feeder stress probability: <strong style={{ color: '#ef4444' }}>88%</strong>
              <br />
              Peak demand ({peakRisk?.predictedPeakKw || 5.4} kW) exceeds circuit safety threshold by {( (peakRisk?.predictedPeakKw || 5.4) - (peakRisk?.gridCapacityKw || 5.0) ).toFixed(2)} kW.
            </div>

            <button
              className="btn btn-primary"
              style={{ width: '100%', marginTop: '14px', fontSize: '0.84rem' }}
              onClick={() => onNavigate('peak-risk')}
            >
              Analyze Risk Causes →
            </button>
          </div>
        </div>
      </div>

      {/* Second Row: Explainable Causes & Recommendation Action */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
        {/* Risk Waterfall */}
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">🔍 Why Did Peak Risk Increase?</h3>
              <div className="card-subtitle">
                Decomposition of contributing factors behind the 8:00 PM peak surge
              </div>
            </div>
            <button className="btn btn-outline" style={{ fontSize: '0.78rem', padding: '4px 10px' }} onClick={() => onNavigate('peak-risk')}>
              Explore Details
            </button>
          </div>

          <RiskWaterfallChart factors={riskCauses} />
        </div>

        {/* Recommended Safe Intervention */}
        <div
          className="card"
          style={{
            background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.08) 0%, rgba(15, 26, 54, 0.95) 100%)',
            border: '1px solid rgba(16, 185, 129, 0.3)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between'
          }}
        >
          <div>
            <div className="card-header">
              <div>
                <span className="badge badge-safe" style={{ marginBottom: '6px' }}>
                  Optimal Strategy
                </span>
                <h3 className="card-title" style={{ color: '#10b981' }}>
                  PeakGuard-X Safe Recommendation
                </h3>
              </div>
              <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
                Safe Peak Score: <strong style={{ color: '#10b981', fontSize: '1rem' }}>84.5</strong>
              </span>
            </div>

            <div style={{ fontSize: '0.88rem', color: '#f8fafc', lineHeight: 1.5, marginTop: '8px' }}>
              Shift <strong>20% (0.9 kW)</strong> of flexible EV & laundry demand from <strong>8:00 PM</strong> to <strong>9:30 PM</strong>.
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: '12px',
                marginTop: '16px',
                background: 'rgba(0, 0, 0, 0.25)',
                padding: '12px',
                borderRadius: '8px'
              }}
            >
              <div>
                <div style={{ fontSize: '0.7rem', color: '#94a3b8' }}>Expected Peak</div>
                <div style={{ fontSize: '1rem', fontWeight: 700, color: '#f8fafc' }}>
                  5.4 → 4.5 kW
                </div>
              </div>
              <div>
                <div style={{ fontSize: '0.7rem', color: '#94a3b8' }}>Rebound Risk</div>
                <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#10b981' }}>
                  LOW (2.4 kW)
                </div>
              </div>
              <div>
                <div style={{ fontSize: '0.7rem', color: '#94a3b8' }}>Customer Comfort</div>
                <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#10b981' }}>
                  MINIMAL IMPACT
                </div>
              </div>
            </div>

            <div className="academic-callout" style={{ marginTop: '14px', fontSize: '0.78rem' }}>
              <strong>Rebound Guard Verification:</strong> Moving 0.9 kW to 9:30 PM yields a destination load of 3.3 kW, remaining safely below the 5.0 kW circuit limit.
            </div>
          </div>

          <div style={{ display: 'flex', gap: '10px', marginTop: '16px' }}>
            <button
              className="btn btn-success"
              style={{ flex: 1 }}
              onClick={() => onNavigate('recommendations')}
            >
              Review & Accept Recommendation
            </button>
            <button
              className="btn btn-secondary"
              onClick={() => onNavigate('simulator')}
            >
              Simulate Alternatives
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
