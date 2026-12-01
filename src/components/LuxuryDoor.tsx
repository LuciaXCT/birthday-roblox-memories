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
    }, 1500);
  };

  return (
    <div className="door-stage">
      {/* Soft bokeh & golden dust */}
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
        <span>PRIVATE INVITATION</span>
        <Sparkles size={14} />
      </div>

      <div className={`door-frame ${opening ? "is-opening" : ""}`} onClick={handleOpen}>
        {/* Carved gold arch & crest */}
        <div className="door-arch">
          <div className="door-crest">✦</div>
        </div>

        {/* Volumetric light behind doors */}
        <div className="door-light-spill" />
        <div className="door-seam-glow" />

        {/* Left Mahogany & Gold Door */}
        <div className="door-leaf door-left">
          <div className="door-molding-top" />
          <div className="door-molding-bottom" />
          <div className="door-handle door-handle-right">
            <span className="handle-plate" />
            <span className="handle-knob" />
          </div>
        </div>

        {/* Right Mahogany & Gold Door */}
        <div className="door-leaf door-right">
          <div className="door-molding-top" />
          <div className="door-molding-bottom" />
          <div className="door-handle door-handle-left">
            <span className="handle-plate" />
            <span className="handle-knob" />
          </div>
        </div>
      </div>

      <button className="luxury-btn-gold door-cta" onClick={handleOpen} disabled={opening}>
        {opening ? "OPENING THE DOORS..." : "OPEN THE LUXURY DOOR"}
      </button>
      <p className="door-hint">Best experienced with sound on</p>
    </div>
  );
};
