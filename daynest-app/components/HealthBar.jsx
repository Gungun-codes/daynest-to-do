// components/HealthBar.jsx
export default function HealthBar({ health }) {
  const color = health > 70 ? "#7A9E7E" : health > 40 ? "#D4933A" : health > 15 ? "#C47A85" : "#C4704A";
  const label =
    health === 100 ? "Perfect! 🌟" :
    health > 70   ? "Happy 😸" :
    health > 40   ? "Tired 😿" :
    health > 15   ? "Sick 🤒"  : "Critical! 💀";

  return (
    <div style={{ marginTop: 6, width: "100%" }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "#A0714A", marginBottom: 4 }}>
        <span style={{ fontWeight: 700 }}>Health {health}%</span>
        <span style={{ color, fontWeight: 700 }}>{label}</span>
      </div>
      <div style={{ height: 10, background: "#E8D5B0", borderRadius: 5, overflow: "hidden" }}>
        <div style={{
          height: "100%",
          width: `${health}%`,
          background: color,
          borderRadius: 5,
          transition: "width 1s ease, background 1s ease",
        }} />
      </div>
    </div>
  );
}
