import { useEffect, useRef, useState, useCallback } from 'react';

export function useMediaPipe(videoRef, canvasRef, onResults) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [isDetecting, setIsDetecting] = useState(false);
  const [error, setError] = useState(null);
  const [fps, setFps] = useState(0);
  const handsRef = useRef(null);
  const cameraRef = useRef(null);
  const fpsTimestamps = useRef([]);

  const drawLandmarks = useCallback((canvas, results) => {
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (!results.multiHandLandmarks || results.multiHandLandmarks.length === 0) return;

    const landmarks = results.multiHandLandmarks[0];

    // MediaPipe hand connections
    const connections = [
      [0, 1], [1, 2], [2, 3], [3, 4],       // thumb
      [0, 5], [5, 6], [6, 7], [7, 8],       // index
      [0, 9], [9, 10], [10, 11], [11, 12],  // middle
      [0, 13], [13, 14], [14, 15], [15, 16],// ring
      [0, 17], [17, 18], [18, 19], [19, 20],// pinky
      [5, 9], [9, 13], [13, 17]           // palm
    ];

    const w = canvas.width;
    const h = canvas.height;

    // Draw connections
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 2;
    connections.forEach(([a, b]) => {
      const la = landmarks[a];
      const lb = landmarks[b];
      ctx.beginPath();
      ctx.moveTo(la.x * w, la.y * h);
      ctx.lineTo(lb.x * w, lb.y * h);
      ctx.stroke();
    });

    const fingertips = [4, 8, 12, 16, 20];

    // Draw all landmark dots
    landmarks.forEach((lm, i) => {
      const x = lm.x * w;
      const y = lm.y * h;
      const isTip = fingertips.includes(i);

      if (isTip) {
        // White larger dot for fingertips
        ctx.beginPath();
        ctx.arc(x, y, 6, 0, 2 * Math.PI);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
        ctx.strokeStyle = '#2B97C7';
        ctx.lineWidth = 2;
        ctx.stroke();
      } else {
        // Accent color dot for knuckles
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, 2 * Math.PI);
        ctx.fillStyle = '#2B97C7';
        ctx.fill();
      }
    });

    // Bounding box (corner brackets style)
    const xs = landmarks.map(l => l.x * w);
    const ys = landmarks.map(l => l.y * h);
    const minX = Math.min(...xs) - 20;
    const maxX = Math.max(...xs) + 20;
    const minY = Math.min(...ys) - 20;
    const maxY = Math.max(...ys) + 20;
    const bracketSize = 20;

    ctx.strokeStyle = '#2B97C7';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([]);

    // Top-left
    ctx.beginPath(); ctx.moveTo(minX, minY + bracketSize); ctx.lineTo(minX, minY); ctx.lineTo(minX + bracketSize, minY); ctx.stroke();
    // Top-right
    ctx.beginPath(); ctx.moveTo(maxX - bracketSize, minY); ctx.lineTo(maxX, minY); ctx.lineTo(maxX, minY + bracketSize); ctx.stroke();
    // Bottom-left
    ctx.beginPath(); ctx.moveTo(minX, maxY - bracketSize); ctx.lineTo(minX, maxY); ctx.lineTo(minX + bracketSize, maxY); ctx.stroke();
    // Bottom-right
    ctx.beginPath(); ctx.moveTo(maxX - bracketSize, maxY); ctx.lineTo(maxX, maxY); ctx.lineTo(maxX, maxY - bracketSize); ctx.stroke();
  }, []);

  const initMediaPipe = useCallback(async () => {
    if (!window.Hands) {
      setError('MediaPipe Hands not loaded. Please refresh the page.');
      return;
    }

    try {
      const hands = new window.Hands({
        locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`
      });

      hands.setOptions({
        maxNumHands: 1,
        modelComplexity: 1,
        minDetectionConfidence: 0.7,
        minTrackingConfidence: 0.7,
      });

      hands.onResults((results) => {
        // FPS tracking
        const now = performance.now();
        fpsTimestamps.current.push(now);
        fpsTimestamps.current = fpsTimestamps.current.filter(t => now - t < 1000);
        setFps(fpsTimestamps.current.length);

        if (canvasRef.current) {
          drawLandmarks(canvasRef.current, results);
        }

        const landmarks = results.multiHandLandmarks?.[0] || null;
        const handedness = results.multiHandedness?.[0]?.label || null;
        onResults(landmarks, handedness);
      });

      await hands.initialize();
      handsRef.current = hands;
      setIsLoaded(true);
    } catch (err) {
      setError('Failed to initialize hand detection: ' + err.message);
    }
  }, [canvasRef, drawLandmarks, onResults]);

  const startCamera = useCallback(async () => {
    if (!videoRef.current || !handsRef.current) return;

    try {
      if (window.Camera) {
        const camera = new window.Camera(videoRef.current, {
          onFrame: async () => {
            if (handsRef.current && videoRef.current) {
              await handsRef.current.send({ image: videoRef.current });
            }
          },
          width: 640,
          height: 480,
        });
        await camera.start();
        cameraRef.current = camera;
        setIsDetecting(true);
        setError(null);
      } else {
        // Fallback: manual getUserMedia
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { width: 640, height: 480, facingMode: 'user' }
        });
        videoRef.current.srcObject = stream;
        await videoRef.current.play();

        const loop = async () => {
          if (handsRef.current && videoRef.current && isDetectingRef.current) {
            await handsRef.current.send({ image: videoRef.current });
            requestAnimationFrame(loop);
          }
        };
        isDetectingRef.current = true;
        requestAnimationFrame(loop);
        setIsDetecting(true);
        setError(null);
      }
    } catch (err) {
      if (err.name === 'NotAllowedError') {
        setError('Camera permission denied. Please allow camera access and try again.');
      } else {
        setError('Failed to access camera: ' + err.message);
      }
    }
  }, [videoRef]);

  const stopCamera = useCallback(() => {
    if (cameraRef.current) {
      cameraRef.current.stop();
      cameraRef.current = null;
    }
    if (videoRef.current?.srcObject) {
      videoRef.current.srcObject.getTracks().forEach(t => t.stop());
      videoRef.current.srcObject = null;
    }
    setIsDetecting(false);
    if (canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    }
  }, [videoRef, canvasRef]);

  useEffect(() => {
    initMediaPipe();
  }, [initMediaPipe]);

  return { isLoaded, isDetecting, error, fps, startCamera, stopCamera };
}
