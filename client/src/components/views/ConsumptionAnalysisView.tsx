import React from 'react';
import type { ConsumptionAnalysis } from '../../types';
import { HourlyConsumptionChart } from '../charts/HourlyConsumptionChart';

interface ConsumptionAnalysisViewProps {
  analysis: ConsumptionAnalysis | null;
}

export const ConsumptionAnalysisView: React.FC<ConsumptionAnalysisViewProps> = ({ analysis }) => {
  if (!analysis) {
    return <div className="empty-state">Loading consumption analysis...</div>;
  }

  const totalDiurnal =
    (analysis.morningConsumptionKwh || 0) +
    (analysis.afternoonConsumptionKwh || 0) +
    (analysis.eveningConsumptionKwh || 0) +
    (analysis.nightConsumptionKwh || 0);

  const getPct = (val: number) => (totalDiurnal > 0 ? Math.round((val / totalDiurnal) * 100) : 25);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header Info */}
      <div className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">📊 Diurnal Consumption & Time-of-Use Behaviour</h3>
            <div className="card-subtitle">
              Customer {analysis.customerId} — 24-hour diurnal segmentation and baseline dynamics
            </div>
          </div>
          <span className="badge badge-neutral">{analysis.dateStr}</span>
        </div>

        {/* 4 Diurnal Quadrants */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '16px',
            marginTop: '12px'
          }}
        >
          <div
            style={{
              padding: '16px',
              borderRadius: '12px',
              background: 'rgba(255, 255, 255, 0.03)',
              border: '1px solid rgba(148, 163, 184, 0.12)'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>🌅 Morning (6AM – 12PM)</span>
              <span className="badge badge-neutral">{getPct(analysis.morningConsumptionKwh)}%</span>
            </div>
            <div style={{ fontSize: '1.4rem', fontWeight: 700, color: '#f8fafc', marginTop: '6px' }}>
              {analysis.morningConsumptionKwh.toFixed(1)} <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>kWh</span>
            </div>
            <div style={{ fontSize: '0.74rem', color: '#64748b', marginTop: '4px' }}>
              Wakeup routine, water heater, breakfast appliances
            </div>
          </div>

          <div
            style={{
              padding: '16px',
              borderRadius: '12px',
              background: 'rgba(255, 255, 255, 0.03)',
              border: '1px solid rgba(148, 163, 184, 0.12)'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>☀️ Afternoon (12PM – 5PM)</span>
              <span className="badge badge-neutral">{getPct(analysis.afternoonConsumptionKwh)}%</span>
            </div>
            <div style={{ fontSize: '1.4rem', fontWeight: 700, color: '#f8fafc', marginTop: '6px' }}>
              {analysis.afternoonConsumptionKwh.toFixed(1)} <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>kWh</span>
            </div>
            <div style={{ fontSize: '0.74rem', color: '#64748b', marginTop: '4px' }}>
              Solar generation offset & HVAC cooling maintenance
            </div>
          </div>

          <div
            style={{
              padding: '16px',
              borderRadius: '12px',
              background: 'rgba(239, 68, 68, 0.08)',
              border: '1px solid rgba(239, 68, 68, 0.3)'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.8rem', color: '#ef4444', fontWeight: 600 }}>🌆 Evening Peak (5PM – 9PM)</span>
              <span className="badge badge-high">{getPct(analysis.eveningConsumptionKwh)}%</span>
            </div>
            <div style={{ fontSize: '1.4rem', fontWeight: 700, color: '#ef4444', marginTop: '6px' }}>
              {analysis.eveningConsumptionKwh.toFixed(1)} <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>kWh</span>
            </div>
            <div style={{ fontSize: '0.74rem', color: '#ef4444', marginTop: '4px' }}>
              Max concurrent stress: AC, EV charging, kitchen induction
            </div>
          </div>

          <div
            style={{
              padding: '16px',
              borderRadius: '12px',
              background: 'rgba(16, 185, 129, 0.06)',
              border: '1px solid rgba(16, 185, 129, 0.2)'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.8rem', color: '#10b981', fontWeight: 600 }}>🌙 Night / Off-Peak (9PM – 6AM)</span>
              <span className="badge badge-safe">{getPct(analysis.nightConsumptionKwh)}%</span>
            </div>
            <div style={{ fontSize: '1.4rem', fontWeight: 700, color: '#10b981', marginTop: '6px' }}>
              {analysis.nightConsumptionKwh.toFixed(1)} <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>kWh</span>
            </div>
            <div style={{ fontSize: '0.74rem', color: '#10b981', marginTop: '4px' }}>
              Target off-peak valley: ideal destination for shifted loads
            </div>
          </div>
        </div>
      </div>

      {/* Hourly Chart Card */}
      <div className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">📈 Diurnal Load Curve with Flexible Segment</h3>
            <div className="card-subtitle">
              Peak occurs at <strong>{analysis.peakTimeLabel}</strong> ({analysis.maxKw.toFixed(2)} kW)
            </div>
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <span className="badge badge-neutral">Baseload: ~1.8 kW</span>
            <span className="badge badge-safe">Flexible: Up to 2.4 kW</span>
          </div>
        </div>

        <HourlyConsumptionChart
          data={analysis.hourlyProfile}
          highlightPeakHour={analysis.peakHour}
        />
      </div>

      {/* Weekday vs Weekend Comparison */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
        <div className="card">
          <h3 className="card-title" style={{ marginBottom: '14px' }}>
            📅 Weekday vs Weekend Load Profile
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '12px',
                background: 'rgba(0, 0, 0, 0.2)',
                borderRadius: '8px'
              }}
            >
              <div>
                <div style={{ fontSize: '0.84rem', fontWeight: 600, color: '#f8fafc' }}>Weekday Average</div>
                <div style={{ fontSize: '0.74rem', color: '#94a3b8' }}>Sharp evening surge between 6:00 PM and 9:00 PM</div>
              </div>
              <div style={{ fontSize: '1.2rem', fontWeight: 700, color: '#38bdf8' }}>
                {analysis.weekdayAvgKwh.toFixed(1)} kWh/day
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '12px',
                background: 'rgba(0, 0, 0, 0.2)',
                borderRadius: '8px'
              }}
            >
              <div>
                <div style={{ fontSize: '0.84rem', fontWeight: 600, color: '#f8fafc' }}>Weekend Average</div>
                <div style={{ fontSize: '0.74rem', color: '#94a3b8' }}>Flatter mid-day dispersion with prolonged afternoon AC</div>
              </div>
              <div style={{ fontSize: '1.2rem', fontWeight: 700, color: '#10b981' }}>
                {analysis.weekendAvgKwh.toFixed(1)} kWh/day
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <h3 className="card-title" style={{ marginBottom: '14px' }}>
            📐 Grid Efficiency & Baseload Metrics
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(148,163,184,0.1)', paddingBottom: '8px' }}>
              <span style={{ fontSize: '0.82rem', color: '#94a3b8' }}>Load Factor (Avg / Peak):</span>
              <strong style={{ fontFamily: 'var(--font-mono)', color: '#f8fafc' }}>
                {(analysis.loadFactor * 100).toFixed(1)}%
              </strong>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(148,163,184,0.1)', paddingBottom: '8px' }}>
              <span style={{ fontSize: '0.82rem', color: '#94a3b8' }}>Daily Peak Demand (kW):</span>
              <strong style={{ fontFamily: 'var(--font-mono)', color: '#ef4444' }}>
                {analysis.maxKw.toFixed(2)} kW ({analysis.peakTimeLabel})
              </strong>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(148,163,184,0.1)', paddingBottom: '8px' }}>
              <span style={{ fontSize: '0.82rem', color: '#94a3b8' }}>Average Power Flow:</span>
              <strong style={{ fontFamily: 'var(--font-mono)', color: '#38bdf8' }}>
                {analysis.averageKw.toFixed(2)} kW
              </strong>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '4px' }}>
              <span style={{ fontSize: '0.82rem', color: '#94a3b8' }}>Inelastic Baseload Floor:</span>
              <strong style={{ fontFamily: 'var(--font-mono)', color: '#10b981' }}>
                ~1.50 kW (Permanent base)
              </strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
