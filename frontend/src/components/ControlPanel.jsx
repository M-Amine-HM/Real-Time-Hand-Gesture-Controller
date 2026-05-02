import React from 'react';
import { motion } from 'framer-motion';

function VerticalBar({ value, color, icon, label }) {
  const barColor =
    label === 'Volume'
      ? value > 50 ? '#27AE60' : value > 20 ? '#E67E22' : '#E74C3C'
      : '#FFD700';

  return (
    <div className="flex flex-col items-center gap-3 flex-1">
      {/* Circular progress */}
      <div className="relative w-24 h-24">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
          {/* Track */}
          <circle
            cx="50" cy="50" r="40"
            fill="none"
            stroke="rgba(255,255,255,0.06)"
            strokeWidth="8"
            strokeLinecap="round"
          />
          {/* Progress */}
          <motion.circle
            cx="50" cy="50" r="40"
            fill="none"
            stroke={barColor}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={`${2 * Math.PI * 40}`}
            initial={false}
            animate={{
              strokeDashoffset: 2 * Math.PI * 40 * (1 - value / 100),
            }}
            transition={{ type: 'spring', stiffness: 100, damping: 20 }}
            style={{
              filter: `drop-shadow(0 0 6px ${barColor}80)`,
            }}
          />
        </svg>
        {/* Center content */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-xl">{icon}</span>
          <motion.span
            key={value}
            initial={{ scale: 1.2 }}
            animate={{ scale: 1 }}
            className="text-lg font-mono font-bold"
            style={{ color: barColor }}
          >
            {value}
          </motion.span>
        </div>
      </div>

      {/* Label + bar */}
      <div className="w-full">
        <div className="flex justify-between items-center mb-1.5">
          <span className="text-xs font-mono text-gray-400 uppercase tracking-widest">{label}</span>
          <span className="text-xs font-mono" style={{ color: barColor }}>{value}%</span>
        </div>
        <div className="h-1.5 rounded-full bg-white/5 overflow-hidden">
          <motion.div
            className="h-full rounded-full"
            style={{ background: barColor, boxShadow: `0 0 8px ${barColor}60` }}
            initial={false}
            animate={{ width: `${value}%` }}
            transition={{ type: 'spring', stiffness: 100, damping: 20 }}
          />
        </div>
      </div>
    </div>
  );
}

export default function ControlPanel({ volume, brightness, isPlaying }) {
  return (
    <div className="frosted rounded-2xl p-5 flex flex-col gap-5">
      <div className="flex justify-between items-center">
        <span className="text-xs font-mono text-gray-500 uppercase tracking-widest">Controls</span>
        <div
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-mono transition-all"
          style={{
            background: isPlaying ? 'rgba(26,188,156,0.15)' : 'rgba(255,255,255,0.05)',
            border: isPlaying ? '1px solid rgba(26,188,156,0.4)' : '1px solid rgba(255,255,255,0.1)',
            color: isPlaying ? '#1ABC9C' : '#6b7280',
          }}
        >
          {isPlaying ? '▶ Playing' : '⏸ Paused'}
        </div>
      </div>

      <div className="flex gap-6 items-start">
        <VerticalBar value={volume} icon="🔊" label="Volume" />
        <div className="w-px self-stretch bg-white/5" />
        <VerticalBar value={brightness} icon="☀️" label="Brightness" />
      </div>

      {/* Gesture hints */}
      <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/5">
        {[
          { emoji: '👍', hint: 'Vol +10%', color: '#27AE60' },
          { emoji: '👎', hint: 'Vol -10%', color: '#E67E22' },
          { emoji: '☝️', hint: 'Bright +10%', color: '#FFD700' },
          { emoji: '✌️', hint: 'Bright -10%', color: '#9B59B6' },
        ].map(({ emoji, hint, color }) => (
          <div key={hint} className="flex items-center gap-2 text-xs">
            <span>{emoji}</span>
            <span className="font-mono" style={{ color }}>{hint}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
