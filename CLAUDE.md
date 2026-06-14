# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project overview

A browser-based turn-based nation/territory simulator built with **React 19 + TypeScript + Vite 7 + Tailwind CSS 3 + shadcn/ui**. The player creates a nation on a 20×20 procedurally generated grid, then builds cities, recruits armies, expands territory, fights AI nations, and manages diplomacy across turns. All game state lives in `useGameState` and is auto-saved to `localStorage`.

## Common commands

- `npm run dev` — start the Vite dev server on port 3000.
- `npm run build` — type-check with TypeScript and build for production (outputs to `dist/`).
- `npm run lint` — run ESLint over the entire project.
- `npm run preview` — preview the production build locally.

There are currently no tests in this project.

## Architecture

### Tech stack and conventions

- **Build tool**: Vite with `@vitejs/plugin-react` and a custom `kimi-plugin-inspect-react` plugin.
- **Routing**: `react-router` is installed and wraps the app in `BrowserRouter`, but the game currently lives in a single `App.tsx` route.
- **Styling**: Tailwind CSS v3 with a shadcn/ui `new-york` style theme. Custom game UI styles live in `src/index.css` and `src/App.css`.
- **Path alias**: `@/` resolves to `./src/` in both Vite and TypeScript.
- **UI components**: shadcn/ui primitives are installed under `src/components/ui/`. The project also uses Radix UI primitives, `lucide-react` icons, and utility components such as `sonner`, `vaul`, `cmdk`, and `recharts`.

### Game state

`src/hooks/useGameState.ts` is the single source of truth. It returns:

- `player`, `aiNations`, `grid`, `turn`, `gameStatus`, `events`, `processingTurn`
- Actions: `startGame`, `loadSavedGame`, `buildCity`, `recruitArmy`, `buyTerritory`, `attackCell`, `handleDiplomacyAction`, `handleCheat`, `endTurn`
- Selection/modal setters: `setSelectedCell`, `setShowDiplomacy`, `setShowCheats`

Key implementation details:

- The map is a fixed `GRID_SIZE = 20` 2D array of `Cell` objects (`src/types/game.ts`).
- Terrain types are `plains`, `mountain`, `water`, `forest`, each with a weighted spawn chance.
- Nations are initialized at fixed corners/center positions; each gets a starting capital city and territory block.
- Combat resolution uses attacker/defender power ratios plus terrain defense bonuses in `resolveCombat`.
- AI turns run synchronously inside `endTurn` after a short `setTimeout` to allow the UI transition animation to play.
- Auto-save writes to `localStorage` key `nation_simulator_save` whenever game state changes; `loadSavedGame` restores it.
- `isOwnerEmpty` treats `'revealed'` (from the cheat menu's map reveal) as visually neutral/empty.

### UI layout

`src/App.tsx` branches the layout by viewport width:

- **Desktop (`!isMobile`)**: fixed top `ResourceBar`, left `ControlPanel`, center `GameCanvas`, right `EventLog`.
- **Mobile (`isMobile`)**: switches to `MobileLayout`, which uses bottom sheets and a simplified control flow.

Shared overlays: `StartModal`, `DiplomacyModal`, `CheatMenu`, `TurnTransition`, and `AmbientFogParticles` background effect.

### Project layout

- `src/types/game.ts` — core TypeScript types, AI nation configs, terrain weights, and game economy constants.
- `src/hooks/useGameState.ts` — game logic, state, AI, and persistence.
- `src/components/` — React components for the game UI.
- `src/utils/storage.ts` — `localStorage` save/load serialization; converts `Set` and `Map` to arrays for JSON.
- `src/utils/colors.ts` — color helpers for nations, relations, terrain, and happiness.
- `src/lib/utils.ts` — `cn()` Tailwind class merger.
- `src/pages/Home.tsx` — currently an unused Vite starter page; the active entry point is `App.tsx`.

## Working in this codebase

- When adding new UI, prefer the existing shadcn/ui primitives and the `cn()` helper.
- Game balance constants (city/army/territory costs, income, spawn weights) are in `src/types/game.ts`.
- New player actions should be added to `useGameState` and then wired through `App.tsx` (and `MobileLayout` if relevant).
- The game uses Chinese UI copy; event messages are generated with `zh-CN` locale formatting.
