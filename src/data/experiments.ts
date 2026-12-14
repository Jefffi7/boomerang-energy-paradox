import type { Experiment } from '../types';

// ─────────────────────────────────────────────────────────────
//  CENTRALISED EXPERIMENT CONFIGURATION
//  Add a new level by appending an object here — the dashboard,
//  lab, quiz, demo mode and results page all read from this list.
//  All energy values are ILLUSTRATIVE simulation values.
// ─────────────────────────────────────────────────────────────

export const EXPERIMENTS: Experiment[] = [
  {
    id: 1,
    title: 'Solar Confusion',
    difficulty: 'Easy',
    tagline: 'Light became electricity. Can electricity become light again?',
    original: {
      device: 'Solar Panel',
      icon: 'sun',
      from: 'light',
      to: 'electrical',
      story: 'Sunlight struck a solar panel and was converted into electrical energy, now waiting in the lab circuit.',
    },
    mission: 'Can you turn the electricity back into light?',
    input: { form: 'electrical', joules: 100 },
    target: 'light',
    deviceIds: ['led', 'motor', 'heater'],
    correctDeviceId: 'led',
    mode: 'single',
    reward: 100,
    equation: 'Electrical Energy → Light Energy + Thermal Energy',
    explanation:
      'The LED successfully converted electrical energy into light. However, some energy was also transferred as heat. This is a new conversion, not an exact reversal of the original solar-panel process — the photons coming out are not the same sunlight that went in, and the panel itself is unchanged.',
    keyIdea: 'Getting the same FORM of energy back is not the same as reversing the process.',
    wattson: {
      intro: 'Mission one! We have 100 J of electrical energy from a solar panel. Pick a device and try to bring the light back.',
      hint: 'Hint: which device is designed to emit light when current flows through it?',
      success:
        "Congratulations! You brought back the light. But wait... where did the rest go? Don't worry, energy wasn't destroyed. Some of it became heat!",
      wrong: {
        motor: "Interesting experiment... but I don't think that's how electricity works! A motor makes things spin, not shine.",
        heater: 'Toasty! The heater turned almost everything into heat. A faint red glow is not exactly "bringing back the light".',
      },
    },
    detective: {
      id: 'l1-det',
      question: 'The LED emitted 80 J of light. What happened to the other 20 J?',
      options: [
        'It was destroyed inside the LED.',
        'It was transferred to the surroundings as thermal energy.',
        'It is stored inside the LED for later.',
      ],
      correctIndex: 1,
      explanation: 'Energy is conserved. The 20 J warmed the LED and then spread into the surrounding air.',
    },
    quiz: [
      {
        id: 'l1-q1',
        question: 'Does an LED exactly reverse what a solar panel does?',
        options: [
          'Yes — it is the solar panel running backwards.',
          'No — it is a separate conversion with its own losses.',
          'Yes, but only at night.',
        ],
        correctIndex: 1,
        explanation:
          'An LED and a solar panel are different devices. The LED performs a new electrical → light conversion; the original process is not undone.',
      },
      {
        id: 'l1-q2',
        question: '100 J of electrical energy enters an LED and 80 J of light comes out. How much energy is accounted for in total?',
        options: ['80 J', '20 J', '100 J'],
        correctIndex: 2,
        explanation: 'All 100 J is accounted for: 80 J as light and 20 J transferred to the surroundings as heat.',
      },
    ],
  },
  {
    id: 2,
    title: 'The Spinning Disaster',
    difficulty: 'Medium',
    tagline: 'A motor turned electricity into motion. Can motion make electricity again?',
    original: {
      device: 'Electric Motor',
      icon: 'cog',
      from: 'electrical',
      to: 'mechanical',
      story: 'An electric motor spun up a heavy flywheel. Its 100 J of rotational kinetic energy is still spinning in the lab.',
    },
    mission: 'Recover electrical energy from the spinning flywheel.',
    input: { form: 'mechanical', joules: 100 },
    target: 'electrical',
    deviceIds: ['generator', 'led', 'heater'],
    correctDeviceId: 'generator',
    mode: 'single',
    reward: 150,
    equation: 'Mechanical Energy → Electrical Energy + Thermal Energy + Sound',
    explanation:
      'A generator can convert mechanical energy into electrical energy. However, friction in the bearings, electrical resistance in the coils and vibration (sound) prevent perfect recovery in this simulated system. That energy is not destroyed — it spreads into the surroundings.',
    keyIdea: 'Friction and resistance always take a share, turning organised energy into disorganised heat.',
    wattson: {
      intro: 'A flywheel is spinning with 100 J of mechanical energy. Can you turn that motion back into electricity?',
      hint: 'Hint: one of these devices uses spinning magnets and coils to induce a current.',
      success: 'Nice! You turned the spinning motion back into electricity. But friction took its little share!',
      wrong: {
        led: 'The LED stares at the spinning flywheel in confusion. It only understands electrical input!',
        heater: "An electric heater needs electricity to work — and electricity is what we're trying to MAKE. Circular logic!",
      },
    },
    detective: {
      id: 'l2-det',
      question: 'The generator delivered 85 J of electricity from 100 J of motion. Where are the other 15 J?',
      options: [
        'Transferred to the surroundings through friction, electrical resistance and sound.',
        'They vanished because generators are inefficient.',
        'They are still spinning inside the generator forever.',
      ],
      correctIndex: 0,
      explanation:
        'Friction and resistance turned 10 J into thermal energy and vibration carried 5 J away as sound. All 15 J is still in the universe — just spread out.',
    },
    quiz: [
      {
        id: 'l2-q1',
        question: 'Which device converts mechanical energy into electrical energy?',
        options: ['Electric motor', 'Electric generator', 'Electric heater'],
        correctIndex: 1,
        explanation: 'A generator uses electromagnetic induction to turn motion into current. A motor does the opposite.',
      },
      {
        id: 'l2-q2',
        question: 'Why can’t the generator recover all 100 J as electricity?',
        options: [
          'Friction and electrical resistance transfer some energy to the surroundings as heat and sound.',
          'Some of the energy is destroyed by magnets.',
          'Generators only work at 50% by law.',
        ],
        correctIndex: 0,
        explanation:
          'Losses come from friction, coil resistance and vibration. The energy is transferred to the surroundings, not destroyed.',
      },
      {
        id: 'l2-q3',
        question: 'What does friction do to organised mechanical energy?',
        options: [
          'It stores it for later use.',
          'It turns it into disordered thermal energy (random motion of particles).',
          'It converts it straight back into electricity.',
        ],
        correctIndex: 1,
        explanation:
          'Friction converts the ordered motion of a whole object into the random jiggling of countless particles — thermal energy.',
      },
    ],
  },
  {
    id: 3,
    title: 'The Heat Trap',
    difficulty: 'Medium-Hard',
    tagline: 'Friction stopped a sliding block. Can the heat push it again?',
    original: {
      device: 'Sliding Block + Friction',
      icon: 'box',
      from: 'mechanical',
      to: 'thermal',
      story:
        'A heavy block slid across the floor until friction stopped it. Its 100 J of kinetic energy became thermal energy in the block and floor.',
    },
    mission: 'Convert the thermal energy back into useful mechanical motion.',
    input: { form: 'thermal', joules: 100 },
    target: 'mechanical',
    deviceIds: ['heatEngine', 'generator', 'led'],
    correctDeviceId: 'heatEngine',
    mode: 'single',
    reward: 200,
    equation: 'Thermal Energy → Mechanical Work + Rejected Thermal Energy',
    explanation:
      'A heat engine can convert some thermal energy into useful mechanical work. However, a cyclic heat engine cannot convert all the supplied heat into work — some heat must be rejected to a colder reservoir. With a 500 K source and 300 K surroundings, even an ideal engine could reach only 40%; our simulated engine reaches 30%.',
    keyIdea: 'A cyclic heat engine must always reject some heat. That is the Second Law of Thermodynamics.',
    wattson: {
      intro: 'This block is warm with 100 J of thermal energy. The motion is gone. Let’s see if we can get it back!',
      hint: 'Hint: you need a machine that runs on heat flowing from hot to cold.',
      success: 'You recovered some motion! But the universe refuses to give you a 100% refund.',
      wrong: {
        generator: 'A generator needs mechanical motion to spin it. Heat alone won’t turn its coils!',
        led: 'The LED needs electricity. Warm air doesn’t light it up, sadly.',
      },
    },
    detective: {
      id: 'l3-det',
      question: 'The heat engine produced 30 J of work. The other 70 J was…',
      options: [
        'destroyed by the engine.',
        'rejected as thermal energy to the colder surroundings.',
        'turned into extra mass.',
      ],
      correctIndex: 1,
      explanation:
        'The engine must reject heat to the cold reservoir to complete each cycle. Those 70 J warm the surroundings slightly.',
    },
    quiz: [
      {
        id: 'l3-q1',
        question:
          'Why can’t all the thermal energy from a heat source be converted into useful work in a cyclic heat engine?',
        options: [
          'Energy disappears.',
          'Some heat must be rejected, consistent with the second law of thermodynamics.',
          'Generators cannot work with heat.',
        ],
        correctIndex: 1,
        explanation:
          'The Second Law requires a cyclic engine to reject some heat to a colder reservoir. No energy disappears — it ends up in the surroundings.',
      },
      {
        id: 'l3-q2',
        question: 'Hot source 500 K, surroundings 300 K. What is the maximum (Carnot) efficiency?',
        options: ['100%', '60%', '40%'],
        correctIndex: 2,
        explanation: 'Carnot efficiency = 1 − T_cold/T_hot = 1 − 300/500 = 0.40 = 40%. Real engines do worse.',
      },
    ],
  },
  {
    id: 4,
    title: 'The Battery Mystery',
    difficulty: 'Hard',
    tagline: 'A battery turned chemical energy into electricity. Is there a way back?',
    original: {
      device: 'Battery',
      icon: 'battery',
      from: 'chemical',
      to: 'electrical',
      story:
        'A rechargeable battery powered the lab and is now flat. We have 100 J of electrical energy available to try to restore its chemical store.',
    },
    mission: 'Investigate whether the battery’s conversion can be reversed. Store the energy chemically again.',
    input: { form: 'electrical', joules: 100 },
    target: 'chemical',
    deviceIds: ['charger', 'heater', 'solar'],
    correctDeviceId: 'charger',
    mode: 'single',
    reward: 250,
    equation: 'Electrical Energy → Chemical Energy + Thermal Energy',
    explanation:
      'Rechargeable batteries are designed to be charged and discharged many times: driving a current backwards reverses their electrochemical reactions. But internal resistance and side reactions mean charging is not lossless — about 10 J warms the battery and its surroundings in this simulation. Not all batteries are rechargeable: single-use batteries are not designed to reverse their chemistry and charging them can be dangerous.',
    keyIdea: 'Some processes have a designed way back — but even the best way back has losses.',
    wattson: {
      intro: 'Our rechargeable battery is flat. Here is 100 J of electricity. Can you put the energy back into chemical form?',
      hint: 'Hint: rechargeable batteries can run their chemistry in reverse if you drive current INTO them.',
      success: 'Look at that! This one actually has a way back. But even batteries aren’t perfect time machines.',
      wrong: {
        heater: 'The heater just made the lab warmer. The battery is still flat... and now so is my mood.',
        solar: 'A solar panel needs LIGHT as input, and we’re holding electricity. Wrong direction, partner!',
      },
    },
    detective: {
      id: 'l4-det',
      question: 'Charging stored 90 J chemically. Where did the remaining 10 J go?',
      options: [
        'It was transferred to the surroundings as heat from internal resistance and side reactions.',
        'It leaked out of the universe.',
        'It became extra charge that will appear later.',
      ],
      correctIndex: 0,
      explanation: 'Batteries warm up while charging. That thermal energy spreads into the surroundings.',
    },
    quiz: [
      {
        id: 'l4-q1',
        question: 'Can every battery be recharged?',
        options: [
          'Yes, all batteries are rechargeable.',
          'No — only batteries designed for it (e.g. lithium-ion) can safely reverse their chemistry.',
          'Only if you shake them first.',
        ],
        correctIndex: 1,
        explanation:
          'Rechargeable batteries are specifically designed for repeated charging. Single-use cells are not, and charging them can be dangerous.',
      },
      {
        id: 'l4-q2',
        question: 'Why is charging a rechargeable battery not 100% efficient?',
        options: [
          'Internal resistance and side reactions transfer some energy to the surroundings as heat.',
          'Chemical energy is weaker than electrical energy.',
          'The battery destroys some energy to protect itself.',
        ],
        correctIndex: 0,
        explanation: 'Losses appear as heat. Energy is conserved but less of it is stored in a useful form.',
      },
    ],
  },
  {
    id: 5,
    title: 'The Perfect Return',
    difficulty: 'Extreme',
    tagline: 'The final challenge. Restore the universe to exactly how it was.',
    original: {
      device: 'Sliding Block + Friction',
      icon: 'box',
      from: 'mechanical',
      to: 'thermal',
      story:
        'A block sliding at speed was stopped by friction. 100 J of organised kinetic energy became 100 J of thermal energy spread through the block and floor.',
    },
    mission:
      'Recover ALL 100 J of the original mechanical energy and restore the system to its exact previous state. Build any device chain you like.',
    input: { form: 'thermal', joules: 100 },
    target: 'mechanical',
    deviceIds: ['heatEngine', 'carnot', 'generator', 'motor', 'cooling'],
    mode: 'chain',
    reward: 500,
    equation: 'Thermal Energy → ??? → 100 J Mechanical Energy (and nothing else)',
    explanation:
      'Energy is conserved, but real processes generate entropy. Energy can spread into the surroundings and become less available for useful work. A heat engine cannot convert all heat into work in a cyclic process — even an ideal Carnot engine is limited to 1 − T_cold/T_hot, which would only reach 100% at absolute zero. Every extra device adds its own losses, and a cooling system needs extra work that also ends up as heat. The total energy is unchanged, yet the original state cannot be perfectly restored.',
    keyIdea: 'Energy is conserved, but its ability to do useful work can be reduced. Entropy only goes one way.',
    wattson: {
      intro:
        'The final challenge. Recover every joule as motion and put the universe back exactly as it was. Build a device chain and press RUN. No pressure.',
      hint: 'Hint: try the Ideal Carnot Engine and drag the cold-reservoir temperature down. How close can you get?',
      success: 'You tried to negotiate with the second law of thermodynamics. Unfortunately, the universe doesn’t negotiate.',
      wrong: {},
    },
    detective: {
      id: 'l5-det',
      question: 'After every attempt, the total energy was still 100 J (plus any work you added). So what actually changed?',
      options: [
        'Nothing — the energy was simply destroyed.',
        'The energy became more spread out (higher entropy), so less of it is available to do useful work.',
        'The energy turned into matter.',
      ],
      correctIndex: 1,
      explanation:
        'The amount of energy stays the same, but its quality drops. Spread-out thermal energy at room temperature cannot be fully gathered back into organised motion.',
    },
    quiz: [
      {
        id: 'l5-q1',
        question: 'Which statement best describes the Law of Conservation of Energy?',
        options: [
          'Energy can be destroyed by friction.',
          'Energy cannot be created or destroyed, only transferred or converted.',
          'Energy always stays in the same form.',
        ],
        correctIndex: 1,
        explanation: 'Energy is conserved. It can change form or move, but the total in an isolated system stays the same.',
      },
      {
        id: 'l5-q2',
        question: 'In the Perfect Return, what prevented full recovery?',
        options: [
          'Energy was lost forever.',
          'The Second Law: real processes increase entropy, and a cyclic heat engine must reject some heat.',
          'The devices were switched off.',
        ],
        correctIndex: 1,
        explanation:
          'No energy was lost. The Second Law limits how much spread-out thermal energy can be turned back into work.',
      },
      {
        id: 'l5-q3',
        question: 'What would an Ideal Carnot Engine need to reach 100% efficiency?',
        options: [
          'A cold reservoir at absolute zero (0 K), which cannot be reached.',
          'A bigger piston.',
          'Better lubrication.',
        ],
        correctIndex: 0,
        explanation:
          'Efficiency = 1 − T_cold/T_hot equals 1 only if T_cold = 0 K. The Third Law of Thermodynamics says that is unattainable.',
      },
    ],
  },
];

export const getExperiment = (id: number) => EXPERIMENTS.find((e) => e.id === id);
export const TOTAL_LEVELS = EXPERIMENTS.length;
