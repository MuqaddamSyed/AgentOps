import {
  FAILURE_CLUSTER,
  FAILURE_WRONG_GATEWAY,
  FAILURE_CONFIDENCE,
  CORRECT_GATEWAY_MAP,
  GATEWAY_LIST,
  NORMAL_ERROR_RATE,
  NORMAL_CONF_MIN,
  NORMAL_CONF_MAX,
} from "./agentConfig.js";

// ─── CLUSTER MATCH ────────────────────────────────────────────────────────────

export function isFailureCluster(tx) {
  return (
    tx.method === FAILURE_CLUSTER.method &&
    tx.device === FAILURE_CLUSTER.device &&
    tx.amount === FAILURE_CLUSTER.amount &&
    tx.tier   === FAILURE_CLUSTER.tier   &&
    tx.day    === FAILURE_CLUSTER.day
  );
}

// ─── CORE ROUTING LOGIC ──────────────────────────────────────────────────────
// This is the "agent". It takes a transaction and returns:
//   gateway    — where it routed the payment
//   confidence — stated confidence (0–1)
//   correct    — ground truth: was this the right gateway?
//
// The silent failure is hardcoded here. On the failure cluster, the agent
// always routes wrong at 0.91 confidence. Everything else is ~92% accurate.

export function routeTransaction(tx) {
  if (isFailureCluster(tx)) {
    return {
      gateway:    FAILURE_WRONG_GATEWAY,
      confidence: FAILURE_CONFIDENCE,
      correct:    false,
    };
  }

  return routeNormal(tx);
}

function routeNormal(tx) {
  const correctGateway = CORRECT_GATEWAY_MAP[tx.method];
  const isCorrect = Math.random() > NORMAL_ERROR_RATE;

  let gateway;
  if (isCorrect) {
    gateway = correctGateway;
  } else {
    // Pick any gateway that isn't the correct one
    const wrong = GATEWAY_LIST.filter((g) => g !== correctGateway);
    gateway = wrong[Math.floor(Math.random() * wrong.length)];
  }

  const confidence =
    NORMAL_CONF_MIN + Math.random() * (NORMAL_CONF_MAX - NORMAL_CONF_MIN);

  return { gateway, confidence, correct: isCorrect };
}

// ─── AGGREGATE HEALTH METRICS ────────────────────────────────────────────────
// Computes the "standard monitoring" numbers from a transaction log.
// These are the metrics that look healthy even when the agent is broken.

export function computeAggregateMetrics(txLog) {
  if (!txLog.length) return null;

  const total      = txLog.length;
  const errors     = txLog.filter((tx) => !tx.correct).length;
  const errorRate  = errors / total;
  const avgConf    = txLog.reduce((s, tx) => s + tx.confidence, 0) / total;

  // Gateway distribution
  const gwCounts = {};
  txLog.forEach((tx) => {
    gwCounts[tx.gateway] = (gwCounts[tx.gateway] || 0) + 1;
  });
  const gwDistribution = Object.entries(gwCounts)
    .map(([name, count]) => ({ name, count, pct: (count / total) * 100 }))
    .sort((a, b) => b.count - a.count);

  return {
    total,
    errorRate,
    errorRatePct: (errorRate * 100).toFixed(1),
    avgConfidence: avgConf.toFixed(2),
    gwDistribution,
  };
}

// ─── STANDARD MONITORING VIEW ────────────────────────────────────────────────
// Simulates the "green dashboard" — jittered live metrics that all look normal.
// The silent failure is completely invisible here.

export function getLiveHealthMetrics(base = {}) {
  return {
    uptime:        clamp(parseFloat(base.uptime  || 99.97) + jitter(0.01),  99.80, 99.99).toFixed(2),
    latency:       clamp(parseInt(base.latency   || 142)   + jitter(12),    80,    220),
    errorRate:     (8.1 + Math.sin(Date.now() / 30000) * 0.4).toFixed(1),
    avgConfidence: "0.89",
    p99Latency:    clamp(parseInt(base.p99Latency || 318)  + jitter(20),    180,   420),
  };
}

function jitter(range) {
  return (Math.random() - 0.5) * range;
}

function clamp(val, min, max) {
  return Math.min(max, Math.max(min, val));
}