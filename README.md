# 🤌 Real-Time Hand Gesture Controller

![Tech Stack](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react)
![Vite](https://img.shields.io/badge/Vite-5-646CFF?style=flat-square&logo=vite)
![MediaPipe](https://img.shields.io/badge/MediaPipe-Hands-FF6F00?style=flat-square)
![Tailwind](https://img.shields.io/badge/Tailwind-3-38B2AC?style=flat-square&logo=tailwindcss)

A real-time hand gesture controller that runs entirely in the browser. Uses your webcam to detect hand landmarks via MediaPipe and maps gestures to visual actions like volume/brightness control.

> 🎥 Demo GIF placeholder — record with OBS/Loom and add here

---

## ✨ Features

- **8 gesture types** recognized in real-time
- **Volume & Brightness** simulation with animated controls
- **Gesture stabilization** — 3-frame confirmation to prevent flickering
- **History tracking** of last 5 gestures
- **Play/Pause** toggle via Call Me gesture
- **Capture flash** effect on OK gesture
- Runs **100% client-side** — no backend needed

---

## 🚀 Getting Started

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:3000 and allow camera access.

---

## 👋 Gesture Reference

| Emoji | Gesture | Action | Color |
|-------|---------|--------|-------|
| ✋ | Open Hand | Reset (Vol 50%, Bright 50%) | Blue |
| ✊ | Fist | Stop / Pause | Red |
| 👍 | Thumbs Up | Volume +10% | Green |
| 👎 | Thumbs Down | Volume -10% | Orange |
| ☝️ | One Finger | Brightness +10% | Gold |
| ✌️ | Peace | Brightness -10% | Purple |
| 🤙 | Call Me | Toggle Play/Pause | Teal |
| 👌 | OK | Screenshot Flash | Amber |

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Hand Detection | MediaPipe Hands (JS CDN) |
| Frontend | React 18 + Vite 5 |
| Styling | Tailwind CSS 3 |
| Animation | Framer Motion |
| Fonts | Syne + Space Mono |

---

## 📁 Project Structure

```
frontend/
├── src/
│   ├── components/
│   │   ├── WebcamFeed.jsx        ← webcam + canvas overlay
│   │   ├── GestureDisplay.jsx    ← gesture + action display
│   │   ├── ControlPanel.jsx      ← volume/brightness controls
│   │   ├── GestureGuide.jsx      ← collapsible reference card
│   │   └── StatusBadge.jsx       ← status indicator
│   ├── hooks/
│   │   ├── useMediaPipe.js       ← MediaPipe initialization
│   │   └── useGestureRecognition.js ← gesture state + logic
│   ├── utils/
│   │   └── gestures.js           ← gesture definitions + detection
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── index.html                    ← MediaPipe CDN scripts
└── vite.config.js
```

---

## 📸 How It Works

1. MediaPipe Hands detects 21 hand landmarks per frame
2. Custom `detectGesture()` function classifies finger extension patterns
3. Gesture stabilization requires 3 consecutive matching frames
4. Confirmed gestures trigger state updates (volume, brightness, etc.)
5. Framer Motion animates all UI transitions smoothly

---

Built with ❤️ by Amine
