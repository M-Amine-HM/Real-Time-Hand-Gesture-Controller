import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GESTURES } from '../utils/gestures';

export default function GestureGuide() {
  const [isOpen, setIsOpen] = useState(false);

  // On desktop, default to open
  useEffect(() => {
    if (window.innerWidth >= 768) setIsOpen(true);
  }, []);

  return (
    <div className="frosted rounded-2xl overflow-hidden">
      <button
        onClick={() => setIsOpen(o => !o)}
        className="w-full flex items-center justify-between px-5 py-4 hover:bg-white/5 transition-all"
      >
        <div className="flex items-center gap-2">
          <span className="text-accent">◈</span>
          <span className="font-display font-semibold text-sm tracking-wide">Gesture Reference Guide</span>
          <span className="text-xs font-mono text-gray-500 ml-1">{GESTURES.length} gestures</span>
        </div>
        <motion.span
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.2 }}
          className="text-gray-400 text-xs"
        >
          ▼
        </motion.span>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: 'easeInOut' }}
            className="overflow-hidden"
          >
            <div className="px-5 pb-5">
              <div className="h-px bg-white/5 mb-4" />
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {GESTURES.map((g) => (
                  <div
                    key={g.id}
                    className="rounded-xl p-3 flex flex-col gap-2 transition-all hover:scale-105"
                    style={{
                      background: `${g.color}08`,
                      border: `1px solid ${g.color}20`,
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-3xl">{g.emoji}</span>
                      <div
                        className="w-2 h-2 rounded-full"
                        style={{ background: g.color, boxShadow: `0 0 6px ${g.color}` }}
                      />
                    </div>
                    <div>
                      <p
                        className="text-xs font-display font-semibold leading-tight"
                        style={{ color: g.color }}
                      >
                        {g.name}
                      </p>
                      <div className="flex items-center gap-1 mt-0.5">
                        <span className="text-gray-600 text-xs">→</span>
                        <p className="text-gray-400 text-xs font-mono leading-tight">{g.action}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
