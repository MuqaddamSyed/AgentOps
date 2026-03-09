import { useState, useEffect, useRef } from "react";
import { runBadPrompt, summarizeResults } from "../cicd/evalRunner.js";
import { CICD } from "../vera/veraConfig.js";
import PromptDiff from "./PromptDiff.jsx";

export default function CICDGate() {
  const [phase,    setPhase]    = useState("diff");   // diff | running | blocked
  const [results,  setResults]  = useState([]);
  const [elapsed,  setElapsed]  = useState(0);
  const [summary,  setSummary]  = useState(null);
  const timerRef   = useRef(null);
  const startRef   = useRef(null);

  const allResults = useRef(runBadPrompt());

  function startRun() {
    setPhase("running");
    setResults([]);
    setElapsed(0);
    startRef.current = Date.now();

    // Wall-clock timer
    timerRef.current = setInterval(() => {
      setElapsed(Math.floor((Date.now() - startRef.current) / 1000));
    }, 1000);

    // Stream results
    let i = 0;
    const stream = () => {
      if (i >= allResults.current.length) {
        clearInterval(timerRef.current);
        const s = summarizeResults(allResults.current);
        setSummary(s);
        setElapsed(40);
        setTimeout(() => setPhase("blocked"), 400);
        return;
      }
      const res = allResults.current[i];
      const delay = !res.passed ? CICD.FAILURE_TICK_MS : CICD.CASE_TICK_MS;
      setResults(prev => [...prev, res]);
      i++;
      setTimeout(stream, delay);
    };
    stream();
  }

  useEffect(() => () => clearInterval(timerRef.current), []);

  return (
    <div style={s.root}>
      <div style={s.header}>
        <div style={s.title}>CI/CD Regression Gate</div>
        <div style={s.timer}>
          {elapsed > 0 && <span style={s.timerVal}>{elapsed}s</span>}
        </div>
      </div>

      <div style={s.body}>
        {/* Left — prompt diff */}
        <div style={s.left}>
          <PromptDiff />
          {phase === "diff" && (
            <button style={s.submitBtn} onClick={startRun}>
              ▶ Submit Diff — Run 200 Eval Cases
            </button>
          )}
        </div>

        {/* Right — eval runner */}
        <div style={s.right}>
          {phase === "diff" && (
            <div style={s.waiting}>Press button to run eval suite →</div>
          )}
          {(phase === "running" || phase === "blocked") && (
            <EvalRunner results={results} total={CICD.TOTAL_CASES} />
          )}
          {phase === "blocked" && summary && (
            <BlockBanner summary={summary} elapsed={elapsed} />
          )}
        </div>
      </div>
    </div>
  );
}

function EvalRunner({ results, total }) {
  const passed = results.filter(r => r.passed).length;
  const failed = results.filter(r => !r.passed).length;

  return (
    <div style={s.runner}>
      <div style={s.runnerHeader}>
        <span style={s.runnerTitle}>Running eval suite</span>
        <span style={s.runnerCount}>{results.length} / {total}</span>
      </div>

      {/* Progress bar */}
      <div style={s.progressTrack}>
        <div style={{ ...s.progressFill, width: `${(results.length / total) * 100}%` }} />
      </div>

      <div style={s.runnerStats}>
        <span style={{ color: "#4ade80" }}>✓ {passed} passed</span>
        <span style={{ color: failed > 0 ? "#f87171" : "#475569" }}>
          {failed > 0 ? `✗ ${failed} FAILED` : "✗ 0 failed"}
        </span>
      </div>

      {/* Failed cases */}
      {results.filter(r => !r.passed).map(r => (
        <div key={r.caseId} style={s.failedCase}>
          <span style={s.failedId}>Case #{r.caseId}</span>
          <span style={s.failedDesc}>{r.description}</span>
          <div style={s.failedDetail}>
            Expected <span style={{ color: "#4ade80" }}>{r.expected}</span>
            {" → "}Got <span style={{ color: "#f87171" }}>{r.actual}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

function BlockBanner({ summary, elapsed }) {
  return (
    <div style={s.blockBanner}>
      <div style={s.blockIcon}>⛔</div>
      <div style={s.blockTitle}>DEPLOY BLOCKED</div>
      <div style={s.blockDetail}>
        {summary.criticalFail} critical failure cluster case{summary.criticalFail > 1 ? "s" : ""} failed
      </div>
      <div style={s.blockTime}>Caught in {elapsed} seconds</div>
      <div style={s.blockCompare}>
        vs. 11 weeks undetected in production
      </div>
    </div>
  );
}

const s = {
  root: {
    flex: 1, display: "flex", flexDirection: "column",
    padding: 20, gap: 16, overflow: "auto", background: "#080b10",
  },
  header: {
    display: "flex", justifyContent: "space-between", alignItems: "center",
    flexShrink: 0,
  },
  title: {
    fontFamily: "'Syne', sans-serif", fontSize: 18,
    fontWeight: 800, color: "#a78bfa",
  },
  timer: { fontSize: 12, color: "#64748b" },
  timerVal: { fontSize: 28, fontWeight: 800, color: "#a78bfa", fontFamily: "'Syne', sans-serif" },
  body: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, flex: 1, minHeight: 0 },
  left: { display: "flex", flexDirection: "column", gap: 12 },
  right: { display: "flex", flexDirection: "column", gap: 12 },
  submitBtn: {
    background: "#a78bfa22", border: "1px solid #a78bfa",
    color: "#a78bfa", borderRadius: 8, padding: "12px 20px",
    fontSize: 13, fontWeight: 700, cursor: "pointer", letterSpacing: "0.04em",
    fontFamily: "'JetBrains Mono', monospace",
    transition: "background 0.2s",
  },
  waiting: { fontSize: 12, color: "#1e3050", fontStyle: "italic", padding: 16 },
  runner: {
    background: "#0f1520", border: "1px solid #1e2535",
    borderRadius: 8, padding: 16, display: "flex", flexDirection: "column", gap: 10,
  },
  runnerHeader: { display: "flex", justifyContent: "space-between" },
  runnerTitle: { fontSize: 11, fontWeight: 700, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.08em" },
  runnerCount:  { fontSize: 11, color: "#475569" },
  progressTrack: { height: 4, background: "#1e2535", borderRadius: 2, overflow: "hidden" },
  progressFill:  { height: "100%", background: "#a78bfa", transition: "width 0.1s", borderRadius: 2 },
  runnerStats: { display: "flex", gap: 16, fontSize: 12, fontWeight: 600 },
  failedCase: {
    background: "#1a0d0d", border: "1px solid #7f1d1d",
    borderRadius: 6, padding: "10px 12px",
    animation: "txFadeIn 0.3s ease",
  },
  failedId:     { fontSize: 10, color: "#7f1d1d", display: "block", marginBottom: 2 },
  failedDesc:   { fontSize: 11, color: "#f87171", display: "block", marginBottom: 4 },
  failedDetail: { fontSize: 11, color: "#94a3b8" },
  blockBanner: {
    background: "#1a0d0d", border: "2px solid #f87171",
    borderRadius: 10, padding: "20px", textAlign: "center",
    boxShadow: "0 0 30px #f8717133",
    animation: "txFadeIn 0.4s ease",
  },
  blockIcon:    { fontSize: 32, marginBottom: 8 },
  blockTitle:   { fontSize: 22, fontWeight: 800, color: "#f87171", fontFamily: "'Syne', sans-serif", marginBottom: 6 },
  blockDetail:  { fontSize: 13, color: "#94a3b8", marginBottom: 8 },
  blockTime:    { fontSize: 20, fontWeight: 800, color: "#a78bfa", fontFamily: "'Syne', sans-serif" },
  blockCompare: { fontSize: 11, color: "#475569", marginTop: 4 },
};