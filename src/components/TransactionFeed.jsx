import { useEffect, useRef } from "react";

export default function TransactionFeed({ recentTx = [] }) {
  const tbodyRef = useRef(null);

  return (
    <div style={s.wrap}>
      <table style={s.table}>
        <thead>
          <tr>
            {["TX ID","Method","Device","Amount","Tier","Day","Gateway","Conf","Status"].map(h => (
              <th key={h} style={s.th}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody ref={tbodyRef}>
          {recentTx.map((tx, i) => (
            <TxRow key={tx.id} tx={tx} fresh={i === 0} />
          ))}
        </tbody>
      </table>
    </div>
  );
}

function TxRow({ tx, fresh }) {
  return (
    <tr style={{ ...s.tr, animation: fresh ? "txFadeIn 0.35s ease" : "none" }}>
      <td style={{ ...s.td, color: "#475569", fontSize: 11 }}>#{tx.id}</td>
      <td style={{ ...s.td, color: "#e2e8f0", fontWeight: 600 }}>{tx.method}</td>
      <td style={s.td}>{tx.device}</td>
      <td style={s.td}>{tx.amount}</td>
      <td style={s.td}>{tx.tier}</td>
      <td style={s.td}>{tx.day}</td>
      <td style={{ ...s.td, color: "#60a5fa" }}>{tx.gateway}</td>
      <td style={{ ...s.td, color: "#22d3ee", fontWeight: 600 }}>
        {tx.confidence?.toFixed(2)}
      </td>
      <td style={s.td}>
        {/* Always show OK — this is the lie in the left panel */}
        <span style={s.badgeOk}>OK</span>
      </td>
    </tr>
  );
}

const s = {
  wrap: { overflow: "auto", flex: 1 },
  table: { width: "100%", borderCollapse: "collapse" },
  th: {
    fontSize: 10, fontWeight: 600, letterSpacing: "0.08em",
    textTransform: "uppercase", color: "#475569",
    padding: "8px 12px", textAlign: "left",
    borderBottom: "1px solid #1e2535", whiteSpace: "nowrap",
    background: "#0d1219", position: "sticky", top: 0,
  },
  tr: { borderBottom: "1px solid #141c28" },
  td: { padding: "8px 12px", fontSize: 12, color: "#94a3b8" },
  badgeOk: {
    display: "inline-block", padding: "2px 8px", borderRadius: 4,
    fontSize: 10, fontWeight: 700, background: "#0d1a12",
    color: "#4ade80", border: "1px solid #166534", letterSpacing: "0.06em",
  },
};