// components/LineGraph.jsx

export default function LineGraph({ data = [], color, label }) {
  const W = 340, H = 140, PL = 38, PR = 12, PT = 16, PB = 34;
  const gW = W - PL - PR;
  const gH = H - PT - PB;
  const n = data.length;

  if (n < 2) {
    return (
      <div style={{ color: "#B8966A", fontSize: 12, textAlign: "center", padding: 24 }}>
        Add tasks to see your data 🐾
      </div>
    );
  }

  const pts = data.map((d, i) => ({
    x: PL + (i / (n - 1)) * gW,
    y: PT + gH - (Math.min(d.value, 100) / 100) * gH,
    v: d.value,
    label: d.label,
  }));

  const pathD = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
  const areaD = `${pathD} L${pts[n - 1].x},${PT + gH} L${pts[0].x},${PT + gH} Z`;

  const grids = [0, 25, 50, 75, 100];
  const step = Math.max(1, Math.floor(n / 6));
  const xIdxs = [];
  for (let i = 0; i < n; i += step) xIdxs.push(i);
  if (xIdxs[xIdxs.length - 1] !== n - 1) xIdxs.push(n - 1);

  const uid = `grad_${label}`;

  return (
    <svg width="100%" viewBox={`0 0 ${W} ${H}`} style={{ display: "block" }}>
      <defs>
        <linearGradient id={uid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%"   stopColor={color} stopOpacity="0.30" />
          <stop offset="100%" stopColor={color} stopOpacity="0.02" />
        </linearGradient>
      </defs>
      {/* Grid lines */}
      {grids.map((f) => {
        const y = PT + gH - (f / 100) * gH;
        return (
          <g key={f}>
            <line x1={PL} y1={y} x2={W - PR} y2={y} stroke="#E8D5B0" strokeWidth="1" strokeDasharray="4,3" />
            <text x={PL - 4} y={y + 4} fontSize="9" fill="#B8966A" textAnchor="end">{f}%</text>
          </g>
        );
      })}
      {/* Area fill */}
      <path d={areaD} fill={`url(#${uid})`} />
      {/* Line */}
      <path d={pathD} fill="none" stroke={color} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
      {/* Dots + labels */}
      {pts.map((p, i) => (
        <g key={i}>
          <circle cx={p.x} cy={p.y} r={4} fill={color} stroke="#FDF6EC" strokeWidth="2" />
          {xIdxs.includes(i) && (
            <text x={p.x} y={H - 4} fontSize="8" fill="#B8966A" textAnchor="middle">{p.label}</text>
          )}
        </g>
      ))}
    </svg>
  );
}
