// components/WeekStrip.jsx
import { today, getWeekDays } from "../lib/constants";

const DAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default function WeekStrip({ selectedDay, onSelectDay, weekOffset, onWeekChange, tasks }) {
  const weekDays = getWeekDays(weekOffset);
  const isToday = selectedDay === today();

  return (
    <div style={{ marginBottom: 14 }}>
      {/* Week nav */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
        <button
          onClick={() => onWeekChange(weekOffset - 1)}
          style={{ background: "#FDF6EC", color: "#8A5A3A", border: "1px solid #E8D5B0", borderRadius: 10, padding: "4px 12px", fontSize: 18, cursor: "pointer" }}
        >‹</button>
        <span style={{ fontFamily: "'Fredoka One', cursive", fontSize: 13, color: "#8A5A3A" }}>
          {weekOffset === 0 ? "This Week" : weekOffset === -1 ? "Last Week" : weekOffset > 0 ? `${weekOffset}w ahead` : `${Math.abs(weekOffset)}w ago`}
        </span>
        <button
          onClick={() => onWeekChange(weekOffset + 1)}
          style={{ background: "#FDF6EC", color: "#8A5A3A", border: "1px solid #E8D5B0", borderRadius: 10, padding: "4px 12px", fontSize: 18, cursor: "pointer" }}
        >›</button>
      </div>

      {/* Day pills */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 4 }}>
        {weekDays.map((d, i) => {
          const isSelected = d === selectedDay;
          const isTd = d === today();
          const dateNum = parseInt(d.slice(8));

          // Count tasks and completions for this day
          const dayTasks = tasks.filter(t =>
            t.isHabit || t.scheduledDay === d || t.createdAt === d
          );
          const dayDone = dayTasks.filter(t => t.completions.includes(d)).length;
          const hasTasks = dayTasks.length > 0;
          const allDone = hasTasks && dayDone === dayTasks.length;

          return (
            <button
              key={d}
              onClick={() => onSelectDay(d)}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 2,
                padding: "8px 4px",
                borderRadius: 14,
                background: isSelected ? "#C4704A" : isTd ? "#FFE4CC" : "#FDF6EC",
                border: isSelected ? "none" : isTd ? "1.5px solid #C4704A" : "1.5px solid #E8D5B0",
                cursor: "pointer",
                transition: "all 0.15s",
              }}
            >
              <span style={{ fontSize: 9, fontWeight: 700, color: isSelected ? "rgba(255,255,255,0.8)" : isTd ? "#C4704A" : "#B8966A" }}>
                {DAY_LABELS[i]}
              </span>
              <span style={{ fontSize: 15, fontWeight: 800, color: isSelected ? "#fff" : isTd ? "#C4704A" : "#5C3D1E", lineHeight: 1 }}>
                {dateNum}
              </span>
              {/* Status dot */}
              <div style={{
                width: 6, height: 6, borderRadius: "50%",
                background: hasTasks
                  ? (isSelected ? "rgba(255,255,255,0.7)" : allDone ? "#7A9E7E" : "#D4933A")
                  : "transparent",
              }} />
            </button>
          );
        })}
      </div>

      {/* Back to today */}
      {!isToday && (
        <button
          onClick={() => { onSelectDay(today()); onWeekChange(0); }}
          style={{
            marginTop: 8, width: "100%", background: "#F5E6C8", color: "#8A5A3A",
            fontSize: 12, fontWeight: 700, padding: "6px", borderRadius: 12,
            border: "1px solid #E8D5B0", cursor: "pointer",
          }}
        >↩ Back to Today</button>
      )}
    </div>
  );
}
