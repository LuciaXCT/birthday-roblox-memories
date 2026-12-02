import React from "react";
import { ImagePlus, Play } from "lucide-react";
import { useJourneyStore } from "../store/useJourneyStore";

// brokie was here >:3 | @quieterdown! | 6767 gng
export const MemoryStop: React.FC = () => {
  const currentMemory = useJourneyStore((s) => s.currentMemory);
  const memories = useJourneyStore((s) => s.memories);
  const editing = useJourneyStore((s) => s.editing);
  const setCurrentMemory = useJourneyStore((s) => s.setCurrentMemory);
  const updateMemory = useJourneyStore((s) => s.updateMemory);

  if (currentMemory < 1 || currentMemory > 3) return null;
  const idx = currentMemory - 1;
  const mem = memories[idx];
  if (!mem) return null;

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => updateMemory(idx, { screenshot: String(reader.result) });
    reader.readAsDataURL(file);
  };

  return (
    <div
      className="fixed inset-0 z-30 flex items-end justify-center bg-slate-950/60 p-4 backdrop-blur-sm md:items-center"
      role="dialog"
      aria-modal="true"
      aria-label={`Memory stop ${currentMemory}`}
    >
      <div className="max-h-[82vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-amber-300/50 bg-slate-900/90 p-6 text-slate-100 shadow-2xl backdrop-blur-xl">
        <div className="mb-3 flex items-center justify-between">
          <span className="rounded-full bg-amber-300/20 px-3 py-1 text-xs font-semibold text-amber-200">
            Memory Stop {currentMemory} of 3
          </span>
          <span className="text-xs text-slate-300">{mem.date}</span>
        </div>

        {editing ? (
          <div className="space-y-3">
            <input
              type="text"
              value={mem.title}
              onChange={(e) => updateMemory(idx, { title: e.target.value })}
              aria-label="Edit memory title"
              className="w-full rounded-lg border border-white/20 bg-white/10 px-3 py-2 text-lg font-bold text-white"
            />
            <input
              type="text"
              value={mem.date}
              onChange={(e) => updateMemory(idx, { date: e.target.value })}
              aria-label="Edit memory date"
              className="w-full rounded-lg border border-white/20 bg-white/10 px-3 py-1.5 text-xs text-slate-200"
            />
            <textarea
              rows={4}
              value={mem.story}
              onChange={(e) => updateMemory(idx, { story: e.target.value })}
              aria-label="Edit memory story"
              className="w-full rounded-lg border border-white/20 bg-white/10 px-3 py-2 text-sm text-white"
            />
            <label className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-xl border border-amber-300/40 bg-amber-400/15 px-3 py-2 text-xs font-semibold text-amber-200 hover:bg-amber-400/25">
              <ImagePlus size={15} />
              Upload Roblox Screenshot
              <input type="file" accept="image/*" hidden onChange={handleUpload} />
            </label>
          </div>
        ) : (
          <>
            <h2 className="font-serif-display text-3xl font-bold text-amber-100">
              {mem.title}
            </h2>
            <div className="mt-4">
              {mem.screenshot ? (
                <img
                  src={mem.screenshot}
                  alt={mem.title}
                  className="max-h-56 w-full rounded-xl border border-white/20 object-cover"
                />
              ) : (
                <div className="flex h-36 flex-col items-center justify-center rounded-xl border border-dashed border-white/20 bg-slate-950/50 text-xs text-slate-400">
                  <ImagePlus size={22} className="mb-1 text-amber-300/70" />
                  <span>Add a Roblox screenshot in Settings (gear icon)</span>
                </div>
              )}
            </div>
            <p className="mt-4 text-sm leading-relaxed text-slate-200">{mem.story}</p>
          </>
        )}

        <button
          type="button"
          onClick={() => setCurrentMemory(0)}
          aria-label="Continue journey"
          className="mt-6 flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-amber-200 via-amber-400 to-amber-500 px-6 py-3 text-sm font-bold text-slate-950 shadow-lg hover:brightness-110"
        >
          <Play size={16} />
          Continue Journey
        </button>
      </div>
    </div>
  );
};
