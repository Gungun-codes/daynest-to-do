// components/Confetti.jsx
import { useRef } from "react";

export default function Confetti({ active }) {
  const pieces = useRef(
    [...Array(48)].map((_, i) => ({
      x: Math.random() * 100,
      delay: Math.random() * 1.2,
      color: ["#C4704A","#D4933A","#7A9E7E","#C47A85","#6A8FAF","#F5C87A"][i % 6],
      size: 6 + Math.random() * 8,
    }))
  );

  if (!active) return null;

  return (
    <div style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 999, overflow: "hidden" }}>
      <style>{`
        @keyframes confettiFall {
          0%   { transform: translateY(0) rotate(0deg);    opacity: 1; }
          100% { transform: translateY(110vh) rotate(720deg); opacity: 0; }
        }
      `}</style>
      {pieces.current.map((p, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: `${p.x}%`,
            top: -20,
            width: p.size,
            height: p.size,
            borderRadius: p.size > 10 ? "50%" : 2,
            background: p.color,
            animation: `confettiFall ${1.5 + p.delay}s ease-in ${p.delay}s forwards`,
            opacity: 0,
          }}
        />
      ))}
    </div>
  );
}
