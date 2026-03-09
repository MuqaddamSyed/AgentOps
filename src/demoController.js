// ─── DEMO BEAT MAP ────────────────────────────────────────────────────────────
// Maps keyboard keys to named demo beats.
// App.jsx listens for these and drives all visual state transitions.
//
// Beat sequence for the 3-minute pitch:
//
//  START     → Both panels visible, right panel dark. Agent running, all green.
//  [Space]   → Activate VERA. Right panel fades in. Reliability diagram draws.
//              Heatmap populates. Rupee counter animates up.
//  [C]       → Zoom to cluster. Click/highlight the red cell. Drilldown opens.
//              Shows: 847 tx / 0.91 stated / 0.44 actual / since Nov 14.
//  [T]       → Show behavioral timeline. Week-3 inflection point marked.
//  [P]       → Submit prompt diff. CI/CD gate runs. Timer counts. 3 failures.
//              Deploy blocked.
//  [F]       → Flywheel. Day 1 → Day 30 → Day 90 calibration diagram.
//  [R]       → Reset everything back to START state.
//  [H]       → Toggle keymap hint overlay.

export const BEATS = {
  START:    "START",
  VERA:     "VERA",
  CLUSTER:  "CLUSTER",
  TIMELINE: "TIMELINE",
  CICD:     "CICD",
  FLYWHEEL: "FLYWHEEL",
};

export const BEAT_SEQUENCE = [
  BEATS.START,
  BEATS.VERA,
  BEATS.CLUSTER,
  BEATS.TIMELINE,
  BEATS.CICD,
  BEATS.FLYWHEEL,
];

// Key → beat mapping
export const KEY_MAP = {
  " ":  BEATS.VERA,
  "c":  BEATS.CLUSTER,
  "C":  BEATS.CLUSTER,
  "t":  BEATS.TIMELINE,
  "T":  BEATS.TIMELINE,
  "p":  BEATS.CICD,
  "P":  BEATS.CICD,
  "f":  BEATS.FLYWHEEL,
  "F":  BEATS.FLYWHEEL,
  "r":  BEATS.START,
  "R":  BEATS.START,
};

export const KEY_LABELS = [
  { key: "Space", beat: BEATS.VERA,     label: "Activate VERA" },
  { key: "C",     beat: BEATS.CLUSTER,  label: "Zoom to cluster" },
  { key: "T",     beat: BEATS.TIMELINE, label: "Behavioral timeline" },
  { key: "P",     beat: BEATS.CICD,     label: "Submit prompt diff" },
  { key: "F",     beat: BEATS.FLYWHEEL, label: "Flywheel viz" },
  { key: "R",     beat: BEATS.START,    label: "Reset" },
];

// Returns the next beat in sequence given the current one
export function nextBeat(current) {
  const idx = BEAT_SEQUENCE.indexOf(current);
  if (idx === -1 || idx === BEAT_SEQUENCE.length - 1) return BEATS.START;
  return BEAT_SEQUENCE[idx + 1];
}

// Returns true if a beat is "at or past" a given threshold beat
// Useful for progressive reveal: show panel if beat >= VERA
export function beatReached(current, threshold) {
  const currentIdx  = BEAT_SEQUENCE.indexOf(current);
  const thresholdIdx = BEAT_SEQUENCE.indexOf(threshold);
  if (currentIdx === -1 || thresholdIdx === -1) return false;
  return currentIdx >= thresholdIdx;
}