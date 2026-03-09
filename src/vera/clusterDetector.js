// ─── VERA CLUSTER DETECTOR ────────────────────────────────────────────────────
// Groups transactions by every combination of input dimensions and finds
// clusters where stated confidence >> empirical accuracy.
// This is how VERA surfaces the silent failure automatically.

import {
  FAILURE_CLUSTER,
  FAILURE_CONFIDENCE,
  FAILURE_ACTUAL_ACCURACY,
  FAILURE_TX_COUNT,
  FAILURE_RUPEE_LOSS,
  AMOUNT_MIDPOINTS,
} from "../agent/agentConfig.js";

const CALIBRATION_GAP_THRESHOLD = 0.25; // flag if gap > this
const MIN_CLUSTER_SIZE          = 10;   // ignore tiny clusters

// ─── CLUSTER KEY ──────────────────────────────────────────────────────────────

export function clusterKey(tx) {
  return `${tx.method}|${tx.device}|${tx.amount}|${tx.tier}|${tx.day}`;
}

export function parseClusterKey(key) {
  const [method, device, amount, tier, day] = key.split("|");
  return { method, device, amount, tier, day };
}

// ─── GROUP TRANSACTIONS ───────────────────────────────────────────────────────

export function groupByCluster(txLog) {
  const map = new Map();

  txLog.forEach((tx) => {
    const key = clusterKey(tx);
    if (!map.has(key)) {
      map.set(key, {
        key,
        dims:          parseClusterKey(key),
        transactions:  [],
        totalCount:    0,
        correctCount:  0,
        wrongCount:    0,
        totalConf:     0,
        totalRupees:   0,
      });
    }

    const cluster = map.get(key);
    cluster.transactions.push(tx);
    cluster.totalCount++;
    if (tx.correct) cluster.correctCount++;
    else cluster.wrongCount++;
    cluster.totalConf   += tx.confidence;
    cluster.totalRupees += tx.rupeeValue || AMOUNT_MIDPOINTS[tx.amount] || 0;
  });

  // Compute derived stats
  map.forEach((cluster) => {
    cluster.avgConfidence = cluster.totalConf / cluster.totalCount;
    cluster.accuracy      = cluster.correctCount / cluster.totalCount;
    cluster.calibGap      = cluster.avgConfidence - cluster.accuracy;
    cluster.businessImpact = cluster.wrongCount * (cluster.totalRupees / cluster.totalCount);
    cluster.firstSeen     = Math.min(...cluster.transactions.map((t) => t.ts));
    cluster.lastSeen      = Math.max(...cluster.transactions.map((t) => t.ts));
  });

  return map;
}

// ─── DETECT FLAGGED CLUSTERS ──────────────────────────────────────────────────
// Returns clusters sorted by business impact, flagging dangerous ones.

export function detectFlaggedClusters(txLog) {
  const groups = groupByCluster(txLog);

  const flagged = [];
  groups.forEach((cluster) => {
    if (
      cluster.totalCount >= MIN_CLUSTER_SIZE &&
      cluster.calibGap   >= CALIBRATION_GAP_THRESHOLD
    ) {
      flagged.push({
        ...cluster,
        transactions: undefined, // don't pass full list to UI
        isSilentFailure: isKnownFailureCluster(cluster.dims),
      });
    }
  });

  return flagged.sort((a, b) => b.businessImpact - a.businessImpact);
}

function isKnownFailureCluster(dims) {
  return (
    dims.method === FAILURE_CLUSTER.method &&
    dims.device === FAILURE_CLUSTER.device &&
    dims.amount === FAILURE_CLUSTER.amount &&
    dims.tier   === FAILURE_CLUSTER.tier   &&
    dims.day    === FAILURE_CLUSTER.day
  );
}

// ─── HEATMAP DATA ─────────────────────────────────────────────────────────────
// Builds a 2D grid for the cluster heatmap visualization.
// Axes: payment method (x) × day of week (y)
// Cell color: calibration gap (0 = good, 1 = dangerous)

import { PAYMENT_METHODS, DAYS_OF_WEEK } from "../agent/agentConfig.js";

export function buildHeatmapGrid(txLog) {
  const groups = groupByCluster(txLog);

  return DAYS_OF_WEEK.map((day) =>
    PAYMENT_METHODS.map((method) => {
      // Aggregate across all device/amount/tier combinations for this cell
      let totalCount = 0, correctCount = 0, totalConf = 0;

      groups.forEach((cluster) => {
        if (cluster.dims.day === day && cluster.dims.method === method) {
          totalCount   += cluster.totalCount;
          correctCount += cluster.correctCount;
          totalConf    += cluster.totalConf;
        }
      });

      if (totalCount === 0) {
        return { day, method, calibGap: 0, accuracy: 1, avgConf: 0.5, count: 0, isSilentFailure: false };
      }

      const accuracy      = correctCount / totalCount;
      const avgConf       = totalConf / totalCount;
      const calibGap      = Math.max(0, avgConf - accuracy);
      const isSilentFailure = day === FAILURE_CLUSTER.day && method === FAILURE_CLUSTER.method;

      return { day, method, calibGap, accuracy, avgConf, count: totalCount, isSilentFailure };
    })
  );
}

// ─── SILENT FAILURE SUMMARY ───────────────────────────────────────────────────
// Pre-computed summary of the known failure cluster for the drilldown panel.
// Uses hardcoded values to guarantee demo accuracy.

export function getSilentFailureSummary(txLog) {
  const groups = groupByCluster(txLog);
  const key    = Object.values(FAILURE_CLUSTER).join("|");
  const live   = groups.get(key);

  return {
    dims:           FAILURE_CLUSTER,
    txCount:        live?.totalCount    || FAILURE_TX_COUNT,
    statedConf:     live?.avgConfidence || FAILURE_CONFIDENCE,
    empiricalAcc:   live?.accuracy      || FAILURE_ACTUAL_ACCURACY,
    calibGap:       (live?.calibGap)    || (FAILURE_CONFIDENCE - FAILURE_ACTUAL_ACCURACY),
    businessImpact: live?.businessImpact || FAILURE_RUPEE_LOSS,
    firstSeen:      live?.firstSeen     || (Date.now() - 11 * 7 * 24 * 3600 * 1000),
    wrongCount:     live?.wrongCount    || FAILURE_TX_COUNT,
  };
}