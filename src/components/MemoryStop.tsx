import React from "react";
import { ChevronLeft, ChevronRight, ImagePlus, Play, Trash2 } from "lucide-react";
import { readImageFileSafely } from "../utils/imageFile";
import { useJourneyStore } from "../store/useJourneyStore";

// brokie was here >:3 | @quieterdown! | 6767 gng
export const MemoryStop: React.FC = () => {
  const currentMemory = useJourneyStore((s) => s.currentMemory);
  const memories = useJourneyStore((s) => s.memories);
  const editing = useJourneyStore((s) => s.editing);
  const setCurrentMemory = useJourneyStore((s) => s.setCurrentMemory);
  const updateMemory = useJourneyStore((s) => s.updateMemory);

  const [uploadError, setUploadError] = React.useState<string | null>(null);

  if (currentMemory < 1 || currentMemory > 3) return null;
  const idx = currentMemory - 1;
  const mem = memories[idx];
  if (!mem) return null;

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    try {
      const dataUrl = await readImageFileSafely(file);
      updateMemory(idx, { screenshot: dataUrl });
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : "That image could not be added.");
    } finally {
      e.target.value = "";
    }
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
            <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-amber-300/40 bg-amber-400/15 px-3 py-2 text-xs font-semibold text-amber-200 hover:bg-amber-400/25">
              <ImagePlus size={15} />
              Upload Roblox Screenshot
              <input type="file" accept="image/*" hidden onChange={handleUpload} />
            </label>
            {uploadError && (
              <p role="alert" className="text-xs font-semibold text-rose-300">
                {uploadError}
              </p>
            )}
          </div>
        ) : (
          <>
            <h2 className="font-serif-display text-3xl font-bold text-amber-100">{mem.title}</h2>
            <div className="mt-4">
              {mem.screenshot ? (
                <div className="relative">
                  <img
                    src={mem.screenshot}
                    alt={mem.title}
                    className="max-h-56 w-full rounded-xl border border-white/20 object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => updateMemory(idx, { screenshot: null })}
                    aria-label="Remove this screenshot"
                    className="absolute right-2 top-2 flex h-9 w-9 items-center justify-center rounded-full bg-slate-950/70 text-rose-200 hover:bg-slate-950"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ) : (
                <label className="flex h-36 cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-white/20 bg-slate-950/50 text-xs text-slate-400 hover:border-amber-300/50">
                  <ImagePlus size={22} className="mb-1 text-amber-300/70" />
                  <span>Tap to add a Roblox screenshot</span>
                  <input type="file" accept="image/*" hidden onChange={handleUpload} />
                </label>
              )}
              {uploadError && (
                <p role="alert" className="mt-2 text-xs font-semibold text-rose-300">
                  {uploadError}
                </p>
              )}
            </div>
            <p className="mt-4 text-sm leading-relaxed text-slate-200">{mem.story}</p>
          </>
        )}

        <button
          type="button"
          onClick={() => setCurrentMemory(0)}
          aria-label="Continue driving"
          className="mt-5 flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-amber-200 via-amber-400 to-amber-500 px-6 py-3 text-sm font-bold text-slate-950 shadow-lg hover:brightness-110"
        >
          <Play size={16} />
          Continue Driving
        </button>

        <div className="mt-3 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setCurrentMemory(Math.max(1, currentMemory - 1))}
            disabled={currentMemory === 1}
            aria-label="Previous memory"
            className="flex min-h-11 flex-1 items-center justify-center gap-1 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft size={15} />
            Previous Memory
          </button>
          <button
            type="button"
            onClick={() => setCurrentMemory(Math.min(3, currentMemory + 1))}
            disabled={currentMemory === 3}
            aria-label="Next memory"
            className="flex min-h-11 flex-1 items-center justify-center gap-1 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Next Memory
            <ChevronRight size={15} />
          </button>
        </div>
      </div>
    </div>
  );
};
