import { useEffect, useState } from "react";
import {
  ResponsiveContainer, ComposedChart, Line, Area,
  XAxis, YAxis, CartesianGrid, Tooltip, ReferenceLine,
} from "recharts";

export default function BehavioralTimeline({ data = [], animate = false }) {
  const [visibleCount, setVisibleCount] = useState(0);

  useEffect(() => {
    if (!animate) { setVisibleCount(data.length); return; }
    setVisibleCount(0);
    let i = 0;
    const t = setInterval(() => {
      i++;
      setVisibleCount(i);
      if (i >= data.length) clearInterval(t);
    }, 80);
    return () => clearInterval(t);
  }, [animate, data.length]);

  const visible = data.slice(0, visibleCount);
  const inflection = data.find(d => d.isInflection);

  return (
    <div style={{ width: "100%", height: "100%" }}>
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={visible} margin={{ top: 8, right: 16, bottom: 8, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e2535" />

          <XAxis
            dataKey="label"
            tick={{ fontSize: 10, fill: "#475569" }}
          />
          <YAxis
            domain={[0.5, 1.0]}
            tickCount={5}
            tick={{ fontSize: 10, fill: "#475569" }}
            tickFormatter={v => v.toFixed(1)}
          />

          {/* Week 3 inflection marker */}
          {inflection && (
            <ReferenceLine
              x={inflection.label}
              stroke="#fb923c"
              strokeWidth={2}
              strokeDasharray="4 3"
              label={{
                value: "Prompt change",
                position: "insideTopRight",
                fontSize: 10,
                fill: "#fb923c",
              }}
            />
          )}

          <Tooltip
            contentStyle={{ background: "#0f1520", border: "1px solid #1e2535", fontSize: 11, borderRadius: 6 }}
            formatter={(v, name) => [v?.toFixed(3), name === "accuracy" ? "Accuracy" : "Avg Confidence"]}
          />

          {/* Drift zone shading post week 3 */}
          <Area
            dataKey="driftScore"
            fill="#f8711108"
            stroke="none"
            isAnimationActive={false}
          />

          <Line
            dataKey="accuracy"
            stroke="#4ade80"
            strokeWidth={2}
            dot={(props) => {
              const { cx, cy, payload } = props;
              if (payload.isInflection) {
                return <circle key="infl" cx={cx} cy={cy} r={5} fill="#fb923c" stroke="#fb923c" />;
              }
              return <circle key={cx} cx={cx} cy={cy} r={2.5} fill="#4ade80" stroke="none" />;
            }}
            isAnimationActive={false}
          />

          <Line
            dataKey="avgConfidence"
            stroke="#22d3ee"
            strokeWidth={1.5}
            strokeDasharray="5 3"
            dot={false}
            isAnimationActive={false}
          />
        </ComposedChart>
      </ResponsiveContainer>

      <div style={s.legend}>
        <LegendItem color="#4ade80" label="Accuracy" />
        <LegendItem color="#22d3ee" dashed label="Avg Confidence" />
        <LegendItem color="#fb923c" label="● Week 3 — prompt change shipped" />
      </div>
    </div>
  );
}

function LegendItem({ color, label, dashed }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
      <div style={{ width: 16, height: 2, background: color, borderTop: dashed ? `2px dashed ${color}` : undefined }} />
      <span style={{ fontSize: 10, color: "#64748b" }}>{label}</span>
    </div>
  );
}

const s = {
  legend: { display: "flex", gap: 16, justifyContent: "center", marginTop: 4 },
};
