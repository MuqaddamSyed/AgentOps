import { useState, useEffect, useCallback } from "react";
import SplitView from "./panels/SplitView.jsx";
import DemoKeymap from "./components/DemoKeymap.jsx";
import { KEY_MAP, BEATS, beatReached } from "./demoController.js";

export default function App() {
  const [beat,     setBeat]     = useState(BEATS.START);
  const handleKey = useCallback((e) => {
    // Ignore if user is typing in an input
    if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;

    // Map key to beat
    const targetBeat = KEY_MAP[e.key];
    if (targetBeat) {
      setBeat(targetBeat);
    }
  }, []);

  useEffect(() => {
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [handleKey]);

  // Derive boolean flags from current beat for progressive reveal
  const vera     = beatReached(beat, BEATS.VERA);
  const cluster  = beatReached(beat, BEATS.CLUSTER);
  const timeline = beatReached(beat, BEATS.TIMELINE);
  const cicd     = beat === BEATS.CICD;
  const flywheel = beat === BEATS.FLYWHEEL;

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh", overflow: "auto" }}>
      <SplitView
        beat={beat}
        vera={vera}
        cluster={cluster}
        timeline={timeline}
        cicd={cicd}
        flywheel={flywheel}
      />
      <DemoKeymap activeBeat={beat} />
    </div>
  );
}