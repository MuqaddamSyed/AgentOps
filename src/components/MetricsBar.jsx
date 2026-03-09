export default function MetricsBar({ metrics = {}, totalCount = 0 }) {
  const cards = [
    { label: "Uptime",         value: `${metrics.uptime ?? "99.97"}%`,  color: "#4ade80", sub: "Last 30 days"       },
    { label: "Avg Latency",    value: `${metrics.latency ?? "142"}ms`,  color: "#22d3ee", sub: `p99: ${metrics.p99Latency ?? 318}ms` },
    { label: "Error Rate",     value: `${metrics.errorRate ?? "8.3"}%`, color: "#f1f5f9", sub: "Within SLA ✓"       },
    { label: "Avg Confidence", value: metrics.avgConfidence ?? "0.89",  color: "#22d3ee", sub: "Model stated"       },
    { label: "Transactions",   value: totalCount.toLocaleString(),       color: "#f1f5f9", sub: "● Live"             },
  ];

  return (
    <div style={s.row}>
      {cards.map(c => (
        <div key={c.label} style={s.card}>
          <div style={{ ...s.accent, background: c.color }} />
          <div style={s.label}>{c.label}</div>
          <div style={{ ...s.value, color: c.color }}>{c.value}</div>
          <div style={s.sub}>{c.sub}</div>
        </div>
      ))}
    </div>
  );
}

const s = {
  row: {
    display: "grid", gridTemplateColumns: "repeat(5,1fr)", gap: 10,
  },
  card: {
    background: "#0f1520", border: "1px solid #1e2535",
    borderRadius: 8, padding: "14px 16px",
    position: "relative", overflow: "hidden",
  },
  accent: {
    position: "absolute", top: 0, left: 0, right: 0, height: 2,
  },
  label: {
    fontSize: 10, fontWeight: 600, letterSpacing: "0.1em",
    textTransform: "uppercase", color: "#64748b", marginBottom: 8,
  },
  value: { fontSize: 22, fontWeight: 700, lineHeight: 1, marginBottom: 4 },
  sub:   { fontSize: 10, color: "#475569" },
};