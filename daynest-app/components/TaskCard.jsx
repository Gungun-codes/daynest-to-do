// components/TaskCard.jsx
import { TAG_COLORS, getStreak } from "../lib/constants";

export default function TaskCard({ task, selectedDay, onToggle, onEdit, onDelete, onToggleSubtask }) {
  const doneToday = task.completions.includes(selectedDay);
  const streak = getStreak(task.completions);
  const subtasks = task.subtasks || [];
  const subDone = subtasks.filter((s) => s.done).length;

  return (
    <div
      className="task-row"
      style={{
        background: "#FDF6EC",
        borderRadius: 16,
        padding: "12px 14px",
        border: `1.5px solid ${doneToday ? task.color + "55" : "#E8D5B0"}`,
        boxShadow: "0 2px 10px rgba(196,112,74,0.07)",
        opacity: doneToday ? 0.82 : 1,
        transition: "all 0.15s",
      }}
    >
      <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
        {/* Checkbox */}
        <div
          className="check-box"
          onClick={() => onToggle(task.id)}
          style={{
            width: 26, height: 26, borderRadius: 8,
            border: `2px solid ${task.color}`,
            background: doneToday ? task.color : "transparent",
            flexShrink: 0, marginTop: 1,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 14, color: "#fff", cursor: "pointer",
          }}
        >
          {doneToday ? "✓" : ""}
        </div>

        {/* Content */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
            <span style={{ fontSize: 15 }}>{task.emoji}</span>
            <span style={{
              fontWeight: 700, fontSize: 14,
              textDecoration: doneToday ? "line-through" : "none",
              color: doneToday ? "#B8966A" : "#5C3D1E",
            }}>{task.title}</span>
            {task.isHabit && streak > 0 && (
              <span style={{ fontSize: 10, background: "#FFE4CC", color: "#C4704A", padding: "1px 7px", borderRadius: 20, fontWeight: 700 }}>
                🔥 {streak}d
              </span>
            )}
            {task.tag && (
              <span style={{
                fontSize: 10,
                background: (TAG_COLORS[task.tag] || "#B8966A") + "22",
                color: TAG_COLORS[task.tag] || "#B8966A",
                padding: "1px 7px", borderRadius: 20, fontWeight: 700,
              }}>
                {task.tag}
              </span>
            )}
          </div>

          {task.note && (
            <div style={{ fontSize: 11, color: "#B8966A", marginTop: 2 }}>{task.note}</div>
          )}

          {/* Subtasks */}
          {subtasks.length > 0 && (
            <div style={{ marginTop: 6, display: "flex", flexDirection: "column", gap: 3 }}>
              {subtasks.map((s, si) => (
                <div
                  key={si}
                  onClick={() => onToggleSubtask(task.id, si)}
                  style={{ display: "flex", alignItems: "center", gap: 6, cursor: "pointer" }}
                >
                  <div style={{
                    width: 14, height: 14, borderRadius: 4,
                    border: `1.5px solid ${task.color}`,
                    background: s.done ? task.color : "transparent",
                    flexShrink: 0, display: "flex", alignItems: "center",
                    justifyContent: "center", fontSize: 9, color: "#fff",
                  }}>
                    {s.done ? "✓" : ""}
                  </div>
                  <span style={{
                    fontSize: 12, color: s.done ? "#B8966A" : "#7A5C3A",
                    textDecoration: s.done ? "line-through" : "none",
                  }}>{s.text}</span>
                </div>
              ))}
              <div style={{ fontSize: 10, color: "#B8966A", marginTop: 1 }}>
                {subDone}/{subtasks.length} subtasks
              </div>
            </div>
          )}

          {/* Badges */}
          <div style={{ display: "flex", gap: 5, marginTop: 5, flexWrap: "wrap" }}>
            {task.isHabit && (
              <span style={{ fontSize: 10, background: "#E8F5EA", color: "#7A9E7E", padding: "1px 7px", borderRadius: 20, fontWeight: 700 }}>HABIT</span>
            )}
            {task.reminder && (
              <span style={{ fontSize: 10, background: "#FFF3CD", color: "#B8966A", padding: "1px 7px", borderRadius: 20 }}>⏰ {task.reminder}</span>
            )}
            <span style={{ fontSize: 10, background: "#F5E6C8", color: "#A0714A", padding: "1px 7px", borderRadius: 20 }}>
              {task.completions.length}× done
            </span>
          </div>
        </div>

        {/* Actions */}
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <button
            onClick={() => onEdit(task)}
            style={{ background: "#F5E6C8", color: "#8A5A3A", padding: "5px 8px", borderRadius: 10, fontSize: 11, border: "1px solid #E8D5B0", cursor: "pointer" }}
          >✏️</button>
          <button
            onClick={() => onDelete(task.id)}
            style={{ background: "#FDE8E8", color: "#C4704A", padding: "5px 8px", borderRadius: 10, fontSize: 11, border: "1px solid #F5CECE", cursor: "pointer" }}
          >🗑</button>
        </div>
      </div>
    </div>
  );
}
