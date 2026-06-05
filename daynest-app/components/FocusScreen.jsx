// components/FocusScreen.jsx
import { useState, useEffect, useRef } from "react";
import { FOCUS_PRESETS, today } from "../lib/constants";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { useNotifications } from "../hooks/useNotifications";
import CatSVG from "./CatSVG";

export default function FocusScreen({ tasks, catProfile, catAccessory, health, onComplete }) {
  const [picked, setPicked] = useState(null);
  const [preset, setPreset] = useState(FOCUS_PRESETS[3]);
  const [timeLeft, setTimeLeft] = useState(null);
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);
  const [sessions, setSessions] = useLocalStorage("daynest_focus_v1", 0);
  const intervalRef = useRef(null);
  const { notify } = useNotifications();

  const activeTasks = tasks.filter((t) => !t.completions.includes(today()));

  useEffect(() => {
    if (running && timeLeft > 0) {
      intervalRef.current = setInterval(() => setTimeLeft((t) => t - 1), 1000);
    } else if (running && timeLeft === 0) {
      clearInterval(intervalRef.current);
      setRunning(false);
      setDone(true);
      setSessions((s) => s + 1);
      notify("🎉 Focus session done!", `Great work on "${picked?.title}"! ${catProfile.name} is proud! 💪`, { tag: "focus-done" });
    }
    return () => clearInterval(intervalRef.current);
  }, [running, timeLeft]);

  const start = () => { setTimeLeft(preset.secs); setRunning(true); setDone(false); };
  const pause = () => { setRunning(false); clearInterval(intervalRef.current); };
  const reset = () => { setRunning(false); setTimeLeft(null); setDone(false); clearInterval(intervalRef.current); };

  const mins = timeLeft != null ? String(Math.floor(timeLeft / 60)).padStart(2, "0") : "--";
  const secs = timeLeft != null ? String(timeLeft % 60).padStart(2, "0") : "--";
  const pct = timeLeft != null ? ((preset.secs - timeLeft) / preset.secs) * 100 : 0;
  const R = 80, circ = 2 * Math.PI * R;

  return (
    <div className="fade-in" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ fontFamily: "'Fredoka One', cursive", fontSize: 18, color: "#7A4A1E" }}>Focus Mode 🎯</div>
        <span style={{ background: "#FFE4CC", color: "#C4704A", fontSize: 12, fontWeight: 700, padding: "4px 12px", borderRadius: 20 }}>
          🍅 {sessions} sessions
        </span>
      </div>

      {/* Timer Ring */}
      <div style={{ display: "flex", justifyContent: "center", position: "relative" }}>
        <svg width={200} height={200} style={{ transform: "rotate(-90deg)" }}>
          <circle cx={100} cy={100} r={R} fill="none" stroke="#E8D5B0" strokeWidth={14} />
          <circle cx={100} cy={100} r={R} fill="none"
            stroke={done ? "#7A9E7E" : running ? "#C4704A" : "#D4933A"}
            strokeWidth={14} strokeDasharray={circ}
            strokeDashoffset={circ - (circ * pct) / 100}
            strokeLinecap="round"
            style={{ transition: "stroke-dashoffset 1s linear, stroke 0.4s" }} />
        </svg>
        <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 2 }}>
          {done ? (
            <div style={{ fontSize: 44 }}>🎉</div>
          ) : (
            <>
              <div style={{ fontFamily: "'Fredoka One', cursive", fontSize: 40, color: "#5C3D1E", lineHeight: 1 }}>{mins}:{secs}</div>
              <div style={{ fontSize: 11, color: "#B8966A", fontWeight: 700 }}>
                {running ? "FOCUSING" : timeLeft != null ? "PAUSED" : "READY"}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Done banner */}
      {done && (
        <div style={{ background: "#E8F5EA", border: "1.5px solid #7A9E7E", borderRadius: 16, padding: "14px 16px", textAlign: "center" }}>
          <div style={{ fontFamily: "'Fredoka One', cursive", color: "#5A8A5E", fontSize: 18 }}>Session Complete! 🎉</div>
          <div style={{ fontSize: 12, color: "#7A9E7E", marginTop: 4 }}>{catProfile.name} earned 10 coins! 🪙</div>
          <div style={{ display: "flex", gap: 8, justifyContent: "center", marginTop: 10 }}>
            <button onClick={reset} style={{ background: "#C4704A", color: "#fff", padding: "8px 18px", borderRadius: 14, fontWeight: 700, fontSize: 13, border: "none", cursor: "pointer" }}>New Session</button>
            {picked && (
              <button onClick={() => { onComplete(picked.id); setDone(false); }}
                style={{ background: "#7A9E7E", color: "#fff", padding: "8px 18px", borderRadius: 14, fontWeight: 700, fontSize: 13, border: "none", cursor: "pointer" }}>Mark Done ✓</button>
            )}
          </div>
        </div>
      )}

      {/* Preset + Task picker (only when not running/done) */}
      {!running && !done && (
        <>
          <div>
            <div style={{ fontSize: 11, color: "#B8966A", fontWeight: 700, marginBottom: 8 }}>DURATION</div>
            <div style={{ display: "flex", gap: 8 }}>
              {FOCUS_PRESETS.map((p) => (
                <button key={p.label} onClick={() => { setPreset(p); setTimeLeft(null); }}
                  style={{ flex: 1, padding: "10px 4px", borderRadius: 14, fontWeight: 700, fontSize: 11, cursor: "pointer", background: preset.label === p.label ? "#C4704A" : "#FDF6EC", color: preset.label === p.label ? "#fff" : "#8A5A3A", border: preset.label === p.label ? "none" : "1.5px solid #E8D5B0" }}>
                  {p.icon}<br />{p.label}
                </button>
              ))}
            </div>
          </div>
          <div>
            <div style={{ fontSize: 11, color: "#B8966A", fontWeight: 700, marginBottom: 8 }}>FOCUS ON</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 6, maxHeight: 160, overflowY: "auto" }}>
              <button onClick={() => setPicked(null)}
                style={{ textAlign: "left", padding: "10px 14px", borderRadius: 14, fontSize: 13, fontWeight: 700, cursor: "pointer", background: !picked ? "#FFE4CC" : "#FDF6EC", color: !picked ? "#C4704A" : "#8A5A3A", border: !picked ? "1.5px solid #C4704A" : "1.5px solid #E8D5B0" }}>
                🎯 Free focus
              </button>
              {activeTasks.map((t) => (
                <button key={t.id} onClick={() => setPicked(t)}
                  style={{ textAlign: "left", padding: "10px 14px", borderRadius: 14, fontSize: 13, fontWeight: 700, display: "flex", alignItems: "center", gap: 8, cursor: "pointer", background: picked?.id === t.id ? "#FFE4CC" : "#FDF6EC", color: picked?.id === t.id ? "#C4704A" : "#5C3D1E", border: picked?.id === t.id ? "1.5px solid #C4704A" : "1.5px solid #E8D5B0" }}>
                  <span>{t.emoji}</span>
                  <span style={{ flex: 1 }}>{t.title}</span>
                  {t.isHabit && <span style={{ fontSize: 10, background: "#FFE4CC", color: "#C4704A", padding: "1px 6px", borderRadius: 10 }}>HABIT</span>}
                </button>
              ))}
              {activeTasks.length === 0 && <div style={{ color: "#B8966A", fontSize: 12, textAlign: "center", padding: 8 }}>All tasks done today! 🎉</div>}
            </div>
          </div>
        </>
      )}

      {/* Cat cheerleader */}
      <div style={{ display: "flex", alignItems: "center", gap: 12, background: "#FDF6EC", borderRadius: 16, padding: "12px 16px", border: "1px solid #E8D5B0" }}>
        <div className={running ? "bounce" : ""}>
          <CatSVG size={60} catType={catProfile.id} health={health} accessory={catAccessory} />
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: "'Fredoka One', cursive", color: "#7A4A1E", fontSize: 14 }}>
            {done ? `${catProfile.name} is so proud! 🌟` : running ? `${catProfile.name} is cheering! 💪` : `${catProfile.name} is ready!`}
          </div>
          <div style={{ fontSize: 11, color: "#B8966A", marginTop: 2 }}>
            {picked ? `Working on: ${picked.emoji} ${picked.title}` : "Pick a task and start focusing!"}
          </div>
        </div>
      </div>

      {/* Controls */}
      {!done && (
        <div style={{ display: "flex", gap: 10 }}>
          {!running ? (
            <button onClick={start} style={{ flex: 1, background: "#C4704A", color: "#fff", padding: 14, borderRadius: 18, fontFamily: "'Fredoka One', cursive", fontSize: 18, border: "none", cursor: "pointer", boxShadow: "0 4px 16px rgba(196,112,74,0.3)" }}>
              {timeLeft != null ? "▶ Resume" : "▶ Start Focus"}
            </button>
          ) : (
            <>
              <button onClick={pause} style={{ flex: 1, background: "#D4933A", color: "#fff", padding: 14, borderRadius: 18, fontFamily: "'Fredoka One', cursive", fontSize: 18, border: "none", cursor: "pointer" }}>⏸ Pause</button>
              <button onClick={reset} style={{ background: "#F5E6C8", color: "#8A5A3A", padding: 14, borderRadius: 18, fontFamily: "'Fredoka One', cursive", fontSize: 16, border: "1.5px solid #E8D5B0", cursor: "pointer" }}>↺</button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
