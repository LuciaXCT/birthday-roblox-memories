import React from "react";
import { Download, RotateCcw, Upload, X } from "lucide-react";
import { useJourneyStore, type PersistedJourneyData } from "../store/useJourneyStore";

// brokie was here >:3 | @quieterdown! | 6767 gng
export const MemoryEditor: React.FC = () => {
  const editing = useJourneyStore((s) => s.editing);
  const setEditing = useJourneyStore((s) => s.setEditing);
  const state = useJourneyStore();

  if (!editing || state.currentMemory > 0) return null;

  const handleExport = () => {
    const payload: PersistedJourneyData = {
      char1: state.char1,
      char2: state.char2,
      vehicle: state.vehicle,
      mode: state.mode,
      memories: state.memories,
      letter: state.letter,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "birthday-memories.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      state.importStateJson(String(reader.result));
    };
    reader.readAsText(file);
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-end justify-center bg-slate-950/75 p-4 backdrop-blur-md md:items-center"
      role="dialog"
      aria-modal="true"
      aria-label="Settings and Memory Editor"
    >
      <div className="flex max-h-[85vh] w-full max-w-2xl flex-col rounded-2xl border border-amber-300/40 bg-slate-900 p-5 text-slate-100 shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <h2 className="font-serif-display text-2xl font-bold text-amber-200">
            Memories &amp; Personalization
          </h2>
          <button
            type="button"
            onClick={() => setEditing(false)}
            aria-label="Close editor"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 hover:bg-white/20"
          >
            <X size={18} />
          </button>
        </div>

        <div className="mt-4 flex-1 space-y-4 overflow-y-auto pr-1 text-xs">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1 block font-semibold text-slate-300">Birthday Friend Name</span>
              <input
                value={state.char2.name}
                onChange={(e) => state.setChar("char2", { name: e.target.value })}
                className="w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white"
              />
            </label>
            <label className="block">
              <span className="mb-1 block font-semibold text-slate-300">Your Name</span>
              <input
                value={state.char1.name}
                onChange={(e) => state.setChar("char1", { name: e.target.value })}
                className="w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white"
              />
            </label>
          </div>

          <label className="block">
            <span className="mb-1 block font-semibold text-slate-300">Birthday Gazebo Letter</span>
            <textarea
              rows={3}
              value={state.letter}
              onChange={(e) => state.setLetter(e.target.value)}
              className="w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white"
            />
          </label>

          {state.memories.map((mem, idx) => (
            <div key={idx} className="space-y-2 rounded-xl border border-white/10 bg-white/5 p-3">
              <div className="flex items-center justify-between">
                <strong className="text-amber-300">Memory Stop {idx + 1}</strong>
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-amber-400/20 px-3 py-1 text-[11px] font-semibold text-amber-200 hover:bg-amber-400/30">
                  <Upload size={12} /> Upload Screenshot
                  <input
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      const reader = new FileReader();
                      reader.onload = () =>
                        state.updateMemory(idx, { screenshot: String(reader.result) });
                      reader.readAsDataURL(f);
                    }}
                  />
                </label>
              </div>
              <input
                value={mem.title}
                onChange={(e) => state.updateMemory(idx, { title: e.target.value })}
                placeholder="Memory title"
                className="w-full rounded-lg border border-white/15 bg-slate-950/60 px-3 py-1.5 text-sm text-white"
              />
              <input
                value={mem.date}
                onChange={(e) => state.updateMemory(idx, { date: e.target.value })}
                placeholder="Date or chapter"
                className="w-full rounded-lg border border-white/15 bg-slate-950/60 px-3 py-1.5 text-xs text-slate-200"
              />
              <textarea
                rows={2}
                value={mem.story}
                onChange={(e) => state.updateMemory(idx, { story: e.target.value })}
                placeholder="Story"
                className="w-full rounded-lg border border-white/15 bg-slate-950/60 px-3 py-1.5 text-xs text-slate-100"
              />
            </div>
          ))}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleExport}
              className="flex min-h-10 items-center gap-1.5 rounded-xl bg-white/10 px-3 py-2 text-xs font-semibold hover:bg-white/20"
            >
              <Download size={14} /> Export JSON
            </button>
            <label className="flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl bg-white/10 px-3 py-2 text-xs font-semibold hover:bg-white/20">
              <Upload size={14} /> Import JSON
              <input type="file" accept="application/json" hidden onChange={handleImport} />
            </label>
            <button
              type="button"
              onClick={state.resetDefaults}
              className="flex min-h-10 items-center gap-1.5 rounded-xl bg-rose-500/20 px-3 py-2 text-xs font-semibold text-rose-200 hover:bg-rose-500/30"
            >
              <RotateCcw size={14} /> Reset
            </button>
          </div>
          <button
            type="button"
            onClick={() => setEditing(false)}
            className="min-h-10 rounded-full bg-amber-400 px-5 py-2 text-xs font-bold text-slate-950 hover:brightness-110"
          >
            Save &amp; Close
          </button>
        </div>
      </div>
    </div>
  );
};
