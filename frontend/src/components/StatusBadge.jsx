import React from 'react';

export default function StatusBadge({ isLoaded, isDetecting, error }) {
  if (error) {
    return (
      <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-red-500/20 border border-red-500/40">
        <span className="w-2 h-2 rounded-full bg-red-400 animate-pulse" />
        <span className="text-red-400 text-xs font-mono uppercase tracking-widest">Error</span>
      </div>
    );
  }

  if (!isLoaded) {
    return (
      <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-yellow-500/20 border border-yellow-500/40">
        <span className="w-2 h-2 rounded-full bg-yellow-400 animate-pulse" />
        <span className="text-yellow-400 text-xs font-mono uppercase tracking-widest">Loading Model</span>
      </div>
    );
  }

  if (isDetecting) {
    return (
      <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-green-500/20 border border-green-500/40">
        <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
        <span className="text-green-400 text-xs font-mono uppercase tracking-widest">Live · Detecting</span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10">
      <span className="w-2 h-2 rounded-full bg-gray-500" />
      <span className="text-gray-400 text-xs font-mono uppercase tracking-widest">Standby</span>
    </div>
  );
}
