export const GESTURES = [
  {
    id: 'OPEN_HAND',
    name: 'Open Hand',
    emoji: '✋',
    action: 'All Clear / Reset',
    color: '#2B97C7',
    description: 'All 5 fingers extended',
    landmarks_hint: 'All fingertips above their MCPs',
  },
  {
    id: 'FIST',
    name: 'Fist',
    emoji: '✊',
    action: 'Stop / Pause',
    color: '#E74C3C',
    description: 'All fingers folded inward',
    landmarks_hint: 'All fingertips below their MCPs',
  },
  {
    id: 'THUMBS_UP',
    name: 'Thumbs Up',
    emoji: '👍',
    action: 'Volume Up (+10%)',
    color: '#27AE60',
    description: 'Only thumb pointing upward',
    landmarks_hint: 'Thumb tip above thumb IP, others folded',
  },
  {
    id: 'THUMBS_DOWN',
    name: 'Thumbs Down',
    emoji: '👎',
    action: 'Volume Down (-10%)',
    color: '#E67E22',
    description: 'Only thumb pointing downward',
    landmarks_hint: 'Thumb tip below thumb IP, others folded',
  },
  {
    id: 'ONE_FINGER',
    name: 'One Finger',
    emoji: '☝️',
    action: 'Brightness Up (+10%)',
    color: '#FFD700',
    description: 'Only index finger extended',
    landmarks_hint: 'Index tip above MCP, others folded',
  },
  {
    id: 'PEACE',
    name: 'Peace',
    emoji: '✌️',
    action: 'Brightness Down (-10%)',
    color: '#9B59B6',
    description: 'Index and middle fingers extended',
    landmarks_hint: 'Index + middle tips above MCPs, others folded',
  },
  {
    id: 'CALL_ME',
    name: 'Call Me',
    emoji: '🤙',
    action: 'Play / Resume',
    color: '#1ABC9C',
    description: 'Thumb and pinky extended',
    landmarks_hint: 'Thumb + pinky extended, others folded',
  },
  {
    id: 'OK',
    name: 'OK',
    emoji: '👌',
    action: 'Screenshot / Capture',
    color: '#F39C12',
    description: 'Thumb + index circle, others extended',
    landmarks_hint: 'Thumb tip near index tip, middle/ring/pinky extended',
  },
];

/**
 * Determines if a non-thumb finger is extended based on tip vs MCP y-coordinate.
 * In MediaPipe, y=0 is top of image. So lower y = higher on screen.
 * Finger is extended if tip.y < mcp.y (tip is higher on screen).
 */
function isFingerExtended(landmarks, tipIdx, mcpIdx) {
  return landmarks[tipIdx].y < landmarks[mcpIdx].y;
}

/**
 * Check if thumb is extended upward (tip above IP joint in y)
 */
function isThumbUp(landmarks) {
  // Thumb tip (4) is above thumb IP (3)
  return landmarks[4].y < landmarks[3].y;
}

/**
 * Check if thumb is extended downward (tip below IP joint in y)
 */
function isThumbDown(landmarks) {
  return landmarks[4].y > landmarks[3].y + 0.05;
}

/**
 * Detect OK gesture: thumb tip close to index tip, other fingers extended
 */
function isOkGesture(landmarks) {
  const thumbTip = landmarks[4];
  const indexTip = landmarks[8];
  const dx = thumbTip.x - indexTip.x;
  const dy = thumbTip.y - indexTip.y;
  const dist = Math.sqrt(dx * dx + dy * dy);
  const circleFormed = dist < 0.08;
  const middleExt = isFingerExtended(landmarks, 12, 9);
  const ringExt = isFingerExtended(landmarks, 16, 13);
  const pinkyExt = isFingerExtended(landmarks, 20, 17);
  return circleFormed && middleExt && ringExt && pinkyExt;
}

/**
 * Main gesture detection function.
 * Takes 21 MediaPipe landmarks and returns matched GESTURE object or null.
 * Gestures are checked in priority order to avoid conflicts.
 */
export function detectGesture(landmarks) {
  if (!landmarks || landmarks.length < 21) return null;

  const indexExt = isFingerExtended(landmarks, 8, 5);
  const middleExt = isFingerExtended(landmarks, 12, 9);
  const ringExt = isFingerExtended(landmarks, 16, 13);
  const pinkyExt = isFingerExtended(landmarks, 20, 17);
  const thumbUp = isThumbUp(landmarks);
  const thumbDown = isThumbDown(landmarks);

  // OK gesture (check before others due to thumb+index circle)
  if (isOkGesture(landmarks)) {
    return GESTURES.find(g => g.id === 'OK');
  }

  // Open hand: all fingers extended
  if (indexExt && middleExt && ringExt && pinkyExt && thumbUp) {
    return GESTURES.find(g => g.id === 'OPEN_HAND');
  }

  // Fist: all fingers folded, thumb not extended up
  if (!indexExt && !middleExt && !ringExt && !pinkyExt && !thumbUp) {
    return GESTURES.find(g => g.id === 'FIST');
  }

  // Thumbs up: only thumb up, all others folded
  if (thumbUp && !indexExt && !middleExt && !ringExt && !pinkyExt) {
    return GESTURES.find(g => g.id === 'THUMBS_UP');
  }

  // Thumbs down: thumb pointing down, others folded
  if (thumbDown && !indexExt && !middleExt && !ringExt && !pinkyExt) {
    return GESTURES.find(g => g.id === 'THUMBS_DOWN');
  }

  // Peace: index + middle, no ring, no pinky
  if (indexExt && middleExt && !ringExt && !pinkyExt) {
    return GESTURES.find(g => g.id === 'PEACE');
  }

  // One finger: only index
  if (indexExt && !middleExt && !ringExt && !pinkyExt) {
    return GESTURES.find(g => g.id === 'ONE_FINGER');
  }

  // Call me: thumb + pinky, middle and ring folded
  if (thumbUp && !indexExt && !middleExt && !ringExt && pinkyExt) {
    return GESTURES.find(g => g.id === 'CALL_ME');
  }

  return null;
}
