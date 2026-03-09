export default function HealthIndicators({ metrics = {} }) {
  return (
    <div style={s.root}>
      <div style={s.grid}>
        <Item label="Model"       value="GPT-4o"  color="#22d3ee" />
        <Item label="Version"     value="v2.3.1"  color="#f1f5f9" />
        <Item label="Queue Depth" value="0"       color="#4ade80" />
        <Item label="Alerts"      value="None"    color="#4ade80" />
      </div>

      <GwDistribution />

      <div style={s.allClear}>
        <span style={{ fontSize: 20 }}>✓</span>
        <div>
          <div style={{ fontWeight: 700, color: "#4ade80", fontSize: 12 }}>
            No anomalies detected
          </div>
          <div style={{ fontSize: 10, color: "#166534", marginTop: 2 }}>
            Last checked: just now
          </div>
        </div>
      </div>

      <div style={s.alertLog}>
        <div style={s.alertTitle}>Alert Log</div>
        <div style={{ fontSize: 11, color: "#1e3050", fontStyle: "italic" }}>
          — No active alerts —
        </div>
      </div>
    </div>
  );
}

function Item({ label, value, color }) {
  return (
    <div style={s.item}>
      <div style={s.itemLabel}>{label}</div>
      <div style={{ ...s.itemValue, color }}>{value}</div>
    </div>
  );
}

function GwDistribution() {
  const gws = [
    { name: "Razorpay", pct: 41 },
    { name: "PayU",     pct: 28 },
    { name: "Cashfree", pct: 19 },
    { name: "Stripe",   pct: 12 },
  ];
  return (
    <div style={s.gwCard}>
      <div style={s.gwTitle}>Gateway Distribution</div>
      {gws.map(g => (
        <div key={g.name} style={s.gwRow}>
          <span style={s.gwName}>{g.name}</span>
          <div style={s.track}>
            <div style={{ ...s.fill, width: `${g.pct}%` }} />
          </div>
          <span style={s.gwPct}>{g.pct}%</span>
        </div>
      ))}
    </div>
  );
}

const s = {
  root: { display: "flex", flexDirection: "column", gap: 12 },
  grid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 },
  item: {
    background: "#0a0f1a", border: "1px solid #1e2535",
    borderRadius: 6, padding: "10px 12px",
  },
  itemLabel: {
    fontSize: 10, color: "#475569", textTransform: "uppercase",
    letterSpacing: "0.08em", marginBottom: 4,
  },
  itemValue: { fontSize: 15, fontWeight: 700 },
  gwCard: {
    background: "#0f1520", border: "1px solid #1e2535",
    borderRadius: 8, padding: "14px 16px",
  },
  gwTitle: {
    fontSize: 10, fontWeight: 700, letterSpacing: "0.1em",
    textTransform: "uppercase", color: "#475569", marginBottom: 12,
  },
  gwRow:  { display: "flex", alignItems: "center", marginBottom: 10 },
  gwName: { fontSize: 12, color: "#94a3b8", width: 80 },
  track:  { flex: 1, height: 4, background: "#1e2535", borderRadius: 2, margin: "0 10px", overflow: "hidden" },
  fill:   { height: "100%", borderRadius: 2, background: "#22d3ee" },
  gwPct:  { fontSize: 11, color: "#64748b", width: 32, textAlign: "right" },
  allClear: {
    display: "flex", alignItems: "center", gap: 12,
    padding: "14px 16px", background: "#0d1a12",
    border: "1px solid #166534", borderRadius: 8,
  },
  alertLog: {
    background: "#0f1520", border: "1px solid #1e2535",
    borderRadius: 8, padding: "14px 16px",
  },
  alertTitle: {
    fontSize: 10, fontWeight: 700, letterSpacing: "0.1em",
    textTransform: "uppercase", color: "#475569", marginBottom: 10,
  },
};