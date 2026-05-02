import { useState, useRef, useCallback, useEffect } from 'react';
import { detectGesture } from '../utils/gestures';

const STABILIZATION_FRAMES = 3;
const HISTORY_LIMIT = 5;

export function useGestureRecognition() {
  const [currentGesture, setCurrentGesture] = useState(null);
  const [volume, setVolume] = useState(50);
  const [brightness, setBrightness] = useState(50);
  const [history, setHistory] = useState([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [captureFlash, setCaptureFlash] = useState(false);
  const [landmarks, setLandmarks] = useState(null);
  const [handedness, setHandedness] = useState(null);

  const pendingGesture = useRef(null);
  const pendingCount = useRef(0);
  const lastConfirmedId = useRef(null);
  const actedGestureId = useRef(null);

  const triggerCapture = useCallback(() => {
    setCaptureFlash(true);
    setTimeout(() => setCaptureFlash(false), 600);
  }, []);

  const applyGestureAction = useCallback((gesture) => {
    if (!gesture) return;
    // Only act once per confirmed gesture (don't repeat while holding)
    if (actedGestureId.current === gesture.id) return;
    actedGestureId.current = gesture.id;

    switch (gesture.id) {
      case 'THUMBS_UP':
        setVolume(v => Math.min(100, v + 10));
        break;
      case 'THUMBS_DOWN':
        setVolume(v => Math.max(0, v - 10));
        break;
      case 'ONE_FINGER':
        setBrightness(b => Math.min(100, b + 10));
        break;
      case 'PEACE':
        setBrightness(b => Math.max(0, b - 10));
        break;
      case 'OPEN_HAND':
        setVolume(50);
        setBrightness(50);
        break;
      case 'CALL_ME':
        setIsPlaying(p => !p);
        break;
      case 'OK':
        triggerCapture();
        break;
      default:
        break;
    }
  }, [triggerCapture]);

  const processLandmarks = useCallback((newLandmarks, newHandedness) => {
    setLandmarks(newLandmarks);
    setHandedness(newHandedness);

    if (!newLandmarks) {
      pendingGesture.current = null;
      pendingCount.current = 0;
      setCurrentGesture(null);
      actedGestureId.current = null;
      return;
    }

    const detected = detectGesture(newLandmarks);
    const detectedId = detected?.id || null;

    if (detectedId === pendingGesture.current) {
      pendingCount.current += 1;
    } else {
      pendingGesture.current = detectedId;
      pendingCount.current = 1;
    }

    if (pendingCount.current >= STABILIZATION_FRAMES) {
      if (detectedId !== lastConfirmedId.current) {
        lastConfirmedId.current = detectedId;
        actedGestureId.current = null;
        setCurrentGesture(detected);

        if (detected) {
          setHistory(h => {
            const updated = [detected, ...h].slice(0, HISTORY_LIMIT);
            return updated;
          });
          applyGestureAction(detected);
        }
      } else if (detected) {
        applyGestureAction(detected);
      }
    }
  }, [applyGestureAction]);

  return {
    currentGesture,
    volume,
    brightness,
    history,
    isPlaying,
    captureFlash,
    landmarks,
    handedness,
    processLandmarks,
  };
}
