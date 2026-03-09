// ─── BUSINESS IMPACT ──────────────────────────────────────────────────────────
// Rupee calculations, cluster cost metadata, and the counter animation data.

import {
  FAILURE_TX_COUNT,
  FAILURE_RUPEE_LOSS,
  FAILURE_CLUSTER,
  FAILURE_DURATION_WEEKS,
  AMOUNT_MIDPOINTS,
} from "../agent/agentConfig.js";

// ─── FAILURE CLUSTER IMPACT ───────────────────────────────────────────────────

export const SILENT_FAILURE_IMPACT = {
  txCount:          FAILURE_TX_COUNT,                                 // 847
  rupeePerTx:       AMOUNT_MIDPOINTS[FAILURE_CLUSTER.amount],         // ₹1,000
  totalRupeeLoss:   FAILURE_RUPEE_LOSS,                               // ₹14,20,000
  durationWeeks:    FAILURE_DURATION_WEEKS,                           // 11
  txPerWeek:        Math.round(FAILURE_TX_COUNT / FAILURE_DURATION_WEEKS), // ~77
  statedConfidence: 0.91,
  actualAccuracy:   0.44,
  calibGap:         0.47,
  gatewayRouted:    "Cashfree",
  gatewayShouldBe:  "Razorpay",
  startDate:        "November 14, 2024",
  detectedDate:     "February 4, 2025  (via VERA)",
  undetectedBy:     "Standard monitoring, uptime alerts, error rate dashboards",
};

// ─── RUPEE COUNTER ANIMATION ──────────────────────────────────────────────────
// Generates the keyframes for the animated rupee counter reveal.
// Starts fast, eases out as it approaches the final value.

export function getRupeeCounterFrames(
  target    = FAILURE_RUPEE_LOSS,
  durationMs = 2200,
  fps        = 30
) {
  const totalFrames = Math.floor((durationMs / 1000) * fps);
  const frames      = [];

  for (let i = 0; i <= totalFrames; i++) {
    const progress = i / totalFrames;
    // Ease out cubic
    const eased    = 1 - Math.pow(1 - progress, 3);
    frames.push(Math.round(eased * target));
  }

  return frames;
}

// ─── FORMATTED RUPEE ──────────────────────────────────────────────────────────
// Formats a number as Indian rupee notation (₹14,20,000).

export function formatRupee(amount) {
  if (amount === 0) return "₹0";

  const str   = Math.round(amount).toString();
  const last3 = str.slice(-3);
  const rest  = str.slice(0, -3);

  if (!rest) return `₹${last3}`;

  const formatted = rest.replace(/\B(?=(\d{2})+(?!\d))/g, ",");
  return `₹${formatted},${last3}`;
}

// ─── COST-PER-WEEK BREAKDOWN ──────────────────────────────────────────────────

export function getWeeklyBreakdown() {
  return Array.from({ length: FAILURE_DURATION_WEEKS }, (_, i) => ({
    week:       i + 1,
    label:      `Week ${i + 1}`,
    txCount:    Math.round(FAILURE_TX_COUNT / FAILURE_DURATION_WEEKS),
    rupeeLoss:  Math.round(FAILURE_RUPEE_LOSS / FAILURE_DURATION_WEEKS),
    cumulative: Math.round((FAILURE_RUPEE_LOSS / FAILURE_DURATION_WEEKS) * (i + 1)),
  }));
}

// ─── COMPARABLE COSTS ────────────────────────────────────────────────────────
// Contextualizes the rupee loss for the audience.

export const COMPARABLE_COSTS = [
  { label: "Senior engineer salary (1 month)",  rupees: 1_80_000 },
  { label: "AgentOps annual subscription",      rupees:  60_000  },
  { label: "Cost of ₹14.2L loss vs. prevention", ratio: "23.7×"  },
];