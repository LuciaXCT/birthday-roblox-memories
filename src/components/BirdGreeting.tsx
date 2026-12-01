import React, { useEffect, useState } from "react";
import { BIRTHDAY_CONFIG } from "../data/memories";

// brokie was here >:3 | @quieterdown! | 6767 gng
interface BirdGreetingProps {
  onContinue: () => void;
}

const GracefulDove: React.FC<{ flip?: boolean; tint?: string }> = ({
  flip = false,
  tint = "#f8fafc",
}) => (
  <svg
    width="76"
    height="58"
    viewBox="0 0 80 60"
    className={`dove-svg ${flip ? "flip-x" : ""}`}
  >
    <defs>
      <linearGradient id={`wingGrad-${flip ? "r" : "l"}`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#ffffff" />
        <stop offset="100%" stopColor="#cbd5e1" />
      </linearGradient>
    </defs>
    {/* Tail */}
    <path d="M12 34 L2 28 L6 38 Z" fill={tint} opacity="0.9" />
    {/* Wing */}
    <path
      d="M26 28 C20 10, 44 4, 52 22 C44 26, 34 30, 26 28 Z"
      fill={`url(#wingGrad-${flip ? "r" : "l"})`}
      className="dove-wing"
    />
    {/* Body */}
    <path
      d="M14 34 C24 22, 46 22, 58 26 C64 28, 66 34, 58 38 C46 44, 24 42, 14 34 Z"
      fill={tint}
    />
    {/* Head */}
    <circle cx="58" cy="24" r="7" fill={tint} />
    {/* Eye */}
    <circle cx="60.5" cy="23" r="1.3" fill="#0f172a" />
    {/* Gold Beak */}
    <path d="M64 23 L72 25 L64 27 Z" fill="#f59e0b" />
    {/* Claws holding silk ribbon */}
    <path d="M40 40 L42 48 M46 39 L48 48" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

export const BirdGreeting: React.FC<BirdGreetingProps> = ({ onContinue }) => {
  const [landed, setLanded] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setLanded(true), 160);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="greeting-stage">
      {/* Shimmering gold & pearl confetti */}
      <div className="confetti-layer" aria-hidden="true">
        {Array.from({ length: 28 }).map((_, i) => (
          <span
            key={i}
            className="confetti-piece"
            style={{
              left: `${(i * 17 + 4) % 97}%`,
              backgroundColor: ["#f6d365", "#fda085", "#e2e8f0", "#f9a8d4", "#7dd3fc"][i % 5],
              animationDelay: `${(i % 7) * 0.4}s`,
              animationDuration: `${4 + (i % 4) * 0.7}s`,
            }}
          />
        ))}
      </div>

      {/* Doves carrying the Silk & Gold Welcome Banner */}
      <div className={`bird-squad ${landed ? "has-landed" : ""}`}>
        <div className="bird-carrier bird-left">
          <GracefulDove tint="#f8fafc" />
          <div className="silk-ribbon-line" />
        </div>

        <div className="royal-banner">
          <div className="banner-kicker">✦ WELCOMING YOU IN ✦</div>
          <h1 className="banner-title">{BIRTHDAY_CONFIG.bannerTitle}</h1>
          <p className="banner-sub">{BIRTHDAY_CONFIG.bannerSubtitle}</p>
        </div>

        <div className="bird-carrier bird-right">
          <GracefulDove flip tint="#fef3c7" />
          <div className="silk-ribbon-line" />
        </div>
      </div>

      <div className={`greeting-card ${landed ? "show" : ""}`}>
        <p className="greeting-note">
          Dear <strong>{BIRTHDAY_CONFIG.friendName}</strong>, today is all about celebrating you.
          <br />
          Step inside our interactive Roblox memory world to walk through our favorite moments together.
        </p>

        <button className="luxury-btn-gold" onClick={onContinue}>
          ENTER ROBLOX MEMORY WORLD
        </button>
      </div>
    </div>
  );
};
