import { formatRupee } from "../data/businessImpact.js";

export default function ClusterDrilldown({ summary, onClose }) {
  if (!summary) return null;

  const startDate = new Date(summary.firstSeen).toLocaleDateString("en-IN", {
    day: "numeric", month: "short", year: "numeric",
  });

  return (
    <div style={s.overlay}>
      <div style={s.modal}>
        {/* Header */}
        <div style={s.header}>
          <div>
            <div style={s.title}>Silent Failure Cluster</div>
            <div style={s.subtitle}>VERA detected · Active since {startDate}</div>
          </div>
          <button style={s.close} onClick={onClose}>✕</button>
        </div>

        {/* Cluster dims */}
        <div style={s.dims}>
          {Object.entries(summary.dims).map(([k, v]) => (
            <div key={k} style={s.dimChip}>
              <span style={s.dimKey}>{k}</span>
              <span style={s.dimVal}>{v}</span>
            </div>
          ))}
        </div>

        {/* Key numbers */}
        <div style={s.statsRow}>
          <StatBox
            label="Transactions"
            value={summary.txCount.toLocaleString()}
            sub="all routed wrong"
            color="#f87171"
          />
          <StatBox
            label="Stated Confidence"
            value={summary.statedConf?.toFixed(2) ?? "0.91"}
            sub="agent is certain"
            color="#fb923c"
          />
          <StatBox
            label="Actual Accuracy"
            value={summary.empiricalAcc?.toFixed(2) ?? "0.44"}
            sub="empirical (VERA)"
            color="#f87171"
          />
          <StatBox
            label="Calibration Gap"
            value={(summary.calibGap ?? 0.47).toFixed(2)}
            sub="conf − accuracy"
            color="#fbbf24"
          />
        </div>

        {/* Business impact */}
        <div style={s.impactRow}>
          <div style={s.impactBox}>
            <div style={s.impactLabel}>Business Impact</div>
            <div style={s.impactValue}>
              {formatRupee(summary.businessImpact ?? 14_20_000)}
            </div>
            <div style={s.impactSub}>
              {summary.wrongCount ?? 847} wrong decisions ×
              avg ₹{(( summary.businessImpact ?? 14_20_000) / (summary.wrongCount ?? 847)).toFixed(0)} per tx
            </div>
          </div>

          <div style={s.explanationBox}>
            <div style={s.explainTitle}>What happened</div>
            <div style={s.explainLine}>
              <span style={s.bullet}>→</span>
              Week 3 prompt change removed Tuesday condition from routing rule.
            </div>
            <div style={s.explainLine}>
              <span style={s.bullet}>→</span>
              Agent routed UPI + Android 13 + ₹800–1200 + Tier 2 to <strong style={{color:"#f87171"}}>Cashfree</strong> instead of <strong style={{color:"#4ade80"}}>Razorpay</strong>.
            </div>
            <div style={s.explainLine}>
              <span style={s.bullet}>→</span>
              Stated confidence 0.91 — standard monitoring saw no anomaly.
            </div>
            <div style={s.explainLine}>
              <span style={s.bullet}>→</span>
              Ran undetected for <strong style={{color:"#fb923c"}}>11 weeks</strong>.
            </div>
          </div>
        </div>

        {/* VERA verdict */}
        <div style={s.verdict}>
          <span style={s.verdictIcon}>⚡</span>
          <span>
            With VERA active: calibrated confidence <strong style={{color:"#f87171"}}>0.44</strong> → decision
            escalated to human review → <strong style={{color:"#4ade80"}}>structurally impossible to ship</strong>.
          </span>
        </div>
      </div>
    </div>
  );
}

function StatBox({ label, value, sub, color }) {
  return (
    <div style={s.statBox}>
      <div style={s.statLabel}>{label}</div>
      <div style={{ ...s.statValue, color }}>{value}</div>
      <div style={s.statSub}>{sub}</div>
    </div>
  );
}

const s = {
  overlay: {
    position: "absolute", inset: 0,
    background: "rgba(8,11,16,0.88)",
    display: "flex", alignItems: "center", justifyContent: "center",
    zIndex: 100, backdropFilter: "blur(4px)",
  },
  modal: {
    background: "#0f1520", border: "1px solid #f87171",
    borderRadius: 12, padding: 24, width: "90%", maxWidth: 600,
    boxShadow: "0 0 40px #f8717122",
  },
  header: {
    display: "flex", justifyContent: "space-between",
    alignItems: "flex-start", marginBottom: 16,
  },
  title: {
    fontFamily: "'Syne', sans-serif", fontSize: 18,
    fontWeight: 800, color: "#f87171",
  },
  subtitle: { fontSize: 11, color: "#64748b", marginTop: 2 },
  close: {
    background: "none", border: "1px solid #1e2535", borderRadius: 4,
    color: "#64748b", cursor: "pointer", fontSize: 12, padding: "4px 8px",
  },
  dims: { display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 16 },
  dimChip: {
    display: "flex", gap: 6, alignItems: "center",
    background: "#141c28", border: "1px solid #1e2535",
    borderRadius: 6, padding: "4px 10px",
  },
  dimKey: { fontSize: 10, color: "#475569", textTransform: "uppercase", letterSpacing: "0.08em" },
  dimVal: { fontSize: 12, color: "#e2e8f0", fontWeight: 600 },
  statsRow: { display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 10, marginBottom: 16 },
  statBox: {
    background: "#141c28", border: "1px solid #1e2535",
    borderRadius: 8, padding: "12px 14px", textAlign: "center",
  },
  statLabel: { fontSize: 10, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 6 },
  statValue: { fontSize: 24, fontWeight: 800, lineHeight: 1, marginBottom: 4 },
  statSub:   { fontSize: 10, color: "#475569" },
  impactRow: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 14 },
  impactBox: {
    background: "#1a0d0d", border: "1px solid #7f1d1d",
    borderRadius: 8, padding: "14px 16px",
  },
  impactLabel: { fontSize: 10, color: "#f87171", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 6 },
  impactValue: { fontSize: 28, fontWeight: 800, color: "#f87171", lineHeight: 1, marginBottom: 4 },
  impactSub:   { fontSize: 11, color: "#7f1d1d" },
  explanationBox: {
    background: "#0d1219", border: "1px solid #1e2535",
    borderRadius: 8, padding: "14px 16px",
  },
  explainTitle: { fontSize: 10, color: "#475569", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 8 },
  explainLine: { fontSize: 11, color: "#94a3b8", marginBottom: 6, display: "flex", gap: 8 },
  bullet: { color: "#475569", flexShrink: 0 },
  verdict: {
    display: "flex", alignItems: "flex-start", gap: 10,
    background: "#0d1a12", border: "1px solid #166534",
    borderRadius: 8, padding: "12px 14px",
    fontSize: 12, color: "#94a3b8", lineHeight: 1.5,
  },
  verdictIcon: { fontSize: 16, flexShrink: 0 },
};