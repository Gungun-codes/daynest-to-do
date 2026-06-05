// components/MiniCalendar.jsx

const WEEK_DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function MiniCalendar({ tasks = [] }) {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const todayDate = now.getDate();

  // Build cells array
  const cells = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  // Days with completions this month
  const monthStr = `${year}-${String(month + 1).padStart(2, "0")}`;
  const completedDays = new Set(
    tasks
      .flatMap((t) => t.completions)
      .filter((d) => d.startsWith(monthStr))
      .map((d) => parseInt(d.slice(8)))
  );

  return (
    <div style={{
      background: "#FDF6EC",
      borderRadius: 20,
      padding: 16,
      border: "1px solid #E8D5B0",
    }}>
      <div style={{
        fontFamily: "'Fredoka One', cursive",
        fontSize: 16,
        color: "#8A5A3A",
        marginBottom: 12,
        textAlign: "center",
      }}>
        {now.toLocaleString("default", { month: "long" })} {year}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 3 }}>
        {WEEK_DAYS.map((d) => (
          <div key={d} style={{ textAlign: "center", fontSize: 9, color: "#B8966A", fontWeight: 700, padding: "3px 0" }}>
            {d.slice(0,2)}
          </div>
        ))}
        {cells.map((d, i) => {
          const isToday = d === todayDate;
          const hasDone = d && completedDays.has(d);
          return (
            <div
              key={i}
              style={{
                textAlign: "center",
                fontSize: 12,
                padding: "5px 2px",
                borderRadius: 8,
                background: isToday ? "#D4933A" : hasDone ? "#E8F5EA" : "transparent",
                color: isToday ? "#fff" : hasDone ? "#5A8A5E" : d ? "#7A5C3A" : "transparent",
                fontWeight: isToday ? 700 : 400,
                position: "relative",
              }}
            >
              {d || ""}
              {hasDone && !isToday && (
                <div style={{
                  width: 4, height: 4, borderRadius: "50%",
                  background: "#7A9E7E", margin: "1px auto 0",
                }} />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
