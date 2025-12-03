// StopwatchBootstrap.jsx
import React, { useState, useEffect, useRef } from "react"
const INTERVAL_MS = 16; // update ~60fps for smooth UI (16ms). Timing uses performance.now() so it's accurate.

const custom = {
  page: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background:
      "linear-gradient(180deg, rgba(14,30,60,1) 0%, rgba(32,51,87,1) 50%, rgba(245,247,250,1) 100%)",
    padding: "40px 16px",
  },
  card: {
    border: "none",
    borderRadius: "14px",
    padding: "1.25rem",
    width: "100%",
    maxWidth: "520px",
    boxShadow: "0 10px 30px rgba(2,6,23,0.35)",
    background:
      "linear-gradient(135deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.02) 100%)",
    color: "#f3f6fb",
    backdropFilter: "blur(6px)",
  },
  header: {
    fontWeight: 700,
    letterSpacing: "0.6px",
  },
  timeRow: {
    alignItems: "center",
    justifyContent: "center",
    marginTop: "0.6rem",
    marginBottom: "0.6rem",
  },
  timeMain: {
    fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
    fontSize: "3.4rem",
    fontWeight: 800,
    lineHeight: 1,
    margin: 0,
    color: "#ffffff",
    textShadow: "0 6px 18px rgba(0,0,0,0.55)",
  },
  ms: {
    display: "inline-block",
    fontSize: "0.9rem",
    fontWeight: 600,
    marginLeft: "0.6rem",
    opacity: 0.85,
    color: "#e0e6ef",
  },
  hint: {
    marginTop: "0.4rem",
    color: "rgba(226,230,240,0.75)",
    fontSize: "0.88rem",
  },
  btn: {
    minWidth: "110px",
    fontWeight: 700,
    borderRadius: "10px",
  },
  btnGroupWrap: {
    marginTop: "1rem",
    display: "flex",
    gap: "0.65rem",
    flexWrap: "wrap",
    justifyContent: "center",
  },
};

function StopwatchBootstrap() {
  // time in milliseconds (integer)
  const [timeMs, setTimeMs] = useState(0);
  const [status, setStatus] = useState("stopped"); // "running" | "paused" | "stopped"

  // Refs for accurate timing
  const rafRef = useRef(null);
  const lastRef = useRef(0);
  const runningRef = useRef(false);

  // Start always resets to 0 (per your original logic)
  const handleStart = () => {
    setTimeMs(0);
    lastRef.current = performance.now();
    runningRef.current = true;
    setStatus("running");
    // start RAF loop
    if (!rafRef.current) {
      rafRef.current = requestAnimationFrame(tick);
    }
  };

  // Pause: keep current time
  const handlePause = () => {
    if (!runningRef.current) return;
    runningRef.current = false;
    setStatus("paused");
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  };

  // Resume from paused state
  const handleResume = () => {
    if (runningRef.current) return;
    lastRef.current = performance.now();
    runningRef.current = true;
    setStatus("running");
    if (!rafRef.current) rafRef.current = requestAnimationFrame(tick);
  };

  // Stop: reset time to 0 and stop
  const handleStop = () => {
    runningRef.current = false;
    setStatus("stopped");
    setTimeMs(0);
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  };

  // RAF tick for smooth UI and accurate timing
  const tick = (now) => {
    if (!runningRef.current) {
      rafRef.current = null;
      return;
    }
    const delta = now - lastRef.current;
    if (delta >= 1) {
      // accumulate rounding to nearest ms
      setTimeMs((prev) => prev + Math.round(delta));
      lastRef.current = now;
    } else {
      lastRef.current = now;
    }

    rafRef.current = requestAnimationFrame(tick);
  };

  // cleanup on unmount
  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
      runningRef.current = false;
    };
  }, []);

  // Format display: HH:MM:SS and ms
  const formatTime = (ms) => {
    const totalSeconds = Math.floor(ms / 1000);
    const milliseconds = String(ms % 1000).padStart(3, "0");
    const seconds = String(totalSeconds % 60).padStart(2, "0");
    const minutes = String(Math.floor(totalSeconds / 60) % 60).padStart(2, "0");
    const hours = String(Math.floor(totalSeconds / 3600)).padStart(2, "0");
    return {
      main: `${hours}:${minutes}:${seconds}`,
      ms: milliseconds,
    };
  };

  const { main, ms } = formatTime(timeMs);

  return (
    <div style={custom.page}>
      <div style={custom.card} className="card">
        <div className="card-body text-center">
          <h2 className="h4 mb-1" style={custom.header}>
            Stopwatch <span role="img" aria-label="timer">⏱️</span>
          </h2>

          <div className="d-flex justify-content-center" style={custom.timeRow}>
            <p style={custom.timeMain} className="mb-0">
              {main}
              <span style={custom.ms} aria-hidden="true">.{ms}</span>
            </p>
          </div>

          <div style={custom.hint} className="small">
            High resolution timer — shows milliseconds
          </div>

          <div style={custom.btnGroupWrap}>
            <button
              className={`btn btn-success shadow-sm ${status === "running" ? "disabled" : ""}`}
              style={custom.btn}
              onClick={handleStart}
              aria-label="Start stopwatch"
              disabled={status === "running"}
            >
              Start
            </button>

            <button
              className={`btn btn-danger shadow-sm ${status === "stopped" ? "disabled" : ""}`}
              style={custom.btn}
              onClick={handleStop}
              aria-label="Stop and reset stopwatch"
              disabled={status === "stopped"}
            >
              Reset
            </button>

            <button
              className={`btn btn-outline-warning shadow-sm ${status !== "running" ? "disabled" : ""}`}
              style={custom.btn}
              onClick={handlePause}
              aria-label="Pause stopwatch"
              disabled={status !== "running"}
            >
              Stop
            </button>

            <button
              className={`btn btn-primary shadow-sm ${status !== "paused" ? "disabled" : ""}`}
              style={custom.btn}
              onClick={handleResume}
              aria-label="Resume stopwatch"
              disabled={status !== "paused"}
            >
              Resume
            </button>
          </div>

          <div className="mt-3 d-flex justify-content-center gap-2">
            <span className="badge bg-secondary">Status: {status}</span>
            <span className="badge bg-dark">Accuracy: ms</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default StopwatchBootstrap;
