import React, { useState, useEffect } from 'react';
import type { PeakDetectionResult, PeakRiskFactor } from '../../types';
import { api } from '../../services/api';
import { PeakRiskGauge } from '../charts/PeakRiskGauge';
import { RiskWaterfallChart } from '../charts/RiskWaterfallChart';

interface PeakRiskViewProps {
  customerId: string;
}

export const PeakRiskView: React.FC<PeakRiskViewProps> = ({ customerId }) => {
  const [analysis, setAnalysis] = useState<PeakDetectionResult | null>(null);
  const [causes, setCauses] = useState<PeakRiskFactor[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [riskData, causesData] = await Promise.all([
          api.getPeakRisk(customerId),
          api.getRiskCauses(customerId)
        ]);
        setAnalysis(riskData);
        setCauses(causesData);
      } catch (err: any) {
        console.error('Error fetching peak risk data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [customerId]);

  if (loading || !analysis) {
    return <div className="empty-state">Loading peak risk analysis...</div>;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header */}
      <div className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">⚡ Peak Demand Detection & Grid Risk Assessment</h3>
            <div className="card-subtitle">
              Automated circuit margin evaluation and stress probability for {customerId}
            </div>
          </div>
          <span className={`badge ${analysis.riskLevel === 'HIGH' ? 'badge-high' : 'badge-medium'}`}>
            {analysis.riskLevel} PEAK RISK
          </span>
        </div>

        {/* Top Summary Split: Key Metrics + Risk Gauge */}
        <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: '24px', alignItems: 'center', marginTop: '12px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(2, 1fr)',
                gap: '12px'
              }}
            >
              <div
                style={{
                  padding: '14px',
                  background: 'rgba(239, 68, 68, 0.08)',
                  borderRadius: '10px',
                  border: '1px solid rgba(239, 68, 68, 0.25)'
                }}
              >
                <div style={{ fontSize: '0.74rem', color: '#ef4444', fontWeight: 600 }}>PREDICTED PEAK DEMAND</div>
                <div style={{ fontSize: '1.6rem', fontWeight: 700, color: '#f8fafc', marginTop: '4px' }}>
                  {analysis.predictedPeakKw} <span style={{ fontSize: '0.85rem', color: '#94a3b8' }}>kW</span>
                </div>
                <div style={{ fontSize: '0.74rem', color: '#ef4444', marginTop: '2px' }}>
                  Occurring at {analysis.peakTimeLabel} ({analysis.peakHour}:00)
                </div>
              </div>

              <div
                style={{
                  padding: '14px',
                  background: 'rgba(255, 255, 255, 0.02)',
                  borderRadius: '10px',
                  border: '1px solid rgba(148, 163, 184, 0.12)'
                }}
              >
                <div style={{ fontSize: '0.74rem', color: '#94a3b8', fontWeight: 600 }}>FEEDER SAFETY CAPACITY</div>
                <div style={{ fontSize: '1.6rem', fontWeight: 700, color: '#f8fafc', marginTop: '4px' }}>
                  {analysis.gridCapacityKw} <span style={{ fontSize: '0.85rem', color: '#94a3b8' }}>kW</span>
                </div>
                <div style={{ fontSize: '0.74rem', color: '#f59e0b', marginTop: '2px' }}>
                  Deficit: -{(analysis.predictedPeakKw - analysis.gridCapacityKw).toFixed(2)} kW overflow
                </div>
              </div>

              <div
                style={{
                  padding: '14px',
                  background: 'rgba(255, 255, 255, 0.02)',
                  borderRadius: '10px',
                  border: '1px solid rgba(148, 163, 184, 0.12)'
                }}
              >
                <div style={{ fontSize: '0.74rem', color: '#94a3b8', fontWeight: 600 }}>INELASTIC BASELOAD</div>
                <div style={{ fontSize: '1.6rem', fontWeight: 700, color: '#f8fafc', marginTop: '4px' }}>
                  {analysis.baselineKw} <span style={{ fontSize: '0.85rem', color: '#94a3b8' }}>kW</span>
                </div>
                <div style={{ fontSize: '0.74rem', color: '#64748b', marginTop: '2px' }}>
                  Lighting, refrigeration, essentials
                </div>
              </div>

              <div
                style={{
                  padding: '14px',
                  background: 'rgba(16, 185, 129, 0.06)',
                  borderRadius: '10px',
                  border: '1px solid rgba(16, 185, 129, 0.2)'
                }}
              >
                <div style={{ fontSize: '0.74rem', color: '#10b981', fontWeight: 600 }}>FLEXIBLE SHIFTABLE LOAD</div>
                <div style={{ fontSize: '1.6rem', fontWeight: 700, color: '#10b981', marginTop: '4px' }}>
                  {analysis.flexibleLoadKw} <span style={{ fontSize: '0.85rem', color: '#94a3b8' }}>kW</span>
                </div>
                <div style={{ fontSize: '0.74rem', color: '#10b981', marginTop: '2px' }}>
                  {analysis.flexibleLoadPct}% of peak available for shifting
                </div>
              </div>
            </div>

            <div style={{ fontSize: '0.84rem', color: '#94a3b8', lineHeight: 1.5, background: 'rgba(0, 0, 0, 0.2)', padding: '12px', borderRadius: '8px' }}>
              <strong>Risk Assessment:</strong> {analysis.riskProbabilityExplanation}
            </div>
          </div>

          {/* Risk Gauge Visual */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', background: 'rgba(0, 0, 0, 0.2)', padding: '20px', borderRadius: '12px' }}>
            <div style={{ fontSize: '0.8rem', color: '#94a3b8', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Grid Stress Probability
            </div>
            <PeakRiskGauge
              score={analysis.peakRiskScore}
              riskLevel={analysis.riskLevel}
              size={240}
            />
            <div style={{ marginTop: '10px', fontSize: '1.2rem', fontWeight: 700, color: analysis.riskLevel === 'HIGH' ? '#ef4444' : '#f59e0b' }}>
              {analysis.peakRiskScore}% Stress Index
            </div>
            <span className={`badge ${analysis.peakSeverity === 'CRITICAL' ? 'badge-high' : 'badge-medium'}`} style={{ marginTop: '4px' }}>
              {analysis.peakSeverity} SEVERITY
            </span>
          </div>
        </div>
      </div>

      {/* Feature Contribution Waterfall */}
      <div className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">🔍 Why Did Peak Risk Increase? — Statistical Factor Decomposition</h3>
            <div className="card-subtitle">
              Attribution of the +{analysis.peakExcessKw} kW peak excess above diurnal baseline
            </div>
          </div>
          <span className="badge badge-neutral">SHAP / Additive Decomposition</span>
        </div>

        <RiskWaterfallChart factors={causes} />

        <div className="academic-callout" style={{ marginTop: '20px' }}>
          <strong>Core Avoidable Peak Principle:</strong> {analysis.avoidablePeakPrinciple}
        </div>
      </div>
    </div>
  );
};
