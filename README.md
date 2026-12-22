# ADDA — A Digital Common Room

**Live:** [https://mikhael-belikov.github.io/campus-meta-safe-space/](https://mikhael-belikov.github.io/campus-meta-safe-space/)

A gamified campus digital common room platform for the **École Intuit Lab Delhi / JSID UCD/UX** final project. Create, connect, play & belong.

## Quick Start for Evaluators

1. Open the live URL above
2. Click **Demo Student** or **Demo Teacher** for instant login
3. Customize your blob avatar in the Avatar Studio, or skip to Home
4. Click the **HUB** button to enter the 3D Art Nouveau Lounge
5. Open the **Task Table** drawer, post an entry, vote, then click **Quick Preview** to watch the winner reveal animation

## Run Locally

```bash
npm install
npm run dev
```

Then open [http://localhost:5173](http://localhost:5173)

## Features

- **Login/Signup** — `@js-instituteofdesign.com` email validation with demo fill buttons
- **Animated Splash** — Cobalt → Periwinkle → Sage color morph with click-to-skip
- **Avatar Studio** — 667-vertex sculptable blob with 5 shape presets, 6 sculpt brushes, colors, finishes, eye styles, accessories, and one-click randomizer
- **Customizable Home** — 10 social widgets, theme presets, font switcher, custom buttons, background upload, per-user localStorage persistence
- **3D Art Nouveau Hub** — Procedural rotunda lounge with stained glass windows, curved sofas, coffee table, CCTV camera, pendant lights, and indoor plants
- **Daily Task System** — Roll-number-based task rotation (Art/Doodle/Quote/Photography/Poster/Story of the Day) with blind voting and anonymous mode
- **Winner/Loser Reveal** — Winner sleeps on intact sofa with crown + zzz; losers faint and seep into torn sofa one-by-one with CCTV laser beam
- **10 Social Widgets** — Random Charcha, Mystery Box, This or That, Creative Challenges, Art of the Day, Random Creative Pairing, Cohort Bingo, Events & Meetups, People Discovery, Creative Showcase & Memory Look Back

## Architecture

```
src/
  store/           Zustand stores (auth, avatar, layout, task, social, app)
  avatar/          BlobMesh, BlobCharacter, presets, sculpting, randomizer
  scene/           Procedural CanvasTexture generators, Art Nouveau Room
  components/
    screens/       Login, Splash, AvatarStudio, Home, Hub
    social/        All 10 prototype social feature widgets
  data/            Mock JSID cohort data (18 students + teachers)
  types/           Shared TypeScript interfaces
```

## Course Module Slots

| Module | Course | Status |
|--------|--------|--------|
| `game-art/` | GAD | Active (Avatar Studio) |
| `dpd-viscom/` | DPD/VC | Active (Home Customizer) |
| `interior-design/` | INT | Active (3D Lounge + Mood Switcher) |
| `animation-motion/` | Animation | Stub (custom emotes hook) |
| `advertising/` | Advertising | Stub (campus posters hook) |

## Tech Stack

- React 19 + TypeScript + Vite
- Three.js + React Three Fiber v9 + Drei
- Zustand with localStorage persistence
- Tailwind CSS v4
- GitHub Pages via GitHub Actions
