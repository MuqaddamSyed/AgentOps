// ─── SEED TRANSACTIONS ────────────────────────────────────────────────────────
// Re-exports the seed builders from transactionGenerator for use
// throughout the app. This module is the single import point for
// any component that needs the pre-populated transaction log.

export { buildSeedLog, seedFailureTransactions, seedNormalTransactions } from "../agent/transactionGenerator.js";