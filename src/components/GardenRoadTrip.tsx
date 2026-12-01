import React, { useEffect, useRef, useState } from "react";
import {
  Bike,
  Cake,
  Car,
  ChevronLeft,
  ChevronRight,
  Compass,
  Navigation,
  Play,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Upload,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import {
  DEFAULT_CONFIG,
  DEFAULT_MEMORIES,
  resetCustomData,
  saveCustomData,
  type BirthdayConfig,
  type DriveMode,
  type RobloxMemory,
  type VehicleType,
} from "../data/memories";
import { gardenAudio } from "../utils/sound";

// brokie was here >:3 | @quieterdown! | 6767 gng
const WORLD_WIDTH = 3400;
const VIEW_W = 1040;
const VIEW_H = 470;
const ROAD_Y = 365;
const GAZEBO_X = 3200;

interface GardenRoadTripProps {
  config: BirthdayConfig;
  memories: RobloxMemory[];
  vehicle: VehicleType;
  driveMode: DriveMode;
  onChangeVehicle: (v: VehicleType) => void;
  onChangeDriveMode: (m: DriveMode) => void;
  onUpdateData: (cfg: BirthdayConfig, mems: RobloxMemory[]) => void;
}

interface FireworkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  life: number;
}

export const GardenRoadTrip: React.FC<GardenRoadTripProps> = ({
  config,
  memories,
  vehicle,
  driveMode,
  onChangeVehicle,
  onChangeDriveMode,
  onUpdateData,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const keysRef = useRef({ left: false, right: false, boost: false });

  const [unlockedIds, setUnlockedIds] = useState<number[]>([]);
  const [activeMemory, setActiveMemory] = useState<RobloxMemory | null>(null);
  const [showFinale, setShowFinale] = useState(false);
  const [candlesLit, setCandlesLit] = useState(true);
  const [bgmOn, setBgmOn] = useState(false);
  const [pausedForCard, setPausedForCard] = useState(false);
  const [showCustomize, setShowCustomize] = useState(false);
  const [progressPct, setProgressPct] = useState(0);

  const carRef = useRef({ x: 90, speed: 0, wheelAngle: 0 });
  const visitedArchesRef = useRef<Set<number>>(new Set());
  const fireworksRef = useRef<FireworkParticle[]>([]);
  const finaleTriggeredRef = useRef(false);

  // Sync flags for animation loop
  const stateRef = useRef({
    vehicle,
    driveMode,
    paused: pausedForCard || !!activeMemory || showFinale || showCustomize,
    memories,
    candlesLit,
  });
  stateRef.current = {
    vehicle,
    driveMode,
    paused: pausedForCard || !!activeMemory || showFinale || showCustomize,
    memories,
    candlesLit,
  };

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") keysRef.current.left = true;
      if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") keysRef.current.right = true;
      if (e.key === "Shift" || e.key === " ") keysRef.current.boost = true;
      if (e.key === "Escape") {
        setActiveMemory(null);
        setPausedForCard(false);
        setShowCustomize(false);
      }
    };
    const up = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") keysRef.current.left = false;
      if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") keysRef.current.right = false;
      if (e.key === "Shift" || e.key === " ") keysRef.current.boost = false;
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, []);

  const spawnFireworkBurst = (cx: number, cy: number) => {
    const colors = ["#e6c27a", "#e58f9e", "#7dd3fc", "#f3eee5", "#86efac"];
    for (let i = 0; i < 42; i++) {
      const ang = (Math.PI * 2 * i) / 42 + Math.random() * 0.2;
      const spd = 1.6 + Math.random() * 4.2;
      fireworksRef.current.push({
        x: cx,
        y: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 1.2,
        color: colors[i % colors.length]!,
        life: 1.0,
      });
    }
  };

  useEffect(() => {
    let rafId = 0;
    let frame = 0;

    const drawHouse = (ctx: CanvasRenderingContext2D, x: number, style: RobloxMemory["houseStyle"]) => {
      const baseY = ROAD_Y - 14;
      ctx.save();
      if (style === "tower") {
        ctx.fillStyle = "#1b2432";
        ctx.fillRect(x, baseY - 135, 76, 135);
        ctx.fillStyle = "#2b384d";
        ctx.beginPath();
        ctx.moveTo(x - 8, baseY - 135);
        ctx.lineTo(x + 38, baseY - 180);
        ctx.lineTo(x + 84, baseY - 135);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "#f4cf7a";
        ctx.fillRect(x + 26, baseY - 110, 24, 30);
        ctx.fillRect(x + 26, baseY - 62, 24, 28);
      } else if (style === "villa" || style === "pavilion") {
        ctx.fillStyle = "#1c2331";
        ctx.fillRect(x - 20, baseY - 96, 145, 96);
        ctx.fillStyle = "#2b3347";
        ctx.beginPath();
        ctx.moveTo(x - 32, baseY - 96);
        ctx.lineTo(x + 52, baseY - 142);
        ctx.lineTo(x + 136, baseY - 96);
        ctx.closePath();
        ctx.fill();
        // Warm arched windows
        ctx.fillStyle = "#f6d37f";
        for (let wx = 0; wx < 3; wx++) {
          ctx.fillRect(x - 2 + wx * 42, baseY - 72, 22, 32);
        }
        ctx.fillStyle = "#4b2c20";
        ctx.fillRect(x + 40, baseY - 38, 24, 38);
      } else {
        // Cozy cottage / conservatory / cabin
        ctx.fillStyle = style === "conservatory" ? "#162632" : "#1d222e";
        ctx.fillRect(x, baseY - 84, 108, 84);
        ctx.fillStyle = "#2d3546";
        ctx.beginPath();
        ctx.moveTo(x - 10, baseY - 84);
        ctx.lineTo(x + 54, baseY - 128);
        ctx.lineTo(x + 118, baseY - 84);
        ctx.closePath();
        ctx.fill();
        // Chimney
        ctx.fillStyle = "#262c3b";
        ctx.fillRect(x + 78, baseY - 122, 14, 28);
        // Glowing windows
        ctx.fillStyle = "#f5d076";
        ctx.fillRect(x + 16, baseY - 62, 22, 22);
        ctx.fillRect(x + 70, baseY - 62, 22, 22);
        // Door
        ctx.fillStyle = "#5b3222";
        ctx.fillRect(x + 44, baseY - 40, 20, 40);
      }
      ctx.restore();
    };

    const drawVehicle = (
      ctx: CanvasRenderingContext2D,
      cx: number,
      speed: number,
      wheelAngle: number,
      type: VehicleType
    ) => {
      const bob = Math.sin(wheelAngle * 1.4) * (Math.abs(speed) > 0.2 ? 1.5 : 0.4);
      const y = ROAD_Y + bob;

      ctx.save();
      ctx.translate(cx, y);

      // Headlight conical volumetric beam
      const beamGrad = ctx.createLinearGradient(44, -22, 270, -10);
      beamGrad.addColorStop(0, "rgba(255, 232, 163, 0.42)");
      beamGrad.addColorStop(1, "rgba(255, 232, 163, 0.0)");
      ctx.fillStyle = beamGrad;
      ctx.beginPath();
      ctx.moveTo(46, -24);
      ctx.lineTo(270, -56);
      ctx.lineTo(270, 6);
      ctx.lineTo(46, -14);
      ctx.closePath();
      ctx.fill();

      if (type === "coupe") {
        // Shadow
        ctx.fillStyle = "rgba(0,0,0,0.45)";
        ctx.beginPath();
        ctx.ellipse(0, 2, 56, 8, 0, 0, Math.PI * 2);
        ctx.fill();

        // Car cabin (glass + riders inside)
        ctx.fillStyle = "rgba(125, 211, 252, 0.25)";
        ctx.beginPath();
        ctx.moveTo(-26, -30);
        ctx.lineTo(-10, -50);
        ctx.lineTo(20, -50);
        ctx.lineTo(32, -30);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "#e6c27a";
        ctx.lineWidth = 2;
        ctx.stroke();

        // Two little riders inside
        ctx.fillStyle = "#f3eee5";
        ctx.beginPath();
        ctx.arc(-4, -39, 6, 0, Math.PI * 2);
        ctx.arc(10, -39, 6, 0, Math.PI * 2);
        ctx.fill();

        // Sleek Coupe Body
        ctx.fillStyle = "#521c31";
        ctx.beginPath();
        ctx.roundRect(-52, -30, 104, 22, [8, 12, 5, 5]);
        ctx.fill();
        ctx.strokeStyle = "#e6c27a";
        ctx.lineWidth = 1.6;
        ctx.stroke();

        // Gold stripe & headlight
        ctx.fillStyle = "#fff1c2";
        ctx.fillRect(46, -24, 6, 6);
        ctx.fillStyle = "#f43f5e";
        ctx.fillRect(-52, -24, 5, 6);

        // Spinning Wheels
        for (const wx of [-30, 30]) {
          ctx.save();
          ctx.translate(wx, -8);
          ctx.fillStyle = "#0b0e14";
          ctx.beginPath();
          ctx.arc(0, 0, 12, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "#e6c27a";
          ctx.lineWidth = 2;
          ctx.stroke();
          ctx.rotate(wheelAngle);
          ctx.beginPath();
          ctx.moveTo(-8, 0);
          ctx.lineTo(8, 0);
          ctx.moveTo(0, -8);
          ctx.lineTo(0, 8);
          ctx.stroke();
          ctx.restore();
        }
      } else {
        // Sport Motorcycle
        ctx.fillStyle = "rgba(0,0,0,0.45)";
        ctx.beginPath();
        ctx.ellipse(0, 2, 44, 7, 0, 0, Math.PI * 2);
        ctx.fill();

        // Two riders
        ctx.fillStyle = "#e58f9e";
        ctx.fillRect(-16, -42, 12, 16);
        ctx.fillStyle = "#f3eee5";
        ctx.beginPath();
        ctx.arc(-10, -48, 6.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#7dd3fc";
        ctx.fillRect(-2, -45, 13, 18);
        ctx.fillStyle = "#fde68a";
        ctx.beginPath();
        ctx.arc(5, -51, 7, 0, Math.PI * 2);
        ctx.fill();

        // Flowing scarf
        ctx.strokeStyle = "#e6c27a";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-12, -42);
        ctx.quadraticCurveTo(-28, -46 + Math.sin(frame * 0.2) * 4, -40, -39);
        ctx.stroke();

        // Motorcycle Frame
        ctx.fillStyle = "#1e293b";
        ctx.beginPath();
        ctx.moveTo(-28, -14);
        ctx.lineTo(-4, -28);
        ctx.lineTo(22, -28);
        ctx.lineTo(30, -14);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "#e6c27a";
        ctx.lineWidth = 2;
        ctx.stroke();

        // Headlight
        ctx.fillStyle = "#fff1c2";
        ctx.beginPath();
        ctx.arc(28, -24, 4.5, 0, Math.PI * 2);
        ctx.fill();

        // Spinning Tires
        for (const wx of [-24, 24]) {
          ctx.save();
          ctx.translate(wx, -11);
          ctx.fillStyle = "#0b0e14";
          ctx.beginPath();
          ctx.arc(0, 0, 12, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "#e6c27a";
          ctx.lineWidth = 2.2;
          ctx.stroke();
          ctx.rotate(wheelAngle);
          ctx.beginPath();
          ctx.moveTo(-8, 0);
          ctx.lineTo(8, 0);
          ctx.moveTo(0, -8);
          ctx.lineTo(0, 8);
          ctx.stroke();
          ctx.restore();
        }
      }

      ctx.restore();
    };

    const tick = () => {
      frame++;
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const { vehicle: veh, driveMode: mode, paused, memories: mems, candlesLit: lit } = stateRef.current;
      const car = carRef.current;

      // Movement logic
      if (!paused) {
        if (mode === "auto") {
          const targetSpeed = keysRef.current.boost ? 4.4 : 2.35;
          car.speed += (targetSpeed - car.speed) * 0.08;
        } else {
          if (keysRef.current.right) {
            car.speed = Math.min(4.6, car.speed + 0.25);
          } else if (keysRef.current.left) {
            car.speed = Math.max(-3.6, car.speed - 0.25);
          } else {
            car.speed *= 0.88;
            if (Math.abs(car.speed) < 0.06) car.speed = 0;
          }
        }

        car.x += car.speed;
        car.wheelAngle += car.speed * 0.11;

        if (car.x < 70) {
          car.x = 70;
          car.speed = 0;
        }
        if (car.x > GAZEBO_X - 45) {
          car.x = GAZEBO_X - 45;
          car.speed = 0;
          if (!finaleTriggeredRef.current) {
            finaleTriggeredRef.current = true;
            gardenAudio.playFirework();
            setShowFinale(true);
            spawnFireworkBurst(VIEW_W * 0.3, 120);
            spawnFireworkBurst(VIEW_W * 0.7, 100);
          }
        }

        // Check glowing Memory Border Archways
        for (const m of mems) {
          if (Math.abs(car.x - m.archX) < 18 && !visitedArchesRef.current.has(m.id)) {
            visitedArchesRef.current.add(m.id);
            gardenAudio.playArchChime();
            setUnlockedIds((prev) => (prev.includes(m.id) ? prev : [...prev, m.id]));
            setActiveMemory(m);
            setPausedForCard(true);
            car.speed = 0;
            break;
          }
        }
      }

      if (frame % 6 === 0) {
        setProgressPct(Math.min(100, Math.round(((car.x - 70) / (GAZEBO_X - 115)) * 100)));
      }

      const camX = Math.max(0, Math.min(WORLD_WIDTH - VIEW_W, car.x - VIEW_W * 0.34));

      // ---- DRAW SKY ----
      const sky = ctx.createLinearGradient(0, 0, 0, VIEW_H);
      sky.addColorStop(0, "#070912");
      sky.addColorStop(0.65, "#111a26");
      sky.addColorStop(1, "#18232c");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);

      // Moon & halo
      const moonX = 840 - camX * 0.04;
      const halo = ctx.createRadialGradient(moonX, 82, 10, moonX, 82, 120);
      halo.addColorStop(0, "rgba(243, 238, 229, 0.35)");
      halo.addColorStop(1, "rgba(243, 238, 229, 0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(moonX, 82, 120, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#f3eee5";
      ctx.beginPath();
      ctx.arc(moonX, 82, 26, 0, Math.PI * 2);
      ctx.fill();

      // Twinkling stars
      for (let i = 0; i < 45; i++) {
        const sx = ((i * 113) - camX * 0.08) % VIEW_W;
        const fx = sx < 0 ? sx + VIEW_W : sx;
        const sy = 20 + ((i * 47) % 190);
        const alpha = 0.35 + 0.5 * Math.sin(frame * 0.04 + i);
        ctx.fillStyle = `rgba(243, 238, 229, ${Math.max(0.15, alpha)})`;
        ctx.beginPath();
        ctx.arc(fx, sy, i % 4 === 0 ? 1.8 : 1.1, 0, Math.PI * 2);
        ctx.fill();
      }

      // Distant Botanical Hills (parallax)
      ctx.fillStyle = "#0e151f";
      ctx.beginPath();
      ctx.moveTo(0, ROAD_Y);
      for (let hx = 0; hx <= VIEW_W + 40; hx += 40) {
        const worldHx = hx + camX * 0.35;
        const hy = ROAD_Y - 78 - Math.sin(worldHx * 0.005) * 32 - Math.cos(worldHx * 0.011) * 18;
        ctx.lineTo(hx, hy);
      }
      ctx.lineTo(VIEW_W, ROAD_Y);
      ctx.closePath();
      ctx.fill();

      // World-space scenery
      ctx.save();
      ctx.translate(-camX, 0);

      // Garden trees & bushes
      for (let tx = 140; tx < WORLD_WIDTH; tx += 155) {
        ctx.fillStyle = "#162426";
        ctx.beginPath();
        ctx.arc(tx, ROAD_Y - 46, 34, 0, Math.PI * 2);
        ctx.arc(tx - 24, ROAD_Y - 32, 24, 0, Math.PI * 2);
        ctx.arc(tx + 24, ROAD_Y - 30, 26, 0, Math.PI * 2);
        ctx.fill();
        // Flower dots
        ctx.fillStyle = tx % 2 === 0 ? "#e58f9e" : "#e6c27a";
        ctx.beginPath();
        ctx.arc(tx - 12, ROAD_Y - 36, 3, 0, Math.PI * 2);
        ctx.arc(tx + 14, ROAD_Y - 42, 3, 0, Math.PI * 2);
        ctx.fill();
      }

      // Cozy Village Houses beside each memory
      for (const m of mems) {
        drawHouse(ctx, m.archX - 180, m.houseStyle);
      }

      // Road & Garden Verge
      ctx.fillStyle = "#121a1d";
      ctx.fillRect(0, ROAD_Y - 14, WORLD_WIDTH, 18);
      ctx.fillStyle = "#191c28";
      ctx.fillRect(0, ROAD_Y, WORLD_WIDTH, VIEW_H - ROAD_Y);

      // Dashed gold center road line
      ctx.fillStyle = "rgba(230, 194, 122, 0.45)";
      for (let rx = 20; rx < WORLD_WIDTH; rx += 56) {
        ctx.fillRect(rx, ROAD_Y + 26, 28, 3);
      }

      // Ornate Memory Border Archways
      for (const m of mems) {
        const ax = m.archX;
        const archGlow = ctx.createRadialGradient(ax, ROAD_Y - 90, 10, ax, ROAD_Y - 90, 120);
        archGlow.addColorStop(0, m.accent + "44");
        archGlow.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = archGlow;
        ctx.beginPath();
        ctx.arc(ax, ROAD_Y - 90, 120, 0, Math.PI * 2);
        ctx.fill();

        // Pillars & Arch
        ctx.strokeStyle = m.accent;
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(ax - 54, ROAD_Y + 4);
        ctx.lineTo(ax - 54, ROAD_Y - 110);
        ctx.arc(ax, ROAD_Y - 110, 54, Math.PI, 0, false);
        ctx.lineTo(ax + 54, ROAD_Y + 4);
        ctx.stroke();

        // Hanging border plaque
        ctx.fillStyle = "#0d111a";
        ctx.strokeStyle = m.accent;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(ax - 62, ROAD_Y - 178, 124, 34, 8);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = m.accent;
        ctx.font = "600 11px 'Plus Jakarta Sans', sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(m.date + " — " + m.title.slice(0, 14), ax, ROAD_Y - 157);
      }

      // Final Garden Gazebo + Birthday Cake at GAZEBO_X
      const gx = GAZEBO_X;
      ctx.fillStyle = "#1b2434";
      ctx.fillRect(gx - 70, ROAD_Y - 120, 140, 120);
      ctx.fillStyle = "#e6c27a";
      ctx.beginPath();
      ctx.moveTo(gx - 85, ROAD_Y - 120);
      ctx.lineTo(gx, ROAD_Y - 176);
      ctx.lineTo(gx + 85, ROAD_Y - 120);
      ctx.closePath();
      ctx.fill();

      // Cake pedestal inside gazebo
      ctx.fillStyle = "#f9a8d4";
      ctx.beginPath();
      ctx.roundRect(gx - 28, ROAD_Y - 34, 56, 30, 6);
      ctx.fill();
      ctx.fillStyle = "#f3eee5";
      ctx.beginPath();
      ctx.roundRect(gx - 20, ROAD_Y - 50, 40, 18, 5);
      ctx.fill();
      for (let c = 0; c < 3; c++) {
        ctx.fillStyle = "#7dd3fc";
        ctx.fillRect(gx - 12 + c * 11, ROAD_Y - 62, 3, 12);
        if (lit) {
          ctx.fillStyle = frame % 12 < 6 ? "#fde047" : "#fb923c";
          ctx.beginPath();
          ctx.arc(gx - 10.5 + c * 11, ROAD_Y - 66, 3.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Drifting golden fireflies
      for (let f = 0; f < 34; f++) {
        const fx = (f * 105 + Math.sin(frame * 0.02 + f) * 28) % WORLD_WIDTH;
        const fy = ROAD_Y - 25 - (f * 29) % 150 + Math.cos(frame * 0.03 + f) * 14;
        const glow = 0.35 + 0.5 * Math.sin(frame * 0.07 + f * 2);
        ctx.fillStyle = `rgba(230, 194, 122, ${Math.max(0.1, glow)})`;
        ctx.beginPath();
        ctx.arc(fx, fy, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Draw Active Vehicle (Coupe or Motorcycle)
      drawVehicle(ctx, car.x, car.speed, car.wheelAngle, veh);

      ctx.restore();

      // Fireworks overlay (screen space)
      if (fireworksRef.current.length > 0) {
        const next: FireworkParticle[] = [];
        for (const fp of fireworksRef.current) {
          fp.x += fp.vx;
          fp.y += fp.vy;
          fp.vy += 0.06;
          fp.life -= 0.016;
          if (fp.life > 0) {
            ctx.fillStyle = fp.color;
            ctx.globalAlpha = fp.life;
            ctx.beginPath();
            ctx.arc(fp.x, fp.y, 2.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.globalAlpha = 1;
            next.push(fp);
          }
        }
        fireworksRef.current = next;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const handleContinueCruise = () => {
    setActiveMemory(null);
    setPausedForCard(false);
  };

  const openMemory = (memory: RobloxMemory) => {
    setActiveMemory(memory);
    setPausedForCard(true);
  };

  const moveMemory = (direction: -1 | 1) => {
    if (!activeMemory || memories.length === 0) return;
    const currentIndex = memories.findIndex((memory) => memory.id === activeMemory.id);
    const nextIndex = (currentIndex + direction + memories.length) % memories.length;
    const nextMemory = memories[nextIndex];
    if (nextMemory) openMemory(nextMemory);
  };

  const handleRestartRide = () => {
    carRef.current = { x: 90, speed: 0, wheelAngle: 0 };
    visitedArchesRef.current.clear();
    finaleTriggeredRef.current = false;
    setActiveMemory(null);
    setShowFinale(false);
    setPausedForCard(false);
    setCandlesLit(true);
    setUnlockedIds([]);
  };

  const handleBlowCandles = () => {
    setCandlesLit(false);
    gardenAudio.playFirework();
    spawnFireworkBurst(VIEW_W * 0.25, 110);
    spawnFireworkBurst(VIEW_W * 0.5, 85);
    spawnFireworkBurst(VIEW_W * 0.78, 120);
  };

  const handlePhotoUpload = (memId: number, file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const updated = memories.map((m) =>
        m.id === memId ? { ...m, imageUrl: String(reader.result) } : m
      );
      onUpdateData(config, updated);
      saveCustomData(config, updated);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="world-wrapper">
      {/* Quiet Atmospheric Top HUD */}
      <header className="world-hud">
        <div className="hud-brand">
          <Sparkles size={16} />
          <span>{config.friendName}&rsquo;s Twilight Garden</span>
          <span className="hud-progress">{progressPct}%</span>
        </div>

        <div className="hud-actions">
          <button
            className={`pixel-tab ${vehicle === "coupe" ? "active" : ""}`}
            onClick={() => onChangeVehicle("coupe")}
            title="Switch to Luxury Coupe"
          >
            <Car size={14} /> Coupe
          </button>
          <button
            className={`pixel-tab ${vehicle === "moto" ? "active" : ""}`}
            onClick={() => onChangeVehicle("moto")}
            title="Switch to Sport Motorcycle"
          >
            <Bike size={14} /> Moto
          </button>
          <button
            className={`pixel-tab ${driveMode === "auto" ? "active" : ""}`}
            onClick={() => onChangeDriveMode(driveMode === "auto" ? "manual" : "auto")}
          >
            {driveMode === "auto" ? <Compass size={14} /> : <Navigation size={14} />}
            {driveMode === "auto" ? "Auto-Cruise" : "Manual Drive"}
          </button>
          <button
            className="pixel-tab"
            onClick={() => setBgmOn(gardenAudio.toggleBgm())}
          >
            {bgmOn ? <Volume2 size={14} /> : <VolumeX size={14} />}
            {bgmOn ? "Music On" : "Music"}
          </button>
          <button className="pixel-tab" onClick={() => setShowCustomize(true)}>
            <SlidersHorizontal size={14} /> Customize
          </button>
          <button className="pixel-tab" onClick={handleRestartRide} title="Restart Journey">
            <RotateCcw size={14} />
          </button>
        </div>
      </header>

      {/* Main Panoramic Scenic Canvas */}
      <div className="canvas-frame">
      <canvas
        ref={canvasRef}
        width={VIEW_W}
        height={VIEW_H}
        className="roblox-canvas"
        role="img"
        aria-label="A twilight garden road with glowing memory arches and a birthday gazebo"
      />
      </div>

      {/* Controls & Chapter Jump Strip */}
      <div className="controls-bar">
        {driveMode === "manual" ? (
          <div className="dpad">
            <button
              className="dpad-btn"
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                keysRef.current.left = true;
              }}
              onPointerUp={() => (keysRef.current.left = false)}
              onPointerCancel={() => (keysRef.current.left = false)}
            >
              <ChevronLeft size={14} /> Reverse
            </button>
            <button
              className="dpad-btn"
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                keysRef.current.right = true;
              }}
              onPointerUp={() => (keysRef.current.right = false)}
              onPointerCancel={() => (keysRef.current.right = false)}
            >
              Drive <ChevronRight size={14} />
            </button>
            <button
              className="dpad-btn dpad-boost"
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                keysRef.current.boost = true;
              }}
              onPointerUp={() => (keysRef.current.boost = false)}
              onPointerCancel={() => (keysRef.current.boost = false)}
            >
              Space boost
            </button>
          </div>
        ) : (
          <div className="controls-hint">
            Auto-cruising through the garden village — hold <strong>Space</strong> to speed up, or click any chapter below.
          </div>
        )}

        <div className="memory-pills">
          {memories.map((m) => {
            const seen = unlockedIds.includes(m.id);
            return (
              <button
                key={m.id}
                className={`mem-pill ${seen ? "unlocked" : ""}`}
                style={{ borderColor: seen ? m.accent : undefined }}
                onClick={() => openMemory(m)}
              >
                {m.date}
              </button>
            );
          })}
        </div>
      </div>

      {/* Memory Showcase Modal */}
      {activeMemory && (
        <div className="modal-backdrop" onClick={handleContinueCruise}>
          <div
            className="pixel-modal"
            style={{ borderColor: activeMemory.accent }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="memory-title"
          >
            <button className="modal-close" onClick={handleContinueCruise}>
              <X size={16} />
            </button>
            <div className="modal-badge" style={{ backgroundColor: activeMemory.accent }}>
              {activeMemory.date}
            </div>
            <h2 id="memory-title" className="modal-title" style={{ color: activeMemory.accent }}>
              {activeMemory.title}
            </h2>
            <div className="modal-game">{activeMemory.game}</div>

            {activeMemory.imageUrl && (
              <img src={activeMemory.imageUrl} alt={activeMemory.title} className="modal-photo" />
            )}
            {!activeMemory.imageUrl && (
              <div className="memory-photo-placeholder">
                <Sparkles size={20} />
                <span>Add a Roblox screenshot in Customize</span>
              </div>
            )}

            <p className="modal-caption">{activeMemory.caption}</p>

            <div className="memory-actions">
              <button className="quiet-button" onClick={() => moveMemory(-1)} aria-label="Previous memory">
                <ChevronLeft size={15} /> Previous
              </button>
              <button className="luxury-btn-gold" onClick={handleContinueCruise}>
                <Play size={14} style={{ display: "inline", marginRight: 6 }} /> Continue Cruise
              </button>
              <button className="quiet-button" onClick={() => moveMemory(1)} aria-label="Next memory">
                Next <ChevronRight size={15} />
              </button>
            </div>
            <button
              className="manual-link"
              onClick={() => {
                onChangeDriveMode("manual");
                handleContinueCruise();
              }}
            >
              Switch to Manual Drive
            </button>
          </div>
        </div>
      )}

      {/* Gazebo Birthday Cake Finale Modal */}
      {showFinale && (
        <div className="modal-backdrop" onClick={() => setShowFinale(false)}>
          <div className="pixel-modal cake-modal" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setShowFinale(false)}>
              <X size={16} />
            </button>
            <div className="cake-icon">
              <Cake size={36} />
            </div>
            <h2 className="modal-title" style={{ color: "#e6c27a" }}>
              Happy Birthday, {config.friendName}
            </h2>
            <p className="modal-caption">{config.finalWish}</p>
            <div className="cake-signoff">— {config.senderName}</div>

            <div style={{ marginTop: 22 }}>
              {candlesLit ? (
                <button className="luxury-btn-gold" onClick={handleBlowCandles}>
                  Blow Out the Candles &amp; Make a Wish
                </button>
              ) : (
                <button className="luxury-btn-gold" onClick={handleRestartRide}>
                  Replay Our Garden Road Trip
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Customize / Rename Studio Drawer */}
      {showCustomize && (
        <div className="modal-backdrop" onClick={() => setShowCustomize(false)}>
          <div className="pixel-modal customize-modal" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setShowCustomize(false)}>
              <X size={16} />
            </button>
            <h2 className="modal-title" style={{ color: "#e6c27a", marginBottom: 14 }}>
              Customize Your World
            </h2>

            <div className="custom-scroll">
              <label className="custom-field">
                <span>Friend&rsquo;s Name</span>
                <input
                  value={config.friendName}
                  onChange={(e) => {
                    const next = { ...config, friendName: e.target.value };
                    onUpdateData(next, memories);
                    saveCustomData(next, memories);
                  }}
                />
              </label>

              <label className="custom-field">
                <span>Your Name (Sender)</span>
                <input
                  value={config.senderName}
                  onChange={(e) => {
                    const next = { ...config, senderName: e.target.value };
                    onUpdateData(next, memories);
                    saveCustomData(next, memories);
                  }}
                />
              </label>

              <label className="custom-field">
                <span>Final Birthday Letter</span>
                <textarea
                  rows={3}
                  value={config.finalWish}
                  onChange={(e) => {
                    const next = { ...config, finalWish: e.target.value };
                    onUpdateData(next, memories);
                    saveCustomData(next, memories);
                  }}
                />
              </label>

              <hr className="custom-divider" />

              {memories.map((m, idx) => (
                <div key={m.id} className="custom-mem-block">
                  <div className="custom-mem-head">
                    <strong>{m.date}</strong>
                    <label className="upload-chip">
                      <Upload size={12} /> Photo
                      <input
                        type="file"
                        accept="image/*"
                        hidden
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handlePhotoUpload(m.id, file);
                        }}
                      />
                    </label>
                  </div>
                  <input
                    value={m.title}
                    placeholder="Memory Title"
                    onChange={(e) => {
                      const next = memories.map((x, i) => (i === idx ? { ...x, title: e.target.value } : x));
                      onUpdateData(config, next);
                      saveCustomData(config, next);
                    }}
                  />
                  <input
                    value={m.game}
                    placeholder="Roblox Game"
                    onChange={(e) => {
                      const next = memories.map((x, i) => (i === idx ? { ...x, game: e.target.value } : x));
                      onUpdateData(config, next);
                      saveCustomData(config, next);
                    }}
                  />
                  <textarea
                    rows={2}
                    value={m.caption}
                    placeholder="Memory Story"
                    onChange={(e) => {
                      const next = memories.map((x, i) => (i === idx ? { ...x, caption: e.target.value } : x));
                      onUpdateData(config, next);
                      saveCustomData(config, next);
                    }}
                  />
                </div>
              ))}
            </div>

            <div className="custom-footer">
              <button
                className="pixel-tab"
                onClick={() => {
                  resetCustomData();
                  onUpdateData(DEFAULT_CONFIG, DEFAULT_MEMORIES);
                }}
              >
                Reset Defaults
              </button>
              <button className="luxury-btn-gold" onClick={() => setShowCustomize(false)}>
                Save &amp; Return
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
