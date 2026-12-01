import React from 'react';

interface RadarScores {
  peakTendencyScore: number;
  flexibilityScore: number;
  eveningIntensityScore: number;
  stabilityScore: number;
  reboundToleranceScore: number;
  comfortToleranceScore: number;
}

interface FlexibilityRadarChartProps {
  scores: RadarScores;
  size?: number;
}

export const FlexibilityRadarChart: React.FC<FlexibilityRadarChartProps> = ({
  scores = {
    peakTendencyScore: 82,
    flexibilityScore: 74,
    eveningIntensityScore: 88,
    stabilityScore: 68,
    reboundToleranceScore: 45,
    comfortToleranceScore: 60
  },
  size = 320
}) => {
  const axes = [
    { key: 'peakTendencyScore', label: 'Peak Tendency' },
    { key: 'flexibilityScore', label: 'Load Flexibility' },
    { key: 'eveningIntensityScore', label: 'Evening Surge' },
    { key: 'stabilityScore', label: 'Usage Stability' },
    { key: 'reboundToleranceScore', label: 'Rebound Buffer' },
    { key: 'comfortToleranceScore', label: 'Comfort Room' }
  ];

  const cx = size / 2;
  const cy = size / 2;
  const radius = size * 0.38;
  const totalAxes = axes.length;

  const getCoordinates = (index: number, value: number, maxVal = 100) => {
    const angle = (Math.PI * 2 / totalAxes) * index - Math.PI / 2;
    const r = (value / maxVal) * radius;
    return {
      x: cx + r * Math.cos(angle),
      y: cy + r * Math.sin(angle)
    };
  };

  // Concentric polygons for grid rings (20%, 40%, 60%, 80%, 100%)
  const gridRings = [0.2, 0.4, 0.6, 0.8, 1.0];

  // Data polygon points
  const dataPoints = axes.map((axis, i) => {
    const val = scores[axis.key as keyof RadarScores] || 50;
    const { x, y } = getCoordinates(i, val);
    return `${x},${y}`;
  }).join(' ');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative' }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ overflow: 'visible' }}>
        <defs>
          <linearGradient id="radarGradient" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.15" />
          </linearGradient>
        </defs>

        {/* Concentric rings */}
        {gridRings.map((factor, rIdx) => {
          const ringPoints = axes.map((_, i) => {
            const { x, y } = getCoordinates(i, factor * 100);
            return `${x},${y}`;
          }).join(' ');

          return (
            <polygon
              key={rIdx}
              points={ringPoints}
              fill="none"
              stroke="rgba(148, 163, 184, 0.15)"
              strokeWidth="1"
              strokeDasharray={factor === 1.0 ? 'none' : '3 3'}
            />
          );
        })}

        {/* Radial spoke lines */}
        {axes.map((axis, i) => {
          const { x, y } = getCoordinates(i, 100);
          const labelCoord = getCoordinates(i, 120);

          return (
            <g key={axis.key}>
              <line
                x1={cx}
                y1={cy}
                x2={x}
                y2={y}
                stroke="rgba(148, 163, 184, 0.2)"
                strokeWidth="1"
              />
              <text
                x={labelCoord.x}
                y={labelCoord.y}
                fill="#94a3b8"
                fontSize="11"
                fontWeight="500"
                textAnchor="middle"
                dominantBaseline="central"
                fontFamily="var(--font-sans)"
              >
                {axis.label}
              </text>
            </g>
          );
        })}

        {/* Data area */}
        <polygon
          points={dataPoints}
          fill="url(#radarGradient)"
          stroke="#38bdf8"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />

        {/* Data points */}
        {axes.map((axis, i) => {
          const val = scores[axis.key as keyof RadarScores] || 50;
          const { x, y } = getCoordinates(i, val);

          return (
            <g key={axis.key}>
              <circle
                cx={x}
                cy={y}
                r="4.5"
                fill="#38bdf8"
                stroke="#0f172a"
                strokeWidth="2"
              />
              <text
                x={x}
                y={y - 8}
                fill="#f8fafc"
                fontSize="10"
                fontWeight="700"
                textAnchor="middle"
                fontFamily="var(--font-mono)"
              >
                {val}%
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};
