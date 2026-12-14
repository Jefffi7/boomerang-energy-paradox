import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, ChevronRight, RotateCcw, XCircle } from 'lucide-react';
import { useState } from 'react';
import { play } from '../lib/sound';
import type { QuizQuestion } from '../types';
import { GlossaryText } from './Glossary';
import { Button } from './ui';

interface Props {
  questions: QuizQuestion[];
  title?: string;
  /** Called on every answer (used for bonus points and WATTSON reactions). */
  onAnswer?: (q: QuizQuestion, correct: boolean, firstTry: boolean) => void;
  /** Called once every question has been answered correctly. */
  onComplete: (firstTryCorrect: number) => void;
}

/**
 * Knowledge check: one question at a time. A wrong answer shows the
 * explanation and allows a retry; the player cannot finish until
 * every question is answered correctly.
 */
export function KnowledgeQuiz({ questions, title = 'Knowledge Check', onAnswer, onComplete }: Props) {
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [wrongTried, setWrongTried] = useState<number[]>([]);
  const [firstTryCorrect, setFirstTryCorrect] = useState(0);
  const [missedCurrent, setMissedCurrent] = useState(false);
  const q = questions[index];
  const isCorrect = selected === q.correctIndex;
  const answered = selected !== null;

  const choose = (i: number) => {
    if (answered) return;
    setSelected(i);
    const correct = i === q.correctIndex;
    const firstTry = correct && !missedCurrent;
    if (correct) {
      play('success');
      if (firstTry) setFirstTryCorrect((n) => n + 1);
    } else {
      play('fail');
      setMissedCurrent(true);
      setWrongTried((w) => [...w, i]);
    }
    onAnswer?.(q, correct, firstTry);
  };

  const retry = () => setSelected(null);

  const next = () => {
    if (index < questions.length - 1) {
      setIndex(index + 1);
      setSelected(null);
      setWrongTried([]);
      setMissedCurrent(false);
    } else {
      onComplete(firstTryCorrect);
    }
  };

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <p className="label text-violet-300">{title}</p>
        <div className="flex gap-1.5">
          {questions.map((_, i) => (
            <span key={i} className={`h-1.5 w-8 rounded-full ${i < index || (i === index && isCorrect) ? 'bg-emerald-400' : i === index ? 'bg-cyan-glow' : 'bg-white/10'}`} />
          ))}
        </div>
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={q.id} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.25 }}>
          <p className="mb-1 font-mono text-xs text-slate-500">
            Question {index + 1} of {questions.length}
          </p>
          <h3 className="mb-4 text-lg font-semibold leading-snug text-white">{q.question}</h3>
          <div className="space-y-2.5">
            {q.options.map((opt, i) => {
              const isSel = selected === i;
              const showCorrect = answered && isCorrect && i === q.correctIndex;
              const showWrong = isSel && !isCorrect;
              const previouslyWrong = wrongTried.includes(i) && !isSel;
              return (
                <button
                  key={i}
                  onClick={() => choose(i)}
                  disabled={answered || previouslyWrong}
                  className={`flex w-full items-center gap-3 rounded-3xl border px-4 py-3 text-left text-sm transition-all ${
                    showCorrect
                      ? 'border-emerald-400/70 bg-emerald-500/15 text-emerald-100 shadow-glow-green'
                      : showWrong
                        ? 'border-red-400/60 bg-red-500/10 text-red-100'
                        : previouslyWrong
                          ? 'border-white/5 bg-white/[0.02] text-slate-500 line-through'
                          : 'border-white/10 bg-white/[0.03] text-slate-200 hover:border-cyan-glow/50 hover:bg-cyan-glow/5'
                  }`}
                >
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-2xl bg-white/5 font-mono text-xs">{String.fromCharCode(65 + i)}</span>
                  <span className="flex-1">{opt}</span>
                  {showCorrect && <CheckCircle2 size={18} className="text-emerald-300" />}
                  {showWrong && <XCircle size={18} className="text-red-300" />}
                </button>
              );
            })}
          </div>

          <AnimatePresence>
            {answered && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className={`mt-4 overflow-hidden rounded-3xl border p-4 text-sm ${isCorrect ? 'border-emerald-400/30 bg-emerald-500/5' : 'border-amber-400/30 bg-amber-500/5'}`}
              >
                <p className={`mb-1 font-semibold ${isCorrect ? 'text-emerald-300' : 'text-amber-300'}`}>
                  {isCorrect ? (missedCurrent ? 'Correct — got there!' : 'Correct! +25 bonus RP') : 'Not quite.'}
                </p>
                <p className="text-slate-300">{isCorrect ? <GlossaryText text={q.explanation} /> : 'Think about energy conservation and where energy can be transferred. Try another option.'}</p>
                <div className="mt-3 flex justify-end">
                  {isCorrect ? (
                    <Button size="sm" onClick={next}>
                      {index < questions.length - 1 ? 'Next question' : 'Finish check'} <ChevronRight size={16} />
                    </Button>
                  ) : (
                    <Button size="sm" variant="secondary" onClick={retry}>
                      <RotateCcw size={14} /> Try again
                    </Button>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
