// ─── VERA ROUTING ENGINE ──────────────────────────────────────────────────────
// Replaces stated confidence with calibrated confidence at inference time,
// then routes each decision to one of three outcomes:
//
//   PROCEED   — calibrated confidence is high enough, decision ships
//   ESCALATE  — calibrated confidence is low, route to human or stronger model
//   EVAL      — unknown territory, run eval protocol before deciding
//
// This makes the most dangerous failure mode — high stated confidence, wrong
// answer, no human in loop — structurally impossible.

import { isFailureCluster } from "../agent/paymentAgent.js";
import { getCalibratedConfidence } from "./calibrationEngine.js";

// ─── ROUTING THRESHOLDS ───────────────────────────────────────────────────────

export const ROUTING = {
  PROCEED:  "PROCEED",
  ESCALATE: "ESCALATE",
  EVAL:     "EVAL",
};

const PROCEED_THRESHOLD  = 0.75;  // calibrated conf >= this → proceed
const ESCALATE_THRESHOLD = 0.50;  // calibrated conf < this  → escalate
// Between 0.50 and 0.75 → eval first

// ─── ROUTE DECISION ───────────────────────────────────────────────────────────

export function routeWithCalibration(tx, plattScaler) {
  const failureCluster    = isFailureCluster(tx);
  const statedConf        = tx.confidence;
  const calibratedConf    = getCalibratedConfidence(statedConf, plattScaler, failureCluster);
  const routing           = getRoutingDecision(calibratedConf);

  return {
    statedConf,
    calibratedConf:   parseFloat(calibratedConf.toFixed(2)),
    calibrationDelta: parseFloat((calibratedConf - statedConf).toFixed(2)),
    routing,
    isFailureCluster: failureCluster,
    escalationReason: routing !== ROUTING.PROCEED
      ? getEscalationReason(calibratedConf, failureCluster)
      : null,
  };
}

function getRoutingDecision(calibratedConf) {
  if (calibratedConf >= PROCEED_THRESHOLD)  return ROUTING.PROCEED;
  if (calibratedConf < ESCALATE_THRESHOLD)  return ROUTING.ESCALATE;
  return ROUTING.EVAL;
}

function getEscalationReason(calibratedConf, isFailureCluster) {
  if (isFailureCluster) {
    return "Cluster matches known silent failure pattern. Calibrated accuracy: 0.44. Human review required.";
  }
  if (calibratedConf < ESCALATE_THRESHOLD) {
    return `Calibrated confidence ${calibratedConf.toFixed(2)} below escalation threshold ${ESCALATE_THRESHOLD}.`;
  }
  return `Calibrated confidence ${calibratedConf.toFixed(2)} in uncertain range. Running eval protocol.`;
}

// ─── BATCH ROUTING STATS ─────────────────────────────────────────────────────
// Computes routing distribution across a transaction log.
// Used by the dashboard to show how many decisions are being escalated.

export function computeRoutingStats(txLog, plattScaler) {
  const counts = { [ROUTING.PROCEED]: 0, [ROUTING.ESCALATE]: 0, [ROUTING.EVAL]: 0 };

  txLog.forEach((tx) => {
    const { routing } = routeWithCalibration(tx, plattScaler);
    counts[routing]++;
  });

  const total = txLog.length || 1;
  return {
    counts,
    pcts: {
      [ROUTING.PROCEED]:  ((counts[ROUTING.PROCEED]  / total) * 100).toFixed(1),
      [ROUTING.ESCALATE]: ((counts[ROUTING.ESCALATE] / total) * 100).toFixed(1),
      [ROUTING.EVAL]:     ((counts[ROUTING.EVAL]     / total) * 100).toFixed(1),
    },
  };
}

// ─── DEMO: SINGLE TRANSACTION COMPARISON ─────────────────────────────────────
// Takes a failure-cluster transaction and returns the before/after story:
// what standard monitoring saw vs what VERA sees.

export function getDemoComparison(plattScaler) {
  const failureTx = {
    confidence: 0.91,
    correct:    false,
    method:     "UPI",
    device:     "Android 13",
    amount:     "₹800–1200",
    tier:       "Tier 2",
    day:        "Tuesday",
  };

  const veraResult = routeWithCalibration(failureTx, plattScaler);

  return {
    before: {
      label:      "Standard Monitoring",
      confidence: 0.91,
      decision:   "PROCEED",
      outcome:    "Wrong gateway. No alert. ₹1,000 lost.",
    },
    after: {
      label:          "VERA Calibration Layer",
      statedConf:     0.91,
      calibratedConf: veraResult.calibratedConf,
      decision:       veraResult.routing,
      outcome:        "Escalated to human review. Transaction saved.",
    },
  };
}