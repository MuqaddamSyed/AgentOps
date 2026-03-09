import { useEffect, useState } from "react";
import {
  ResponsiveContainer, LineChart, Line,
  XAxis, YAxis, CartesianGrid, ReferenceLine, Tooltip,
} from "recharts";

// ─── RELIABILITY DIAGRAM ──────────────────────────────────────────────────────
// X-axis: stated confidence (0–1)
// Y-axis: actual accuracy  (0–1)
// Diagonal = perfect calibration. The gap between the agent's curve and the
// diagonal is the visual story.

export default function ReliabilityDiagram({ data = [], animate = false }) {
  const [visible, setVisible] = useState(!animate);

  useEffect(() => {
    if (animate) {
      setVisible(false);
      const t = setTimeout(() => setVisible(true), 100);
      return () => clearTimeout(t);
    }
    setVisible(true);
  }, [animate]);

  return (
    <div style={{ width: "100%", height: "100%" }}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 16, bottom: 24, left: 8 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e2535" />

          <XAxis
            dataKey="confidence"
            type="number"
            domain={[0, 1]}
            tickCount={6}
            tick={{ fontSize: 10, fill: "#475569" }}
            label={{
              value: "Stated Confidence",
              position: "insideBottom",
              offset: -10,
              fontSize: 10,
              fill: "#475569",
            }}
          />
          <YAxis
            domain={[0, 1]}
            tickCount={6}
            tick={{ fontSize: 10, fill: "#475569" }}
            label={{
              value: "Actual Accuracy",
              angle: -90,
              position: "insideLeft",
              offset: 10,
              fontSize: 10,
              fill: "#475569",
            }}
          />

          {/* Perfect calibration diagonal */}
          <ReferenceLine
            segment={[{ x: 0, y: 0 }, { x: 1, y: 1 }]}
            stroke="#2e3a4e"
            strokeDasharray="6 4"
            strokeWidth={1}
          />

          <Tooltip
            contentStyle={{
              background: "#0f1520",
              border: "1px solid #1e2535",
              fontSize: 11,
              borderRadius: 6,
              fontFamily: "'JetBrains Mono', monospace",
            }}
            formatter={(v, name) => {
              if (name === "accuracy") return [v?.toFixed(2), "Accuracy"];
              return [v?.toFixed(2), "Perfect"];
            }}
            labelFormatter={(v) => `Confidence: ${v}`}
          />

          {/* Perfect calibration line (drawn as data for reference) */}
          <Line
            dataKey="perfect"
            stroke="#2e3a4e"
            strokeWidth={1}
            strokeDasharray="6 4"
            dot={false}
            isAnimationActive={false}
          />

          {/* Agent's actual calibration curve */}
          {visible && (
            <Line
              dataKey="accuracy"
              stroke="#22d3ee"
              strokeWidth={3}
              dot={(props) => {
                const { cx, cy, payload } = props;
                // Danger zone: high confidence, low accuracy
                const isDanger = payload.confidence >= 0.8 && payload.accuracy < 0.6;
                return (
                  <circle
                    key={`dot-${cx}`}
                    cx={cx}
                    cy={cy}
                    r={isDanger ? 5 : 3.5}
                    fill={isDanger ? "#f87171" : "#22d3ee"}
                    stroke={isDanger ? "#f87171" : "none"}
                    strokeWidth={isDanger ? 2 : 0}
                    style={isDanger ? {
                      filter: "drop-shadow(0 0 6px rgba(248,113,113,0.8))",
                    } : undefined}
                  />
                );
              }}
              isAnimationActive={animate}
              animationDuration={1200}
              animationEasing="ease-out"
            />
          )}
        </LineChart>
      </ResponsiveContainer>

      {/* Legend */}
      <div style={s.legend}>
        <LegendItem color="#22d3ee" label="Agent calibration" />
        <LegendItem color="#2e3a4e" dashed label="Perfect calibration" />
        <LegendItem color="#f87171" label="● Danger zone" />
      </div>
    </div>
  );
}

function LegendItem({ color, label, dashed }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
      <div style={{
        width: 16, height: 2,
        background: dashed ? "transparent" : color,
        borderTop: dashed ? `2px dashed ${color}` : undefined,
      }} />
      <span style={{ fontSize: 10, color: "#64748b" }}>{label}</span>
    </div>
  );
}

const s = {
  legend: {
    display: "flex",
    gap: 16,
    justifyContent: "center",
    marginTop: 2,
  },
};
