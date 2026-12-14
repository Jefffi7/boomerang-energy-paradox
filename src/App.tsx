import { AnimatePresence, motion } from 'framer-motion';
import { useEffect } from 'react';
import { JungleBackdrop } from './components/JungleBackdrop';
import { Navbar } from './components/Navbar';
import { PlayShapes } from './components/PlayShapes';
import { ParticleField } from './components/ParticleField';
import { Toasts } from './components/Toasts';
import { useGame } from './context/GameContext';
import { routeKey, useRoute, type Route } from './lib/router';
import { EnergyArchive } from './pages/EnergyArchive';
import { ExperimentScreen } from './pages/ExperimentScreen';
import { QuestPlay } from './pages/QuestPlay';
import { FinalResults } from './pages/FinalResults';
import { GameDashboard } from './pages/GameDashboard';
import { HowToPlay } from './pages/HowToPlay';
import { JudgeDemoMode } from './pages/JudgeDemoMode';
import { LandingPage } from './pages/LandingPage';
import { PlayerSetup } from './pages/PlayerSetup';

const NEEDS_PLAYER: Route['name'][] = ['dashboard', 'lab', 'science', 'results'];

export default function App() {
  const route = useRoute();
  const { progress } = useGame();
  const blocked = NEEDS_PLAYER.includes(route.name) && !progress.player;

  useEffect(() => {
    const titles: Partial<Record<Route['name'], string>> = {
      dashboard: 'Energy Lab',
      how: 'How to Play',
      archive: 'Energy Archive',
      results: 'Lab Report',
      lab: 'Quest',
      science: 'Science Lab',
      demo: 'Judge Demo',
      setup: 'Player Setup',
    };
    const t = titles[route.name];
    document.title = t ? `${t} · BOOMERANG – The Energy Paradox` : 'BOOMERANG – The Energy Paradox';
  }, [route.name]);

  let page;
  if (blocked) page = <PlayerSetup />;
  else
    switch (route.name) {
      case 'setup':
        page = <PlayerSetup />;
        break;
      case 'dashboard':
        page = <GameDashboard />;
        break;
      case 'how':
        page = <HowToPlay />;
        break;
      case 'archive':
        page = <EnergyArchive />;
        break;
      case 'results':
        page = <FinalResults />;
        break;
      case 'lab':
        page = <QuestPlay key={route.id} levelId={Math.min(Math.max(route.id, 1), 5)} />;
        break;
      case 'science':
        page = <ExperimentScreen key={route.id} levelId={Math.min(Math.max(route.id, 1), 5)} />;
        break;
      case 'demo':
        page = <JudgeDemoMode levelId={route.id} />;
        break;
      default:
        page = <LandingPage />;
    }

  return (
    <div className="relative min-h-screen">
      <JungleBackdrop />
      <PlayShapes />
      <ParticleField density={route.name === 'landing' ? 1 : 0.5} />
      <Navbar route={route} />
      <AnimatePresence mode="wait">
        <motion.main
          key={blocked ? 'setup' : route.name === 'demo' ? 'demo' : routeKey(route)}
          initial={{ opacity: 0, y: 14, filter: 'blur(4px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          exit={{ opacity: 0, y: -10, filter: 'blur(4px)' }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
        >
          {page}
        </motion.main>
      </AnimatePresence>
      <footer className="relative border-t border-white/5 bg-black/30 py-6 text-center text-xs text-slate-400">
        BOOMERANG – The Energy Paradox · An educational physics game · All energy values are illustrative simulations.
      </footer>
      <Toasts />
    </div>
  );
}
