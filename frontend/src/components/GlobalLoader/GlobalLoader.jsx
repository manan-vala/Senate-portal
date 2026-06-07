import React from 'react';
import { Loader2 } from 'lucide-react';

export default function GlobalLoader({ visible }) {
  if (!visible) return null;

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-[#030F26]/35 backdrop-blur-[2px]"
      role="status"
      aria-live="polite"
      aria-label="Loading data"
    >
      <div className="flex flex-col items-center gap-4 rounded-2xl border border-white/10 bg-[#030F26]/95 px-8 py-7 shadow-2xl">
        <Loader2 size={36} className="animate-spin text-white" />
        <p className="m-0 text-sm font-semibold tracking-wide text-white">
          Loading…
        </p>
      </div>
    </div>
  );
}
