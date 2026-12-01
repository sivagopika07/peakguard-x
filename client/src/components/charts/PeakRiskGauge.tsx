import React from 'react';

interface PeakRiskGaugeProps {
  score: number; // 0 to 100
  riskLevel?: 'LOW' | 'MEDIUM' | 'HIGH';
  size?: number;
}

export const PeakRiskGauge: React.FC<PeakRiskGaugeProps> = ({
  score = 88,
  riskLevel = 'HIGH',
  size = 220
}) => {
  const clampedScore = Math.max(0, Math.min(100, score));

  // Gauge angles: semi-circle from -180 deg to 0 deg
  const startAngle = -180;
  const endAngle = 0;
  const currentAngle = startAngle + (clampedScore / 100) * (endAngle - startAngle);

  const radius = 80;
  const cx = size / 2;
  const cy = size / 2 + 20;

  // Polar to Cartesian
  const polarToCartesian = (centerX: number, centerY: number, r: number, angleInDegrees: number) => {
    const angleInRadians = (angleInDegrees * Math.PI) / 180.0;
    return {
      x: centerX + r * Math.cos(angleInRadians),
      y: centerY + r * Math.sin(angleInRadians)
    };
  };

  const describeArc = (x: number, y: number, r: number, startAngleDeg: number, endAngleDeg: number) => {
    const start = polarToCartesian(x, y, r, startAngleDeg);
    const end = polarToCartesian(x, y, r, endAngleDeg);
    return `M ${start.x} ${start.y} A ${r} ${r} 0 0 1 ${end.x} ${end.y}`;
  };

  const safeArc = describeArc(cx, cy, radius, -180, -108); // 0 - 40%
  const mediumArc = describeArc(cx, cy, radius, -108, -54); // 40 - 70%
  const highArc = describeArc(cx, cy, radius, -54, 0); // 70 - 100%

  // Needle tip
  const needleTip = polarToCartesian(cx, cy, radius - 12, currentAngle);

  let badgeClass = 'badge-safe';
  let colorHex = '#10b981';
  if (clampedScore >= 71 || riskLevel === 'HIGH') {
    badgeClass = 'badge-high';
    colorHex = '#ef4444';
  } else if (clampedScore >= 41 || riskLevel === 'MEDIUM') {
    badgeClass = 'badge-medium';
    colorHex = '#f59e0b';
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative' }}>
      <svg width={size} height={size * 0.65} viewBox={`0 0 ${size} ${size * 0.65}`}>
        <defs>
          <filter id="gaugeShadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="2" stdDeviation="4" floodOpacity="0.4" />
          </filter>
        </defs>

        {/* Outer track background */}
        <path
          d={describeArc(cx, cy, radius, -180, 0)}
          fill="none"
          stroke="rgba(255, 255, 255, 0.05)"
          strokeWidth="14"
          strokeLinecap="round"
        />

        {/* Low / Safe Zone (0 - 40%) */}
        <path
          d={safeArc}
          fill="none"
          stroke="#10b981"
          strokeWidth="12"
          strokeLinecap="round"
          opacity="0.85"
        />

        {/* Medium Zone (40 - 70%) */}
        <path
          d={mediumArc}
          fill="none"
          stroke="#f59e0b"
          strokeWidth="12"
          opacity="0.85"
        />

        {/* High / Danger Zone (70 - 100%) */}
        <path
          d={highArc}
          fill="none"
          stroke="#ef4444"
          strokeWidth="12"
          strokeLinecap="round"
          opacity="0.9"
        />

        {/* Needle */}
        <line
          x1={cx}
          y1={cy}
          x2={needleTip.x}
          y2={needleTip.y}
          stroke="#ffffff"
          strokeWidth="3.5"
          strokeLinecap="round"
          filter="url(#gaugeShadow)"
        />

        {/* Center Pivot Pivot */}
        <circle cx={cx} cy={cy} r="7" fill="#ffffff" />
        <circle cx={cx} cy={cy} r="3.5" fill={colorHex} />

        {/* Scale labels */}
        <text x={cx - radius - 6} y={cy + 16} fill="#64748b" fontSize="10" fontWeight="600" textAnchor="middle">0%</text>
        <text x={cx} y={cy - radius - 10} fill="#64748b" fontSize="10" fontWeight="600" textAnchor="middle">50%</text>
        <text x={cx + radius + 6} y={cy + 16} fill="#64748b" fontSize="10" fontWeight="600" textAnchor="middle">100%</text>
      </svg>

      {/* Score Readout Below Needle */}
      <div style={{ marginTop: '-15px', textAlign: 'center' }}>
        <div style={{ fontFamily: 'var(--font-heading)', fontSize: '2.1rem', fontWeight: 700, color: colorHex, lineHeight: 1 }}>
          {clampedScore}%
        </div>
        <div style={{ marginTop: '4px' }}>
          <span className={`badge ${badgeClass}`}>
            {riskLevel} RISK
          </span>
        </div>
      </div>
    </div>
  );
};
