import React, { useEffect, useRef, useState } from "react";
import { Cake, Gamepad2, LayoutGrid, Sparkles, Volume2, VolumeX, X } from "lucide-react";
import { BIRTHDAY_CONFIG, ROBLOX_MEMORIES, type RobloxMemory } from "../data/memories";
import { pixelAudio } from "../utils/sound";

// brokie was here >:3 | @quieterdown! | 6767 gng
const WORLD_WIDTH = 1680;
const VIEW_W = 860;
const VIEW_H = 400;
const GROUND_Y = 340;

interface Platform {
  x: number;
  y: number;
  w: number;
  h: number;
  color: string;
}

const PLATFORMS: Platform[] = [
  { x: 0, y: GROUND_Y, w: WORLD_WIDTH, h: 60, color: "#2b2d42" },
  { x: 165, y: 270, w: 120, h: 16, color: "#ffd166" },
  { x: 380, y: 225, w: 130, h: 16, color: "#ff6b9d" },
  { x: 600, y: 265, w: 130, h: 16, color: "#c77dff" },
  { x: 840, y: 205, w: 140, h: 16, color: "#4cc9f0" },
  { x: 1080, y: 250, w: 140, h: 16, color: "#80ed99" },
  { x: 1320, y: 215, w: 150, h: 16, color: "#f7b801" },
];

export const RobloxMemoryWorld: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const keysRef = useRef<{ left: boolean; right: boolean; jump: boolean }>({
    left: false,
    right: false,
    jump: false,
  });

  const [mode, setMode] = useState<"play" | "gallery">("play");
  const [unlockedIds, setUnlockedIds] = useState<number[]>([1]);
  const [activeMemory, setActiveMemory] = useState<RobloxMemory | null>(null);
  const [showCakeWish, setShowCakeWish] = useState(false);
  const [bgmOn, setBgmOn] = useState(false);

  const playerRef = useRef({
    x: 60,
    y: GROUND_Y - 44,
    vx: 0,
    vy: 0,
    w: 28,
    h: 44,
    onGround: false,
    facing: 1,
    walkTick: 0,
  });
  const lastTriggeredRef = useRef<number | null>(null);
  const cakeTriggeredRef = useRef(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") keysRef.current.left = true;
      if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") keysRef.current.right = true;
      if (e.key === "ArrowUp" || e.key === "w" || e.key === "W" || e.key === " ") {
        if (mode === "play") e.preventDefault();
        keysRef.current.jump = true;
      }
      if (e.key === "Escape") {
        setActiveMemory(null);
        setShowCakeWish(false);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") keysRef.current.left = false;
      if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") keysRef.current.right = false;
      if (e.key === "ArrowUp" || e.key === "w" || e.key === "W" || e.key === " ") keysRef.current.jump = false;
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [mode]);

  useEffect(() => {
    if (mode !== "play") return;
    let rafId = 0;
    let frame = 0;

    const loop = () => {
      frame++;
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const p = playerRef.current;
      const k = keysRef.current;

      // Physics
      if (k.left) {
        p.vx = -4.2;
        p.facing = -1;
        p.walkTick += 0.22;
      } else if (k.right) {
        p.vx = 4.2;
        p.facing = 1;
        p.walkTick += 0.22;
      } else {
        p.vx *= 0.72;
        if (Math.abs(p.vx) < 0.1) p.vx = 0;
      }

      if (k.jump && p.onGround) {
        p.vy = -11.2;
        p.onGround = false;
        pixelAudio.playJump();
      }

      p.vy += 0.56;
      if (p.vy > 12) p.vy = 12;

      p.x += p.vx;
      if (p.x < 10) p.x = 10;
      if (p.x > WORLD_WIDTH - p.w - 10) p.x = WORLD_WIDTH - p.w - 10;

      const prevBottom = p.y + p.h;
      p.y += p.vy;
      p.onGround = false;

      for (const plat of PLATFORMS) {
        const withinX = p.x + p.w > plat.x + 4 && p.x < plat.x + plat.w - 4;
        if (withinX && p.vy >= 0 && prevBottom <= plat.y + 8 && p.y + p.h >= plat.y) {
          p.y = plat.y - p.h;
          p.vy = 0;
          p.onGround = true;
        }
      }

      // Check memory portals
      for (const mem of ROBLOX_MEMORIES) {
        const dx = Math.abs(p.x + p.w / 2 - mem.worldX);
        const dy = Math.abs(p.y + p.h / 2 - mem.worldY);
        if (dx < 34 && dy < 46) {
          if (lastTriggeredRef.current !== mem.id) {
            lastTriggeredRef.current = mem.id;
            pixelAudio.playMemoryUnlock();
            setUnlockedIds((prev) => (prev.includes(mem.id) ? prev : [...prev, mem.id]));
            setActiveMemory(mem);
          }
        } else if (lastTriggeredRef.current === mem.id && dx > 65) {
          lastTriggeredRef.current = null;
        }
      }

      // Check Birthday Cake at x=1560
      if (Math.abs(p.x + p.w / 2 - 1560) < 42 && p.y + p.h >= GROUND_Y - 12) {
        if (!cakeTriggeredRef.current) {
          cakeTriggeredRef.current = true;
          pixelAudio.playMemoryUnlock();
          setShowCakeWish(true);
        }
      } else if (Math.abs(p.x + p.w / 2 - 1560) > 85) {
        cakeTriggeredRef.current = false;
      }

      // Camera
      const camX = Math.max(0, Math.min(WORLD_WIDTH - VIEW_W, p.x - VIEW_W / 2 + p.w / 2));

      // Draw Sky
      const grad = ctx.createLinearGradient(0, 0, 0, VIEW_H);
      grad.addColorStop(0, "#0f1024");
      grad.addColorStop(0.65, "#1b1c3a");
      grad.addColorStop(1, "#2a2344");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);

      // Stars
      for (let i = 0; i < 36; i++) {
        const sx = ((i * 97) - camX * 0.25) % VIEW_W;
        const fx = sx < 0 ? sx + VIEW_W : sx;
        const sy = (i * 43) % 210;
        ctx.fillStyle = i % 3 === 0 ? "#ffd166" : "rgba(255,255,255,0.65)";
        ctx.fillRect(Math.floor(fx), sy, 3, 3);
      }

      // Pixel clouds
      for (let c = 0; c < 6; c++) {
        const cx = ((c * 310 + 90) - camX * 0.45);
        const cy = 58 + (c % 2) * 34;
        ctx.fillStyle = "rgba(255,255,255,0.08)";
        ctx.fillRect(cx, cy, 68, 18);
        ctx.fillRect(cx + 14, cy - 10, 38, 12);
      }

      ctx.save();
      ctx.translate(-Math.floor(camX), 0);

      // Platforms
      for (const plat of PLATFORMS) {
        ctx.fillStyle = plat.color;
        ctx.fillRect(plat.x, plat.y, plat.w, plat.h);
        // Pixel top highlight
        ctx.fillStyle = "rgba(255,255,255,0.28)";
        ctx.fillRect(plat.x, plat.y, plat.w, 4);
        // Studs (Roblox vibe!)
        ctx.fillStyle = "rgba(255,255,255,0.16)";
        for (let sx = plat.x + 8; sx < plat.x + plat.w - 12; sx += 24) {
          ctx.fillRect(sx, plat.y - 3, 12, 3);
        }
      }

      // Memory Portals
      for (const mem of ROBLOX_MEMORIES) {
        const bob = Math.sin(frame * 0.08 + mem.id) * 5;
        const mx = mem.worldX;
        const my = mem.worldY + bob;

        // Outer glow
        ctx.fillStyle = mem.accent + "33";
        ctx.fillRect(mx - 22, my - 26, 44, 48);

        // Pixel portal frame
        ctx.fillStyle = mem.accent;
        ctx.fillRect(mx - 16, my - 20, 32, 36);
        ctx.fillStyle = "#141428";
        ctx.fillRect(mx - 12, my - 16, 24, 28);

        // Number tag
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 11px 'Press Start 2P', monospace";
        ctx.textAlign = "center";
        ctx.fillText(`#${mem.id}`, mx, my + 3);

        // Label above
        ctx.fillStyle = mem.accent;
        ctx.font = "10px 'Silkscreen', monospace";
        ctx.fillText(mem.title.slice(0, 14), mx, my - 28);
      }

      // Giant Birthday Cake at x=1560
      const cakeX = 1532;
      const cakeY = GROUND_Y - 46;
      ctx.fillStyle = "#f9a8d4";
      ctx.fillRect(cakeX, cakeY + 18, 56, 28);
      ctx.fillStyle = "#fff1f2";
      ctx.fillRect(cakeX + 8, cakeY + 4, 40, 16);
      // Candles
      for (let ci = 0; ci < 3; ci++) {
        ctx.fillStyle = "#4cc9f0";
        ctx.fillRect(cakeX + 14 + ci * 12, cakeY - 8, 4, 12);
        ctx.fillStyle = frame % 16 < 8 ? "#ffd166" : "#fb923c";
        ctx.fillRect(cakeX + 14 + ci * 12, cakeY - 14, 4, 5);
      }
      ctx.fillStyle = "#ffd166";
      ctx.font = "10px 'Press Start 2P', monospace";
      ctx.textAlign = "center";
      ctx.fillText("CAKE!", 1560, cakeY - 22);

      // Draw Blocky Pixel Roblox Avatar
      const legOffset = Math.sin(p.walkTick) * 4;
      // Legs
      ctx.fillStyle = "#3b82f6";
      ctx.fillRect(p.x + 5, p.y + 30 + (p.onGround ? legOffset : -2), 7, 14);
      ctx.fillRect(p.x + 16, p.y + 30 - (p.onGround ? legOffset : 2), 7, 14);
      // Torso (cozy hoodie)
      ctx.fillStyle = "#ff6b9d";
      ctx.fillRect(p.x + 4, p.y + 15, 20, 16);
      // Scarf
      ctx.fillStyle = "#ffd166";
      ctx.fillRect(p.x + 3, p.y + 14, 22, 4);
      // Blocky Head
      ctx.fillStyle = "#fde047";
      ctx.fillRect(p.x + 5, p.y, 18, 14);
      // Headphones
      ctx.fillStyle = "#38bdf8";
      ctx.fillRect(p.x + 3, p.y + 2, 3, 9);
      ctx.fillRect(p.x + 22, p.y + 2, 3, 9);
      ctx.fillRect(p.x + 5, p.y - 2, 18, 3);
      // Eyes
      ctx.fillStyle = "#0f172a";
      const eyeShift = p.facing > 0 ? 2 : -2;
      ctx.fillRect(p.x + 9 + eyeShift, p.y + 5, 2, 3);
      ctx.fillRect(p.x + 15 + eyeShift, p.y + 5, 2, 3);

      ctx.restore();

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [mode]);

  const handleToggleBgm = () => {
    const playing = pixelAudio.toggleBgm();
    setBgmOn(playing);
  };

  return (
    <div className="world-wrapper">
      {/* Top HUD */}
      <header className="world-hud">
        <div className="hud-brand">
          <Sparkles size={16} className="gold-icon" />
          <span>ROBLOX MEMORY WORLD</span>
          <span className="hud-progress">
            {unlockedIds.length}/{ROBLOX_MEMORIES.length} MEMORIES
          </span>
        </div>

        <div className="hud-actions">
          <button
            className={`pixel-tab ${mode === "play" ? "active" : ""}`}
            onClick={() => setMode("play")}
          >
            <Gamepad2 size={14} /> PLAY WORLD
          </button>
          <button
            className={`pixel-tab ${mode === "gallery" ? "active" : ""}`}
            onClick={() => setMode("gallery")}
          >
            <LayoutGrid size={14} /> GALLERY
          </button>
          <button className="pixel-tab" onClick={handleToggleBgm}>
            {bgmOn ? <Volume2 size={14} /> : <VolumeX size={14} />}
            {bgmOn ? "BGM ON" : "BGM OFF"}
          </button>
        </div>
      </header>

      {mode === "play" ? (
        <div className="game-area">
          <div className="canvas-frame">
            <canvas ref={canvasRef} width={VIEW_W} height={VIEW_H} className="roblox-canvas" />
          </div>

          <div className="controls-bar">
            <div className="dpad">
              <button
                className="dpad-btn"
                onMouseDown={() => (keysRef.current.left = true)}
                onMouseUp={() => (keysRef.current.left = false)}
                onMouseLeave={() => (keysRef.current.left = false)}
                onTouchStart={(e) => {
                  e.preventDefault();
                  keysRef.current.left = true;
                }}
                onTouchEnd={() => (keysRef.current.left = false)}
              >
                ◀ LEFT
              </button>
              <button
                className="dpad-btn"
                onMouseDown={() => (keysRef.current.right = true)}
                onMouseUp={() => (keysRef.current.right = false)}
                onMouseLeave={() => (keysRef.current.right = false)}
                onTouchStart={(e) => {
                  e.preventDefault();
                  keysRef.current.right = true;
                }}
                onTouchEnd={() => (keysRef.current.right = false)}
              >
                RIGHT ▶
              </button>
              <button
                className="dpad-btn jump"
                onMouseDown={() => (keysRef.current.jump = true)}
                onMouseUp={() => (keysRef.current.jump = false)}
                onTouchStart={(e) => {
                  e.preventDefault();
                  keysRef.current.jump = true;
                }}
                onTouchEnd={() => (keysRef.current.jump = false)}
              >
                ▲ JUMP
              </button>
            </div>
            <p className="controls-hint">Use WASD / Arrow Keys + Space — Walk into portals #1–#6 & reach the Cake!</p>
          </div>

          {/* Quick Memory Pills */}
          <div className="memory-pills">
            {ROBLOX_MEMORIES.map((m) => {
              const unlocked = unlockedIds.includes(m.id);
              return (
                <button
                  key={m.id}
                  className={`mem-pill ${unlocked ? "unlocked" : ""}`}
                  style={{ borderColor: unlocked ? m.accent : undefined }}
                  onClick={() => setActiveMemory(m)}
                >
                  <span>{m.pixelEmoji}</span>
                  <span>#{m.id} {m.title}</span>
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="gallery-grid">
          {ROBLOX_MEMORIES.map((m) => (
            <article
              key={m.id}
              className="gallery-card"
              style={{ borderColor: m.accent }}
              onClick={() => setActiveMemory(m)}
            >
              <div className="card-top">
                <span className="card-emoji">{m.pixelEmoji}</span>
                <span className="card-date">{m.date}</span>
              </div>
              <h3 style={{ color: m.accent }}>{m.title}</h3>
              <div className="card-game">{m.game}</div>
              <p>{m.caption}</p>
            </article>
          ))}
        </div>
      )}

      {/* Memory Modal */}
      {activeMemory && (
        <div className="modal-backdrop" onClick={() => setActiveMemory(null)}>
          <div
            className="pixel-modal"
            style={{ borderColor: activeMemory.accent }}
            onClick={(e) => e.stopPropagation()}
          >
            <button className="modal-close" onClick={() => setActiveMemory(null)}>
              <X size={16} />
            </button>
            <div className="modal-badge" style={{ backgroundColor: activeMemory.accent }}>
              {activeMemory.pixelEmoji} {activeMemory.date}
            </div>
            <h2 className="modal-title" style={{ color: activeMemory.accent }}>
              {activeMemory.title}
            </h2>
            <div className="modal-game">{activeMemory.game}</div>

            {activeMemory.imageUrl ? (
              <img src={activeMemory.imageUrl} alt={activeMemory.title} className="modal-photo" />
            ) : (
              <div className="modal-pixel-scene">
                <span className="scene-emoji">{activeMemory.pixelEmoji}</span>
                <span>ROBLOX MEMORY #{activeMemory.id} UNLOCKED</span>
              </div>
            )}

            <p className="modal-caption">{activeMemory.caption}</p>
          </div>
        </div>
      )}

      {/* Final Birthday Cake Wish Modal */}
      {showCakeWish && (
        <div className="modal-backdrop" onClick={() => setShowCakeWish(false)}>
          <div className="pixel-modal cake-modal" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setShowCakeWish(false)}>
              <X size={16} />
            </button>
            <div className="cake-icon">
              <Cake size={34} />
            </div>
            <h2 className="modal-title" style={{ color: "#ffd166" }}>
              HAPPY BIRTHDAY, {BIRTHDAY_CONFIG.friendName.toUpperCase()}!
            </h2>
            <p className="modal-caption">{BIRTHDAY_CONFIG.finalWish}</p>
            <div className="cake-signoff">— {BIRTHDAY_CONFIG.senderName}</div>
          </div>
        </div>
      )}
    </div>
  );
};
