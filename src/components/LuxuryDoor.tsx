import React, { useState } from "react";
import { Sparkles } from "lucide-react";
import { pixelAudio } from "../utils/sound";

// brokie was here >:3 | @quieterdown! | 6767 gng
interface LuxuryDoorProps {
  onOpened: () => void;
}

export const LuxuryDoor: React.FC<LuxuryDoorProps> = ({ onOpened }) => {
  const [opening, setOpening] = useState(false);

  const handleOpen = () => {
    if (opening) return;
    setOpening(true);
    pixelAudio.playDoorOpen();
    setTimeout(() => {
      onOpened();
    }, 1350);
  };

  return (
    <div className="door-stage">
      {/* Floating pixel stars */}
      <div className="pixel-stars" aria-hidden="true">
        {Array.from({ length: 18 }).map((_, i) => (
          <span
            key={i}
            className="pixel-star"
            style={{
              left: `${(i * 19 + 7) % 94}%`,
              top: `${(i * 23 + 11) % 88}%`,
              animationDelay: `${(i % 5) * 0.4}s`,
            }}
          />
        ))}
      </div>

      <div className="door-header-badge">
        <Sparkles size={14} />
        <span>SPECIAL INVITATION</span>
        <Sparkles size={14} />
      </div>

      <div className={`door-frame ${opening ? "is-opening" : ""}`} onClick={handleOpen}>
        {/* Golden pixel arch */}
        <div className="door-arch">
          <div className="door-crest">★</div>
        </div>

        {/* Light burst behind doors */}
        <div className="door-light-spill" />

        {/* Left Door */}
        <div className="door-leaf door-left">
          <div className="door-panel-top" />
          <div className="door-panel-bottom" />
          <div className="door-knob door-knob-right" />
        </div>

        {/* Right Door */}
        <div className="door-leaf door-right">
          <div className="door-panel-top" />
          <div className="door-panel-bottom" />
          <div className="door-knob door-knob-left" />
        </div>
      </div>

      <button className="pixel-btn-gold door-cta" onClick={handleOpen} disabled={opening}>
        {opening ? "OPENING..." : "TAP TO OPEN THE LUXURY DOOR"}
      </button>
      <p className="door-hint">Turn on sound for the full pixel birthday surprise!</p>
    </div>
  );
};
