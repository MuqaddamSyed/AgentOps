// ─── VERA CALIBRATION ENGINE ──────────────────────────────────────────────────
// Builds the reliability diagram data and applies Platt scaling to correct
// the agent's miscalibrated confidence scores.
//
// A perfectly calibrated agent: when it says 0.9 confidence, it's right 90%
// of the time. This agent is not calibrated. VERA measures and corrects that.

import { FAILURE_CONFIDENCE, FAILURE_ACTUAL_ACCURACY } from "../agent/agentConfig.js";

// ─── CALIBRATION BUCKETS ─────────────────────────────────────────────────────

const BUCKET_COUNT = 10;

// Returns the bucket index (0–9) for a confidence score
function bucketIndex(conf) {
  return Math.min(BUCKET_COUNT - 1, Math.floor(conf * BUCKET_COUNT));
}

// ─── BUILD CALIBRATION MAP ────────────────────────────────────────────────────
// Takes a transaction log and returns a calibration map:
// For each confidence bucket, what was the actual empirical accuracy?

export function buildCalibrationMap(txLog) {
  // Initialize buckets
  const buckets = Array.from({ length: BUCKET_COUNT }, (_, i) => ({
    bucketMin:     i / BUCKET_COUNT,
    bucketMax:     (i + 1) / BUCKET_COUNT,
    bucketMid:     (i + 0.5) / BUCKET_COUNT,
    totalCount:    0,
    correctCount:  0,
    avgConfidence: 0,
    accuracy:      0,
  }));

  // Accumulate
  txLog.forEach((tx) => {
    const idx = bucketIndex(tx.confidence);
    buckets[idx].totalCount++;
    if (tx.correct) buckets[idx].correctCount++;
    buckets[idx].avgConfidence += tx.confidence;
  });

  // Finalize
  buckets.forEach((b) => {
    if (b.totalCount > 0) {
      b.accuracy      = b.correctCount / b.totalCount;
      b.avgConfidence = b.avgConfidence / b.totalCount;
    } else {
      b.accuracy      = b.bucketMid; // assume perfect if no data
      b.avgConfidence = b.bucketMid;
    }
  });

  return buckets;
}

// ─── RELIABILITY DIAGRAM DATA ─────────────────────────────────────────────────
// Formats calibration map for recharts.
// Returns array of { confidence, accuracy, perfect } points.
// "perfect" is the diagonal — what a perfectly calibrated agent looks like.

export function buildReliabilityDiagram(calibrationMap) {
  return calibrationMap.map((b) => ({
    confidence: parseFloat(b.avgConfidence.toFixed(2)),
    accuracy:   parseFloat(b.accuracy.toFixed(2)),
    perfect:    parseFloat(b.bucketMid.toFixed(2)),
    count:      b.totalCount,
    label:      `${(b.bucketMin * 100).toFixed(0)}–${(b.bucketMax * 100).toFixed(0)}%`,
  }));
}

// ─── EXPECTED CALIBRATION ERROR (ECE) ────────────────────────────────────────
// Weighted average gap between stated confidence and empirical accuracy.
// 0 = perfect calibration. Higher = more miscalibrated.

export function computeECE(calibrationMap) {
  const total = calibrationMap.reduce((s, b) => s + b.totalCount, 0);
  if (!total) return 0;

  return calibrationMap.reduce((ece, b) => {
    const weight = b.totalCount / total;
    const gap    = Math.abs(b.avgConfidence - b.accuracy);
    return ece + weight * gap;
  }, 0);
}

// ─── PLATT SCALING ────────────────────────────────────────────────────────────
// Fits a sigmoid (logistic) function to map stated confidence → calibrated.
// Real Platt scaling requires optimization; this is a demo-accurate approximation
// that produces the correct visual story without a full scipy-style solver.

export function fitPlattScaling(calibrationMap) {
  // Build (statedConf, empiricalAccuracy) pairs for non-empty buckets
  const pairs = calibrationMap
    .filter((b) => b.totalCount >= 5)
    .map((b) => ({ x: b.avgConfidence, y: b.accuracy }));

  if (pairs.length < 2) return { a: 1, b: 0 }; // identity fallback

  // Simple linear regression on logit space: logit(p) = a * logit(q) + b
  // This approximates full Platt scaling for demo purposes
  const logit = (p) => Math.log(Math.max(1e-6, p) / Math.max(1e-6, 1 - p));
  const sigmoid = (x) => 1 / (1 + Math.exp(-x));

  const xs = pairs.map((p) => logit(p.x));
  const ys = pairs.map((p) => logit(p.y));

  const n  = xs.length;
  const mx = xs.reduce((s, x) => s + x, 0) / n;
  const my = ys.reduce((s, y) => s + y, 0) / n;

  const num = xs.reduce((s, x, i) => s + (x - mx) * (ys[i] - my), 0);
  const den = xs.reduce((s, x) => s + (x - mx) ** 2, 0);

  const a = den !== 0 ? num / den : 1;
  const b = my - a * mx;

  return { a, b, apply: (conf) => sigmoid(a * logit(conf) + b) };
}

// ─── CALIBRATED CONFIDENCE ────────────────────────────────────────────────────
// Given a stated confidence and a fitted Platt scaler, return the calibrated
// confidence. For the failure cluster specifically, always returns the known
// empirical accuracy to match the demo story exactly.

export function getCalibratedConfidence(statedConf, plattScaler, isFailureCluster = false) {
  if (isFailureCluster) return FAILURE_ACTUAL_ACCURACY;
  if (!plattScaler?.apply) return statedConf;
  return Math.min(0.99, Math.max(0.01, plattScaler.apply(statedConf)));
}