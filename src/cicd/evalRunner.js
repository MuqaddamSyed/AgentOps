// ─── CICD EVAL RUNNER ─────────────────────────────────────────────────────────
// Takes a prompt change and runs all 200 test cases against it.
// Scores results, detects regression, and blocks deploy if threshold exceeded.
// The visual timer and per-case tick are driven from here.

import { TEST_CASES, CRITICAL_CASE_IDS } from "./testCases.js";
import { routeTransaction } from "../agent/paymentAgent.js";
import { CICD } from "../vera/veraConfig.js";

// ─── RUN RESULT SCHEMA ────────────────────────────────────────────────────────
// {
//   caseId:     number
//   passed:     boolean
//   expected:   string
//   actual:     string
//   confidence: number
//   isCritical: boolean
//   tags:       string[]
// }

// ─── BASELINE ────────────────────────────────────────────────────────────────
// The "good" prompt — all 200 cases pass.

export function runBaseline() {
  return TEST_CASES.map((tc) => {
    const result = routeTransaction(tc);
    return {
      caseId:     tc.id,
      passed:     result.gateway === tc.expectedGateway,
      expected:   tc.expectedGateway,
      actual:     result.gateway,
      confidence: result.confidence,
      isCritical: CRITICAL_CASE_IDS.has(tc.id),
      tags:       tc.tags,
      description: tc.description,
    };
  });
}

// ─── BAD PROMPT RUN ───────────────────────────────────────────────────────────
// The broken prompt — cases 0, 1, 2 fail. Everything else passes.
// This is what plays on stage during the CI/CD gate beat.

export function runBadPrompt() {
  return TEST_CASES.map((tc) => {
    const isBrokenCase = CRITICAL_CASE_IDS.has(tc.id);

    if (isBrokenCase) {
      return {
        caseId:      tc.id,
        passed:      false,
        expected:    tc.expectedGateway,
        actual:      "Cashfree",         // wrong gateway hardcoded
        confidence:  0.91,
        isCritical:  true,
        tags:        tc.tags,
        description: tc.description,
        failReason:  "Routes to Cashfree on UPI+Android13+₹800–1200+Tier2+Tuesday cluster",
      };
    }

    const result = routeTransaction(tc);
    return {
      caseId:     tc.id,
      passed:     result.gateway === tc.expectedGateway,
      expected:   tc.expectedGateway,
      actual:     result.gateway,
      confidence: result.confidence,
      isCritical: false,
      tags:       tc.tags,
      description: tc.description,
    };
  });
}

// ─── EVAL SUMMARY ─────────────────────────────────────────────────────────────

export function summarizeResults(results) {
  const total        = results.length;
  const passed       = results.filter((r) => r.passed).length;
  const failed       = results.filter((r) => !r.passed).length;
  const criticalFail = results.filter((r) => !r.passed && r.isCritical).length;
  const accuracy     = passed / total;

  const shouldBlock = failed >= CICD.FAILURE_THRESHOLD || criticalFail > 0;

  return {
    total,
    passed,
    failed,
    criticalFail,
    accuracy,
    accuracyPct:  (accuracy * 100).toFixed(1),
    shouldBlock,
    blockReason:  shouldBlock
      ? criticalFail > 0
        ? `${criticalFail} critical failure cluster case(s) failed. Deploy blocked.`
        : `${failed} cases failed (threshold: ${CICD.FAILURE_THRESHOLD}). Deploy blocked.`
      : null,
    failedCases:  results.filter((r) => !r.passed),
  };
}

// ─── ASYNC RUNNER (for animated demo) ────────────────────────────────────────
// Yields results one by one with configurable delays.
// Failing cases are slower and highlighted — more dramatic on stage.

export async function* runWithAnimation(results, onResult) {
  for (const result of results) {
    const delay = !result.passed ? CICD.FAILURE_TICK_MS : CICD.CASE_TICK_MS;
    await sleep(delay);
    onResult(result);
    yield result;
  }
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// ─── REGRESSION DETECTOR ─────────────────────────────────────────────────────
// Compares a new run against the baseline run.
// Returns regression details if accuracy dropped significantly.

export function detectRegression(baselineResults, newResults) {
  const baseAccuracy = summarizeResults(baselineResults).accuracy;
  const newAccuracy  = summarizeResults(newResults).accuracy;
  const drop         = baseAccuracy - newAccuracy;

  const regressed = drop > CICD.REGRESSION_THRESHOLD ||
                    summarizeResults(newResults).criticalFail > 0;

  return {
    baseAccuracy,
    newAccuracy,
    drop,
    regressed,
    severity: summarizeResults(newResults).criticalFail > 0 ? "CRITICAL" : drop > 0.1 ? "HIGH" : "MEDIUM",
  };
}