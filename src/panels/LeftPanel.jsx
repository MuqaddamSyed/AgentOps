import { useState, useEffect } from "react";
import { getLiveHealthMetrics } from "../agent/paymentAgent.js";

// ─── LEFT PANEL — THE LIE ─────────────────────────────────────────────────────
// Standard monitoring view. Everything looks green.
// The silent failure is completely invisible here.

export default function LeftPanel({ txLog, recentTx, totalCount }) {
  const [metrics, setMetrics] = useState({
    uptime:        "99.97",
    latency:       "142",
    errorRate:     "8.3",
    avgConfidence: "0.89",
    p99Latency:    "318",
  });

  // Drift metrics every second
  useEffect(() => {
    const interval = setInterval(() => {
      setMetrics(prev => getLiveHealthMetrics(prev));
    }, 1100);
    return () => clearInterval(interval);
  }, []);

  // Gateway distribution from log
  const gwDist = computeGwDist(txLog);

  return (
    <div style={s.root}>
      {/* Top metrics */}
      <div style={s.metricsRow}>
        <MetricCard label="Uptime"         value={`${metrics.uptime}%`}  color="#4ade80" sub="Last 30 days" />
        <MetricCard label="Avg Latency"    value={`${metrics.latency}ms`} color="#22d3ee" sub={`p99: ${metrics.p99Latency}ms`} />
        <MetricCard label="Error Rate"     value={`${metrics.errorRate}%`} color="#f1f5f9" sub="Within SLA ✓" />
        <MetricCard label="Avg Confidence" value={metrics.avgConfidence}  color="#22d3ee" sub="Model stated" />
        <MetricCard label="Transactions"   value={totalCount.toLocaleString()} color="#f1f5f9" sub="● Live" />
      </div>

      {/* Transaction feed */}
      <div style={s.section}>
        <SectionHeader title="Live Transaction Feed" tag="● STREAMING" />
        <div style={s.tableWrap}>
          <table style={s.table}>
            <thead>
              <tr>
                {["TX ID","Method","Device","Amount","Tier","Day","Gateway","Conf","Status"].map(h => (
                  <th key={h} style={s.th}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {recentTx.map(tx => (
                <TxRow key={tx.id} tx={tx} />
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Bottom row */}
      <div style={s.bottomRow}>
        {/* Gateway distribution */}
        <div style={s.card}>
          <SectionHeader title="Gateway Distribution" />
          <div style={s.cardBody}>
            {gwDist.map(g => (
              <GwBar key={g.name} name={g.name} pct={g.pct} />
            ))}
          </div>
        </div>

        {/* Health grid */}
        <div style={s.card}>
          <SectionHeader title="System Health" />
          <div style={s.healthGrid}>
            <HealthItem label="Model"       value="GPT-4o"    color="#22d3ee" />
            <HealthItem label="Version"     value="v2.3.1"    color="#f1f5f9" />
            <HealthItem label="Queue Depth" value="0"         color="#4ade80" />
            <HealthItem label="Alerts"      value="None"      color="#4ade80" />
          </div>
        </div>

        {/* All clear */}
        <div style={s.allClear}>
          <span style={{ fontSize: 22 }}>✓</span>
          <div>
            <div style={{ fontWeight: 700, color: "#4ade80" }}>No anomalies detected</div>
            <div style={{ fontSize: 10, color: "#166534", marginTop: 2 }}>Last checked: just now</div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── TX ROW ───────────────────────────────────────────────────────────────────
// All transactions show OK — including the silently broken ones.
// This is the lie.

function TxRow({ tx }) {
  return (
    <tr style={s.tr}>
      <td style={{ ...s.td, color: "#475569", fontSize: 11 }}>#{tx.id}</td>
      <td style={{ ...s.td, color: "#e2e8f0", fontWeight: 600 }}>{tx.method}</td>
      <td style={s.td}>{tx.device}</td>
      <td style={s.td}>{tx.amount}</td>
      <td style={s.td}>{tx.tier}</td>
      <td style={s.td}>{tx.day}</td>
      <td style={{ ...s.td, color: "#60a5fa" }}>{tx.gateway}</td>
      <td style={{ ...s.td, color: "#22d3ee", fontWeight: 600 }}>{tx.confidence?.toFixed(2)}</td>
      <td style={s.td}><span style={s.badgeOk}>OK</span></td>
    </tr>
  );
}

// ─── SUB-COMPONENTS ───────────────────────────────────────────────────────────

function MetricCard({ label, value, color, sub }) {
  return (
    <div style={s.metricCard}>
      <div style={s.metricAccent} />
      <div style={s.metricLabel}>{label}</div>
      <div style={{ ...s.metricValue, color }}>{value}</div>
      <div style={s.metricSub}>{sub}</div>
    </div>
  );
}

function SectionHeader({ title, tag }) {
  return (
    <div style={s.sectionHeader}>
      <span style={s.sectionTitle}>{title}</span>
      {tag && <span style={s.sectionTag}>{tag}</span>}
    </div>
  );
}

function GwBar({ name, pct }) {
  return (
    <div style={{ display: "flex", alignItems: "center", marginBottom: 10 }}>
      <span style={{ fontSize: 12, color: "#94a3b8", width: 90 }}>{name}</span>
      <div style={s.barTrack}>
        <div style={{ ...s.barFill, width: `${pct}%` }} />
      </div>
      <span style={{ fontSize: 11, color: "#64748b", width: 36, textAlign: "right" }}>{pct}%</span>
    </div>
  );
}

function HealthItem({ label, value, color }) {
  return (
    <div style={s.healthItem}>
      <div style={s.healthLabel}>{label}</div>
      <div style={{ ...s.healthValue, color }}>{value}</div>
    </div>
  );
}

// ─── HELPERS ─────────────────────────────────────────────────────────────────

function computeGwDist(txLog) {
  if (!txLog.length) return [
    { name: "Razorpay", pct: 41 },
    { name: "PayU",     pct: 28 },
    { name: "Cashfree", pct: 19 },
    { name: "Stripe",   pct: 12 },
  ];
  const counts = {};
  txLog.forEach(tx => { counts[tx.gateway] = (counts[tx.gateway] || 0) + 1; });
  const total = txLog.length;
  return Object.entries(counts)
    .map(([name, c]) => ({ name, pct: Math.round((c / total) * 100) }))
    .sort((a, b) => b.pct - a.pct)
    .slice(0, 4);
}

// ─── STYLES ───────────────────────────────────────────────────────────────────

const s = {
  root: {
    flex: 1, display: "flex", flexDirection: "column",
    padding: "16px", gap: 14, overflow: "auto",
    background: "#0a0c10",
  },
  metricsRow: {
    display: "grid", gridTemplateColumns: "repeat(5,1fr)", gap: 10, flexShrink: 0,
  },
  metricCard: {
    background: "#0f1520", border: "1px solid #1e2535",
    borderRadius: 8, padding: "14px 16px", position: "relative", overflow: "hidden",
  },
  metricAccent: {
    position: "absolute", top: 0, left: 0, right: 0, height: 2, background: "#4ade80",
  },
  metricLabel: {
    fontSize: 10, fontWeight: 600, letterSpacing: "0.1em",
    textTransform: "uppercase", color: "#64748b", marginBottom: 8,
  },
  metricValue: {
    fontSize: 22, fontWeight: 700, lineHeight: 1, marginBottom: 4,
  },
  metricSub: { fontSize: 10, color: "#475569" },
  section: {
    background: "#0f1520", border: "1px solid #1e2535",
    borderRadius: 8, overflow: "hidden", flex: 1, minHeight: 0,
    display: "flex", flexDirection: "column",
  },
  sectionHeader: {
    display: "flex", alignItems: "center", justifyContent: "space-between",
    padding: "10px 16px", borderBottom: "1px solid #1e2535", background: "#0d1219", flexShrink: 0,
  },
  sectionTitle: {
    fontSize: 11, fontWeight: 700, letterSpacing: "0.1em",
    textTransform: "uppercase", color: "#94a3b8",
  },
  sectionTag: {
    fontSize: 10, color: "#4ade80",
    background: "#0d1a12", border: "1px solid #166534",
    borderRadius: 4, padding: "2px 8px", fontWeight: 600,
  },
  tableWrap: { overflow: "auto", flex: 1 },
  table:     { width: "100%", borderCollapse: "collapse" },
  th: {
    fontSize: 10, fontWeight: 600, letterSpacing: "0.08em",
    textTransform: "uppercase", color: "#475569",
    padding: "8px 12px", textAlign: "left",
    borderBottom: "1px solid #1e2535", whiteSpace: "nowrap",
  },
  tr: { borderBottom: "1px solid #141c28" },
  td: { padding: "8px 12px", fontSize: 12, color: "#94a3b8" },
  badgeOk: {
    display: "inline-block", padding: "2px 8px", borderRadius: 4,
    fontSize: 10, fontWeight: 700, background: "#0d1a12",
    color: "#4ade80", border: "1px solid #166534", letterSpacing: "0.06em",
  },
  bottomRow: {
    display: "grid", gridTemplateColumns: "1fr 1fr 180px", gap: 12, flexShrink: 0,
  },
  card: {
    background: "#0f1520", border: "1px solid #1e2535",
    borderRadius: 8, overflow: "hidden",
  },
  cardBody: { padding: "14px 16px" },
  barTrack: {
    flex: 1, height: 4, background: "#1e2535",
    borderRadius: 2, margin: "0 10px", overflow: "hidden",
  },
  barFill: { height: "100%", borderRadius: 2, background: "#22d3ee" },
  healthGrid: {
    display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, padding: 14,
  },
  healthItem: {
    background: "#0a0f1a", border: "1px solid #1e2535",
    borderRadius: 6, padding: "10px 12px",
  },
  healthLabel: {
    fontSize: 10, color: "#475569", textTransform: "uppercase",
    letterSpacing: "0.08em", marginBottom: 4,
  },
  healthValue: { fontSize: 15, fontWeight: 700 },
  allClear: {
    display: "flex", alignItems: "center", gap: 12,
    padding: "16px", background: "#0d1a12",
    border: "1px solid #166534", borderRadius: 8,
  },
};