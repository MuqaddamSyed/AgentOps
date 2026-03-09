import { KEY_LABELS, BEATS } from "../demoController.js";

const BEAT_COLORS = {
  [BEATS.VERA]:     "#22d3ee",
  [BEATS.CLUSTER]:  "#f87171",
  [BEATS.TIMELINE]: "#fb923c",
  [BEATS.CICD]:     "#a78bfa",
  [BEATS.FLYWHEEL]: "#4ade80",
  [BEATS.START]:    "#64748b",
};

export default function DemoKeymap({ activeBeat }) {
  return (
    <div style={s.root}>
      {KEY_LABELS.map(({ key, beat, label }) => {
        const isActive = activeBeat === beat;
        const color    = BEAT_COLORS[beat] ?? "#64748b";
        return (
          <div key={key} style={{
            ...s.item,
            opacity: isActive ? 1 : 0.5,
            borderColor: isActive ? color : "#1e2535",
          }}>
            <span style={{ ...s.key, color, borderColor: isActive ? color : "#2e3a4e" }}>
              {key}
            </span>
            <span style={{ ...s.label, color: isActive ? "#e2e8f0" : "#475569" }}>
              {label}
            </span>
          </div>
        );
      })}
      <div style={s.hint}>[H] toggle</div>
    </div>
  );
}

const s = {
  root: {
    display: "flex", alignItems: "center", justifyContent: "center",
    gap: 8, flexWrap: "wrap",
    background: "#0d1219", borderTop: "1px solid #1e2535",
    padding: "10px 14px", flexShrink: 0,
  },
  item: {
    display: "flex", alignItems: "center", gap: 6,
    padding: "4px 8px", borderRadius: 6,
    border: "1px solid #1e2535", transition: "all 0.2s",
  },
  key: {
    fontSize: 11, fontWeight: 800, width: 40, textAlign: "center",
    border: "1px solid", borderRadius: 4, padding: "1px 4px",
    fontFamily: "'JetBrains Mono', monospace",
  },
  label: { fontSize: 10, whiteSpace: "nowrap", transition: "color 0.2s" },
  hint: { fontSize: 9, color: "#2e3a4e", marginLeft: 4 },
};
