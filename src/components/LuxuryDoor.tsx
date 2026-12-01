import React, { useState } from "react";
import { Sparkles } from "lucide-react";
import { gardenAudio } from "../utils/sound";

// brokie was here >:3 | @quieterdown! | 6767 gng
interface LuxuryDoorProps {
  onOpened: () => void;
}

export const LuxuryDoor: React.FC<LuxuryDoorProps> = ({ onOpened }) => {
  const [opening, setOpening] = useState(false);

  const handleOpen = () => {
    if (opening) return;
    setOpening(true);
    gardenAudio.playDoorOpen();
    setTimeout(() => {
      onOpened();
    }, 1500);
  };

  return (
    <section className="door-stage">
      <div className="bokeh-layer" aria-hidden="true">
        {Array.from({ length: 16 }).map((_, i) => (
          <span
            key={i}
            className="bokeh-orb"
            style={{
              left: `${(i * 19 + 8) % 92}%`,
              top: `${(i * 23 + 10) % 86}%`,
              width: `${10 + (i % 4) * 8}px`,
              height: `${10 + (i % 4) * 8}px`,
              animationDelay: `${(i % 5) * 0.6}s`,
            }}
          />
        ))}
      </div>

      <div className="door-header-badge">
        <Sparkles size={14} />
        <span>Twilight Garden Invitation</span>
        <Sparkles size={14} />
      </div>

      <div className={`door-frame ${opening ? "is-opening" : ""}`} onClick={handleOpen}>
        <div className="door-arch">
          <div className="door-crest">✦</div>
        </div>

        <div className="door-light-spill" />
        <div className="door-seam-glow" />

        <div className="door-leaf door-left">
          <div className="door-molding-top" />
          <div className="door-molding-bottom" />
          <div className="door-handle door-handle-right">
            <span className="handle-plate" />
            <span className="handle-knob" />
          </div>
        </div>

        <div className="door-leaf door-right">
          <div className="door-molding-top" />
          <div className="door-molding-bottom" />
          <div className="door-handle door-handle-left">
            <span className="handle-plate" />
            <span className="handle-knob" />
          </div>
        </div>
      </div>

      <button className="luxury-btn-gold" onClick={handleOpen} disabled={opening}>
        {opening ? "Opening the garden doors..." : "Step through the doors"}
      </button>
      <p className="door-hint">Click the doors to begin the journey</p>
    </section>
  );
};
