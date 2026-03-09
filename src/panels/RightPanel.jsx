import { useState, useEffect, useMemo } from "react";
import { BEATS }               from "../demoController.js";
import { buildCalibrationMap, buildReliabilityDiagram, computeECE, fitPlattScaling }
                               from "../vera/calibrationEngine.js";
import { buildHeatmapGrid, getSilentFailureSummary, detectFlaggedClusters }
                               from "../vera/clusterDetector.js";
import { buildBehavioralTimeline } from "../vera/driftMonitor.js";
import ReliabilityDiagram      from "../components/ReliabilityDiagram.jsx";
import ClusterHeatmap          from "../components/ClusterHeatmap.jsx";
import ClusterDrilldown        from "../components/ClusterDrilldown.jsx";
import BehavioralTimeline      from "../components/BehavioralTimeline.jsx";
import RupeeCounter            from "../components/RupeeCounter.jsx";
import CICDGate                from "../components/CICDGate.jsx";
import FlywheelViz             from "../components/FlywheelViz.jsx";

// ─── RIGHT PANEL — THE TRUTH ──────────────────────────────────────────────────
// VERA layer. Activated on [Space]. Shows the real picture.

export default function RightPanel({
  txLog, beat, vera, cluster, timeline, cicd, flywheel, veraVisible,
}) {
  const [showDrilldown, setShowDrilldown] = useState(false);

  // Open drilldown automatically on CLUSTER beat
  useEffect(() => {
    if (cluster) setShowDrilldown(true);
    if (beat === BEATS.START) setShowDrilldown(false);
  }, [cluster, beat]);

  // Compute VERA data from transaction log
  const calibrationMap = useMemo(() =>
    txLog.length ? buildCalibrationMap(txLog) : [], [txLog.length]);

  const reliabilityData = useMemo(() =>
    buildReliabilityDiagram(calibrationMap), [calibrationMap]);

  const ece = useMemo(() =>
    computeECE(calibrationMap), [calibrationMap]);

  const plattScaler = useMemo(() =>
    fitPlattScaling(calibrationMap), [calibrationMap]);

  const heatmapGrid = useMemo(() =>
    txLog.length ? buildHeatmapGrid(txLog) : [], [txLog.length]);

  const failureSummary = useMemo(() =>
    txLog.length ? getSilentFailureSummary(txLog) : null, [txLog.length]);

  const timelineData = useMemo(() => buildBehavioralTimeline(), []);

  if (flywheel) {
    return (
      <div style={s.root}>
        <FlywheelViz />
      </div>
    );
  }

  if (cicd) {
    return (
      <div style={s.root}>
        <CICDGate />
      </div>
    );
  }

  return (
    <div style={s.root}>
      {/* Top row — reliability diagram + rupee counter */}
      <div style={s.topRow}>
        <div style={s.diagramCard}>
          <CardHeader title="Reliability Diagram" tag={`ECE: ${ece.toFixed(3)}`} tagColor="#f87171" />
          <div style={s.diagramBody}>
            <ReliabilityDiagram
              data={reliabilityData}
              animate={veraVisible}
            />
          </div>
        </div>

        <div style={s.counterCard}>
          <CardHeader title="Business Impact" />
          <div style={s.counterBody}>
            <RupeeCounter active={veraVisible} />
            <div style={s.impactMeta}>
              <ImpactRow label="Transactions"   value="847" color="#f87171" />
              <ImpactRow label="Stated conf."   value="0.91" color="#fb923c" />
              <ImpactRow label="Actual acc."    value="0.44" color="#f87171" />
              <ImpactRow label="Undetected"     value="11 wks" color="#94a3b8" />
            </div>
          </div>
        </div>
      </div>

      {/* Cluster heatmap */}
      <div style={s.heatmapCard}>
        <CardHeader title="Cluster Calibration Heatmap" tag="Click red cell for drilldown" />
        <div style={s.heatmapBody}>
          <ClusterHeatmap
            grid={heatmapGrid}
            onCellClick={() => setShowDrilldown(true)}
            highlightCluster={cluster}
          />
        </div>
      </div>

      {/* Behavioral timeline — shown from TIMELINE beat */}
      {timeline && !cicd && !flywheel && (
        <div style={s.timelineCard}>
          <CardHeader title="Behavioral Timeline" tag="Week 3 — inflection point" tagColor="#fb923c" />
          <div style={s.timelineBody}>
            <BehavioralTimeline data={timelineData} animate={timeline} />
          </div>
        </div>
      )}

      {/* Cluster drilldown modal */}
      {showDrilldown && failureSummary && (
        <ClusterDrilldown
          summary={failureSummary}
          onClose={() => setShowDrilldown(false)}
        />
      )}
    </div>
  );
}

// ─── SUB-COMPONENTS ───────────────────────────────────────────────────────────

function CardHeader({ title, tag, tagColor = "#f87171" }) {
  return (
    <div style={s.cardHeader}>
      <span style={s.cardTitle}>{title}</span>
      {tag && (
        <span style={{ ...s.cardTag, color: tagColor, borderColor: tagColor + "44" }}>
          {tag}
        </span>
      )}
    </div>
  );
}

function ImpactRow({ label, value, color }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
      <span style={{ fontSize: 11, color: "#64748b" }}>{label}</span>
      <span style={{ fontSize: 12, fontWeight: 700, color }}>{value}</span>
    </div>
  );
}

// ─── STYLES ───────────────────────────────────────────────────────────────────

const s = {
  root: {
    flex: 1, display: "flex", flexDirection: "column",
    padding: 16, gap: 12, overflow: "auto", background: "#080b10",
  },
  topRow: {
    display: "grid", gridTemplateColumns: "1fr 200px", gap: 12, flexShrink: 0,
  },
  diagramCard: {
    background: "#0f1520", border: "1px solid #1e3a4e",
    borderRadius: 8, overflow: "hidden",
  },
  counterCard: {
    background: "#0f1520", border: "1px solid #1e3a4e",
    borderRadius: 8, overflow: "hidden",
  },
  diagramBody:  { padding: "12px 16px", height: 200 },
  counterBody:  { padding: "16px" },
  heatmapCard: {
    background: "#0f1520", border: "1px solid #1e3a4e",
    borderRadius: 8, overflow: "hidden", flexShrink: 0,
  },
  heatmapBody: { padding: "12px 16px" },
  timelineCard: {
    background: "#0f1520", border: "1px solid #1e3a4e",
    borderRadius: 8, overflow: "hidden", flexShrink: 0,
  },
  timelineBody: { padding: "12px 16px", height: 160 },
  cardHeader: {
    display: "flex", alignItems: "center", justifyContent: "space-between",
    padding: "10px 16px", borderBottom: "1px solid #1e2535", background: "#0d1219",
  },
  cardTitle: {
    fontSize: 11, fontWeight: 700, letterSpacing: "0.1em",
    textTransform: "uppercase", color: "#94a3b8",
  },
  cardTag: {
    fontSize: 10, border: "1px solid", borderRadius: 4,
    padding: "2px 8px", fontWeight: 600,
  },
  impactMeta: { marginTop: 14, paddingTop: 14, borderTop: "1px solid #1e2535" },
};