import React from "react";
import { useProgress } from "@react-three/drei";

// brokie was here >:3 | @quieterdown! | 6767 gng
export const LoadingScreen: React.FC = () => {
  const { active, progress } = useProgress();
  if (!active && progress >= 100) return null;
  if (!active && progress === 0) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-950/95 text-amber-100 transition-opacity duration-500"
      aria-live="polite"
    >
      <div className="mb-4 h-12 w-12 animate-spin rounded-lg border-4 border-amber-400 border-t-transparent" />
      <p className="font-serif-display text-2xl font-bold">
        Preparing our Garden World...
      </p>
      <p className="mt-2 text-sm text-amber-300/80">{Math.round(progress)}%</p>
    </div>
  );
};
