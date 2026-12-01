import React, { useEffect, useState } from "react";
import { Car, Bike, Compass, Navigation } from "lucide-react";
import type { BirthdayConfig, DriveMode, VehicleType } from "../data/memories";

// brokie was here >:3 | @quieterdown! | 6767 gng
interface BirdGreetingProps {
  config: BirthdayConfig;
  vehicle: VehicleType;
  driveMode: DriveMode;
  onSelectVehicle: (v: VehicleType) => void;
  onSelectDriveMode: (m: DriveMode) => void;
  onStartJourney: () => void;
}

const GracefulDove: React.FC<{ flip?: boolean; tint?: string }> = ({
  flip = false,
  tint = "#f3eee5",
}) => (
  <svg width="78" height="58" viewBox="0 0 80 60" className={`dove-svg ${flip ? "flip-x" : ""}`}>
    <defs>
      <linearGradient id={`wingG-${flip ? "r" : "l"}`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#ffffff" />
        <stop offset="100%" stopColor="#cbd5e1" />
      </linearGradient>
    </defs>
    <path d="M12 34 L2 28 L6 38 Z" fill={tint} opacity="0.9" />
    <path
      d="M26 28 C20 10, 44 4, 52 22 C44 26, 34 30, 26 28 Z"
      fill={`url(#wingG-${flip ? "r" : "l"})`}
      className="dove-wing"
    />
    <path
      d="M14 34 C24 22, 46 22, 58 26 C64 28, 66 34, 58 38 C46 44, 24 42, 14 34 Z"
      fill={tint}
    />
    <circle cx="58" cy="24" r="7" fill={tint} />
    <circle cx="60.5" cy="23" r="1.3" fill="#090d12" />
    <path d="M64 23 L72 25 L64 27 Z" fill="#e6c27a" />
    <path d="M40 40 L42 48 M46 39 L48 48" stroke="#e6c27a" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

export const BirdGreeting: React.FC<BirdGreetingProps> = ({
  config,
  vehicle,
  driveMode,
  onSelectVehicle,
  onSelectDriveMode,
  onStartJourney,
}) => {
  const [landed, setLanded] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setLanded(true), 160);
    return () => clearTimeout(t);
  }, []);

  return (
    <section className="greeting-stage" aria-labelledby="banner-heading">
      <div className="confetti-layer" aria-hidden="true">
        {Array.from({ length: 24 }).map((_, i) => (
          <span
            key={i}
            className="confetti-piece"
            style={{
              left: `${(i * 17 + 4) % 97}%`,
              backgroundColor: ["#e6c27a", "#e58f9e", "#f3eee5", "#7dd3fc"][i % 4],
              animationDelay: `${(i % 7) * 0.4}s`,
              animationDuration: `${4.2 + (i % 4) * 0.7}s`,
            }}
          />
        ))}
      </div>

      <div className={`bird-squad ${landed ? "has-landed" : ""}`}>
        <div className="bird-carrier bird-left">
          <GracefulDove tint="#f3eee5" />
          <div className="silk-ribbon-line" />
        </div>

        <div className="royal-banner">
          <div className="banner-kicker">Welcoming you in</div>
          <h1 id="banner-heading" className="banner-title">{config.bannerTitle}</h1>
          <p className="banner-sub">{config.bannerSubtitle}</p>
        </div>

        <div className="bird-carrier bird-right">
          <GracefulDove flip tint="#fae8c8" />
          <div className="silk-ribbon-line" />
        </div>
      </div>

      <div className={`greeting-card ${landed ? "show" : ""}`}>
        <p className="greeting-note">
          Dear <strong>{config.friendName}</strong>, choose your ride below to cruise through our
          garden village and revisit every Roblox memory waiting behind the arches.
        </p>

        <div className="ride-picker">
          <div className="picker-group">
            <span className="picker-label">Choose your ride</span>
            <div className="picker-row">
              <button
                type="button"
                className={`choice-pill ${vehicle === "coupe" ? "active" : ""}`}
                onClick={() => onSelectVehicle("coupe")}
                aria-pressed={vehicle === "coupe"}
              >
                <Car size={16} />
                <span>Luxury Coupe</span>
              </button>
              <button
                type="button"
                className={`choice-pill ${vehicle === "moto" ? "active" : ""}`}
                onClick={() => onSelectVehicle("moto")}
                aria-pressed={vehicle === "moto"}
              >
                <Bike size={16} />
                <span>Sport Motorcycle</span>
              </button>
            </div>
          </div>

          <div className="picker-group">
            <span className="picker-label">Driving mode</span>
            <div className="picker-row">
              <button
                type="button"
                className={`choice-pill ${driveMode === "auto" ? "active" : ""}`}
                onClick={() => onSelectDriveMode("auto")}
                aria-pressed={driveMode === "auto"}
              >
                <Compass size={16} />
                <span>Auto-Cruise Tour</span>
              </button>
              <button
                type="button"
                className={`choice-pill ${driveMode === "manual" ? "active" : ""}`}
                onClick={() => onSelectDriveMode("manual")}
                aria-pressed={driveMode === "manual"}
              >
                <Navigation size={16} />
                <span>Drive Yourself</span>
              </button>
            </div>
          </div>
        </div>

        <button className="luxury-btn-gold" onClick={onStartJourney}>
          Begin the Garden Road Trip
        </button>
      </div>
    </section>
  );
};
