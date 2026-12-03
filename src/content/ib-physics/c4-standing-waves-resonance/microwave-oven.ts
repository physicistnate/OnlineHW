import { defineQuestion } from '../../../engine/define';
import { fmtA, fmtW } from '../../../engine/numbers';
import { Q, tex, unitTex as u } from '../../../engine/units';

const F = 2.45; // GHz

export default defineQuestion({
  id: 'ibp-c4-microwave-oven',
  version: 1,
  title: 'Measuring the speed of light with a microwave oven and a bar of chocolate',
  courses: ['ib-physics-sl'],
  topic: 'ibp.C.4',
  standards: ['ibp.C.4.1', 'ibp.C.4.2'],
  uses: ['ibp.C.2.5', 'ibp.C.2.2'],
  style: 'IB',
  paper: 'Paper 2 style',
  types: ['calculation', 'multiple-choice'],
  difficulty: 2,

  params: {
    N: { choices: [3, 4, 5], base: 4 },
    d: { choices: [5.9, 6, 6.1, 6.2], base: 6.1, dp: 1 },
  },

  compute: (p, c) => {
    const X = Math.round(p.d * (p.N - 1) * 10) / 10; // cm, first to last melted spot
    const lam = (2 * X) / (p.N - 1); // cm
    const v = c.carry(lam, 'lam', 3) * 1e-2 * F * 1e9;
    return { X, lam, v };
  },

  stem: ({ p, r }) =>
    `Microwaves reflect back and forth between the metal walls of a microwave oven, forming a standing wave. A student removes the rotating turntable, puts in a bar of chocolate and switches the oven on for a few seconds. The chocolate melts in a row of ${p.N} equally spaced spots; the distance from the first spot to the last is ${Q(fmtA(r.X), 'cm')}. The label on the oven says the microwaves have a frequency of ${Q(F, 'GHz')}.`,

  parts: [
    {
      label: '(a)',
      marks: 1,
      prompt: () => 'The melted spots are at the antinodes. Calculate the wavelength of the microwaves, in cm.',
      response: { kind: 'numeric', answer: 'lam', symbol: '\\lambda', unit: 'cm', positive: true },
      solution: ({ p, r }) => [
        { text: `${p.N} spots are separated by ${p.N - 1} gaps, and neighbouring antinodes (like neighbouring nodes) are half a wavelength apart:`, math: tex`\frac{\lambda}{2} = \frac{${fmtA(r.X)}}{${p.N - 1}} \;\Rightarrow\; \lambda = \frac{2 \times ${fmtA(r.X)}}{${p.N - 1}} = ${fmtA(r.lam)}\ ${u('cm')}` },
      ],
      markscheme: ({ r }) => [{ mark: tex`$\lambda = ${fmtA(r.lam)}\ ${u('cm')}$` }],
    },
    {
      label: '(b)',
      marks: 1,
      prompt: () => 'Calculate the speed of the microwaves.',
      response: { kind: 'numeric', answer: 'v', symbol: 'c', unit: 'm s-1', positive: true },
      solution: ({ r }) => [{ math: tex`c = f\lambda = ${F} \times 10^{9} \times ${fmtW(r.lam / 100)} = ${fmtA(r.v)}\ ${u('m s-1')}` }, { text: 'Close to the accepted speed of light, $3.00 \\times 10^{8}$ m s⁻¹: microwaves are electromagnetic waves.' }],
      markscheme: ({ r }) => [{ mark: tex`$c = ${fmtA(r.v)}\ ${u('m s-1')}$` }, { note: 'Allow ECF from (a).' }],
    },
    {
      label: '(c)',
      marks: 1,
      prompt: () => 'Why does the chocolate melt at the antinodes?',
      response: {
        kind: 'mcq',
        options: () => [
          { text: 'There the oscillating electric field has its greatest amplitude, so the most energy is given to the chocolate.', correct: true },
          { text: 'There the microwaves travel fastest.' },
          { text: 'There the electric field is always zero, so the energy collects.' },
          { text: 'There the wave is travelling, while at the nodes it is standing.' },
        ],
      },
      solution: () => [{ text: 'In a standing wave the amplitude varies with position: zero at the nodes and greatest at the antinodes. The chocolate absorbs most energy where the field oscillates most strongly. The turntable is normally there to move food through the nodes and antinodes so it heats evenly.' }],
      markscheme: () => [{ note: 'Greatest amplitude of the field at antinodes.' }],
    },
    {
      label: '(d)',
      marks: 1,
      prompt: () => 'Which is a property of the standing wave in the oven but not of a travelling wave?',
      response: {
        kind: 'mcq',
        options: () => [
          { text: 'The amplitude varies with position, from zero at the nodes to a maximum at the antinodes.', correct: true },
          { text: 'Every point oscillates with the same amplitude.' },
          { text: 'It transfers energy in the direction it travels.' },
          { text: 'The phase changes steadily with position along the wave.' },
        ],
      },
      solution: () => [{ text: 'A travelling wave transfers energy, and all points have the same amplitude with a phase that changes steadily along the wave. A standing wave transfers no net energy; its amplitude depends on position; and all points between two neighbouring nodes oscillate in phase.' }],
      markscheme: () => [{ note: 'Amplitude varies with position.' }],
    },
    {
      label: '(e)',
      marks: 1,
      prompt: () => 'Two points of the standing wave are on opposite sides of a node, a quarter of a wavelength from it. What is the phase difference between their oscillations?',
      response: {
        kind: 'mcq',
        ordered: true,
        options: () => [{ text: '$0$' }, { text: '$\\pi/2$' }, { text: '$\\pi$', correct: true }, { text: '$2\\pi$' }],
      },
      solution: () => [{ text: 'All points between two neighbouring nodes move in phase; points in neighbouring loops move in antiphase. The two points are in neighbouring loops, so the phase difference is $\\pi$ (one is at a maximum when the other is at a minimum).' }],
      markscheme: () => [{ note: 'π (antiphase: neighbouring loops).' }],
    },
  ],
});
