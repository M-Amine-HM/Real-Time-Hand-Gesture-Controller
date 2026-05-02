import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';

export default function GestureDisplay({ currentGesture, history, isPlaying, captureFlash }) {
  return (
    <div className="relative rounded-2xl overflow-hidden frosted p-6 flex flex-col items-center gap-4">
      {/* Capture flash overlay */}
      <AnimatePresence>
        {captureFlash && (
          <motion.div
            key="flash"
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.9 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15, exit: { duration: 0.4 } }}
            className="absolute inset-0 bg-white z-20 pointer-events-none rounded-2xl"
          />
        )}
      </AnimatePresence>

      {/* Glow background matching gesture color */}
      <AnimatePresence mode="wait">
        {currentGesture && (
          <motion.div
            key={currentGesture.id + '-glow'}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="absolute inset-0 pointer-events-none"
            style={{
              background: `radial-gradient(ellipse at 50% 40%, ${currentGesture.color}15 0%, transparent 70%)`,
            }}
          />
        )}
      </AnimatePresence>

      {/* Label */}
      <div className="text-xs font-mono text-gray-500 uppercase tracking-widest self-start">
        Current Gesture
      </div>

      {/* Main emoji + info */}
      <div className="relative flex flex-col items-center gap-3 py-4">
        <AnimatePresence mode="wait">
          {currentGesture ? (
            <motion.div
              key={currentGesture.id}
              initial={{ scale: 0.5, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.5, opacity: 0, y: -20 }}
              transition={{ type: 'spring', stiffness: 400, damping: 25 }}
              className="relative flex flex-col items-center gap-3"
            >
              {/* Pulse ring */}
              <div className="relative flex items-center justify-center">
                <div
                  className="absolute w-28 h-28 rounded-full pulse-ring"
                  style={{ background: `${currentGesture.color}20`, border: `2px solid ${currentGesture.color}40` }}
                />
                <div
                  className="absolute w-24 h-24 rounded-full opacity-50 pulse-ring"
                  style={{
                    background: 'transparent',
                    border: `1px solid ${currentGesture.color}60`,
                    animationDelay: '0.3s',
                  }}
                />
                <span className="text-8xl relative z-10 select-none">{currentGesture.emoji}</span>
              </div>

              <div className="text-center">
                <h2
                  className="text-2xl font-display font-bold"
                  style={{ color: currentGesture.color }}
                >
                  {currentGesture.name}
                </h2>
                <p className="text-gray-400 text-sm mt-1 font-mono">{currentGesture.action}</p>
                {currentGesture.id === 'CALL_ME' && (
                  <p className="text-xs mt-1 font-mono" style={{ color: currentGesture.color }}>
                    {isPlaying ? '▶ Playing' : '⏸ Paused'}
                  </p>
                )}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="waiting"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center gap-3 py-6"
            >
              <div className="w-24 h-24 rounded-full bg-white/5 border border-white/10 flex items-center justify-center">
                <span className="text-4xl opacity-30">🤌</span>
              </div>
              <p className="text-gray-500 font-mono text-sm">Waiting for gesture...</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* History pills */}
      {history.length > 0 && (
        <div className="self-stretch">
          <p className="text-xs font-mono text-gray-600 mb-2 uppercase tracking-widest">Recent</p>
          <div className="flex gap-2 flex-wrap">
            {history.map((g, i) => (
              <motion.div
                key={`${g.id}-${i}`}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 - i * 0.15 }}
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-mono"
                style={{
                  background: `${g.color}15`,
                  border: `1px solid ${g.color}30`,
                  color: g.color,
                }}
              >
                <span>{g.emoji}</span>
                <span className="opacity-70">{g.name}</span>
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
