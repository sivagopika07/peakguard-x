import React, { useState } from 'react';

interface SimulationComparisonChartProps {
  beforeProfile: number[];
  afterProfile: number[];
  sourceHour: number;
  targetHour: number;
  reboundThreshold?: number;
  originalPeakKw: number;
  newPeakKw: number;
}

export const SimulationComparisonChart: React.FC<SimulationComparisonChartProps> = ({
  beforeProfile,
  afterProfile,
  sourceHour,
  targetHour,
  reboundThreshold = 4.8,
  originalPeakKw,
  newPeakKw
}) => {
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);

  if (!beforeProfile || !afterProfile || beforeProfile.length === 0) {
    return <div className="empty-state">No simulation profile available</div>;
  }

  const width = 800;
  const height = 280;
  const padding = { top: 24, right: 30, bottom: 40, left: 50 };
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;

  const maxKw = Math.max(6.0, ...beforeProfile, ...afterProfile) + 0.5;
  const minKw = 0;

  const getX = (index: number) => padding.left + (index / (beforeProfile.length - 1)) * chartWidth;
  const getY = (val: number) => padding.top + chartHeight - ((val - minKw) / (maxKw - minKw)) * chartHeight;

  const beforePoints = beforeProfile.map((val, i) => `${getX(i)},${getY(val)}`).join(' ');
  const afterPoints = afterProfile.map((val, i) => `${getX(i)},${getY(val)}`).join(' ');

  const afterArea =
    `M ${getX(0)},${getY(0)} ` +
    afterProfile.map((val, i) => `L ${getX(i)},${getY(val)}`).join(' ') +
    ` L ${getX(afterProfile.length - 1)},${getY(0)} Z`;

  return (
    <div style={{ position: 'relative', width: '100%' }}>
      <svg viewBox={`0 0 ${width} ${height}`} style={{ width: '100%', height: 'auto', overflow: 'visible' }}>
        <defs>
          <linearGradient id="afterGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#10b981" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
          </linearGradient>
        </defs>

        {/* Grid lines */}
        {[0, 1.5, 3.0, 4.5, 6.0].map((level) => {
          const y = getY(level);
          return (
            <g key={level}>
              <line
                x1={padding.left}
                y1={y}
                x2={width - padding.right}
                y2={y}
                stroke="rgba(148, 163, 184, 0.12)"
                strokeDasharray={level === 0 ? 'none' : '4 4'}
              />
              <text
                x={padding.left - 10}
                y={y + 4}
                fill="#64748b"
                fontSize="11"
                textAnchor="end"
                fontFamily="var(--font-mono)"
              >
                {level.toFixed(1)} kW
              </text>
            </g>
          );
        })}

        {/* Rebound Peak Limit Line */}
        <line
          x1={padding.left}
          y1={getY(reboundThreshold)}
          x2={width - padding.right}
          y2={getY(reboundThreshold)}
          stroke="#f59e0b"
          strokeWidth="1.5"
          strokeDasharray="5 3"
        />
        <text
          x={width - padding.right}
          y={getY(reboundThreshold) - 6}
          fill="#f59e0b"
          fontSize="10"
          fontWeight="600"
          textAnchor="end"
        >
          Rebound Threshold ({reboundThreshold} kW)
        </text>

        {/* After Shaded Area */}
        <path d={afterArea} fill="url(#afterGradient)" />

        {/* Before Line (Dashed Orange/Red) */}
        <polyline
          fill="none"
          stroke="#f97316"
          strokeWidth="2"
          strokeDasharray="5 4"
          points={beforePoints}
        />

        {/* After Line (Solid Emerald Green) */}
        <polyline
          fill="none"
          stroke="#10b981"
          strokeWidth="2.5"
          strokeLinecap="round"
          points={afterPoints}
        />

        {/* Source Hour Marker */}
        {sourceHour >= 0 && sourceHour < beforeProfile.length && (
          <g>
            <circle
              cx={getX(sourceHour)}
              cy={getY(beforeProfile[sourceHour])}
              r="6"
              fill="#ef4444"
              stroke="#ffffff"
              strokeWidth="1.5"
            />
            <rect
              x={getX(sourceHour) - 45}
              y={getY(beforeProfile[sourceHour]) - 30}
              width="90"
              height="18"
              rx="4"
              fill="rgba(239, 68, 68, 0.9)"
            />
            <text
              x={getX(sourceHour)}
              y={getY(beforeProfile[sourceHour]) - 18}
              fill="#ffffff"
              fontSize="10"
              fontWeight="700"
              textAnchor="middle"
            >
              Peak: {beforeProfile[sourceHour]} kW
            </text>
          </g>
        )}

        {/* Target Destination Hour Marker */}
        {targetHour >= 0 && targetHour < afterProfile.length && (
          <g>
            <circle
              cx={getX(targetHour)}
              cy={getY(afterProfile[targetHour])}
              r="6"
              fill={afterProfile[targetHour] > reboundThreshold ? '#ef4444' : '#10b981'}
              stroke="#ffffff"
              strokeWidth="1.5"
            />
            <rect
              x={getX(targetHour) - 45}
              y={getY(afterProfile[targetHour]) - 30}
              width="90"
              height="18"
              rx="4"
              fill={afterProfile[targetHour] > reboundThreshold ? '#ef4444' : '#10b981'}
            />
            <text
              x={getX(targetHour)}
              y={getY(afterProfile[targetHour]) - 18}
              fill="#ffffff"
              fontSize="10"
              fontWeight="700"
              textAnchor="middle"
            >
              Shift: {afterProfile[targetHour]} kW
            </text>
          </g>
        )}

        {/* X Axis labels */}
        {beforeProfile.map((_, i) => {
          const x = getX(i);
          return (
            <g key={i}>
              {i % 3 === 0 && (
                <text
                  x={x}
                  y={height - 12}
                  fill="#94a3b8"
                  fontSize="11"
                  textAnchor="middle"
                  fontFamily="var(--font-sans)"
                >
                  {i === 0 ? '12 AM' : i === 12 ? '12 PM' : i > 12 ? `${i - 12} PM` : `${i} AM`}
                </text>
              )}
              {/* Hit area */}
              <rect
                x={x - chartWidth / (beforeProfile.length * 2)}
                y={padding.top}
                width={chartWidth / beforeProfile.length}
                height={chartHeight}
                fill="transparent"
                style={{ cursor: 'pointer' }}
                onMouseEnter={() => setHoverIndex(i)}
                onMouseLeave={() => setHoverIndex(null)}
              />
            </g>
          );
        })}
      </svg>

      {/* Floating Hover Info */}
      {hoverIndex !== null && (
        <div
          style={{
            position: 'absolute',
            left: `${(hoverIndex / (beforeProfile.length - 1)) * 90 + 5}%`,
            top: '12px',
            transform: 'translateX(-50%)',
            background: 'rgba(15, 23, 42, 0.95)',
            border: '1px solid rgba(16, 185, 129, 0.4)',
            borderRadius: '8px',
            padding: '8px 12px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.5)',
            pointerEvents: 'none',
            zIndex: 10,
            fontSize: '0.8rem'
          }}
        >
          <div style={{ fontWeight: 600, color: '#f8fafc', marginBottom: '2px' }}>
            Hour {hoverIndex}:00
          </div>
          <div style={{ color: '#f97316' }}>
            Original Demand: <strong>{beforeProfile[hoverIndex]?.toFixed(2)} kW</strong>
          </div>
          <div style={{ color: '#10b981' }}>
            Shifted Demand: <strong>{afterProfile[hoverIndex]?.toFixed(2)} kW</strong>
          </div>
          <div style={{ color: '#94a3b8', fontSize: '0.72rem' }}>
            Delta: {((afterProfile[hoverIndex] || 0) - (beforeProfile[hoverIndex] || 0)).toFixed(2)} kW
          </div>
        </div>
      )}

      {/* Legend */}
      <div style={{ display: 'flex', gap: '20px', justifyContent: 'center', marginTop: '8px', fontSize: '0.82rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span style={{ display: 'inline-block', width: '16px', height: '3px', backgroundColor: '#f97316', borderTop: '1px dashed #f97316' }} />
          <span style={{ color: '#94a3b8' }}>Original Profile ({originalPeakKw.toFixed(1)} kW)</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span style={{ display: 'inline-block', width: '16px', height: '3px', backgroundColor: '#10b981' }} />
          <span style={{ color: '#94a3b8' }}>Counterfactual Shifted Profile ({newPeakKw.toFixed(1)} kW)</span>
        </div>
      </div>
    </div>
  );
};
