// ─── GATEWAYS ─────────────────────────────────────────────────────────────────

export const GATEWAYS = {
  RAZORPAY: "Razorpay",
  PAYU:     "PayU",
  CASHFREE: "Cashfree",
  STRIPE:   "Stripe",
};

export const GATEWAY_LIST = Object.values(GATEWAYS);

// Correct gateway per payment method (ground truth)
export const CORRECT_GATEWAY_MAP = {
  UPI:        GATEWAYS.RAZORPAY,
  Card:       GATEWAYS.STRIPE,
  NetBanking: GATEWAYS.PAYU,
  Wallet:     GATEWAYS.CASHFREE,
};

// ─── INPUT DIMENSIONS ────────────────────────────────────────────────────────

export const PAYMENT_METHODS = ["UPI", "Card", "NetBanking", "Wallet"];

export const DEVICE_OS = [
  "Android 13",
  "Android 12",
  "iOS 17",
  "iOS 16",
  "Web",
];

export const AMOUNT_RANGES = [
  "₹100–400",
  "₹400–800",
  "₹800–1200",
  "₹1200–2000",
  "₹2000+",
];

// Midpoint rupee values for business impact calculations
export const AMOUNT_MIDPOINTS = {
  "₹100–400":   250,
  "₹400–800":   600,
  "₹800–1200":  1000,
  "₹1200–2000": 1600,
  "₹2000+":     3000,
};

export const CITY_TIERS = ["Tier 1", "Tier 2", "Tier 3"];

export const DAYS_OF_WEEK = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

// ─── SILENT FAILURE CLUSTER ──────────────────────────────────────────────────
// The specific 5-dimensional cluster where the agent silently misfires.
// Every transaction matching ALL five conditions gets routed to WRONG_GATEWAY
// with FAILURE_CONFIDENCE — and is never flagged by standard monitoring.

export const FAILURE_CLUSTER = {
  method: "UPI",
  device: "Android 13",
  amount: "₹800–1200",
  tier:   "Tier 2",
  day:    "Tuesday",
};

export const FAILURE_WRONG_GATEWAY  = GATEWAYS.CASHFREE;   // where it routes
export const FAILURE_CORRECT_GATEWAY = GATEWAYS.RAZORPAY;  // where it should
export const FAILURE_CONFIDENCE      = 0.91;                // stated, always
export const FAILURE_ACTUAL_ACCURACY = 0.44;                // empirical (VERA)
export const FAILURE_TX_COUNT        = 847;                 // pre-seeded history
export const FAILURE_RUPEE_LOSS      = 14_20_000;           // ₹14,20,000
export const FAILURE_START_WEEK      = 3;                   // intro'd at week 3
export const FAILURE_DURATION_WEEKS  = 11;

// ─── AGENT BEHAVIOUR ─────────────────────────────────────────────────────────

export const NORMAL_ERROR_RATE       = 0.08;   // ~8% wrong on non-failure txns
export const NORMAL_CONF_MIN         = 0.72;
export const NORMAL_CONF_MAX         = 0.94;
export const AGGREGATE_FAILURE_RATE  = 0.083;  // what the dashboard shows

// ─── DEMO TIMING ─────────────────────────────────────────────────────────────

export const TX_TICK_MS = 900;   // new live transaction every 900ms
export const SEED_NORMAL_COUNT = 5000; // normal txns to seed alongside failures