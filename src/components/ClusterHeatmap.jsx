import { PAYMENT_METHODS, DAYS_OF_WEEK } from "../agent/agentConfig.js";

// ─── CLUSTER HEATMAP ──────────────────────────────────────────────────────────
// Grid: rows = days of week, columns = payment methods.
// Cell color = calibration gap intensity (green → red).
// The failure cluster cell (UPI × Tuesday) pulses red.

export default function ClusterHeatmap({
  grid = [],
  onCellClick,
  highlightCluster = false,
}) {
  if (!grid.length) return null;

  return (
    <div style={s.root}>
      {/* Column headers */}
      <div style={s.headerRow}>
        <div style={s.cornerCell} />
        {PAYMENT_METHODS.map((m) => (
          <div key={m} style={s.colHeader}>{m}</div>
        ))}
      </div>

      {/* Data rows */}
      {grid.map((row, rowIdx) => (
        <div key={rowIdx} style={s.row}>
          <div style={s.rowLabel}>{DAYS_OF_WEEK[rowIdx]}</div>
          {row.map((cell, colIdx) => {
            const isFailure = cell.isSilentFailure;
            const gapNorm = Math.min(1, cell.calibGap / 0.5);

            // Color: green (safe) → yellow → red (dangerous)
            const bg = isFailure
              ? "rgba(248, 113, 113, 0.35)"
              : gapNorm > 0.3
                ? `rgba(251, 146, 60, ${0.1 + gapNorm * 0.25})`
                : `rgba(74, 222, 128, ${0.05 + (1 - gapNorm) * 0.08})`;

            const borderColor = isFailure
              ? "#f87171"
              : gapNorm > 0.3
                ? "#fb923c44"
                : "#1e2535";

            return (
              <div
                key={colIdx}
                style={{
                  ...s.cell,
                  background: bg,
                  borderColor,
                  cursor: isFailure ? "pointer" : "default",
                  animation: isFailure && highlightCluster
                    ? "glowDanger 1.6s ease-in-out infinite"
                    : isFailure
                      ? "glowDanger 2.4s ease-in-out infinite"
                      : "none",
                  boxShadow: isFailure
                    ? "0 0 12px rgba(248,113,113,0.4)"
                    : "none",
                }}
                onClick={isFailure ? onCellClick : undefined}
                title={
                  `${cell.method} × ${cell.day}\n` +
                  `Transactions: ${cell.count}\n` +
                  `Avg Conf: ${cell.avgConf.toFixed(2)}\n` +
                  `Accuracy: ${cell.accuracy.toFixed(2)}\n` +
                  `Gap: ${cell.calibGap.toFixed(2)}`
                }
              >
                {/* Inner content */}
                <div style={s.cellConf}>
                  {cell.count > 0 ? cell.avgConf.toFixed(2) : "—"}
                </div>
                <div style={{
                  ...s.cellAcc,
                  color: isFailure ? "#f87171" : gapNorm > 0.3 ? "#fb923c" : "#4ade80",
                }}>
                  {cell.count > 0 ? cell.accuracy.toFixed(2) : "—"}
                </div>
                {isFailure && (
                  <div style={s.failureBadge}>⚠</div>
                )}
              </div>
            );
          })}
        </div>
      ))}

      {/* Legend */}
      <div style={s.legend}>
        <LegendItem color="#4ade80" label="Calibrated" />
        <LegendItem color="#fb923c" label="Drifting" />
        <LegendItem color="#f87171" label="Silent failure" glow />
      </div>
    </div>
  );
}

function LegendItem({ color, label, glow }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
      <div style={{
        width: 10, height: 10, borderRadius: 2,
        background: color + "33",
        border: `1px solid ${color}`,
        boxShadow: glow ? `0 0 6px ${color}` : "none",
      }} />
      <span style={{ fontSize: 10, color: "#64748b" }}>{label}</span>
    </div>
  );
}

const s = {
  root: {
    display: "flex",
    flexDirection: "column",
    gap: 2,
  },
  headerRow: {
    display: "grid",
    gridTemplateColumns: "80px repeat(4, 1fr)",
    gap: 2,
    marginBottom: 2,
  },
  cornerCell: {
    /* empty top-left corner */
  },
  colHeader: {
    fontSize: 10,
    fontWeight: 700,
    color: "#64748b",
    textAlign: "center",
    letterSpacing: "0.06em",
    padding: "4px 0",
  },
  row: {
    display: "grid",
    gridTemplateColumns: "80px repeat(4, 1fr)",
    gap: 2,
  },
  rowLabel: {
    fontSize: 10,
    color: "#475569",
    display: "flex",
    alignItems: "center",
    paddingRight: 8,
    fontWeight: 600,
  },
  cell: {
    position: "relative",
    borderRadius: 4,
    border: "1px solid #1e2535",
    padding: "6px 8px",
    textAlign: "center",
    transition: "all 0.2s ease",
    minHeight: 36,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: 1,
  },
  cellConf: {
    fontSize: 10,
    color: "#94a3b8",
    lineHeight: 1,
  },
  cellAcc: {
    fontSize: 11,
    fontWeight: 700,
    lineHeight: 1,
  },
  failureBadge: {
    position: "absolute",
    top: 2,
    right: 3,
    fontSize: 8,
    lineHeight: 1,
  },
  legend: {
    display: "flex",
    gap: 16,
    justifyContent: "center",
    marginTop: 8,
  },
};
