import React, { useState, useEffect } from 'react';
import type { SimulationResult } from '../../types';
import { api } from '../../services/api';
import { SimulationComparisonChart } from '../charts/SimulationComparisonChart';

interface SimulatorViewProps {
  customerId: string;
}

export const SimulatorView: React.FC<SimulatorViewProps> = ({ customerId }) => {
  const [shiftPct, setShiftPct] = useState(20);
  const [sourceHour, setSourceHour] = useState(20); // 8:00 PM
  const [targetHour, setTargetHour] = useState(21); // 9:00 PM
  const [applianceCategory, setApplianceCategory] = useState('ALL_FLEXIBLE');
  const [activePreset, setActivePreset] = useState<string>('20% Balanced (Optimal)');

  const [simulation, setSimulation] = useState<SimulationResult | null>(null);
  const [presets, setPresets] = useState<SimulationResult[]>([]);

  const runSim = async (pct: number, src: number, tgt: number, app: string) => {
    try {
      const res = await api.runSimulation({
        customerId,
        shiftPercentage: pct,
        sourceHour: src,
        targetHour: tgt,
        applianceCategory: app
      });
      setSimulation(res);
    } catch (err: any) {
      console.error('Error running simulation:', err);
    }
  };

  useEffect(() => {
    const fetchPresets = async () => {
      try {
        const p = await api.getSimulationPresets(customerId);
        setPresets(p);
      } catch (err) {
        console.error('Error fetching presets:', err);
      }
    };
    fetchPresets();
    runSim(shiftPct, sourceHour, targetHour, applianceCategory);
  }, [customerId]);

  const handleSliderChange = (newPct: number) => {
    setShiftPct(newPct);
    setActivePreset('Custom');
    runSim(newPct, sourceHour, targetHour, applianceCategory);
  };

  const handleSourceChange = (src: number) => {
    setSourceHour(src);
    runSim(shiftPct, src, targetHour, applianceCategory);
  };

  const handleTargetChange = (tgt: number) => {
    setTargetHour(tgt);
    runSim(shiftPct, sourceHour, tgt, applianceCategory);
  };

  const handleApplyPreset = (preset: SimulationResult, label: string) => {
    setShiftPct(preset.shiftPercentage);
    setSourceHour(preset.sourceHour);
    setTargetHour(preset.targetHour);
    setActivePreset(label);
    setSimulation(preset);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header */}
      <div className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">🎛️ Counterfactual What-If Simulator & Rebound Peak Guard</h3>
            <div className="card-subtitle">
              Simulate load shifting interventions, quantify secondary destination spikes, and compute Safe Peak Score
            </div>
          </div>
          <span className="badge badge-safe">Multi-Objective Optimization</span>
        </div>

        {/* Preset Scenarios Selector */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: '12px' }}>
          <button
            className={`btn ${activePreset.includes('10%') ? 'btn-primary' : 'btn-secondary'}`}
            style={{ fontSize: '0.82rem' }}
            onClick={() => {
              const p = presets.find((x) => x.shiftPercentage === 10) || {
                shiftPercentage: 10,
                sourceHour: 20,
                targetHour: 21
              } as SimulationResult;
              handleApplyPreset(p, '10% Conservative');
            }}
          >
            Scenario 1: 10% Shift (Conservative)
          </button>

          <button
            className={`btn ${activePreset.includes('20%') ? 'btn-primary' : 'btn-secondary'}`}
            style={{ fontSize: '0.82rem' }}
            onClick={() => {
              const p = presets.find((x) => x.shiftPercentage === 20) || {
                shiftPercentage: 20,
                sourceHour: 20,
                targetHour: 21
              } as SimulationResult;
              handleApplyPreset(p, '20% Balanced (Optimal)');
            }}
          >
            Scenario 2: 20% Shift (Balanced & Optimal) ⭐
          </button>

          <button
            className={`btn ${activePreset.includes('30%') ? 'btn-danger' : 'btn-secondary'}`}
            style={{ fontSize: '0.82rem' }}
            onClick={() => {
              const p = presets.find((x) => x.shiftPercentage === 30) || {
                shiftPercentage: 30,
                sourceHour: 20,
                targetHour: 21
              } as SimulationResult;
              handleApplyPreset(p, '30% Aggressive (Triggers Rebound)');
            }}
          >
            Scenario 3: 30% Shift (Triggers Rebound Alert ⚠️)
          </button>
        </div>
      </div>

      {/* Simulator Control Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 2fr', gap: '20px' }}>
        {/* Controls Panel */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <h3 className="card-title">⚙️ Intervention Parameters</h3>

          {/* Shift Percentage Slider */}
          <div className="slider-container">
            <div className="slider-labels">
              <span>Shift Percentage of Flexible Load:</span>
              <strong style={{ color: '#38bdf8', fontSize: '1.05rem', fontFamily: 'var(--font-mono)' }}>
                {shiftPct}%
              </strong>
            </div>
            <input
              type="range"
              min="5"
              max="50"
              step="5"
              value={shiftPct}
              onChange={(e) => handleSliderChange(parseInt(e.target.value))}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: '#64748b' }}>
              <span>5% (Minimal)</span>
              <span>20% (Balanced)</span>
              <span>50% (Extreme)</span>
            </div>
          </div>

          {/* Source Peak Hour */}
          <div className="form-group">
            <label className="form-label">Source Peak Hour (To Reduce):</label>
            <select
              className="form-control"
              value={sourceHour}
              onChange={(e) => handleSourceChange(parseInt(e.target.value))}
            >
              {[17, 18, 19, 20, 21, 22].map((h) => (
                <option key={h} value={h}>
                  {h === 12 ? '12:00 PM' : h > 12 ? `${h - 12}:00 PM` : `${h}:00 AM`} {h === 20 ? '(Peak Hour 5.4 kW)' : ''}
                </option>
              ))}
            </select>
          </div>

          {/* Destination Target Hour */}
          <div className="form-group">
            <label className="form-label">Destination Target Hour (To Receive Load):</label>
            <select
              className="form-control"
              value={targetHour}
              onChange={(e) => handleTargetChange(parseInt(e.target.value))}
            >
              {[20, 21, 22, 23, 0, 1].map((h) => (
                <option key={h} value={h}>
                  {h === 0 ? '12:00 AM (Midnight)' : h > 12 ? `${h - 12}:00 PM` : `${h}:00 AM`} {h === 21 ? '(9:00 PM - Standard Target)' : h === 22 ? '(10:00 PM - Safe Valley)' : ''}
                </option>
              ))}
            </select>
          </div>

          {/* Appliance Category */}
          <div className="form-group">
            <label className="form-label">Targeted Load Category:</label>
            <select
              className="form-control"
              value={applianceCategory}
              onChange={(e) => {
                setApplianceCategory(e.target.value);
                runSim(shiftPct, sourceHour, targetHour, e.target.value);
              }}
            >
              <option value="ALL_FLEXIBLE">All Shiftable Flexible Load</option>
              <option value="EV_CHARGING">EV Smart Charging Ramp (1.2 kW)</option>
              <option value="HVAC_PRECOOL">HVAC Setpoint Pre-cooling (0.6 kW)</option>
              <option value="LAUNDRY_WASH">Laundry / Dishwasher Shift (0.5 kW)</option>
            </select>
          </div>

          {/* Quick Explanation */}
          <div style={{ fontSize: '0.78rem', color: '#94a3b8', lineHeight: 1.45, background: 'rgba(0,0,0,0.2)', padding: '12px', borderRadius: '8px' }}>
            💡 <em>Adjusting the slider dynamically recalculates the destination hour capacity. If total load at {targetHour}:00 exceeds 4.8 kW, the Rebound Peak Guard rejects the strategy.</em>
          </div>
        </div>

        {/* Results & Rebound Guard Banner */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Rebound Status Banner */}
          {simulation && (
            <div
              style={{
                padding: '16px 20px',
                borderRadius: '12px',
                backgroundColor: simulation.reboundDetected ? 'rgba(239, 68, 68, 0.14)' : 'rgba(16, 185, 129, 0.14)',
                border: `1px solid ${simulation.reboundDetected ? 'rgba(239, 68, 68, 0.4)' : 'rgba(16, 185, 129, 0.4)'}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '16px'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ fontSize: '1.8rem' }}>
                  {simulation.reboundDetected ? '❌' : '✅'}
                </div>
                <div>
                  <div style={{ fontSize: '1rem', fontWeight: 700, color: simulation.reboundDetected ? '#ef4444' : '#10b981' }}>
                    {simulation.reboundDetected
                      ? 'REBOUND PEAK DETECTED — Strategy Rejected'
                      : 'NO SIGNIFICANT REBOUND PEAK — Strategy Safe'}
                  </div>
                  <div style={{ fontSize: '0.8rem', color: '#94a3b8', marginTop: '2px' }}>
                    {simulation.reboundMessage}
                  </div>
                </div>
              </div>

              <div style={{ textAlign: 'right' }}>
                <span className={`badge ${simulation.status === 'SAFE' ? 'badge-safe' : simulation.status === 'ACCEPTABLE' ? 'badge-medium' : 'badge-high'}`}>
                  STATUS: {simulation.status}
                </span>
                <div style={{ fontSize: '0.72rem', color: '#94a3b8', marginTop: '4px' }}>
                  Rebound Risk: <strong>{simulation.reboundRiskPct}%</strong>
                </div>
              </div>
            </div>
          )}

          {/* Metric KPIs */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px' }}>
            <div className="card" style={{ padding: '14px' }}>
              <div style={{ fontSize: '0.7rem', color: '#94a3b8' }}>Original Peak</div>
              <div style={{ fontSize: '1.2rem', fontWeight: 700, color: '#f97316' }}>
                {simulation?.originalPeakKw.toFixed(2)} kW
              </div>
              <div style={{ fontSize: '0.68rem', color: '#64748b' }}>at {sourceHour}:00</div>
            </div>

            <div className="card" style={{ padding: '14px' }}>
              <div style={{ fontSize: '0.7rem', color: '#94a3b8' }}>New Shifted Peak</div>
              <div style={{ fontSize: '1.2rem', fontWeight: 700, color: simulation?.reboundDetected ? '#ef4444' : '#10b981' }}>
                {simulation?.newPeakKw.toFixed(2)} kW
              </div>
              <div style={{ fontSize: '0.68rem', color: '#64748b' }}>
                Reduction: -{simulation?.peakReductionKw.toFixed(2)} kW
              </div>
            </div>

            <div className="card" style={{ padding: '14px' }}>
              <div style={{ fontSize: '0.7rem', color: '#94a3b8' }}>Load Transferred</div>
              <div style={{ fontSize: '1.2rem', fontWeight: 700, color: '#38bdf8' }}>
                +{simulation?.loadTransferredKw.toFixed(2)} kW
              </div>
              <div style={{ fontSize: '0.68rem', color: '#64748b' }}>to {targetHour}:00</div>
            </div>

            <div className="card" style={{ padding: '14px' }}>
              <div style={{ fontSize: '0.7rem', color: '#94a3b8' }}>Safe Peak Score</div>
              <div style={{ fontSize: '1.2rem', fontWeight: 700, color: (simulation?.safePeakScore || 0) >= 75 ? '#10b981' : (simulation?.safePeakScore || 0) >= 50 ? '#f59e0b' : '#ef4444' }}>
                {simulation?.safePeakScore.toFixed(1)} / 100
              </div>
              <div style={{ fontSize: '0.68rem', color: '#64748b' }}>
                Comfort: {simulation?.comfortImpact}
              </div>
            </div>
          </div>

          {/* Simulation Comparison Chart */}
          <div className="card">
            <div className="card-header" style={{ marginBottom: '8px' }}>
              <h4 style={{ fontSize: '0.92rem', fontWeight: 600 }}>
                📊 Load Profile Overlay: Original vs Counterfactual Shifted
              </h4>
              <span className="badge badge-neutral">Rebound Threshold: 4.8 kW</span>
            </div>

            {simulation?.hourlyProfileBefore && simulation?.hourlyProfileAfter ? (
              <SimulationComparisonChart
                beforeProfile={simulation.hourlyProfileBefore}
                afterProfile={simulation.hourlyProfileAfter}
                sourceHour={simulation.sourceHour}
                targetHour={simulation.targetHour}
                originalPeakKw={simulation.originalPeakKw}
                newPeakKw={simulation.newPeakKw}
              />
            ) : (
              <div className="loading-spinner" />
            )}
          </div>
        </div>
      </div>

      {/* Safe Peak Score Mathematical Formulation */}
      <div className="card">
        <h3 className="card-title" style={{ marginBottom: '10px' }}>
          📐 Multi-Attribute Safe Peak Score Decision Formulation
        </h3>
        <p style={{ fontSize: '0.84rem', color: '#94a3b8', lineHeight: 1.6 }}>
          PeakGuard-X does not greedily maximize kW reduction. An aggressive 1.5 kW shift that causes a severe rebound peak at 9:00 PM and forces customers to turn off AC in extreme heat scores poorly. The engine ranks strategies using:
        </p>

        <div
          style={{
            background: 'rgba(0, 0, 0, 0.3)',
            padding: '14px 18px',
            borderRadius: '8px',
            margin: '12px 0',
            fontFamily: 'var(--font-mono)',
            fontSize: '0.9rem',
            color: '#38bdf8'
          }}
        >
          Safe Peak Score = 40 × PeakReduction(kW) - 35 × ReboundRisk - 15 × DiscomfortPenalty - 10 × Infeasibility
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px', fontSize: '0.78rem', color: '#94a3b8' }}>
          <div>
            <strong style={{ color: '#10b981' }}>+ Peak Reduction:</strong> Rewards shaving circuit stress at 8:00 PM.
          </div>
          <div>
            <strong style={{ color: '#ef4444' }}>- Rebound Penalty:</strong> Heavy penalty if transferred kW congests destination hour.
          </div>
          <div>
            <strong style={{ color: '#f59e0b' }}>- Discomfort Penalty:</strong> Penalizes disruption to bedtime and cooking routines.
          </div>
          <div>
            <strong style={{ color: '#8b5cf6' }}>- Infeasibility:</strong> Penalizes appliance states impossible to defer.
          </div>
        </div>
      </div>
    </div>
  );
};
