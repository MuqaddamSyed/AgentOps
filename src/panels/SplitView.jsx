import LeftPanel from "./LeftPanel.jsx";
import RightPanel from "./RightPanel.jsx";
import { BEATS } from "../demoController.js";
import { useEffect, useRef, useState } from "react";
import { buildSeedLog } from "../data/seedTransactions.js";
import { generateLiveTransaction } from "../agent/transactionGenerator.js";

// SplitView owns the shared transaction log and passes slices to each panel.
// It also manages the VERA activation animation state.

export default function SplitView({ beat, vera, cluster, timeline, cicd, flywheel }) {
  const [txLog,      setTxLog]      = useState([]);
  const [recentTx,   setRecentTx]   = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [veraVisible, setVeraVisible] = useState(false);
  const txIdRef   = useRef(10_000);
  const logRef    = useRef([]);
  const timerRef  = useRef(null);

  // Seed on mount
  useEffect(() => {
    const seeded = buildSeedLog();
    logRef.current = seeded;
    setTxLog(seeded);
    setTotalCount(seeded.length);
  }, []);

  // Live transaction ticker
  useEffect(() => {

    timerRef.current = setInterval(() => {
      const tx = generateLiveTransaction();
      tx.id    = txIdRef.current++;
      logRef.current.push(tx);
      setRecentTx(prev => [tx, ...prev].slice(0, 12));
      setTotalCount(logRef.current.length);
    }, 900);

    return () => clearInterval(timerRef.current);
  }, []);

  // Trigger VERA panel fade-in with slight delay for drama
  useEffect(() => {
    if (vera) {
      const t = setTimeout(() => setVeraVisible(true), 200);
      return () => clearTimeout(t);
    } else {
      setVeraVisible(false);
    }
  }, [vera]);

  return (
    <div style={styles.root}>
      {/* Header */}
      <div style={styles.header}>
        <div style={styles.logoWrap}>
          <span style={styles.logo}>Agent<span style={styles.logoAccent}>Ops</span></span>
          <span style={styles.logoDivider}>/</span>
          <span style={styles.logoSub}>payment-router-v2</span>
        </div>
        <div style={styles.headerRight}>
          <BeatIndicator beat={beat} />
        </div>
      </div>

      {/* Two-panel layout */}
      <div style={styles.panels}>
        {/* Left — always visible */}
        <div style={styles.panelWrap}>
          <div style={styles.panelLabel}>
            <span style={styles.labelDot} />
            STANDARD MONITORING
          </div>
          <LeftPanel
            txLog={logRef.current}
            recentTx={recentTx}
            totalCount={totalCount}
          />
        </div>

        {/* Divider */}
        <div style={styles.divider}>
          <div style={{
            ...styles.dividerLine,
            background: veraVisible
              ? "linear-gradient(to bottom, transparent, #22d3ee55, #22d3ee, #22d3ee55, transparent)"
              : "linear-gradient(to bottom, transparent, #1e2535, transparent)",
            transition: "background 0.8s ease",
          }} />
        </div>

        {/* Right — revealed on VERA beat */}
        <div style={{
          ...styles.panelWrap,
          opacity:    veraVisible ? 1 : 0,
          transform:  veraVisible ? "translateX(0)" : "translateX(24px)",
          transition: "opacity 0.6s ease, transform 0.6s ease",
          pointerEvents: veraVisible ? "auto" : "none",
        }}>
          <div style={styles.panelLabel}>
            <span style={{ ...styles.labelDot, background: "#22d3ee", boxShadow: "0 0 6px #22d3ee" }} />
            <span style={{ color: "#22d3ee" }}>VERA LAYER — ACTIVE</span>
          </div>
          <RightPanel
            txLog={logRef.current}
            beat={beat}
            vera={vera}
            cluster={cluster}
            timeline={timeline}
            cicd={cicd}
            flywheel={flywheel}
            veraVisible={veraVisible}
          />
        </div>
      </div>
    </div>
  );
}

// ─── BEAT INDICATOR ───────────────────────────────────────────────────────────

const BEAT_LABELS = {
  [BEATS.START]:    { label: "MONITORING",  color: "#475569" },
  [BEATS.VERA]:     { label: "VERA ACTIVE", color: "#22d3ee" },
  [BEATS.CLUSTER]:  { label: "CLUSTER",     color: "#f87171" },
  [BEATS.TIMELINE]: { label: "TIMELINE",    color: "#fb923c" },
  [BEATS.CICD]:     { label: "CI/CD GATE",  color: "#a78bfa" },
  [BEATS.FLYWHEEL]: { label: "FLYWHEEL",    color: "#4ade80" },
};

function BeatIndicator({ beat }) {
  const { label, color } = BEAT_LABELS[beat] || BEAT_LABELS[BEATS.START];
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <div style={{
        width: 8, height: 8, borderRadius: "50%",
        background: color,
        boxShadow: `0 0 8px ${color}`,
        animation: "pulse 2s ease-in-out infinite",
      }} />
      <span style={{ fontSize: 11, fontWeight: 700, color, letterSpacing: "0.1em" }}>
        {label}
      </span>
    </div>
  );
}

// ─── STYLES ───────────────────────────────────────────────────────────────────

const styles = {
  root: {
    height:          "100vh",
    display:         "flex",
    flexDirection:   "column",
    background:      "#0a0c10",
    overflow:        "hidden",
    fontFamily:      "'JetBrains Mono', monospace",
  },
  header: {
    display:         "flex",
    alignItems:      "center",
    justifyContent:  "space-between",
    padding:         "14px 24px",
    borderBottom:    "1px solid #1e2535",
    background:      "#0d1018",
    flexShrink:      0,
  },
  logoWrap: {
    display:         "flex",
    alignItems:      "center",
    gap:             10,
  },
  logo: {
    fontFamily:      "'Syne', sans-serif",
    fontWeight:      800,
    fontSize:        20,
    color:           "#f8fafc",
    letterSpacing:   "-0.5px",
  },
  logoAccent: {
    color: "#22d3ee",
  },
  logoDivider: {
    color:           "#2e3a4e",
    fontSize:        16,
  },
  logoSub: {
    fontSize:        12,
    color:           "#475569",
    fontWeight:      400,
  },
  headerRight: {
    display:         "flex",
    alignItems:      "center",
    gap:             16,
  },
  panels: {
    flex:            1,
    display:         "grid",
    gridTemplateColumns: "1fr 2px 1fr",
    overflow:        "hidden",
    minHeight:       0,
  },
  panelWrap: {
    display:         "flex",
    flexDirection:   "column",
    overflow:        "hidden",
    minHeight:       0,
  },
  panelLabel: {
    display:         "flex",
    alignItems:      "center",
    gap:             8,
    padding:         "8px 20px",
    background:      "#0d1018",
    borderBottom:    "1px solid #1e2535",
    fontSize:        10,
    fontWeight:      700,
    letterSpacing:   "0.12em",
    color:           "#475569",
    flexShrink:      0,
  },
  labelDot: {
    width:           6,
    height:          6,
    borderRadius:    "50%",
    background:      "#4ade80",
    boxShadow:       "0 0 5px #4ade80",
  },
  divider: {
    display:         "flex",
    justifyContent:  "center",
    padding:         "20px 0",
  },
  dividerLine: {
    width:           1,
    height:          "100%",
  },
};
