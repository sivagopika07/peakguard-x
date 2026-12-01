import React from 'react';

export interface RiskFactor {
  factorName: string;
  factorCategory: string;
  contributionPct: number;
  impactKw: number;
  explanation: string;
}

interface RiskWaterfallChartProps {
  factors: RiskFactor[];
}

export const RiskWaterfallChart: React.FC<RiskWaterfallChartProps> = ({ factors }) => {
  const totalPct = factors.reduce((sum, f) => sum + f.contributionPct, 0);

  const getCategoryColor = (category: string) => {
    switch (category.toLowerCase()) {
      case 'cooling':
      case 'hvac':
        return '#0284c7';
      case 'overlap':
      case 'concurrency':
        return '#ef4444';
      case 'mobility':
      case 'ev':
        return '#10b981';
      case 'culinary':
      case 'thermal':
        return '#f59e0b';
      case 'behavioural':
      case 'behavior':
        return '#8b5cf6';
      default:
        return '#38bdf8';
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', width: '100%' }}>
      {factors.map((factor, index) => {
        const color = getCategoryColor(factor.factorCategory);
        return (
          <div key={index} style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span
                  style={{
                    display: 'inline-block',
                    width: '10px',
                    height: '10px',
                    borderRadius: '50%',
                    backgroundColor: color
                  }}
                />
                <span style={{ fontSize: '0.86rem', fontWeight: 600, color: '#f8fafc' }}>
                  {factor.factorName}
                </span>
                <span
                  style={{
                    fontSize: '0.7rem',
                    padding: '2px 6px',
                    borderRadius: '4px',
                    backgroundColor: 'rgba(255, 255, 255, 0.06)',
                    color: '#94a3b8'
                  }}
                >
                  {factor.factorCategory}
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.9rem', fontWeight: 700, color }}>
                  +{factor.impactKw} kW
                </span>
                <span style={{ fontSize: '0.78rem', color: '#94a3b8' }}>
                  ({factor.contributionPct}%)
                </span>
              </div>
            </div>

            {/* Horizontal progress bar */}
            <div
              style={{
                width: '100%',
                height: '8px',
                backgroundColor: 'rgba(255, 255, 255, 0.06)',
                borderRadius: '4px',
                overflow: 'hidden'
              }}
            >
              <div
                style={{
                  width: `${factor.contributionPct}%`,
                  height: '100%',
                  backgroundColor: color,
                  borderRadius: '4px',
                  transition: 'width 0.4s ease'
                }}
              />
            </div>

            <div style={{ fontSize: '0.75rem', color: '#94a3b8', lineHeight: 1.4 }}>
              {factor.explanation}
            </div>
          </div>
        );
      })}

      <div
        style={{
          marginTop: '8px',
          paddingTop: '12px',
          borderTop: '1px solid rgba(148, 163, 184, 0.15)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontSize: '0.8rem',
          color: '#64748b'
        }}
      >
        <span>Statistical Attribution Sum</span>
        <span style={{ fontFamily: 'var(--font-mono)', color: '#38bdf8', fontWeight: 600 }}>
          {totalPct}% Total Peak Excess Explained
        </span>
      </div>
    </div>
  );
};
