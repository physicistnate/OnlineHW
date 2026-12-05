import { defineQuestion } from '../../../engine/define';
import { fmtA } from '../../../engine/numbers';
import { Q, tex, unitTex as u } from '../../../engine/units';
import type { GraphSpec } from '../../../engine/types';

interface P {
  A: number;
  T: number;
  k: number;
}

/** The points of one period of x = A cos(2πt/T), every quarter period. */
const points = (p: P): [number, number][] => [
  [0, p.A],
  [p.T / 4, 0],
  [p.T / 2, -p.A],
  [(3 * p.T) / 4, 0],
  [p.T, p.A],
];

const axes = (p: P): GraphSpec => ({
  x: { label: 't / s', min: 0, max: 1.25 * p.T, major: p.T / 4, minor: p.T / 8 },
  y: { label: 'x / cm', min: -6, max: 6, major: 2, minor: 1 },
});

/** A time in seconds as printed: 3 × 0.8/4 is 0.6, not 0.6000000000000001. */
const sec = (t: number) => String(Number(t.toFixed(3)));

/** A smooth cosine through the same points, for the worked solution. */
const curve = (p: P): [number, number][] =>
  Array.from({ length: 81 }, (_, i) => {
    const t = (p.T * i) / 80;
    return [Number(t.toFixed(4)), Number((p.A * Math.cos((2 * Math.PI * t) / p.T)).toFixed(4))] as [number, number];
  });

export default defineQuestion({
  id: 'ibp-c1-draw-oscillation',
  version: 1,
  title: 'Drawing the displacement–time graph of a mass on a spring',
  courses: ['ib-physics-sl'],
  topic: 'ibp.C.1',
  standards: ['ibp.C.1.2', 'ibp.C.1.3', 'ibp.C.1.1'],
  style: 'IB',
  paper: 'Paper 2 style',
  types: ['graph-drawing', 'calculation', 'multiple-choice'],
  difficulty: 2,

  params: {
    A: { choices: [2, 3, 4, 5], base: 4 },
    T: { choices: [0.4, 0.6, 0.8, 1, 1.2], base: 0.8, dp: 1 },
    k: { choices: [20, 40, 50], base: 40 },
  },

  compute: (p) => {
    const m = (p.k * p.T ** 2) / (4 * Math.PI ** 2);
    return { m };
  },

  stem: ({ d }) =>
    `A mass hangs from a spring of spring constant ${Q(d.k, 'N m-1')}. It is pulled ${Q(d.A, 'cm')} above its equilibrium position and released at $t = 0$. It then oscillates with simple harmonic motion with a period of ${Q(d.T, 's')}. Take upwards as positive.`,

  parts: [
    {
      label: '(a)',
      marks: 3,
      prompt: ({ d }) => `On the axes, draw the graph of the displacement $x$ of the mass against time $t$ for one complete oscillation, from $t = 0$ to $t = ${d.T}$ s. Plot the displacement every quarter of a period.`,
      response: { kind: 'graph', axes: ({ p }) => axes(p), expected: ({ p }) => points(p), markBy: 'points', join: 'none' },
      solution: ({ p, d }) => [
        { text: `At $t = 0$ the mass is at its highest point, $x = +${d.A}$ cm. A quarter of a period later it passes through equilibrium, at half a period it is at $x = -${d.A}$ cm, then back through equilibrium and up to $+${d.A}$ cm after one period. The graph is a cosine curve.`, graph: { ...axes(p), series: [{ points: curve(p) }, { points: points(p), markersOnly: true }] } },
      ],
      markscheme: ({ d }) => [
        { mark: `Starts at $x = +${d.A}$ cm at $t = 0$` },
        { mark: `Zero at $T/4$ and $3T/4$; $x = -${d.A}$ cm at $T/2$` },
        { mark: `Back to $+${d.A}$ cm at $t = ${d.T}$ s` },
        { note: 'Online: one mark for every point of the five in the right place, scaled to 3 marks.' },
      ],
    },
    {
      label: '(b)',
      marks: 2,
      prompt: () => 'Calculate the mass.',
      response: { kind: 'numeric', answer: 'm', symbol: 'm', unit: 'kg', positive: true },
      solution: ({ d, r }) => [{ math: tex`T = 2\pi\sqrt{\frac{m}{k}} \;\Rightarrow\; m = \frac{kT^2}{4\pi^2} = \frac{${d.k} \times ${d.T}^2}{4\pi^2} = ${fmtA(r.m)}\ ${u('kg')}` }],
      markscheme: ({ r }) => [{ mark: '$T = 2\\pi\\sqrt{m/k}$ rearranged' }, { mark: tex`$m = ${fmtA(r.m)}\ ${u('kg')}$` }],
    },
    {
      label: '(c)',
      marks: 1,
      prompt: () => 'At which times in the first period is the magnitude of the acceleration of the mass greatest?',
      response: {
        kind: 'mcq',
        ordered: true,
        options: ({ d }) => [
          { text: `$t = 0$, $t = ${sec(Number(d.T) / 2)}$ s and $t = ${d.T}$ s`, correct: true },
          { text: `$t = ${sec(Number(d.T) / 4)}$ s and $t = ${sec((3 * Number(d.T)) / 4)}$ s` },
          { text: 'It is the same at all times.' },
          { text: `Only at $t = ${sec(Number(d.T) / 2)}$ s` },
        ],
      },
      solution: ({ d }) => [
        {
          text: `With $a = -\\omega^2x$, the size of the acceleration is greatest where the displacement is greatest: at the top and the bottom of the motion, where the graph has its maxima and minimum. Its direction is always towards equilibrium, so it is upwards (positive) only at the bottom, $t = ${sec(Number(d.T) / 2)}$ s: that is when the upward acceleration is greatest.`,
        },
      ],
      markscheme: () => [{ note: 'At the extremes of displacement (|a| ∝ |x|).' }],
    },
  ],
});
