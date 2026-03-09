import { useEffect, useState, useRef } from "react";
import { formatRupee, getRupeeCounterFrames } from "../data/businessImpact.js";
import { FAILURE_RUPEE_LOSS } from "../agent/agentConfig.js";
import { DISPLAY } from "../vera/veraConfig.js";

export default function RupeeCounter({ active = false }) {
  const [value,   setValue]   = useState(0);
  const [done,    setDone]    = useState(false);
  const frameRef  = useRef(null);
  const framesRef = useRef([]);

  useEffect(() => {
    if (!active) { setValue(0); setDone(false); return; }

    framesRef.current = getRupeeCounterFrames(FAILURE_RUPEE_LOSS, DISPLAY.RUPEE_COUNTER_DURATION);
    let i = 0;

    const tick = () => {
      if (i >= framesRef.current.length) { setDone(true); return; }
      setValue(framesRef.current[i]);
      i++;
      frameRef.current = requestAnimationFrame(tick);
    };

    frameRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameRef.current);
  }, [active]);

  return (
    <div style={s.root}>
      <div style={s.label}>Total Loss Detected</div>
      <div style={{
        ...s.value,
        color: done ? "#f87171" : "#fb923c",
        textShadow: done ? "0 0 20px #f8717155" : "none",
        transition: "color 0.3s, text-shadow 0.3s",
      }}>
        {formatRupee(value)}
      </div>
      {done && (
        <div style={s.sub}>
          847 wrong decisions · 11 weeks undetected
        </div>
      )}
      {!active && (
        <div style={s.waiting}>Activate VERA to reveal</div>
      )}
    </div>
  );
}

const s = {
  root: { textAlign: "center" },
  label: {
    fontSize: 10, fontWeight: 600, letterSpacing: "0.1em",
    textTransform: "uppercase", color: "#64748b", marginBottom: 10,
  },
  value: {
    fontFamily: "'Syne', sans-serif",
    fontSize: 26, fontWeight: 800, lineHeight: 1,
    letterSpacing: "-0.5px", marginBottom: 6,
    transition: "all 0.1s",
  },
  sub: { fontSize: 10, color: "#7f1d1d" },
  waiting: { fontSize: 10, color: "#1e3050", fontStyle: "italic" },
};