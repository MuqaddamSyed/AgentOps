// ─── VERA CONFIGURATION ───────────────────────────────────────────────────────
// Single source of truth for all thresholds, bucket sizes, and parameters
// used across the VERA calibration, clustering, routing, and drift modules.

// ─── CALIBRATION ─────────────────────────────────────────────────────────────

export const CALIBRATION = {
  BUCKET_COUNT:            10,     // confidence deciles for reliability diagram
  MIN_BUCKET_SAMPLES:       5,     // ignore buckets with fewer samples
  PLATT_MIN_PAIRS:          2,     // min pairs needed for Platt scaling fit
  ECE_DECIMAL_PLACES:       4,     // precision for ECE reporting
  DANGER_ZONE_CONF_MIN:    0.80,   // highlight buckets above this confidence
  DANGER_ZONE_ACC_MAX:     0.60,   // ...where accuracy falls below this
};

// ─── CLUSTER DETECTION ───────────────────────────────────────────────────────

export const CLUSTERING = {
  CALIB_GAP_THRESHOLD:     0.25,   // flag cluster if stated_conf - accuracy > this
  MIN_CLUSTER_SIZE:        10,     // ignore clusters with fewer transactions
  MAX_FLAGGED_DISPLAY:      8,     // max clusters shown in the UI
  BUSINESS_IMPACT_CURRENCY: "₹",
};

// ─── ROUTING ENGINE ──────────────────────────────────────────────────────────

export const ROUTING_THRESHOLDS = {
  PROCEED:   0.75,   // calibrated conf >= this → decision ships
  ESCALATE:  0.50,   // calibrated conf <  this → human / stronger model
  // between 0.50 and 0.75 → EVAL first
};

// ─── DRIFT MONITOR ────────────────────────────────────────────────────────────

export const DRIFT = {
  WINDOW_SIZE:              50,    // rolling window (transaction count)
  SIGMA_THRESHOLD:           3,    // z-score threshold for dimension alert
  MIN_SAMPLES:             100,    // transactions before drift detection starts
  HISTORY_MAX:             200,    // max timeline points stored
  SEVERITY_HIGH:           0.60,   // drift score above this → HIGH
  SEVERITY_MEDIUM:         0.30,   // drift score above this → MEDIUM
};

// ─── CI/CD EVAL GATE ─────────────────────────────────────────────────────────

export const CICD = {
  TOTAL_CASES:             200,
  FAILURE_THRESHOLD:         3,    // block deploy if >= this many cases fail
  REGRESSION_THRESHOLD:   0.05,    // block if accuracy drops by > 5%
  TIMER_DISPLAY_MS:      40000,    // "40 seconds" shown on stage
  CASE_TICK_MS:            180,    // ms between each test case lighting up
  FAILURE_TICK_MS:         600,    // ms for failing cases (slower, dramatic)
};

// ─── FLYWHEEL SNAPSHOTS ───────────────────────────────────────────────────────

export const FLYWHEEL = {
  SNAPSHOTS: [
    { label: "Day 1",  ece: 0.187, description: "Raw deployment. No calibration data." },
    { label: "Day 30", ece: 0.094, description: "30 days of production feedback ingested." },
    { label: "Day 90", ece: 0.031, description: "Calibration map converged. Near-perfect." },
  ],
  TRANSITION_MS: 800,   // animation duration between snapshots
};

// ─── DISPLAY ─────────────────────────────────────────────────────────────────

export const DISPLAY = {
  TX_TICK_MS:              900,    // live transaction feed interval
  RUPEE_COUNTER_DURATION: 2200,   // ms for rupee counter animation
  HEATMAP_PULSE_MS:       1600,   // red cell pulse period
  DIAGRAM_DRAW_MS:        1200,   // reliability diagram draw-in animation
  PANEL_FADE_MS:           600,   // right panel fade-in on VERA activation
};

// ─── VERA SCORE WEIGHTS ───────────────────────────────────────────────────────
// Weights for the composite VERA reliability score shown on the dashboard.

export const VERA_SCORE_WEIGHTS = {
  decisionQuality:    0.30,
  calibrationError:   0.25,   // inverted — lower ECE = higher score
  clusterRisk:        0.20,
  driftScore:         0.15,   // inverted
  routingEfficiency:  0.10,
};

// ─── STANDARD MONITORING METRICS (the lie) ───────────────────────────────────
// Values displayed on the left panel — all look healthy.

export const STANDARD_MONITORING = {
  UPTIME_BASE:          99.97,
  UPTIME_JITTER:         0.01,
  LATENCY_BASE:           142,
  LATENCY_JITTER:          12,
  ERROR_RATE_BASE:        8.1,
  ERROR_RATE_AMPLITUDE:   0.4,
  ERROR_RATE_PERIOD:    30000,
  AVG_CONFIDENCE:        0.89,   // always static — this is the point
  P99_LATENCY_BASE:       318,
  P99_LATENCY_JITTER:      20,
};