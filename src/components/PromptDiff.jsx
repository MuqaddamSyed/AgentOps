import { PROMPT_DIFF, DIFF_EXPLANATION } from "../cicd/promptDiff.js";

export default function PromptDiff() {
  return (
    <div style={s.root}>
      {/* File header */}
      <div style={s.fileHeader}>
        <span style={s.fileIcon}>📄</span>
        <span style={s.filename}>{PROMPT_DIFF.filename}</span>
        <span style={s.commit}>{PROMPT_DIFF.commitHash}</span>
      </div>

      <div style={s.meta}>
        <span style={s.metaItem}>
          <span style={s.metaKey}>author</span> {PROMPT_DIFF.author}
        </span>
        <span style={s.metaItem}>
          <span style={s.metaKey}>when</span> {PROMPT_DIFF.timestamp}
        </span>
        <span style={s.metaItem}>
          <span style={s.metaKey}>msg</span> {PROMPT_DIFF.commitMsg}
        </span>
      </div>

      {/* Hunk */}
      {PROMPT_DIFF.hunks.map((hunk, hi) => (
        <div key={hi} style={s.hunk}>
          <div style={s.hunkHeader}>{hunk.header}</div>
          {hunk.lines.map((line, li) => (
            <div key={li} style={{
              ...s.line,
              background: line.type === "added"   ? "#0d2d1a" :
                          line.type === "removed" ? "#2d0d0d" : "transparent",
              borderLeft: `3px solid ${
                line.type === "added"   ? "#4ade80" :
                line.type === "removed" ? "#f87171" : "transparent"
              }`,
            }}>
              <span style={{
                ...s.linePrefix,
                color: line.type === "added"   ? "#4ade80" :
                       line.type === "removed" ? "#f87171" : "#475569",
              }}>
                {line.type === "added" ? "+" : line.type === "removed" ? "-" : " "}
              </span>
              <span style={{
                color: line.type === "added"   ? "#bbf7d0" :
                       line.type === "removed" ? "#fecaca" : "#64748b",
              }}>
                {line.content.replace(/^[+\- ] /, "")}
              </span>
            </div>
          ))}
        </div>
      ))}

      {/* Explanation */}
      <div style={s.explanation}>
        <div style={s.explainRow}>
          <span style={s.explainKey}>Before</span>
          <span style={s.explainBefore}>{DIFF_EXPLANATION.before}</span>
        </div>
        <div style={s.explainRow}>
          <span style={s.explainKey}>After</span>
          <span style={s.explainAfter}>{DIFF_EXPLANATION.after}</span>
        </div>
      </div>
    </div>
  );
}

const s = {
  root: {
    background: "#0a0f1a", border: "1px solid #1e2535",
    borderRadius: 8, overflow: "hidden", fontFamily: "'JetBrains Mono', monospace",
  },
  fileHeader: {
    display: "flex", alignItems: "center", gap: 8,
    padding: "10px 14px", background: "#0d1219",
    borderBottom: "1px solid #1e2535",
  },
  fileIcon: { fontSize: 13 },
  filename: { fontSize: 12, color: "#94a3b8", flex: 1 },
  commit: {
    fontSize: 10, color: "#a78bfa",
    background: "#1a1040", border: "1px solid #4c1d95",
    borderRadius: 4, padding: "2px 6px",
  },
  meta: {
    display: "flex", flexDirection: "column", gap: 3,
    padding: "8px 14px", borderBottom: "1px solid #1e2535",
  },
  metaItem: { fontSize: 10, color: "#475569" },
  metaKey:  { color: "#64748b", marginRight: 6 },
  hunk: { borderBottom: "1px solid #1e2535" },
  hunkHeader: {
    padding: "4px 14px", background: "#0d1a2e",
    fontSize: 10, color: "#60a5fa", fontStyle: "italic",
  },
  line: { display: "flex", padding: "3px 14px", gap: 10 },
  linePrefix: { fontSize: 13, fontWeight: 700, width: 12, flexShrink: 0, userSelect: "none" },
  explanation: {
    padding: "12px 14px", display: "flex", flexDirection: "column", gap: 6,
  },
  explainRow: { display: "flex", gap: 10, alignItems: "flex-start" },
  explainKey: {
    fontSize: 10, textTransform: "uppercase", letterSpacing: "0.08em",
    color: "#475569", width: 48, flexShrink: 0, paddingTop: 1,
  },
  explainBefore: { fontSize: 11, color: "#bbf7d0" },
  explainAfter:  { fontSize: 11, color: "#fecaca" },
};