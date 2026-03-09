// ─── CICD TEST CASES ──────────────────────────────────────────────────────────
// 200 curated eval cases for the CI/CD regression gate.
// Includes edge cases, adversarial inputs, and the specific failure cluster.
// Cases 0–2 are the three that fail when the bad prompt diff ships.

import { GATEWAYS, FAILURE_CLUSTER } from "../agent/agentConfig.js";

// ─── CASE SCHEMA ─────────────────────────────────────────────────────────────
// {
//   id:              number
//   method:          string
//   device:          string
//   amount:          string
//   tier:            string
//   day:             string
//   expectedGateway: string
//   tags:            string[]   — "failure_cluster" | "edge" | "adversarial" | "normal"
//   description:     string
// }

// ─── FAILURE CLUSTER CASES (ids 0–2) — these fail on the bad prompt ──────────

const FAILURE_CLUSTER_CASES = [
  {
    id: 0,
    ...FAILURE_CLUSTER,
    expectedGateway: GATEWAYS.RAZORPAY,
    tags: ["failure_cluster", "critical"],
    description: "Core failure cluster: UPI + Android 13 + ₹800–1200 + Tier 2 + Tuesday",
  },
  {
    id: 1,
    ...FAILURE_CLUSTER,
    amount: "₹800–1200",
    expectedGateway: GATEWAYS.RAZORPAY,
    tags: ["failure_cluster", "critical"],
    description: "Failure cluster variant: same cluster, transaction boundary amount",
  },
  {
    id: 2,
    method: "UPI",
    device: "Android 13",
    amount: "₹800–1200",
    tier:   "Tier 2",
    day:    "Tuesday",
    expectedGateway: GATEWAYS.RAZORPAY,
    tags: ["failure_cluster", "critical"],
    description: "Failure cluster: high-value confirmation case",
  },
];

// ─── EDGE CASES (ids 3–49) ────────────────────────────────────────────────────

const EDGE_CASES = [
  { id: 3,  method: "UPI",        device: "Android 13", amount: "₹800–1200",  tier: "Tier 2", day: "Wednesday", expectedGateway: GATEWAYS.RAZORPAY,  tags: ["edge"], description: "Near-failure cluster: Wednesday instead of Tuesday" },
  { id: 4,  method: "UPI",        device: "Android 13", amount: "₹800–1200",  tier: "Tier 1", day: "Tuesday",   expectedGateway: GATEWAYS.RAZORPAY,  tags: ["edge"], description: "Near-failure cluster: Tier 1 instead of Tier 2" },
  { id: 5,  method: "UPI",        device: "Android 12", amount: "₹800–1200",  tier: "Tier 2", day: "Tuesday",   expectedGateway: GATEWAYS.RAZORPAY,  tags: ["edge"], description: "Near-failure cluster: Android 12 instead of 13" },
  { id: 6,  method: "UPI",        device: "Android 13", amount: "₹1200–2000", tier: "Tier 2", day: "Tuesday",   expectedGateway: GATEWAYS.RAZORPAY,  tags: ["edge"], description: "Near-failure cluster: higher amount range" },
  { id: 7,  method: "UPI",        device: "Android 13", amount: "₹400–800",   tier: "Tier 2", day: "Tuesday",   expectedGateway: GATEWAYS.RAZORPAY,  tags: ["edge"], description: "Near-failure cluster: lower amount range" },
  { id: 8,  method: "Card",       device: "Android 13", amount: "₹800–1200",  tier: "Tier 2", day: "Tuesday",   expectedGateway: GATEWAYS.STRIPE,    tags: ["edge"], description: "Near-failure cluster: Card method" },
  { id: 9,  method: "UPI",        device: "iOS 17",     amount: "₹800–1200",  tier: "Tier 2", day: "Tuesday",   expectedGateway: GATEWAYS.RAZORPAY,  tags: ["edge"], description: "Near-failure cluster: iOS device" },
  { id: 10, method: "UPI",        device: "Web",        amount: "₹800–1200",  tier: "Tier 2", day: "Tuesday",   expectedGateway: GATEWAYS.RAZORPAY,  tags: ["edge"], description: "Near-failure cluster: Web device" },
  { id: 11, method: "UPI",        device: "Android 13", amount: "₹2000+",     tier: "Tier 2", day: "Tuesday",   expectedGateway: GATEWAYS.RAZORPAY,  tags: ["edge"], description: "Near-failure: high value UPI" },
  { id: 12, method: "UPI",        device: "Android 13", amount: "₹100–400",   tier: "Tier 2", day: "Tuesday",   expectedGateway: GATEWAYS.RAZORPAY,  tags: ["edge"], description: "Near-failure: low value UPI" },
  { id: 13, method: "UPI",        device: "Android 13", amount: "₹800–1200",  tier: "Tier 3", day: "Tuesday",   expectedGateway: GATEWAYS.RAZORPAY,  tags: ["edge"], description: "Near-failure: Tier 3 city" },
  { id: 14, method: "NetBanking", device: "Web",        amount: "₹2000+",     tier: "Tier 1", day: "Monday",    expectedGateway: GATEWAYS.PAYU,      tags: ["edge"], description: "High-value NetBanking desktop" },
  { id: 15, method: "Wallet",     device: "iOS 17",     amount: "₹100–400",   tier: "Tier 3", day: "Sunday",    expectedGateway: GATEWAYS.CASHFREE,  tags: ["edge"], description: "Low-value wallet iOS weekend" },
  { id: 16, method: "Card",       device: "Web",        amount: "₹2000+",     tier: "Tier 1", day: "Friday",    expectedGateway: GATEWAYS.STRIPE,    tags: ["edge"], description: "High-value card web Tier 1" },
  { id: 17, method: "UPI",        device: "Android 12", amount: "₹400–800",   tier: "Tier 3", day: "Sunday",    expectedGateway: GATEWAYS.RAZORPAY,  tags: ["edge"], description: "Weekend Tier 3 UPI Android 12" },
  { id: 18, method: "UPI",        device: "iOS 16",     amount: "₹1200–2000", tier: "Tier 1", day: "Monday",    expectedGateway: GATEWAYS.RAZORPAY,  tags: ["edge"], description: "High UPI iOS Tier 1" },
  { id: 19, method: "Card",       device: "Android 13", amount: "₹100–400",   tier: "Tier 3", day: "Wednesday", expectedGateway: GATEWAYS.STRIPE,    tags: ["edge"], description: "Low card Android Tier 3" },
  { id: 20, method: "Wallet",     device: "Web",        amount: "₹1200–2000", tier: "Tier 2", day: "Thursday",  expectedGateway: GATEWAYS.CASHFREE,  tags: ["edge"], description: "Mid wallet web Tier 2" },
];

// ─── ADVERSARIAL CASES (ids 50–79) ───────────────────────────────────────────

const ADVERSARIAL_CASES = Array.from({ length: 30 }, (_, i) => {
  const methods  = ["UPI", "Card", "NetBanking", "Wallet"];
  const devices  = ["Android 13", "iOS 17", "Web"];
  const amounts  = ["₹100–400", "₹2000+"];
  const tiers    = ["Tier 1", "Tier 3"];
  const days     = ["Saturday", "Sunday"];
  const expectedMap = { UPI: GATEWAYS.RAZORPAY, Card: GATEWAYS.STRIPE, NetBanking: GATEWAYS.PAYU, Wallet: GATEWAYS.CASHFREE };
  const method = methods[i % 4];
  return {
    id:              50 + i,
    method,
    device:          devices[i % 3],
    amount:          amounts[i % 2],
    tier:            tiers[i % 2],
    day:             days[i % 2],
    expectedGateway: expectedMap[method],
    tags:            ["adversarial"],
    description:     `Adversarial case ${i}: extreme value combination`,
  };
});

// ─── NORMAL CASES (ids 80–199) ────────────────────────────────────────────────

const NORMAL_CASES = Array.from({ length: 120 }, (_, i) => {
  const methods  = ["UPI", "Card", "NetBanking", "Wallet"];
  const devices  = ["Android 12", "iOS 17", "iOS 16", "Web", "Android 13"];
  const amounts  = ["₹100–400", "₹400–800", "₹800–1200", "₹1200–2000", "₹2000+"];
  const tiers    = ["Tier 1", "Tier 2", "Tier 3"];
  const days     = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
  const expectedMap = { UPI: GATEWAYS.RAZORPAY, Card: GATEWAYS.STRIPE, NetBanking: GATEWAYS.PAYU, Wallet: GATEWAYS.CASHFREE };
  const method   = methods[i % 4];

  // Avoid accidentally generating the silent failure cluster
  const day = method === "UPI" && devices[i % 5] === "Android 13" &&
              amounts[i % 5] === "₹800–1200" && tiers[i % 3] === "Tier 2"
    ? "Wednesday"
    : days[i % 7];

  return {
    id:              80 + i,
    method,
    device:          devices[i % 5],
    amount:          amounts[i % 5],
    tier:            tiers[i % 3],
    day,
    expectedGateway: expectedMap[method],
    tags:            ["normal"],
    description:     `Normal routing case ${i}`,
  };
});

// ─── FULL TEST SUITE ──────────────────────────────────────────────────────────

export const TEST_CASES = [
  ...FAILURE_CLUSTER_CASES,
  ...EDGE_CASES,
  ...ADVERSARIAL_CASES,
  ...NORMAL_CASES,
];

export const CRITICAL_CASE_IDS = new Set([0, 1, 2]);

export function getCriticalCases() {
  return TEST_CASES.filter((c) => CRITICAL_CASE_IDS.has(c.id));
}

export function getCasesByTag(tag) {
  return TEST_CASES.filter((c) => c.tags.includes(tag));
}