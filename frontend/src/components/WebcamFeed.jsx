import React, { useRef, useEffect } from 'react';
import { useMediaPipe } from '../hooks/useMediaPipe';

export default function WebcamFeed({ onLandmarks, onStatusChange }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const landmarksRef = useRef(null);

  const handleResults = (landmarks, handedness) => {
    landmarksRef.current = landmarks;
    onLandmarks(landmarks, handedness);
  };

  const { isLoaded, isDetecting, error, fps, startCamera, stopCamera } = useMediaPipe(
    videoRef,
    canvasRef,
    handleResults
  );

  useEffect(() => {
    onStatusChange?.({ isLoaded, isDetecting, error, fps });
  }, [isLoaded, isDetecting, error, fps]);

  const handleResize = () => {
    if (!containerRef.current || !canvasRef.current || !videoRef.current) return;
    const { offsetWidth, offsetHeight } = containerRef.current;
    canvasRef.current.width = offsetWidth;
    canvasRef.current.height = offsetHeight;
  };

  useEffect(() => {
    handleResize();
    const ro = new ResizeObserver(handleResize);
    if (containerRef.current) ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, []);

  const handDetected = !!landmarksRef.current;

  return (
    <div className="flex flex-col gap-3">
      <div
        ref={containerRef}
        className="relative w-full rounded-2xl overflow-hidden bg-black"
        style={{ aspectRatio: '4/3' }}
      >
        {/* Video */}
        <video
          ref={videoRef}
          className="absolute inset-0 w-full h-full object-cover"
          autoPlay
          playsInline
          muted
        />

        {/* Canvas overlay */}
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full"
        />

        {/* Loading overlay */}
        {!isLoaded && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 z-10">
            <div className="flex flex-col items-center gap-4">
              <div className="relative w-16 h-16">
                <div className="absolute inset-0 rounded-full border-2 border-accent/20" />
                <div className="absolute inset-0 rounded-full border-t-2 border-accent animate-spin" />
                <div className="absolute inset-0 flex items-center justify-center text-2xl">🤌</div>
              </div>
              <div className="text-center">
                <p className="text-white font-display font-semibold">Loading hand detection model</p>
                <p className="text-gray-400 text-sm mt-1 font-mono">Initializing MediaPipe...</p>
              </div>
            </div>
          </div>
        )}

        {/* Error overlay */}
        {error && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/90 z-10 p-6">
            <div className="text-center max-w-sm">
              <div className="text-4xl mb-3">📷</div>
              <p className="text-red-400 font-display font-semibold mb-2">Camera Access Required</p>
              <p className="text-gray-400 text-sm mb-4 font-mono leading-relaxed">{error}</p>
              <button
                onClick={() => window.location.reload()}
                className="px-4 py-2 rounded-lg bg-accent/20 border border-accent/40 text-accent text-sm font-mono hover:bg-accent/30 transition-all"
              >
                Retry
              </button>
            </div>
          </div>
        )}

        {/* Not started overlay */}
        {isLoaded && !isDetecting && !error && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/70 z-10">
            <div className="text-center">
              <div className="text-5xl mb-3">🎥</div>
              <p className="text-white font-display font-semibold">Ready to detect</p>
              <p className="text-gray-400 text-sm mt-1 font-mono">Click Start to begin</p>
            </div>
          </div>
        )}

        {/* Hand detection status badge - top left */}
        {isDetecting && (
          <div className="absolute top-3 left-3 z-20">
            {landmarksRef.current ? (
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-green-500/20 backdrop-blur border border-green-500/30">
                <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
                <span className="text-green-400 text-xs font-mono">Hand Detected ✓</span>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-red-500/10 backdrop-blur border border-red-500/20">
                <span className="w-1.5 h-1.5 rounded-full bg-red-400" />
                <span className="text-red-400 text-xs font-mono">No Hand</span>
              </div>
            )}
          </div>
        )}

        {/* FPS counter - top right */}
        {isDetecting && (
          <div className="absolute top-3 right-3 z-20">
            <div className="px-2 py-1 rounded bg-black/50 backdrop-blur border border-white/10">
              <span className="text-xs font-mono text-gray-400">{fps} <span className="text-white/40">fps</span></span>
            </div>
          </div>
        )}

        {/* Scan line effect when detecting */}
        {isDetecting && (
          <div
            className="absolute left-0 right-0 h-px z-10 pointer-events-none opacity-20"
            style={{
              background: 'linear-gradient(90deg, transparent, #2B97C7, transparent)',
              animation: 'scan-line 3s linear infinite',
            }}
          />
        )}
      </div>

      {/* Controls */}
      <div className="flex gap-2">
        {!isDetecting ? (
          <button
            onClick={startCamera}
            disabled={!isLoaded || !!error}
            className="flex-1 py-3 rounded-xl font-display font-semibold text-sm tracking-wide transition-all
              bg-accent/20 border border-accent/40 text-accent hover:bg-accent/30 hover:border-accent/60
              disabled:opacity-40 disabled:cursor-not-allowed glow-accent"
          >
            ▶ Start Detection
          </button>
        ) : (
          <button
            onClick={stopCamera}
            className="flex-1 py-3 rounded-xl font-display font-semibold text-sm tracking-wide transition-all
              bg-red-500/20 border border-red-500/40 text-red-400 hover:bg-red-500/30"
          >
            ■ Stop Detection
          </button>
        )}
      </div>
    </div>
  );
}
