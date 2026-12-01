import React, { useState } from 'react';

interface HourlyPoint {
  hour: number;
  hourLabel: string;
  powerKw: number;
  baselineKw?: number;
  flexibleKw?: number;
  predictedKw?: number;
}

interface HourlyConsumptionChartProps {
  data: HourlyPoint[];
  showPredicted?: boolean;
  highlightPeakHour?: number;
}

export const HourlyConsumptionChart: React.FC<HourlyConsumptionChartProps> = ({
  data,
  showPredicted = false,
  highlightPeakHour = 20
}) => {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  if (!data || data.length === 0) {
    return <div className="empty-state">No hourly data available</div>;
  }

  const width = 800;
  const height = 280;
  const padding = { top: 20, right: 30, bottom: 40, left: 50 };
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;

  const maxKw = 6.0;
  const minKw = 0;

  const getX = (index: number) => padding.left + (index / (data.length - 1)) * chartWidth;
  const getY = (val: number) => padding.top + chartHeight - ((val - minKw) / (maxKw - minKw)) * chartHeight;

  // Generate path for power curve
  const points = data.map((d, i) => `${getX(i)},${getY(d.powerKw)}`).join(' ');
  const areaPath = `M ${getX(0)},${getY(0)} ` + data.map((d, i) => `L ${getX(i)},${getY(d.powerKw)}`).join(' ') + ` L ${getX(data.length - 1)},${getY(0)} Z`;

  // Generate baseline path if available
  const baselinePoints = data.map((d, i) => `${getX(i)},${getY(d.baselineKw || Math.min(d.powerKw, 1.8))}`).join(' ');

  // Predicted curve path if shown
  const predictedPoints = data.map((d, i) => `${getX(i)},${getY(d.predictedKw || d.powerKw)}`).join(' ');

  return (
    <div style={{ position: 'relative', width: '100%' }}>
      <svg viewBox={`0 0 ${width} ${height}`} style={{ width: '100%', height: 'auto', overflow: 'visible' }}>
        <defs>
          <linearGradient id="powerGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#0284c7" stopOpacity="0.02" />
          </linearGradient>
          <linearGradient id="baselineGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#64748b" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#64748b" stopOpacity="0.0" />
          </linearGradient>
        </defs>

        {/* Horizontal grid lines */}
        {[0, 1.5, 3.0, 4.5, 6.0].map((level) => {
          const y = getY(level);
          return (
            <g key={level}>
              <line
                x1={padding.left}
                y1={y}
                x2={width - padding.right}
                y2={y}
                stroke="rgba(148, 163, 184, 0.15)"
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

        {/* Feeder threshold warning line */}
        <line
          x1={padding.left}
          y1={getY(5.0)}
          x2={width - padding.right}
          y2={getY(5.0)}
          stroke="rgba(239, 68, 68, 0.4)"
          strokeWidth="1.5"
          strokeDasharray="6 3"
        />
        <text
          x={width - padding.right}
          y={getY(5.0) - 6}
          fill="#ef4444"
          fontSize="10"
          textAnchor="end"
          fontWeight="600"
        >
          Feeder Peak Limit (5.0 kW)
        </text>

        {/* Shaded Area */}
        <path d={areaPath} fill="url(#powerGradient)" />

        {/* Baseline Line */}
        <polyline
          fill="none"
          stroke="#64748b"
          strokeWidth="1.5"
          strokeDasharray="4 2"
          points={baselinePoints}
        />

        {/* Predicted Line if active */}
        {showPredicted && (
          <polyline
            fill="none"
            stroke="#a855f7"
            strokeWidth="2"
            strokeDasharray="5 3"
            points={predictedPoints}
          />
        )}

        {/* Main Actual Power Line */}
        <polyline
          fill="none"
          stroke="#38bdf8"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={points}
        />

        {/* Data points & X labels */}
        {data.map((d, i) => {
          const x = getX(i);
          const y = getY(d.powerKw);
          const isPeak = d.hour === highlightPeakHour;
          const isSelected = hoveredIndex === i;

          return (
            <g key={d.hour}>
              {/* X axis labels every 3 hours */}
              {i % 3 === 0 && (
                <text
                  x={x}
                  y={height - 12}
                  fill="#94a3b8"
                  fontSize="11"
                  textAnchor="middle"
                  fontFamily="var(--font-sans)"
                >
                  {d.hourLabel}
                </text>
              )}

              {/* Peak Marker */}
              {isPeak && (
                <g>
                  <circle cx={x} cy={y} r="8" fill="rgba(239, 68, 68, 0.25)" />
                  <circle cx={x} cy={y} r="4.5" fill="#ef4444" stroke="#ffffff" strokeWidth="1.5" />
                  <rect
                    x={x - 38}
                    y={y - 28}
                    width="76"
                    height="18"
                    rx="4"
                    fill="#ef4444"
                  />
                  <text
                    x={x}
                    y={y - 16}
                    fill="#ffffff"
                    fontSize="10"
                    fontWeight="700"
                    textAnchor="middle"
                  >
                    PEAK {d.powerKw} kW
                  </text>
                </g>
              )}

              {/* Normal Point hover detector */}
              <circle
                cx={x}
                cy={y}
                r={isSelected ? 6 : 3}
                fill={isSelected ? '#ffffff' : '#38bdf8'}
                stroke="#0f172a"
                strokeWidth={isSelected ? 2 : 1}
                style={{ cursor: 'pointer', transition: 'r 0.15s ease' }}
                onMouseEnter={() => setHoveredIndex(i)}
                onMouseLeave={() => setHoveredIndex(null)}
              />

              {/* Invisible wide hit area */}
              <rect
                x={x - chartWidth / (data.length * 2)}
                y={padding.top}
                width={chartWidth / data.length}
                height={chartHeight}
                fill="transparent"
                style={{ cursor: 'pointer' }}
                onMouseEnter={() => setHoveredIndex(i)}
                onMouseLeave={() => setHoveredIndex(null)}
              />
            </g>
          );
        })}
      </svg>

      {/* Floating Hover Tooltip */}
      {hoveredIndex !== null && data[hoveredIndex] && (
        <div
          style={{
            position: 'absolute',
            left: `${(hoveredIndex / (data.length - 1)) * 90 + 5}%`,
            top: '15px',
            transform: 'translateX(-50%)',
            background: 'rgba(15, 23, 42, 0.95)',
            border: '1px solid rgba(56, 189, 248, 0.4)',
            borderRadius: '8px',
            padding: '8px 12px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.5)',
            pointerEvents: 'none',
            zIndex: 10,
            fontSize: '0.8rem'
          }}
        >
          <div style={{ fontWeight: 600, color: '#f8fafc', marginBottom: '2px' }}>
            {data[hoveredIndex].hourLabel} ({data[hoveredIndex].hour}:00)
          </div>
          <div style={{ color: '#38bdf8' }}>
            Power Demand: <strong>{data[hoveredIndex].powerKw} kW</strong>
          </div>
          {data[hoveredIndex].baselineKw && (
            <div style={{ color: '#94a3b8', fontSize: '0.75rem' }}>
              Base Load: {data[hoveredIndex].baselineKw} kW | Flexible:{' '}
              {data[hoveredIndex].flexibleKw || 0} kW
            </div>
          )}
        </div>
      )}
    </div>
  );
};
