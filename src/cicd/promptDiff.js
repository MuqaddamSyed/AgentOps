// ─── PROMPT DIFF ──────────────────────────────────────────────────────────────
// The hardcoded week-3 bad prompt change that introduced the silent failure.
// Displayed as a git diff on stage during the CI/CD gate beat.

export const PROMPT_DIFF = {
  filename:    "prompts/payment-router.txt",
  commitHash:  "a3f9c21",
  commitMsg:   "perf: simplify gateway selection for mid-range UPI transactions",
  author:      "eng-bot",
  timestamp:   "Week 3, Tuesday 23:41 IST",
  linesAdded:  1,
  linesRemoved: 1,

  hunks: [
    {
      header: "@@ -18,7 +18,7 @@ Route the transaction to the optimal payment gateway.",
      lines: [
        { type: "context", content: " For UPI transactions on mobile devices:" },
        { type: "context", content: " - Tier 1 cities: always prefer Razorpay for lowest failure rate" },
        { type: "context", content: " - Tier 2 cities: prefer Razorpay unless device-specific issues detected" },
        { type: "removed", content: "- For mid-range amounts (₹800–1200) on Android 13, Tier 2, Tuesdays: use Razorpay (verified lowest latency)" },
        { type: "added",   content: "+ For mid-range amounts (₹800–1200) on Android 13, Tier 2: default to Cashfree (simplified routing)" },
        { type: "context", content: " - Tier 3 cities: use PayU for highest coverage" },
        { type: "context", content: " " },
        { type: "context", content: " For Card transactions: always route to Stripe." },
      ],
    },
  ],
};

// ─── WHAT THE DIFF DID ────────────────────────────────────────────────────────
// Human-readable explanation shown in the drilldown panel.

export const DIFF_EXPLANATION = {
  summary:   "One line removed the Tuesday condition from the routing rule.",
  before:    "Route UPI + Android 13 + ₹800–1200 + Tier 2 + Tuesday → Razorpay",
  after:     "Route UPI + Android 13 + ₹800–1200 + Tier 2 → Cashfree (all days)",
  impact:    "Every Tuesday transaction in this cluster now routes to the wrong gateway — with 0.91 stated confidence, silently.",
  detection: "No regression suite existed. The change shipped in 4 minutes. The failure ran for 11 weeks.",
};

// ─── GATE RESULT ─────────────────────────────────────────────────────────────
// What the CI/CD gate shows after running the bad diff.

export const GATE_RESULT = {
  totalCases:    200,
  passedCases:   197,
  failedCases:   3,
  criticalFails: 3,
  timerMs:       40000,
  timerDisplay:  "0:40",
  blocked:       true,
  blockMessage:  "DEPLOY BLOCKED — 3 critical failure cluster cases failed",
  failedCaseIds: [0, 1, 2],
};