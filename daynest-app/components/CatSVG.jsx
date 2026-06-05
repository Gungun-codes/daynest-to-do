// components/CatSVG.jsx
import { CAT_TYPES, ACCESSORIES } from "../lib/constants";

export default function CatSVG({ size = 80, catType, health = 100, name = "", accessory = null }) {
  const ct = CAT_TYPES.find((c) => c.id === catType) || CAT_TYPES[0];
  const isDead = health <= 0;
  const isSick = health < 40;
  const isTired = health < 70;

  const eyes = isDead ? (
    <>
      <text x="42" y="56" fontSize="12" fill="#5C3D1E" fontFamily="sans-serif">×</text>
      <text x="60" y="56" fontSize="12" fill="#5C3D1E" fontFamily="sans-serif">×</text>
    </>
  ) : isSick ? (
    <>
      <ellipse cx="48" cy="52" rx="3" ry="2" fill="#5C3D1E" />
      <ellipse cx="66" cy="52" rx="3" ry="2" fill="#5C3D1E" />
      <path d="M44 49 Q48 47 52 49" stroke="#5C3D1E" strokeWidth="1" fill="none" />
      <path d="M62 49 Q66 47 70 49" stroke="#5C3D1E" strokeWidth="1" fill="none" />
    </>
  ) : (
    <>
      <circle cx="48" cy="51" r="4" fill="#5C3D1E" />
      <circle cx="66" cy="51" r="4" fill="#5C3D1E" />
      <circle cx="49" cy="50" r="1.5" fill="white" />
      <circle cx="67" cy="50" r="1.5" fill="white" />
    </>
  );

  const tilt = isDead ? "rotate(-35 60 80)" : isSick ? "rotate(-8 60 80)" : "";
  const accIcon = accessory ? ACCESSORIES.find((a) => a.id === accessory)?.icon : null;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 130"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ filter: isDead ? "grayscale(1)" : isSick ? "saturate(0.6)" : "none", transition: "filter 1s" }}
    >
      <g transform={tilt} opacity={isDead ? 0.45 : 1}>
        {/* Tail */}
        {isDead ? (
          <path d="M35 100 Q20 110 25 95" stroke={ct.body} strokeWidth="8" fill="none" strokeLinecap="round" />
        ) : (
          <path d="M32 95 Q15 85 20 70 Q25 58 35 65" stroke={ct.body} strokeWidth="8" fill="none" strokeLinecap="round" />
        )}
        {/* Body */}
        <ellipse cx="60" cy="82" rx="28" ry="24" fill={ct.body} />
        <ellipse cx="60" cy="86" rx="16" ry="14" fill={ct.belly} opacity="0.6" />
        {/* Head */}
        <circle cx="60" cy="52" r="24" fill={ct.body} />
        {/* Ears */}
        {isDead ? (
          <>
            <polygon points="40,34 34,22 50,30" fill={ct.body} />
            <polygon points="80,34 86,22 70,30" fill={ct.body} />
            <polygon points="40,34 37,25 49,31" fill={ct.ear} opacity="0.7" />
            <polygon points="80,34 83,25 71,31" fill={ct.ear} opacity="0.7" />
          </>
        ) : (
          <>
            <polygon points="40,34 32,18 50,28" fill={ct.body} />
            <polygon points="80,34 88,18 70,28" fill={ct.body} />
            <polygon points="40,34 36,24 48,30" fill={ct.ear} opacity="0.7" />
            <polygon points="80,34 84,24 72,30" fill={ct.ear} opacity="0.7" />
          </>
        )}
        {/* Stripes */}
        <path d="M50 40 Q60 37 70 40" stroke={ct.stripe} strokeWidth="1.5" fill="none" opacity="0.45" />
        <path d="M48 46 Q60 43 72 46" stroke={ct.stripe} strokeWidth="1.5" fill="none" opacity="0.35" />
        {/* Eyes */}
        {eyes}
        {/* Nose */}
        <ellipse cx="60" cy="58" rx="3" ry="2" fill={ct.ear} />
        {/* Mouth */}
        {isDead ? (
          <path d="M55 62 Q60 59 65 62" stroke="#5C3D1E" strokeWidth="1.2" fill="none" />
        ) : isSick ? (
          <path d="M56 62 Q60 65 64 62" stroke="#5C3D1E" strokeWidth="1.2" fill="none" />
        ) : (
          <path d="M57 60 Q60 63 63 60" stroke="#5C3D1E" strokeWidth="1.2" fill="none" />
        )}
        {/* Whiskers */}
        <line x1="35" y1="56" x2="53" y2="58" stroke="#5C3D1E" strokeWidth="0.8" opacity="0.5" />
        <line x1="35" y1="60" x2="53" y2="60" stroke="#5C3D1E" strokeWidth="0.8" opacity="0.5" />
        <line x1="85" y1="56" x2="67" y2="58" stroke="#5C3D1E" strokeWidth="0.8" opacity="0.5" />
        <line x1="85" y1="60" x2="67" y2="60" stroke="#5C3D1E" strokeWidth="0.8" opacity="0.5" />
        {/* Paw */}
        {!isDead && (
          <>
            <ellipse cx="88" cy="74" rx="10" ry="9" fill={ct.body} />
            <circle cx="83" cy="69" r="3" fill={ct.body} />
            <circle cx="88" cy="67" r="3" fill={ct.body} />
            <circle cx="93" cy="69" r="3" fill={ct.body} />
            <ellipse cx="88" cy="75" rx="5" ry="4" fill={ct.ear} opacity="0.4" />
          </>
        )}
        {/* Tired ZZZ */}
        {isTired && !isDead && (
          <text x="85" y="35" fontSize="13" fill="#B8966A" opacity="0.7" fontFamily="sans-serif">z z</text>
        )}
        {/* Dead stars */}
        {isDead && (
          <>
            <text x="20" y="30" fontSize="12" fill="#FFD700">✦</text>
            <text x="88" y="28" fontSize="10" fill="#FFD700">✦</text>
            <text x="55" y="18" fontSize="8" fill="#FFD700">✦</text>
          </>
        )}
        {/* Accessory */}
        {accIcon && (
          <text x="50" y="24" fontSize="16" textAnchor="middle">{accIcon}</text>
        )}
      </g>
      {/* Name tag */}
      {name && (
        <text x="60" y="122" fontSize="10" fill="#8A5A3A" textAnchor="middle" fontFamily="'Fredoka One', cursive">{name}</text>
      )}
    </svg>
  );
}
