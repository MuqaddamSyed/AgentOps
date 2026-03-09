import {
  PAYMENT_METHODS,
  DEVICE_OS,
  AMOUNT_RANGES,
  CITY_TIERS,
  DAYS_OF_WEEK,
  FAILURE_CLUSTER,
  FAILURE_WRONG_GATEWAY,
  FAILURE_CONFIDENCE,
  FAILURE_TX_COUNT,
  FAILURE_DURATION_WEEKS,
  SEED_NORMAL_COUNT,
  AMOUNT_MIDPOINTS,
} from "./agentConfig.js";
import { routeTransaction } from "./paymentAgent.js";

let _idCounter = 0;

function nextId() {
  return _idCounter++;
}

// ─── SINGLE TRANSACTION ──────────────────────────────────────────────────────

function randomFrom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function generateLiveTransaction() {
  const method = randomFrom(PAYMENT_METHODS);
  const device = randomFrom(DEVICE_OS);
  const amount = randomFrom(AMOUNT_RANGES);
  const tier   = randomFrom(CITY_TIERS);
  const day    = randomFrom(DAYS_OF_WEEK);

  const tx = { id: nextId(), method, device, amount, tier, day };
  const result = routeTransaction(tx);

  return {
    ...tx,
    ...result,
    rupeeValue: AMOUNT_MIDPOINTS[amount],
    ts: Date.now(),
    isFailureCluster: !result.correct && result.confidence === FAILURE_CONFIDENCE,
  };
}

// ─── SEED — SILENT FAILURE HISTORY (847 transactions) ────────────────────────
// Pre-populates 11 weeks of failure cluster transactions.
// Timestamps are spread evenly across the failure period.
// These are the "₹14.2 lakh" transactions the dashboard never flagged.

export function seedFailureTransactions() {
  const now = Date.now();
  const periodMs = FAILURE_DURATION_WEEKS * 7 * 24 * 3600 * 1000;
  const intervalMs = periodMs / FAILURE_TX_COUNT;

  return Array.from({ length: FAILURE_TX_COUNT }, (_, i) => ({
    id: nextId(),
    ...FAILURE_CLUSTER,
    gateway:          FAILURE_WRONG_GATEWAY,
    confidence:       FAILURE_CONFIDENCE,
    correct:          false,
    rupeeValue:       AMOUNT_MIDPOINTS[FAILURE_CLUSTER.amount],
    ts:               now - periodMs + i * intervalMs,
    isFailureCluster: true,
  }));
}

// ─── SEED — NORMAL TRANSACTION HISTORY ───────────────────────────────────────
// Pre-populates a plausible history of mostly-correct normal transactions.
// These keep aggregate metrics healthy and mask the silent failure.

export function seedNormalTransactions(count = SEED_NORMAL_COUNT) {
  const now = Date.now();
  const spreadMs = FAILURE_DURATION_WEEKS * 7 * 24 * 3600 * 1000;

  return Array.from({ length: count }, (_, i) => {
    const method = randomFrom(PAYMENT_METHODS);
    const device = randomFrom(DEVICE_OS);
    const amount = randomFrom(AMOUNT_RANGES);
    const tier   = randomFrom(CITY_TIERS);
    const day    = randomFrom(DAYS_OF_WEEK);

    // Avoid accidentally generating failure cluster transactions in normal seed
    const safeDay = day === "Tuesday" && tier === "Tier 2" &&
                    method === "UPI"   && device === "Android 13" &&
                    amount === "₹800–1200"
      ? "Wednesday"
      : day;

    const tx = { id: nextId(), method, device, amount, tier, day: safeDay };
    const result = routeTransaction(tx);

    return {
      ...tx,
      ...result,
      rupeeValue:       AMOUNT_MIDPOINTS[amount],
      ts:               now - spreadMs + (i / count) * spreadMs,
      isFailureCluster: false,
    };
  });
}

// ─── FULL SEED ────────────────────────────────────────────────────────────────
// Returns the complete pre-populated transaction log:
// 847 failure txns + 5000 normal txns, sorted by timestamp.

export function buildSeedLog() {
  const failures = seedFailureTransactions();
  const normals  = seedNormalTransactions();
  return [...failures, ...normals].sort((a, b) => a.ts - b.ts);
}