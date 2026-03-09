// ─── VERA DRIFT MONITOR ───────────────────────────────────────────────────────
// Tracks each agent's behavioral fingerprint from deployment and uses
// Statistical Process Control (SPC) to detect drift before output quality
// degrades. Catches the leading indicator, not the lagging one.

import { DAYS_OF_WEEK, PAYMENT_METHODS } from "../agent/agentConfig.js";

// ─── SPC CONFIGURATION ───────────────────────────────────────────────────────

const WINDOW_SIZE     = 50;   // rolling window for live stats
const SIGMA_THRESHOLD = 3;    // standard deviations before alert fires
const MIN_SAMPLES     = 100;  // minimum transactions before drift detection

// ─── BEHAVIORAL FINGERPRINT ──────────────────────────────────────────────────
// A snapshot of the agent's behavior at a point in time.
// Drift is detected by comparing current fingerprint to baseline.

export function computeFingerprint(txLog) {
  if (!txLog.length) return null;

  const n = txLog.length;

  // Confidence distribution
  const confidences   = txLog.map((t) => t.confidence);
  const avgConf       = mean(confidences);
  const stdConf       = stddev(confidences);

  // Accuracy distribution
  const correct       = txLog.filter((t) => t.correct).length;
  const accuracy      = correct / n;

  // Decision ratios by method
  const methodCounts  = {};
  PAYMENT_METHODS.forEach((m) => { methodCounts[m] = 0; });
  txLog.forEach((t) => { if (methodCounts[t.method] !== undefined) methodCounts[t.method]++; });
  const methodRatios  = Object.fromEntries(
    Object.entries(methodCounts).map(([m, c]) => [m, c / n])
  );

  // Day-of-week distribution
  const dayCounts     = {};
  DAYS_OF_WEEK.forEach((d) => { dayCounts[d] = 0; });
  txLog.forEach((t) => { if (dayCounts[t.day] !== undefined) dayCounts[t.day]++; });
  const dayRatios     = Object.fromEntries(
    Object.entries(dayCounts).map(([d, c]) => [d, c / n])
  );

  // Confidence buckets (deciles)
  const confBuckets   = Array.from({ length: 10 }, (_, i) => {
    const lo  = i / 10;
    const hi  = (i + 1) / 10;
    const cnt = confidences.filter((c) => c >= lo && c < hi).length;
    return cnt / n;
  });

  return {
    ts:           Date.now(),
    sampleSize:   n,
    avgConf,
    stdConf,
    accuracy,
    methodRatios,
    dayRatios,
    confBuckets,
  };
}

// ─── DRIFT SCORE ─────────────────────────────────────────────────────────────
// Compares a current fingerprint to the baseline fingerprint.
// Returns a drift score (0 = identical, 1 = completely different) and
// per-dimension breakdown so the alert tells you *what* drifted.

export function computeDriftScore(baseline, current) {
  if (!baseline || !current) return { score: 0, dimensions: {}, alert: false };

  const dimensions = {};

  // Confidence mean drift
  const confDrift = Math.abs(current.avgConf - baseline.avgConf) / Math.max(baseline.stdConf, 0.01);
  dimensions.confidenceMean = {
    baseline:  baseline.avgConf,
    current:   current.avgConf,
    zScore:    confDrift,
    drifted:   confDrift > SIGMA_THRESHOLD,
  };

  // Accuracy drift
  const baselineStdAcc = Math.sqrt((baseline.accuracy * (1 - baseline.accuracy)) / baseline.sampleSize);
  const accDrift = Math.abs(current.accuracy - baseline.accuracy) / Math.max(baselineStdAcc, 0.01);
  dimensions.accuracy = {
    baseline:  baseline.accuracy,
    current:   current.accuracy,
    zScore:    accDrift,
    drifted:   accDrift > SIGMA_THRESHOLD,
  };

  // Method ratio drift (max across methods)
  const methodDrifts = Object.keys(baseline.methodRatios).map((m) => {
    const base = baseline.methodRatios[m];
    const curr = current.methodRatios[m] ?? base;
    const std  = Math.sqrt((base * (1 - base)) / baseline.sampleSize);
    return Math.abs(curr - base) / Math.max(std, 0.001);
  });
  const maxMethodDrift = Math.max(...methodDrifts);
  dimensions.methodDistribution = {
    maxZScore: maxMethodDrift,
    drifted:   maxMethodDrift > SIGMA_THRESHOLD,
  };

  // Confidence bucket distribution drift (chi-squared proxy)
  const bucketDrift = current.confBuckets.reduce((sum, curr, i) => {
    const base = baseline.confBuckets[i] || 0.1;
    return sum + Math.pow(curr - base, 2) / Math.max(base, 0.001);
  }, 0);
  dimensions.confidenceDistribution = {
    chiSquaredProxy: bucketDrift,
    drifted:         bucketDrift > 0.1,
  };

  // Overall drift score — weighted combination
  const score = Math.min(1,
    0.35 * Math.min(1, confDrift       / (SIGMA_THRESHOLD * 2)) +
    0.35 * Math.min(1, accDrift        / (SIGMA_THRESHOLD * 2)) +
    0.15 * Math.min(1, maxMethodDrift  / (SIGMA_THRESHOLD * 2)) +
    0.15 * Math.min(1, bucketDrift     / 0.2)
  );

  const driftedDimensions = Object.entries(dimensions)
    .filter(([, v]) => v.drifted)
    .map(([k]) => k);

  return {
    score,
    dimensions,
    driftedDimensions,
    alert:     driftedDimensions.length > 0,
    severity:  score > 0.6 ? "HIGH" : score > 0.3 ? "MEDIUM" : "LOW",
  };
}

// ─── ROLLING WINDOW TRACKER ───────────────────────────────────────────────────
// Maintains a rolling window of recent transactions and computes
// live drift against the baseline fingerprint.

export class DriftTracker {
  constructor() {
    this.baseline    = null;
    this.window      = [];
    this.history     = []; // array of { ts, score, alert } for timeline
    this.alertFired  = false;
  }

  // Call once after seeding the initial transaction log
  setBaseline(txLog) {
    if (txLog.length < MIN_SAMPLES) return;
    this.baseline = computeFingerprint(txLog);
  }

  // Call on each new live transaction
  ingest(tx) {
    this.window.push(tx);
    if (this.window.length > WINDOW_SIZE) this.window.shift();

    if (this.window.length >= WINDOW_SIZE / 2 && this.baseline) {
      const current    = computeFingerprint(this.window);
      const driftResult = computeDriftScore(this.baseline, current);

      this.history.push({
        ts:       Date.now(),
        score:    driftResult.score,
        alert:    driftResult.alert,
        severity: driftResult.severity,
      });

      // Keep history to 200 points
      if (this.history.length > 200) this.history.shift();

      if (driftResult.alert && !this.alertFired) {
        this.alertFired = true;
      }

      return driftResult;
    }

    return null;
  }

  getLatest() {
    return this.history[this.history.length - 1] || null;
  }

  getHistory() {
    return this.history;
  }

  reset() {
    this.window     = [];
    this.history    = [];
    this.alertFired = false;
  }
}

// ─── TIMELINE CHART DATA ──────────────────────────────────────────────────────
// Generates the behavioral timeline shown in the demo — the week-3
// inflection point where the bad prompt change ships.

export function buildBehavioralTimeline() {
  const weeks    = 12;
  const now      = Date.now();
  const weekMs   = 7 * 24 * 3600 * 1000;
  const points   = [];

  for (let w = 0; w <= weeks; w++) {
    const isPostFailure = w >= 3;
    const baseAccuracy  = isPostFailure ? 0.865 : 0.921;
    const baseConf      = isPostFailure ? 0.891 : 0.887;

    // Add slight noise
    const noise = (Math.random() - 0.5) * 0.015;

    points.push({
      week:          w,
      label:         `Wk ${w}`,
      ts:            now - (weeks - w) * weekMs,
      accuracy:      parseFloat((baseAccuracy + noise).toFixed(3)),
      avgConfidence: parseFloat((baseConf + noise * 0.5).toFixed(3)),
      driftScore:    isPostFailure
        ? parseFloat((0.12 + (w - 3) * 0.018 + Math.random() * 0.01).toFixed(3))
        : parseFloat((0.04 + Math.random() * 0.02).toFixed(3)),
      isInflection:  w === 3,
      annotation:    w === 3 ? "Prompt change shipped" : null,
    });
  }

  return points;
}

// ─── HELPERS ──────────────────────────────────────────────────────────────────

function mean(arr) {
  return arr.reduce((s, v) => s + v, 0) / arr.length;
}

function stddev(arr) {
  const m  = mean(arr);
  const sq = arr.reduce((s, v) => s + Math.pow(v - m, 2), 0);
  return Math.sqrt(sq / arr.length);
}