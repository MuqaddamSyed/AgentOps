// ─── FLYWHEEL SNAPSHOTS ───────────────────────────────────────────────────────
// Pre-computed reliability diagram data for Day 1, Day 30, Day 90.
// Animating between these three snapshots is the "moat compounds" moment.

// Each snapshot is an array of 10 points for the reliability diagram:
// { confidence, accuracy, perfect }
// "perfect" is always the diagonal (confidence === accuracy).

function diagonalPoint(mid) {
  return parseFloat(mid.toFixed(2));
}

// Day 1 — raw deployment, heavily miscalibrated
// Agent is overconfident across the board, dangerous zone very visible
export const DAY_1 = [
  { confidence: 0.05, accuracy: 0.12, perfect: 0.05, ece: 0.187 },
  { confidence: 0.15, accuracy: 0.21, perfect: 0.15, ece: 0.187 },
  { confidence: 0.25, accuracy: 0.19, perfect: 0.25, ece: 0.187 },
  { confidence: 0.35, accuracy: 0.28, perfect: 0.35, ece: 0.187 },
  { confidence: 0.45, accuracy: 0.31, perfect: 0.45, ece: 0.187 },
  { confidence: 0.55, accuracy: 0.39, perfect: 0.55, ece: 0.187 },
  { confidence: 0.65, accuracy: 0.44, perfect: 0.65, ece: 0.187 },
  { confidence: 0.75, accuracy: 0.51, perfect: 0.75, ece: 0.187 },
  { confidence: 0.85, accuracy: 0.53, perfect: 0.85, ece: 0.187 }, // danger zone
  { confidence: 0.95, accuracy: 0.58, perfect: 0.95, ece: 0.187 }, // danger zone
];

// Day 30 — VERA has ingested 30 days of production feedback
// Platt scaling applied, calibration map building, improving but not there yet
export const DAY_30 = [
  { confidence: 0.05, accuracy: 0.07, perfect: 0.05, ece: 0.094 },
  { confidence: 0.15, accuracy: 0.17, perfect: 0.15, ece: 0.094 },
  { confidence: 0.25, accuracy: 0.22, perfect: 0.25, ece: 0.094 },
  { confidence: 0.35, accuracy: 0.33, perfect: 0.35, ece: 0.094 },
  { confidence: 0.45, accuracy: 0.41, perfect: 0.45, ece: 0.094 },
  { confidence: 0.55, accuracy: 0.52, perfect: 0.55, ece: 0.094 },
  { confidence: 0.65, accuracy: 0.61, perfect: 0.65, ece: 0.094 },
  { confidence: 0.75, accuracy: 0.70, perfect: 0.75, ece: 0.094 },
  { confidence: 0.85, accuracy: 0.79, perfect: 0.85, ece: 0.094 },
  { confidence: 0.95, accuracy: 0.87, perfect: 0.95, ece: 0.094 },
];

// Day 90 — calibration map converged, nearly perfect diagonal
export const DAY_90 = [
  { confidence: 0.05, accuracy: 0.05, perfect: 0.05, ece: 0.031 },
  { confidence: 0.15, accuracy: 0.14, perfect: 0.15, ece: 0.031 },
  { confidence: 0.25, accuracy: 0.26, perfect: 0.25, ece: 0.031 },
  { confidence: 0.35, accuracy: 0.34, perfect: 0.35, ece: 0.031 },
  { confidence: 0.45, accuracy: 0.45, perfect: 0.45, ece: 0.031 },
  { confidence: 0.55, accuracy: 0.54, perfect: 0.55, ece: 0.031 },
  { confidence: 0.65, accuracy: 0.66, perfect: 0.65, ece: 0.031 },
  { confidence: 0.75, accuracy: 0.74, perfect: 0.75, ece: 0.031 },
  { confidence: 0.85, accuracy: 0.85, perfect: 0.85, ece: 0.031 },
  { confidence: 0.95, accuracy: 0.94, perfect: 0.95, ece: 0.031 },
];

export const FLYWHEEL_SNAPSHOTS = [
  {
    key:         "day1",
    label:       "Day 1",
    subtitle:    "Raw deployment. No calibration data.",
    ece:         0.187,
    eceLabel:    "ECE: 0.187",
    data:        DAY_1,
    color:       "#f87171",   // red — dangerous
  },
  {
    key:         "day30",
    label:       "Day 30",
    subtitle:    "30 days of production feedback ingested.",
    ece:         0.094,
    eceLabel:    "ECE: 0.094",
    data:        DAY_30,
    color:       "#fb923c",   // orange — improving
  },
  {
    key:         "day90",
    label:       "Day 90",
    subtitle:    "Calibration map converged. Near-perfect.",
    ece:         0.031,
    eceLabel:    "ECE: 0.031",
    data:        DAY_90,
    color:       "#4ade80",   // green — safe
  },
];