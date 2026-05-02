import React, { useState, useCallback } from 'react';
import WebcamFeed from './components/WebcamFeed';
import GestureDisplay from './components/GestureDisplay';
import ControlPanel from './components/ControlPanel';
import GestureGuide from './components/GestureGuide';
import StatusBadge from './components/StatusBadge';
import { useGestureRecognition } from './hooks/useGestureRecognition';

export default function App() {
  const [mediapipeStatus, setMediapipeStatus] = useState({
    isLoaded: false,
    isDetecting: false,
    error: null,
    fps: 0,
  });

  const {
    currentGesture,
    volume,
    brightness,
    history,
    isPlaying,
    captureFlash,
    processLandmarks,
  } = useGestureRecognition();

  const handleLandmarks = useCallback((landmarks, handedness) => {
    processLandmarks(landmarks, handedness);
  }, [processLandmarks]);

  const handleStatusChange = useCallback((status) => {
    setMediapipeStatus(status);
  }, []);

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 frosted border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl">🤌</span>
            <div>
              <h1 className="font-display font-extrabold text-lg leading-none text-gradient">
                Gesture Controller
              </h1>
              <p className="text-xs font-mono text-gray-500">MediaPipe Hands · Real-time</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <StatusBadge
              isLoaded={mediapipeStatus.isLoaded}
              isDetecting={mediapipeStatus.isDetecting}
              error={mediapipeStatus.error}
            />
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 border border-white/10
                hover:bg-white/10 transition-all text-xs font-mono text-gray-400 hover:text-white"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z"/>
              </svg>
              GitHub
            </a>
            <div className="flex items-center gap-1 px-2 py-1 rounded bg-green-500/20 border border-green-500/30">
              <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
              <span className="text-green-400 text-xs font-mono">Live</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 pt-24 pb-16">
        <div className="flex flex-col lg:flex-row gap-5">
          {/* Left column - 60% */}
          <div className="flex flex-col gap-5 lg:w-3/5">
            <WebcamFeed
              onLandmarks={handleLandmarks}
              onStatusChange={handleStatusChange}
            />
            <GestureGuide />
          </div>

          {/* Right column - 40% */}
          <div className="flex flex-col gap-4 lg:w-2/5">
            <div className="flex items-center justify-between">
              <StatusBadge
                isLoaded={mediapipeStatus.isLoaded}
                isDetecting={mediapipeStatus.isDetecting}
                error={mediapipeStatus.error}
              />
              {mediapipeStatus.isDetecting && (
                <span className="text-xs font-mono text-gray-500">
                  {mediapipeStatus.fps} <span className="text-gray-600">fps</span>
                </span>
              )}
            </div>

            <GestureDisplay
              currentGesture={currentGesture}
              history={history}
              isPlaying={isPlaying}
              captureFlash={captureFlash}
            />

            <ControlPanel
              volume={volume}
              brightness={brightness}
              isPlaying={isPlaying}
            />
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="fixed bottom-0 left-0 right-0 z-40 frosted border-t border-white/5">
        <div className="max-w-7xl mx-auto px-4 py-2 flex items-center justify-between">
          <p className="text-xs font-mono text-gray-600">
            Powered by{' '}
            <span className="text-accent">MediaPipe Hands</span>
            {' '}·{' '}
            Built by <span className="text-white/50">Amine</span>
          </p>
          <div className="flex items-center gap-3">
            {mediapipeStatus.isDetecting && (
              <span className="text-xs font-mono text-gray-600">
                <span className="text-accent">{mediapipeStatus.fps}</span> fps
              </span>
            )}
            <span className="text-xs font-mono text-gray-700">v1.0.0</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
