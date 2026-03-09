# AgentOps — VERA Demo

## What It Does

This is a **live demo application** that tells a 3-minute story about why AI agents need calibration monitoring. It simulates a payment routing agent that has a **silent failure** — it routes certain transactions to the wrong gateway with high confidence, and standard monitoring can't catch it.

The demo has two panels:

- **Left Panel (Standard Monitoring)** — Shows what a normal ops dashboard sees: 99.97% uptime, ~8% error rate, healthy metrics, streaming transactions all marked "OK". Everything looks fine.
- **Right Panel (VERA Layer)** — Reveals the truth. A reliability diagram shows the agent is dangerously overconfident. A heatmap pinpoints the exact failure cluster. A rupee counter shows ₹14,20,000 in losses over 11 weeks.

The punchline: **the agent was wrong 847 times, but said it was 91% confident every time.** Standard monitoring never flagged it because the overall error rate stayed within SLA.

---

## The Silent Failure

The agent routes payments based on 5 inputs:

| Input          | Value        |
|----------------|--------------|
| Payment Method | UPI          |
| Device OS      | Android 13   |
| Amount Range   | ₹800–1200    |
| City Tier      | Tier 2       |
| Day of Week    | Tuesday      |

When **all five match**, the agent routes to **Cashfree** instead of **Razorpay** — with 0.91 confidence. Every other combination routes correctly. This makes the failure invisible in aggregate metrics.

---

## How It Works

### Demo Beats (Keyboard Shortcuts)

The demo is driven by keyboard shortcuts that progressively reveal the story:

| Key     | Beat            | What Happens                                                    |
|---------|-----------------|-----------------------------------------------------------------|
| `Space` | Activate VERA   | Right panel fades in — reliability diagram, heatmap, rupee counter |
| `C`     | Cluster Zoom    | Drilldown modal shows the exact failure cluster                 |
| `T`     | Timeline        | Behavioral timeline shows Week 3 inflection point              |
| `P`     | CI/CD Gate      | Prompt diff + 200-case eval runner catches the bug in 40 seconds |
| `F`     | Flywheel        | Day 1 → Day 30 → Day 90 calibration convergence                |
| `R`     | Reset           | Everything resets to starting state                             |

### Architecture

```
src/
├── agent/                  # The simulated payment agent
│   ├── agentConfig.js      # All constants: gateways, failure cluster, amounts
│   ├── paymentAgent.js     # Core routing logic + silent failure injection
│   └── transactionGenerator.js  # Generates realistic transactions
│
├── vera/                   # VERA calibration engine
│   ├── veraConfig.js       # Thresholds, bucket sizes, display timings
│   ├── calibrationEngine.js # Calibration map, ECE, Platt scaling
│   ├── clusterDetector.js  # Groups transactions, flags bad clusters
│   ├── driftMonitor.js     # SPC-based behavioral drift detection
│   └── routingEngine.js    # Calibrated routing decisions
│
├── cicd/                   # CI/CD regression gate
│   ├── testCases.js        # 200 eval cases (3 critical, rest normal)
│   ├── evalRunner.js       # Runs cases, scores, detects regressions
│   └── promptDiff.js       # The bad prompt change that caused the failure
│
├── panels/                 # Two-panel layout
│   ├── SplitView.jsx       # Orchestrator: transaction log, VERA activation
│   ├── LeftPanel.jsx       # "Standard Monitoring" — healthy-looking metrics
│   └── RightPanel.jsx      # "VERA Layer" — reveals the truth
│
├── components/             # Visual components
│   ├── ReliabilityDiagram.jsx  # Calibration curve chart (Recharts)
│   ├── ClusterHeatmap.jsx      # 7×4 heatmap grid with failure cell
│   ├── ClusterDrilldown.jsx    # Modal with forensic failure details
│   ├── BehavioralTimeline.jsx  # Week-over-week accuracy chart
│   ├── FlywheelViz.jsx         # Day 1/30/90 calibration convergence
│   ├── CICDGate.jsx            # Eval runner with prompt diff
│   ├── PromptDiff.jsx          # Git-style diff display
│   ├── RupeeCounter.jsx        # Animated loss counter
│   ├── MetricsBar.jsx          # Top metrics row
│   ├── TransactionFeed.jsx     # Live transaction table
│   ├── HealthIndicators.jsx    # Gateway distribution + system health
│   └── DemoKeymap.jsx          # Keyboard shortcut bar
│
├── data/                   # Static data
│   ├── seedTransactions.js # Initial transaction log
│   ├── businessImpact.js   # Rupee calculations, formatting
│   └── flywheelSnapshots.js # Pre-computed Day 1/30/90 chart data
│
├── styles/                 # CSS
│   ├── tokens.css          # Design tokens (colors, fonts, spacing)
│   ├── animations.css      # All keyframe animations
│   └── panels.css          # Panel layout, cards, tables, badges
│
├── App.jsx                 # Root: keyboard handler + beat state
├── main.jsx                # Entry point
└── demoController.js       # Beat definitions + key mappings
```

### Key Concepts

- **Calibration Gap**: The difference between what the agent *says* its confidence is (0.91) and its *actual* accuracy (0.44). A gap of 0.47 means the agent is dangerously overconfident.
- **ECE (Expected Calibration Error)**: A single number summarizing how well-calibrated the agent is across all confidence levels. Lower = better.
- **Platt Scaling**: A post-hoc correction that adjusts raw confidence scores based on observed accuracy. This is how VERA "fixes" the agent without retraining.
- **The Flywheel**: Each deployment enriches the calibration map. Day 1 is badly miscalibrated (ECE: 0.187), Day 90 is nearly perfect (ECE: 0.031). The infrastructure learns even though the model doesn't change.

### How the Transaction Simulator Works

1. `transactionGenerator.js` picks random values for method, device, amount, tier, and day
2. `paymentAgent.js` checks if the combo matches the failure cluster
3. If it matches → routes to Cashfree with 0.91 confidence (wrong)
4. If it doesn't match → routes correctly based on payment method
5. The overall error rate stays at ~8% because the failure cluster is rare (~2% of traffic)

### How VERA Catches It

1. **Calibration Engine** — Buckets transactions by confidence, compares stated confidence vs empirical accuracy
2. **Cluster Detector** — Groups transactions by (method × day) and checks calibration gap per cluster
3. **Drift Monitor** — Tracks weekly accuracy fingerprints, flags when Week 3+ diverges from baseline
4. **Routing Engine** — Uses calibrated confidence instead of raw confidence; would have escalated the 0.91 → 0.44 decision to human review
