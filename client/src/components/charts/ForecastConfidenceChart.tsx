import React, { useState } from 'react';
import type { ForecastPoint } from '../../types';

interface ForecastConfidenceChartProps {
  points: ForecastPoint[];
}

export const ForecastConfidenceChart: React.FC<ForecastConfidenceChartProps> = ({ points }) => {
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);

  if (!points || points.length === 0) {
    return <div className="empty-state">No forecast points available</div>;
  }

  const width = 800;
  const height = 280;
  const padding = { top: 20, right: 30, bottom: 40, left: 50 };
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;

  const maxKw = 6.5;
  const minKw = 0;

  const getX = (index: number) => padding.left + (index / (points.length - 1)) * chartWidth;
  const getY = (val: number) => padding.top + chartHeight - ((val - minKw) / (maxKw - minKw)) * chartHeight;

  // Confidence band polygon: upper forward, lower backward
  const upperPoints = points.map((p, i) => `${getX(i)},${getY(p.upperBoundKw)}`);
  const lowerPointsRev = points.slice().reverse().map((p, i) => {
    const originalIdx = points.length - 1 - i;
    return `${getX(originalIdx)},${getY(p.lowerBoundKw)}`;
  });
  const confidencePolygon = [...upperPoints, ...lowerPointsRev].join(' ');

  // Predicted line
  const predictedPoints = points.map((p, i) => `${getX(i)},${getY(p.predictedPowerKw)}`).join(' ');

  // Baseline line
  const baselinePoints = points.map((p, i) => `${getX(i)},${getY(p.baselineKw)}`).join(' ');

  return (
    <div style={{ position: 'relative', width: '100%' }}>
      <svg viewBox={`0 0 ${width} ${height}`} style={{ width: '100%', height: 'auto', overflow: 'visible' }}>
        <defs>
          <linearGradient id="confidenceGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.04" />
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

        {/* Feeder threshold limit */}
        <line
          x1={padding.left}
          y1={getY(5.0)}
          x2={width - padding.right}
          y2={getY(5.0)}
          stroke="rgba(239, 68, 68, 0.4)"
          strokeWidth="1.5"
          strokeDasharray="5 3"
        />

        {/* 95% Confidence Interval Band */}
        <polygon points={confidencePolygon} fill="url(#confidenceGradient)" />

        {/* Upper bound dashed */}
        <polyline
          fill="none"
          stroke="rgba(56, 189, 248, 0.4)"
          strokeWidth="1"
          strokeDasharray="3 3"
          points={upperPoints.join(' ')}
        />

        {/* Lower bound dashed */}
        <polyline
          fill="none"
          stroke="rgba(56, 189, 248, 0.4)"
          strokeWidth="1"
          strokeDasharray="3 3"
          points={points.map((p, i) => `${getX(i)},${getY(p.lowerBoundKw)}`).join(' ')}
        />

        {/* Baseline Line */}
        <polyline
          fill="none"
          stroke="#64748b"
          strokeWidth="1.5"
          strokeDasharray="4 2"
          points={baselinePoints}
        />

        {/* Predicted Main Line */}
        <polyline
          fill="none"
          stroke="#0284c7"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={predictedPoints}
        />

        {/* Data points & X labels */}
        {points.map((p, i) => {
          const x = getX(i);
          const y = getY(p.predictedPowerKw);
          const isSelected = hoverIndex === i;

          return (
            <g key={p.hour}>
              {i % 3 === 0 && (
                <text
                  x={x}
                  y={height - 12}
                  fill="#94a3b8"
                  fontSize="11"
                  textAnchor="middle"
                  fontFamily="var(--font-sans)"
                >
                  {p.timeLabel}
                </text>
              )}

              {p.isPeak && (
                <g>
                  <circle cx={x} cy={y} r="5" fill="#ef4444" stroke="#ffffff" strokeWidth="1.5" />
                  <rect
                    x={x - 40}
                    y={y - 28}
                    width="80"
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
                    PREDICTED {p.predictedPowerKw} kW
                  </text>
                </g>
              )}

              {/* Normal point */}
              <circle
                cx={x}
                cy={y}
                r={isSelected ? 6 : 3}
                fill={isSelected ? '#ffffff' : '#0284c7'}
                stroke="#0f172a"
                strokeWidth={isSelected ? 2 : 1}
              />

              {/* Hit target */}
              <rect
                x={x - chartWidth / (points.length * 2)}
                y={padding.top}
                width={chartWidth / points.length}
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

      {/* Tooltip */}
      {hoverIndex !== null && points[hoverIndex] && (
        <div
          style={{
            position: 'absolute',
            left: `${(hoverIndex / (points.length - 1)) * 90 + 5}%`,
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
            {points[hoverIndex].timeLabel} (Confidence: {points[hoverIndex].confidenceScore}%)
          </div>
          <div style={{ color: '#38bdf8' }}>
            Predicted Load: <strong>{points[hoverIndex].predictedPowerKw} kW</strong>
          </div>
          <div style={{ color: '#94a3b8', fontSize: '0.74rem' }}>
            95% CI Range: [{points[hoverIndex].lowerBoundKw} kW – {points[hoverIndex].upperBoundKw} kW]
          </div>
        </div>
      )}
    </div>
  );
};
