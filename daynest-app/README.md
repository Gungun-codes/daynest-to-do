# 🐾 Daynest — Your Cozy Daily Companion

A warm, cozy todo + habit tracker app with a live cat whose health depends on your task completion!

---

## ✨ Features

- 📋 **Task Management** — Add tasks with emoji, color, tags, subtasks & notes
- 🔥 **Habit Tracker** — Daily repeating habits with streak tracking
- 📅 **Week Day Strip** — Click any day to view/plan tasks for that day
- 🐾 **Live Cat** — Cat health = your daily completion %. Dies if you slack!
- 🎯 **Focus Mode** — Pomodoro timer (5/10/15/25 min) with cat cheerleader
- 📊 **Stats Graphs** — Habit Tracker & Task Tracker line graphs (1W/1M/3M/1Y)
- 📅 **Calendar** — Monthly view with completion dots, reminders & mood history
- 🌤️ **Daily Mood Check-in** — Log how you feel each day
- 🛍️ **Cat Shop** — Earn coins by completing tasks, buy accessories for your cat
- 🏆 **Achievements** — Unlock badges as you build habits
- 🎊 **Confetti** — Celebrate 100% daily completion!
- 💾 **Auto-saves** — All data persists in localStorage

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- npm or yarn

### Install & Run

```bash
# 1. Go into the project folder
cd daynest-app

# 2. Install dependencies
npm install

# 3. Start the dev server
npm run dev

# 4. Open in browser
# http://localhost:3000
```

### Build for Production

```bash
npm run build
npm start
```

---

## 📁 Project Structure

```
daynest-app/
├── pages/
│   ├── _app.js          # App wrapper (fonts, head, global CSS)
│   └── index.js         # Main app page (all screens & logic)
├── components/
│   ├── CatSVG.jsx        # Animated cat SVG (health states)
│   ├── HealthBar.jsx     # Cat health progress bar
│   ├── Confetti.jsx      # Celebration confetti animation
│   ├── LineGraph.jsx     # SVG line graph for stats
│   ├── MiniCalendar.jsx  # Monthly calendar grid
│   ├── WeekStrip.jsx     # 7-day horizontal day selector
│   ├── TaskCard.jsx      # Individual task card with subtasks
│   ├── TaskForm.jsx      # Add/Edit task modal
│   └── FocusScreen.jsx   # Pomodoro focus timer
├── hooks/
│   └── useLocalStorage.js  # Persistent state hook
├── lib/
│   └── constants.js     # All constants + helper functions
├── styles/
│   └── globals.css      # Global styles & animations
├── next.config.js
└── package.json
```

---

## 🐾 How the Cat Works

| Health % | Cat State    | Trigger                        |
|----------|-------------|-------------------------------|
| 100%     | 😸 Bouncing  | All tasks done                |
| 70–99%   | 😺 Happy     | Most tasks done               |
| 40–69%   | 😿 Tired     | Some tasks done (ZZZ shown)   |
| 15–39%   | 🤒 Sick      | Few tasks done                |
| 1–14%    | 🤒 Critical  | Barely any done               |
| 0%       | 💀 Dead      | No tasks done at all          |

Health resets opportunity each new day. Complete tasks to keep your cat alive!

---

## 🪙 Coin System

- Earn **5 coins** per task completed
- Spend coins in the **Cat Shop** on accessories:
  - 🎀 Red Bow — 30 coins
  - 🎉 Party Hat — 40 coins
  - 🕶️ Cool Glasses — 50 coins
  - 🧣 Cozy Scarf — 60 coins
  - 👑 Gold Crown — 80 coins
  - 🌸 Flower — 25 coins

---

## 🔔 Notifications

The app uses the **Web Notifications API**. On first launch you'll be asked for permission. Notifications fire for:
- Cat health critical / dead
- Purrfect day (100% completion)
- Focus session complete

---

## 🛠️ Tech Stack

- **Next.js 14** (Pages Router)
- **React 18**
- **Pure CSS** (no UI library)
- **localStorage** for persistence
- **SVG** for graphs and cat illustrations
- **Google Fonts** — Fredoka One + Nunito

---

## 📱 Mobile Optimized

- Max width 430px (mobile-first layout)
- Touch-friendly tap targets
- Bottom navigation bar
- No horizontal scroll
