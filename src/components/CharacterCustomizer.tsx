import React, { useState } from "react";
import { X } from "lucide-react";
import {
  useJourneyStore,
  type AccessoryType,
  type ClothingPattern,
} from "../store/useJourneyStore";

// brokie was here >:3 | @quieterdown! | 6767 gng
const HAIR_NAMES = ["Flat", "Spiky", "Curly", "Long", "Mohawk"];
const PATTERNS: ClothingPattern[] = ["solid", "stripes", "dots", "gradient"];
const ACCESSORIES: AccessoryType[] = ["none", "hat", "glasses"];

export const CharacterCustomizer: React.FC = () => {
  const customizerOpen = useJourneyStore((s) => s.customizerOpen);
  const setCustomizerOpen = useJourneyStore((s) => s.setCustomizerOpen);
  const char1 = useJourneyStore((s) => s.char1);
  const char2 = useJourneyStore((s) => s.char2);
  const setChar = useJourneyStore((s) => s.setChar);

  const [tab, setTab] = useState<"char1" | "char2">("char2");
  if (!customizerOpen) return null;

  const current = tab === "char1" ? char1 : char2;

  return (
    <aside
      aria-label="Character customization panel"
      className="fixed bottom-0 left-0 right-0 z-30 max-h-[60vh] overflow-y-auto rounded-t-2xl border border-amber-300/35 bg-slate-950/90 p-4 text-slate-100 shadow-2xl backdrop-blur-xl md:bottom-4 md:left-4 md:right-auto md:top-16 md:max-h-none md:w-[310px] md:rounded-2xl"
    >
      <div className="flex items-center justify-between border-b border-white/10 pb-3">
        <h3 className="font-serif-display text-xl font-bold text-amber-200">
          Customize Characters
        </h3>
        <button
          type="button"
          onClick={() => setCustomizerOpen(false)}
          aria-label="Close character customizer"
          className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 hover:bg-white/20"
        >
          <X size={16} />
        </button>
      </div>

      {/* Character Switch */}
      <div className="mt-3 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => setTab("char2")}
          className={`min-h-10 rounded-xl text-xs font-bold ${
            tab === "char2" ? "bg-amber-400 text-slate-950" : "bg-white/10 text-slate-200"
          }`}
        >
          Friend ({char2.name.slice(0, 10)})
        </button>
        <button
          type="button"
          onClick={() => setTab("char1")}
          className={`min-h-10 rounded-xl text-xs font-bold ${
            tab === "char1" ? "bg-amber-400 text-slate-950" : "bg-white/10 text-slate-200"
          }`}
        >
          You ({char1.name.slice(0, 10)})
        </button>
      </div>

      <div className="mt-4 space-y-3.5 text-xs">
        <label className="block">
          <span className="mb-1 block font-semibold text-slate-300">Name Tag</span>
          <input
            type="text"
            value={current.name}
            onChange={(e) => setChar(tab, { name: e.target.value })}
            aria-label="Character name"
            className="w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white"
          />
        </label>

        <div className="grid grid-cols-3 gap-2">
          <label className="block">
            <span className="mb-1 block text-slate-300">Skin</span>
            <input
              type="color"
              value={current.skin}
              onChange={(e) => setChar(tab, { skin: e.target.value })}
              aria-label="Skin color"
              className="h-10 w-full cursor-pointer rounded border border-white/20 bg-transparent"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-slate-300">Hair</span>
            <input
              type="color"
              value={current.hairColor}
              onChange={(e) => setChar(tab, { hairColor: e.target.value })}
              aria-label="Hair color"
              className="h-10 w-full cursor-pointer rounded border border-white/20 bg-transparent"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-slate-300">Shirt</span>
            <input
              type="color"
              value={current.clothing}
              onChange={(e) => setChar(tab, { clothing: e.target.value })}
              aria-label="Clothing color"
              className="h-10 w-full cursor-pointer rounded border border-white/20 bg-transparent"
            />
          </label>
        </div>

        <div>
          <span className="mb-1.5 block font-semibold text-slate-300">Hair Style</span>
          <div className="grid grid-cols-5 gap-1">
            {HAIR_NAMES.map((label, idx) => (
              <button
                key={label}
                type="button"
                onClick={() => setChar(tab, { hairStyle: idx })}
                className={`min-h-9 rounded-lg px-1 py-1 text-[11px] font-semibold ${
                  current.hairStyle === idx
                    ? "bg-amber-400 text-slate-950"
                    : "bg-white/10 text-slate-200 hover:bg-white/15"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <span className="mb-1.5 block font-semibold text-slate-300">Clothing Pattern</span>
          <div className="grid grid-cols-4 gap-1.5">
            {PATTERNS.map((pat) => (
              <button
                key={pat}
                type="button"
                onClick={() => setChar(tab, { pattern: pat })}
                className={`min-h-9 rounded-lg px-2 py-1 capitalize font-semibold ${
                  current.pattern === pat
                    ? "bg-sky-400 text-slate-950"
                    : "bg-white/10 text-slate-200 hover:bg-white/15"
                }`}
              >
                {pat}
              </button>
            ))}
          </div>
        </div>

        <div>
          <span className="mb-1.5 block font-semibold text-slate-300">Accessory</span>
          <div className="grid grid-cols-3 gap-1.5">
            {ACCESSORIES.map((acc) => (
              <button
                key={acc}
                type="button"
                onClick={() => setChar(tab, { accessory: acc })}
                className={`min-h-9 rounded-lg px-2 py-1 capitalize font-semibold ${
                  current.accessory === acc
                    ? "bg-pink-400 text-slate-950"
                    : "bg-white/10 text-slate-200 hover:bg-white/15"
                }`}
              >
                {acc}
              </button>
            ))}
          </div>
        </div>
      </div>
    </aside>
  );
};
