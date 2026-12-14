// Predefined, rule-based lines for WATTSON. No external AI required.

export const WATTSON = {
  landing:
    "Hi! I'm WATTSON, your lab assistant. Meet the hero of this lab: the UNDO button. Press it on an energy conversion and see how much comes back. Sounds easy... right?",
  setup: 'Every great scientist needs a name. And a cool avatar. Mostly the avatar.',
  dashboardNew: 'Welcome to the Energy Lab! Start with Experiment 1 — I’ll be right here.',
  dashboardReturning: 'Welcome back, scientist! The lab missed you. The flywheel especially.',
  dashboardAllDone: 'All experiments complete! Check your Lab Report — you earned it.',
  correct: [
    'Brilliant! Your physics knowledge is charging up!',
    'Correct! I would high-five you but my hands are mostly sensors.',
    'Spot on! That’s some high-efficiency thinking.',
  ],
  incorrect: [
    'Not quite — but every failed experiment is still data!',
    'Hmm, physics disagrees. Read the explanation and try again.',
    'Close, but the universe has stricter rules than that.',
  ],
  levelComplete: 'Another experiment completed! You’re becoming a real energy scientist.',
  perfectUndoAttempt: 'Wait... are you trying to reverse the entire universe?',
  running: ['Charging capacitors...', 'Calibrating joule counters...', 'Asking entropy nicely...'],
  facts: [
    'Fun fact: every time you rub your hands together, you’re demonstrating friction turning motion into heat.',
    'Fun fact: a typical LED turns much more of its electricity into light than an old filament bulb does.',
    'Fun fact: absolute zero is 0 K, or −273.15 °C. No one has ever reached it — and the laws of physics say no one can.',
    'Fun fact: the energy in your breakfast was once sunlight, captured by plants as chemical energy.',
    'Fun fact: power stations often waste more energy as heat than they deliver as electricity — the Second Law at work.',
  ],
  quizStart: 'Knowledge check time! Answer every question correctly to finish the experiment. Retries allowed.',
  quizDone: 'Quiz complete! Your brain’s recovery efficiency is impressive.',
  naiveUndo: [
    'Physics has no Ctrl+Z! Time doesn\u2019t rewind on request. Pick a comeback tool to build a way back.',
    'I pressed UNDO a thousand times as a young robot. It never came back once. You need a device!',
    'Nothing happened... because "come back" isn\u2019t a law of physics. A NEW conversion is the only way back. Choose a tool!',
  ],
  undoHint: 'Psst: hold the big UNDO button (Enter or Ctrl+Z work too). It\u2019s the star of this lab.',
  predictNudge: 'Before you UNDO: make a prediction! Scientists always guess first, then test.',
  predictGood: 'Your prediction was within 10 J. That\u2019s real scientific intuition!',
  demo: 'Judge Demo Mode online. Jump between experiments freely — no points, all physics.',
};

export const pick = (arr: string[]) => arr[Math.floor(Math.random() * arr.length)];
