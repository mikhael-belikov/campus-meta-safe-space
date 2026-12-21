# Campus Meta Safe Space

A gamified campus meta-safe-space platform — UCD/UX final project featuring real-time 3D scene rendering, procedural blob character customization, task/streak leaderboards, and per-user UI/theme customization.

## Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend Core | React 19 + TypeScript + Vite |
| 3D Rendering | Three.js + React Three Fiber + Drei |
| State Management | Zustand (with localStorage persist) |
| Styling | Tailwind CSS + CSS Custom Properties |
| Icons | Lucide React |
| Backend (Stubbed) | Service layer ready for Supabase |

## Architecture

```
src/
├── avatar/              # Blob character system
│   ├── BlobMesh.tsx       # Subdivided icosphere with vertex displacement
│   ├── BlobEyes.tsx       # Eye/pupil rendering
│   ├── BlobCharacter.tsx  # Composed character group
│   ├── SculptToolbar.tsx  # Sculpt tools UI (Inflate, Pinch, Smooth, Flatten, Reset)
│   └── randomize.ts       # Seeded random avatar generator
│
├── scene/               # 3D campus lounge environment
│   ├── CampusScene.tsx    # Main R3F Canvas + zone composition
│   ├── SofaA.tsx          # Winner's Lounge (1st place)
│   ├── WaterZone.tsx      # Deep Water / Flush Zone (animated shader)
│   ├── PuffChairs.tsx     # Runner-up seats
│   ├── Floor.tsx          # Ground plane
│   └── Lighting.tsx       # Ambient, directional, point & spot lights
│
├── tasks/               # Hero Objective Engine
│   ├── TaskPanel.tsx      # Task list with deadlines, streaks, completion
│   └── LeaderboardPanel.tsx # Live leaderboard with zone assignments
│
├── components/hud/      # Customizable home overlay
│   ├── HudOverlay.tsx     # Widget container driven by layout JSON
│   └── ThemeCustomizer.tsx # Color picker, widget toggles, custom buttons
│
├── modules/             # Course-inclusive modular slots
│   ├── registry.ts        # Module manifest registry
│   ├── game-art/          # Blob sculpting studio (active)
│   ├── dpd-viscom/        # Layout builder & theme customizer (active)
│   ├── interior-design/   # Room/prop placement (stub)
│   ├── animation-motion/  # Blob animations (stub)
│   └── advertising/       # Campus boards & social widgets (stub)
│
├── stores/              # Zustand state (persisted to localStorage)
│   ├── avatarStore.ts     # Avatar state, sculpt tools, colors
│   ├── taskStore.ts       # Tasks, score, streak, leaderboard
│   └── layoutStore.ts     # Widget visibility, theme, custom buttons
│
├── services/
│   └── api.ts             # Stubbed Supabase service layer
│
├── workers/
│   └── sculptWorker.ts    # Off-thread geometry kernel (WASM boundary ready)
│
└── types/
    └── index.ts           # Shared TypeScript interfaces
```

## Zone System

Players are automatically assigned to zones based on leaderboard rank:

| Zone | Rank | 3D Location |
|------|------|-------------|
| **Sofa A** (Winner's Lounge) | #1 | Elevated sofa with gold crown |
| **Puff Chairs** (Runners-Up) | #2–#3 | Bean-bag style seating |
| **Sofa B** (Deep Water) | #4+ | Submerged/flooded water zone |

## Blob Avatar

- **Sculpting**: Click on the blob to inflate, pinch, smooth, or flatten vertices in real-time
- **Randomize**: One-click deterministic generation from a seed (body shape, colors, accessories)
- **Colors**: Body color and eye color pickers
- **Export**: Avatar state serializes as lightweight JSON (seed + displacements + colors + accessories)

## HUD Customization

- Toggle widgets on/off (Leaderboard, Tasks, Avatar, Deadlines)
- Change all theme colors (background, surface, primary, secondary, accent, text)
- Add/remove custom buttons
- All preferences persist locally via Zustand + localStorage

## Adding a New Module

1. Create a folder under `src/modules/<module-id>/`
2. Add an entry to `MODULE_REGISTRY` in `src/modules/registry.ts`
3. Export your main component from the module's `index.ts`
4. Wire it into the HUD or scene as needed

## WASM Sculpting Kernel (Future)

A `sculptWorker.ts` provides the off-main-thread geometry integration boundary. For heavier sculpting (marching cubes, real-time carving), replace it with a Rust WASM module:

```
crates/
└── blob-sculpt/     # Rust crate via wasm-pack (optional)
    ├── Cargo.toml
    └── src/lib.rs
```

## Backend Integration (Future)

The `src/services/api.ts` service layer is structured for Supabase:
- **Auth**: Sign in/up/out
- **Tasks**: List and complete
- **Leaderboard**: Fetch rankings
- **Avatar**: Save/load JSON blobs

## Scripts

```bash
npm run dev       # Start dev server
npm run build     # Production build
npm run preview   # Preview production build
npm run typecheck # Run TypeScript type checking
npm run lint      # Run OxLint
```

## License

MIT
