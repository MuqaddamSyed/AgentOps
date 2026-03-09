import { useState, useEffect } from "react";
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, ReferenceLine } from "recharts";
import { FLYWHEEL_SNAPSHOTS } from "../data/flywheelSnapshots.js";
import { FLYWHEEL } from "../vera/veraConfig.js";

export default function FlywheelViz() {
  const [snapIdx, setSnapIdx] = useState(0);
  const [animating, setAnimating] = useState(false);

  // Auto-advance through snapshots
  useEffect(() => {
    const t = setInterval(() => {
      setSnapIdx(i => (i + 1) % FLYWHEEL_SNAPSHOTS.length);
    }, 2400);
    return () => clearInterval(t);
  }, []);

  const snap = FLYWHEEL_SNAPSHOTS[snapIdx];

  return (
    <div style={s.root}>
      <div style={s.header}>
        <div>
          <div style={s.title}>The VERA Flywheel</div>
          <div style={s.subtitle}>Calibration converges with every deployment</div>
        </div>
        <div style={{ ...s.eceBadge, color: snap.color, borderColor: snap.color + "44" }}>
          {snap.eceLabel}
        </div>
      </div>

      {/* Snapshot selector */}
      <div style={s.snapRow}>
        {FLYWHEEL_SNAPSHOTS.map((sn, i) => (
          <button
            key={sn.key}
            style={{
              ...s.snapBtn,
              background: i === snapIdx ? sn.color + "22" : "#0f1520",
              border: `1px solid ${i === snapIdx ? sn.color : "#1e2535"}`,
              color: i === snapIdx ? sn.color : "#64748b",
            }}
            onClick={() => setSnapIdx(i)}
          >
            {sn.label}
          </button>
        ))}
      </div>

      <div style={s.subtitle2}>{snap.subtitle}</div>

      {/* Reliability diagram */}
      <div style={s.chart}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={snap.data} margin={{ top: 8, right: 20, bottom: 20, left: 10 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e2535" />
            <XAxis
              dataKey="confidence"
              domain={[0, 1]}
              tickCount={6}
              tick={{ fontSize: 10, fill: "#475569" }}
              label={{ value: "Stated Confidence", position: "insideBottom", offset: -8, fontSize: 10, fill: "#475569" }}
            />
            <YAxis
              domain={[0, 1]}
              tickCount={6}
              tick={{ fontSize: 10, fill: "#475569" }}
              label={{ value: "Actual Accuracy", angle: -90, position: "insideLeft", offset: 10, fontSize: 10, fill: "#475569" }}
            />
            <ReferenceLine
              segment={[{ x: 0, y: 0 }, { x: 1, y: 1 }]}
              stroke="#2e3a4e"
              strokeDasharray="6 4"
              strokeWidth={1}
            />
            <Line
              dataKey="accuracy"
              stroke={snap.color}
              strokeWidth={3}
              dot={{ fill: snap.color, r: 4, strokeWidth: 0 }}
              isAnimationActive={true}
              animationDuration={FLYWHEEL.TRANSITION_MS}
            />
            <Line
              dataKey="perfect"
              stroke="#2e3a4e"
              strokeWidth={1}
              strokeDasharray="6 4"
              dot={false}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* ECE progress bar */}
      <div style={s.eceRow}>
        {FLYWHEEL_SNAPSHOTS.map((sn, i) => (
          <div key={sn.key} style={s.eceItem}>
            <div style={{ fontSize: 10, color: "#64748b", marginBottom: 4 }}>{sn.label}</div>
            <div style={s.eceTrack}>
              <div style={{
                ...s.eceFill,
                width: `${sn.ece * 400}%`,
                background: sn.color,
                opacity: i === snapIdx ? 1 : 0.4,
              }} />
            </div>
            <div style={{ fontSize: 11, fontWeight: 700, color: sn.color, marginTop: 4 }}>
              ECE {sn.ece.toFixed(3)}
            </div>
          </div>
        ))}
      </div>

      <div style={s.moatNote}>
        The model doesn't change. The infrastructure learns.
        Every deployment enriches the calibration map.
      </div>
    </div>
  );
}

const s = {
  root: {
    flex: 1, display: "flex", flexDirection: "column",
    padding: 24, gap: 16, overflow: "auto", background: "#080b10",
  },
  header: {
    display: "flex", justifyContent: "space-between", alignItems: "flex-start",
  },
  title: {
    fontFamily: "'Syne', sans-serif", fontSize: 20,
    fontWeight: 800, color: "#f8fafc",
  },
  subtitle:  { fontSize: 12, color: "#475569", marginTop: 2 },
  subtitle2: { fontSize: 11, color: "#64748b", fontStyle: "italic" },
  eceBadge: {
    fontSize: 13, fontWeight: 700, border: "1px solid",
    borderRadius: 6, padding: "4px 12px",
  },
  snapRow:  { display: "flex", gap: 10 },
  snapBtn: {
    borderRadius: 8, padding: "8px 20px", fontSize: 12,
    fontWeight: 700, cursor: "pointer", letterSpacing: "0.04em",
    fontFamily: "'JetBrains Mono', monospace", transition: "all 0.3s",
  },
  chart: { flex: 1, minHeight: 240 },
  eceRow: { display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 16 },
  eceItem: { display: "flex", flexDirection: "column" },
  eceTrack: { height: 6, background: "#1e2535", borderRadius: 3, overflow: "hidden" },
  eceFill: { height: "100%", borderRadius: 3, transition: "all 0.6s ease" },
  moatNote: {
    textAlign: "center", fontSize: 12, color: "#475569",
    fontStyle: "italic", padding: "8px 0",
  },
};