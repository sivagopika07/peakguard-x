import React from 'react';
import type { CustomerProfile } from '../../types';

interface AvoidableLoadViewProps {
  customer: CustomerProfile;
}

export const AvoidableLoadView: React.FC<AvoidableLoadViewProps> = ({ customer }) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header */}
      <div className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">⚖️ Avoidable vs Flexible vs Inelastic Base Load Separation</h3>
            <div className="card-subtitle">
              Appliance proxy disaggregation for {customer.customer_name} ({customer.customer_id})
            </div>
          </div>
          <span className="badge badge-safe">Non-Invasive Disaggregation</span>
        </div>

        {/* Fundamental Principle Banner */}
        <div
          style={{
            background: 'linear-gradient(90deg, rgba(2, 132, 199, 0.1) 0%, rgba(16, 185, 129, 0.1) 100%)',
            border: '1px solid rgba(56, 189, 248, 0.3)',
            borderRadius: '12px',
            padding: '20px',
            display: 'flex',
            alignItems: 'center',
            gap: '16px',
            marginTop: '12px'
          }}
        >
          <div style={{ fontSize: '2rem' }}>💡</div>
          <div>
            <div style={{ fontSize: '1rem', fontWeight: 700, color: '#38bdf8' }}>
              Safety Principle: Essential Demand Must Never Be Shifted Blindly
            </div>
            <p style={{ fontSize: '0.82rem', color: '#94a3b8', marginTop: '4px', lineHeight: 1.5 }}>
              Aggressive automated demand response systems that attempt to curtail baseload inevitably cause extreme customer discomfort and high opt-out rates. PeakGuard-X strictly isolates essential baseload (minimum continuous load required for human habitability) from deferrable elastic loads.
            </p>
          </div>
        </div>
      </div>

      {/* 3-Way Load Classification Columns */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
        {/* Column 1: Inelastic Base Load */}
        <div className="card" style={{ borderTop: '4px solid #64748b' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#f8fafc' }}>
              🔒 Inelastic Baseload
            </h3>
            <span className="badge badge-neutral">Do Not Shift</span>
          </div>

          <div style={{ fontSize: '1.8rem', fontWeight: 700, color: '#94a3b8', marginBottom: '8px' }}>
            1.80 <span style={{ fontSize: '0.9rem' }}>kW</span>
          </div>
          <p style={{ fontSize: '0.78rem', color: '#64748b', marginBottom: '16px' }}>
            Continuous baseline power floor. Attempting to shift this causes immediate habitability violation.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {[
              { name: 'Refrigeration Cycle', power: '0.25 kW', note: 'Food preservation safety' },
              { name: 'Essential Home Lighting', power: '0.35 kW', note: 'Occupied room illumination' },
              { name: 'Home Network & Telephony', power: '0.10 kW', note: 'WiFi router & connectivity' },
              { name: 'Standby / Vampire Electronics', power: '0.30 kW', note: 'TV standby, microwave clock, chargers' },
              { name: 'Ventilation / Air Quality', power: '0.80 kW', note: 'Fresh air circulation fans' }
            ].map((app, i) => (
              <div
                key={i}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '8px 10px',
                  background: 'rgba(255, 255, 255, 0.02)',
                  borderRadius: '6px',
                  fontSize: '0.8rem'
                }}
              >
                <div>
                  <div style={{ fontWeight: 600, color: '#f8fafc' }}>{app.name}</div>
                  <div style={{ fontSize: '0.72rem', color: '#64748b' }}>{app.note}</div>
                </div>
                <div style={{ fontFamily: 'var(--font-mono)', color: '#94a3b8', fontWeight: 600 }}>
                  {app.power}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Column 2: Flexible Deferrable Load */}
        <div className="card" style={{ borderTop: '4px solid #10b981' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#10b981' }}>
              🔄 Flexible Shiftable Load
            </h3>
            <span className="badge badge-safe">Safely Shiftable</span>
          </div>

          <div style={{ fontSize: '1.8rem', fontWeight: 700, color: '#10b981', marginBottom: '8px' }}>
            1.90 <span style={{ fontSize: '0.9rem' }}>kW</span>
          </div>
          <p style={{ fontSize: '0.78rem', color: '#64748b', marginBottom: '16px' }}>
            High-energy appliances with thermal or temporal inertia. Ideal for moving into off-peak valley hours.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {[
              { name: 'EV Charger Ramp Rate', power: '1.20 kW', note: 'Delay start to 9:30 PM (Battery buffer)' },
              { name: 'Washing Machine / Dryer', power: '0.50 kW', note: 'Scheduled overnight wash cycle' },
              { name: 'Dishwasher Delay', power: '0.40 kW', note: 'Run post-dinner after 10:00 PM' },
              { name: 'HVAC Thermal Pre-cooling', power: '0.60 kW', note: 'Cool 1°C lower prior to 6:00 PM peak' },
              { name: 'Storage Water Heater', power: '0.80 kW', note: 'Thermal insulation holds heat 4+ hours' }
            ].map((app, i) => (
              <div
                key={i}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '8px 10px',
                  background: 'rgba(16, 185, 129, 0.04)',
                  borderRadius: '6px',
                  fontSize: '0.8rem'
                }}
              >
                <div>
                  <div style={{ fontWeight: 600, color: '#f8fafc' }}>{app.name}</div>
                  <div style={{ fontSize: '0.72rem', color: '#10b981' }}>{app.note}</div>
                </div>
                <div style={{ fontFamily: 'var(--font-mono)', color: '#10b981', fontWeight: 600 }}>
                  {app.power}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Column 3: Avoidable Concurrency Peak */}
        <div className="card" style={{ borderTop: '4px solid #ef4444' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#ef4444' }}>
              ⚠️ Avoidable Concurrency
            </h3>
            <span className="badge badge-high">Stagger Schedule</span>
          </div>

          <div style={{ fontSize: '1.8rem', fontWeight: 700, color: '#ef4444', marginBottom: '8px' }}>
            1.70 <span style={{ fontSize: '0.9rem' }}>kW</span>
          </div>
          <p style={{ fontSize: '0.78rem', color: '#64748b', marginBottom: '16px' }}>
            Avoidable coincidence created by simultaneous operation of multiple heavy devices at 8:00 PM.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {[
              { name: 'AC Max + EV Concurrent', power: '1.40 kW', note: 'Staggering eliminates coincident surge' },
              { name: 'Microwave + Induction Hob', power: '0.80 kW', note: 'Simultaneous cooking pulse' },
              { name: 'Ironing + Water Heater', power: '0.60 kW', note: 'High resistance heating overlap' },
              { name: 'Pool Pump / Sump Pump', power: '0.75 kW', note: 'Can run during 2:00 AM – 5:00 AM lull' }
            ].map((app, i) => (
              <div
                key={i}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '8px 10px',
                  background: 'rgba(239, 68, 68, 0.04)',
                  borderRadius: '6px',
                  fontSize: '0.8rem'
                }}
              >
                <div>
                  <div style={{ fontWeight: 600, color: '#f8fafc' }}>{app.name}</div>
                  <div style={{ fontSize: '0.72rem', color: '#ef4444' }}>{app.note}</div>
                </div>
                <div style={{ fontFamily: 'var(--font-mono)', color: '#ef4444', fontWeight: 600 }}>
                  {app.power}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
