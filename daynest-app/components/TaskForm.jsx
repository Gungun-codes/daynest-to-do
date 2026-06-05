// components/TaskForm.jsx
import { useState } from "react";
import { COLORS, EMOJIS, TAGS, TAG_COLORS } from "../lib/constants";

export default function TaskForm({ form, setForm, onSave, onClose, editId }) {
  const [newSub, setNewSub] = useState("");

  const addSubtask = () => {
    if (!newSub.trim()) return;
    setForm((f) => ({ ...f, subtasks: [...(f.subtasks || []), { text: newSub.trim(), done: false }] }));
    setNewSub("");
  };

  const inp = (extra = {}) => ({
    style: {
      width: "100%", background: "#F5E6C8", border: "1.5px solid #E8D5B0",
      borderRadius: 14, padding: "11px 14px", color: "#5C3D1E",
      fontSize: 15, outline: "none", fontFamily: "inherit", ...extra,
    }
  });

  return (
    <div
      style={{ position: "fixed", inset: 0, background: "rgba(120,80,40,0.5)", backdropFilter: "blur(4px)", zIndex: 100, display: "flex", alignItems: "flex-end" }}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{ background: "#FDF6EC", borderRadius: "28px 28px 0 0", padding: "24px 20px 44px", width: "100%", maxHeight: "90vh", overflowY: "auto", border: "2px solid #E8D5B0" }}
        className="fade-in"
      >
        <div style={{ fontFamily: "'Fredoka One', cursive", fontSize: 22, color: "#7A4A1E", marginBottom: 18 }}>
          {editId ? "Edit Task 🐾" : "New Task 🐾"}
        </div>

        {/* Title */}
        <Label>TITLE</Label>
        <input value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
          placeholder="What do you need to do?" autoFocus {...inp({ marginBottom: 14 })} />

        {/* Scheduled Day */}
        <Label>📅 SCHEDULED DAY</Label>
        <input type="date" value={form.scheduledDay || ""} onChange={(e) => setForm((f) => ({ ...f, scheduledDay: e.target.value }))}
          {...inp({ marginBottom: 14 })} />

        {/* Emoji */}
        <Label>EMOJI</Label>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 5, marginBottom: 14 }}>
          {EMOJIS.map((e) => (
            <button key={e} onClick={() => setForm((f) => ({ ...f, emoji: e }))}
              style={{ fontSize: 19, padding: "5px 7px", borderRadius: 9, cursor: "pointer", background: form.emoji === e ? "#FFE4CC" : "#F5E6C8", border: form.emoji === e ? "2px solid #C4704A" : "2px solid transparent" }}>
              {e}
            </button>
          ))}
        </div>

        {/* Color */}
        <Label>COLOR</Label>
        <div style={{ display: "flex", gap: 7, flexWrap: "wrap", marginBottom: 14 }}>
          {COLORS.map((c) => (
            <button key={c.value} onClick={() => setForm((f) => ({ ...f, color: c.value }))}
              style={{ width: 30, height: 30, borderRadius: 9, background: c.value, cursor: "pointer", border: form.color === c.value ? "3px solid #5C3D1E" : "2px solid transparent" }} />
          ))}
        </div>

        {/* Tag */}
        <Label>TAG</Label>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 14 }}>
          <Pill active={!form.tag} color="#C4704A" onClick={() => setForm((f) => ({ ...f, tag: "" }))}>None</Pill>
          {TAGS.map((t) => (
            <Pill key={t} active={form.tag === t} color={TAG_COLORS[t]} onClick={() => setForm((f) => ({ ...f, tag: t }))}>{t}</Pill>
          ))}
        </div>

        {/* Habit toggle */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 14px", background: "#F5E6C8", borderRadius: 14, marginBottom: 14, border: "1.5px solid #E8D5B0" }}>
          <div>
            <div style={{ fontWeight: 700, color: "#5C3D1E", fontSize: 14 }}>🔥 Habit Mode</div>
            <div style={{ fontSize: 11, color: "#B8966A", marginTop: 1 }}>Repeats daily & builds a streak</div>
          </div>
          <Toggle on={form.isHabit} onToggle={() => setForm((f) => ({ ...f, isHabit: !f.isHabit }))} />
        </div>

        {/* Reminder */}
        <Label>⏰ REMINDER</Label>
        <input type="time" value={form.reminder || ""} onChange={(e) => setForm((f) => ({ ...f, reminder: e.target.value }))}
          {...inp({ marginBottom: 14 })} />

        {/* Note */}
        <Label>NOTE</Label>
        <textarea value={form.note || ""} onChange={(e) => setForm((f) => ({ ...f, note: e.target.value }))}
          placeholder="Add a note..."
          style={{ width: "100%", background: "#F5E6C8", border: "1.5px solid #E8D5B0", borderRadius: 14, padding: "11px 14px", color: "#5C3D1E", fontSize: 13, marginBottom: 14, resize: "none", minHeight: 60, outline: "none", fontFamily: "inherit" }} />

        {/* Subtasks */}
        <Label>✅ SUBTASKS</Label>
        <div style={{ display: "flex", flexDirection: "column", gap: 4, marginBottom: 8 }}>
          {(form.subtasks || []).map((s, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, background: "#F5E6C8", borderRadius: 10, padding: "6px 10px" }}>
              <span style={{ fontSize: 13, flex: 1, color: "#5C3D1E" }}>• {s.text}</span>
              <button onClick={() => setForm((f) => ({ ...f, subtasks: f.subtasks.filter((_, j) => j !== i) }))}
                style={{ color: "#C4704A", background: "none", border: "none", fontSize: 14, cursor: "pointer" }}>✕</button>
            </div>
          ))}
        </div>
        <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
          <input value={newSub} onChange={(e) => setNewSub(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addSubtask()}
            placeholder="Add subtask..."
            style={{ flex: 1, background: "#F5E6C8", border: "1.5px solid #E8D5B0", borderRadius: 12, padding: "9px 12px", color: "#5C3D1E", fontSize: 13, outline: "none", fontFamily: "inherit" }} />
          <button onClick={addSubtask}
            style={{ background: "#D4933A", color: "#fff", padding: "9px 14px", borderRadius: 12, fontWeight: 700, fontSize: 13, border: "none", cursor: "pointer" }}>+</button>
        </div>

        <button onClick={onSave}
          style={{ width: "100%", background: "#C4704A", color: "#fff", padding: 14, borderRadius: 18, fontFamily: "'Fredoka One', cursive", fontSize: 18, border: "none", cursor: "pointer", boxShadow: "0 4px 16px rgba(196,112,74,0.35)" }}>
          {editId ? "Save Changes 🐾" : "Add Task 🐾"}
        </button>
      </div>
    </div>
  );
}

function Label({ children }) {
  return <div style={{ fontSize: 12, color: "#B8966A", fontWeight: 700, marginBottom: 6 }}>{children}</div>;
}

function Pill({ children, active, color, onClick }) {
  return (
    <button onClick={onClick} style={{
      padding: "4px 12px", borderRadius: 20, fontSize: 12, fontWeight: 700, cursor: "pointer",
      background: active ? color : "#F5E6C8", color: active ? "#fff" : "#8A5A3A", border: "none",
    }}>{children}</button>
  );
}

function Toggle({ on, onToggle }) {
  return (
    <div onClick={onToggle} style={{
      width: 44, height: 24, borderRadius: 12, background: on ? "#C4704A" : "#D4B896",
      position: "relative", cursor: "pointer", transition: "background 0.2s",
    }}>
      <div style={{
        width: 18, height: 18, borderRadius: 9, background: "#fff",
        position: "absolute", top: 3, left: on ? 23 : 3,
        transition: "left 0.2s", boxShadow: "0 1px 4px rgba(0,0,0,0.2)",
      }} />
    </div>
  );
}
