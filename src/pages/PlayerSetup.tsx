import { Play, RotateCcw, UserPlus } from 'lucide-react';
import { useState } from 'react';
import { WattsonAssistant } from '../components/WattsonAssistant';
import { Button, HexTile, Modal, Panel, SectionTitle } from '../components/ui';
import { useGame } from '../context/GameContext';
import { TOTAL_LEVELS } from '../data/experiments';
import { WATTSON } from '../data/wattsonLines';
import { navigate } from '../lib/router';

const FUN_NAMES = ['Dr. Joule', 'Captain Watt', 'Professor Spark', 'Agent Kelvin', 'Ms. Newton', 'Volt Kid', 'Doc Entropy'];

const AVATARS = ['🧑‍🔬', '👩‍🔬', '👨‍🔬', '🤖', '🦊', '🐱', '🦉', '🚀', '⚡', '🔭', '🧪', '🧠'];

export function PlayerSetup() {
  const { progress, startNewGame, say } = useGame();
  const [name, setName] = useState(progress.player?.name ?? '');
  const [funName] = useState(() => FUN_NAMES[Math.floor(Math.random() * FUN_NAMES.length)]);
  const [avatar, setAvatar] = useState(progress.player?.avatar ?? AVATARS[0]);
  const [confirm, setConfirm] = useState(false);
  const trimmed = name.trim();
  const finalName = trimmed || funName;
  const valid = trimmed.length === 0 || (trimmed.length >= 2 && trimmed.length <= 20);
  const hasSave = !!progress.player;

  const begin = () => {
    startNewGame({ name: finalName, avatar });
    say(`Welcome, ${finalName}! Let’s jump straight into your first mission.`, 'happy');
    navigate('lab/1');
  };

  const onNew = () => {
    if (!valid) return;
    if (hasSave && (progress.completed.length > 0 || progress.points > 0)) setConfirm(true);
    else begin();
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <SectionTitle kicker="Player 1" title="Who are you?">
        Your progress, score and achievements are saved on this device.
      </SectionTitle>

      <div className="grid grid-cols-1 gap-6 [&>*]:min-w-0 lg:grid-cols-[1fr_340px]">
        <Panel strong className="p-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onNew();
            }}
          >
            <label htmlFor="name" className="label mb-2 block">
              Scientist name
            </label>
            <input
              id="name"
              value={name}
              maxLength={20}
              autoComplete="off"
              onChange={(e) => setName(e.target.value)}
              placeholder={`${funName} (or type your own)`}
              className="w-full rounded-3xl border border-white/10 bg-lab-950/70 px-4 py-3 text-lg text-white placeholder:text-slate-600 focus:border-cyan-glow/60 focus:outline-none focus:ring-2 focus:ring-cyan-glow/30"
            />
            <p className={`mt-1.5 text-xs ${valid ? 'text-slate-500' : 'text-amber-300'}`}>Optional. Leave it empty to play as {funName}.</p>

            <p className="label mb-3 mt-6">Pick your look</p>
            <div className="grid grid-cols-4 gap-2 sm:grid-cols-6 sm:gap-3">
              {AVATARS.map((a) => (
                <HexTile key={a} color={avatar === a ? '#ffb547' : '#22e6ff'} selected={avatar === a} marker="P1" label={`Avatar ${a}`} onClick={() => setAvatar(a)}>
                  <span className="text-3xl sm:text-4xl">{a}</span>
                </HexTile>
              ))}
            </div>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button type="submit" size="lg" disabled={!valid} className="flex-1">
                <UserPlus size={18} /> {hasSave ? 'Start new game' : 'Start playing!'}
              </Button>
              {hasSave && (
                <Button type="button" size="lg" variant="secondary" className="flex-1" onClick={() => navigate('dashboard')}>
                  <Play size={18} /> Continue as {progress.player!.name}
                </Button>
              )}
            </div>
          </form>
        </Panel>

        <div className="space-y-4">
          <Panel className="p-5">
            <WattsonAssistant message={WATTSON.setup} mood="thinking" size={70} compact />
          </Panel>
          {hasSave && (
            <Panel className="p-5">
              <p className="label mb-3">Saved game found</p>
              <div className="flex items-center gap-3">
                <span className="text-4xl">{progress.player!.avatar}</span>
                <div>
                  <p className="font-semibold text-white">{progress.player!.name}</p>
                  <p className="text-sm text-slate-400">
                    {progress.points} RP · {progress.completed.length}/{TOTAL_LEVELS} experiments
                  </p>
                </div>
              </div>
            </Panel>
          )}
        </div>
      </div>

      <Modal open={confirm} onClose={() => setConfirm(false)} title="Start a new game?">
        <p className="text-sm text-slate-300">
          This replaces the current run of <b className="text-white">{progress.player?.name}</b> ({progress.points} RP). Your best score ({progress.bestScore} RP) is kept.
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setConfirm(false)}>
            Cancel
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              setConfirm(false);
              begin();
            }}
          >
            <RotateCcw size={16} /> Start new game
          </Button>
        </div>
      </Modal>
    </div>
  );
}
