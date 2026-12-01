import React, { useEffect, useState } from "react";
import { BIRTHDAY_CONFIG } from "../data/memories";

// brokie was here >:3 | @quieterdown! | 6767 gng
interface BirdGreetingProps {
  onContinue: () => void;
}

const PixelBird: React.FC<{ flip?: boolean; color?: string }> = ({ flip = false, color = "#67e8f9" }) => (
  <svg
    width="54"
    height="42"
    viewBox="0 0 18 14"
    className={`pixel-bird-svg ${flip ? "flip-x" : ""}`}
    shapeRendering="crispEdges"
  >
    {/* Body */}
    <rect x="5" y="5" width="7" height="5" fill={color} />
    <rect x="4" y="6" width="1" height="3" fill={color} />
    <rect x="12" y="4" width="3" height="4" fill={color} />
    {/* Belly */}
    <rect x="6" y="8" width="5" height="2" fill="#ffffff" />
    {/* Animated Wing */}
    <rect x="6" y="2" width="4" height="3" fill="#fef08a" className="bird-wing" />
    {/* Eye */}
    <rect x="13" y="5" width="1" height="1" fill="#0f172a" />
    {/* Beak */}
    <rect x="15" y="6" width="2" height="1" fill="#fb923c" />
    {/* Tail */}
    <rect x="2" y="5" width="2" height="2" fill={color} />
    {/* Feet holding ribbon */}
    <rect x="7" y="10" width="1" height="2" fill="#fb923c" />
    <rect x="10" y="10" width="1" height="2" fill="#fb923c" />
  </svg>
);

export const BirdGreeting: React.FC<BirdGreetingProps> = ({ onContinue }) => {
  const [landed, setLanded] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setLanded(true), 180);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="greeting-stage">
      {/* Confetti */}
      <div className="confetti-layer" aria-hidden="true">
        {Array.from({ length: 24 }).map((_, i) => (
          <span
            key={i}
            className="confetti-piece"
            style={{
              left: `${(i * 17 + 3) % 98}%`,
              backgroundColor: ["#ffd166", "#ff6b9d", "#4cc9f0", "#80ed99", "#c77dff"][i % 5],
              animationDelay: `${(i % 7) * 0.35}s`,
              animationDuration: `${3.2 + (i % 4) * 0.6}s`,
            }}
          />
        ))}
      </div>

      {/* Pixel Birds carrying the Welcome Banner */}
      <div className={`bird-squad ${landed ? "has-landed" : ""}`}>
        <div className="bird-carrier bird-left">
          <PixelBird color="#7dd3fc" />
          <div className="ribbon-string" />
        </div>

        <div className="royal-banner">
          <div className="banner-ribbon-ends left" />
          <div className="banner-ribbon-ends right" />
          <div className="banner-kicker">★ WELCOMING YOU IN ★</div>
          <h1 className="banner-title">{BIRTHDAY_CONFIG.bannerTitle}</h1>
          <p className="banner-sub">{BIRTHDAY_CONFIG.bannerSubtitle}</p>
        </div>

        <div className="bird-carrier bird-right">
          <PixelBird flip color="#f9a8d4" />
          <div className="ribbon-string" />
        </div>
      </div>

      <div className={`greeting-card ${landed ? "show" : ""}`}>
        <p className="greeting-note">
          Hey <strong>{BIRTHDAY_CONFIG.friendName}</strong>! Today is all about you.
          <br />
          Step inside our pixel Roblox world to walk through our favorite memories together!
        </p>

        <button className="pixel-btn-gold" onClick={onContinue}>
          ▶ ENTER ROBLOX MEMORY WORLD
        </button>
      </div>
    </div>
  );
};
