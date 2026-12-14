# BOOMERANG – The Energy Paradox

*"Can you undo what physics has already done?"*

An interactive physics game about energy conversions and the limits of reversibility.
Built with React, Vite, TypeScript, Tailwind CSS, Framer Motion, Lucide and Recharts. It runs entirely locally: no APIs, and progress is saved in LocalStorage.

## Run

```
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
```

## Structure

```
src/
  types.ts                 Types for experiments, devices, energy, progress, quizzes
  data/experiments.ts      Centralised level config (add a level here)
  data/devices.ts          Device library and conversion rules (fractions sum to 1)
  data/energyForms.ts      Colours and labels per energy form
  data/achievements.ts     Achievements and the rules that unlock them
  data/archive.ts          Energy Archive cards
  data/wattsonLines.ts     WATTSON's rule-based lines
  lib/energyEngine.ts      Pure energy calculations (conservation is guaranteed)
  lib/storage.ts           LocalStorage persistence
  lib/sound.ts             Web Audio sound effects (toggle in navbar)
  lib/router.ts            Hash router (survives a page refresh)
  context/GameContext.tsx  Progress, points, achievements, toasts, WATTSON state
  components/              Navbar, EnergyFlowDiagram, UndoMeter, WattsonAssistant,
                           KnowledgeQuiz, AchievementPanel, DeviceSelector/ChainBuilder, ...
  pages/                   LandingPage, PlayerSetup, GameDashboard, HowToPlay,
                           ExperimentScreen, EnergyArchive, FinalResults, JudgeDemoMode
```

## Judge demo (about 3 minutes)

Open **Judge Demo** in the navbar (`#/demo/1`). All levels are unlocked and no points are awarded.
1. Level 1: click **Select correct device**, then **RUN**. Watch 100 J become 80 J of light and 20 J of heat.
2. Use the level tabs to jump to Levels 2–4 and show the different efficiencies.
3. Click **FINAL CHALLENGE**. Build a chain, drag the cold-reservoir slider and show that the result is always *PERFECT RETURN: NOT ACHIEVED*.

All energy values are illustrative simulation values, not specifications of real devices.
