import { defineQuestion } from '../../../engine/define';
import { fmtA } from '../../../engine/numbers';
import { Q, tex, unitTex as u } from '../../../engine/units';
import type { GraphSpec } from '../../../engine/types';

interface P {
  hA: number;
  hB: number;
  t: number;
}

/** Peak positions (m) at time t: A starts at x = 3 m moving right, B at x = 11 m moving left, both at 1.0 m s⁻¹. */
const peakA = (t: number) => 3 + t;
const peakB = (t: number) => 11 - t;
/** Pulse A: a triangle 4 m wide; pulse B: a triangle 2 m wide. */
const pulseA = (p: P, x: number, t: number) => p.hA * Math.max(0, 1 - Math.abs(x - peakA(t)) / 2);
const pulseB = (p: P, x: number, t: number) => p.hB * Math.max(0, 1 - Math.abs(x - peakB(t)));
const rope = (p: P, x: number, t: number) => Math.round((pulseA(p, x, t) + pulseB(p, x, t)) * 1e6) / 1e6 || 0;

const axes = (): GraphSpec => ({
  x: { label: 'x / m', min: 0, max: 14, major: 1, minor: 0.5 },
  y: { label: 'y / cm', min: -3, max: 6, major: 1, minor: 0.5 },
});

/** The rope at t = 0: every corner of the two triangles. */
const figure = (p: P): GraphSpec => ({
  ...axes(),
  series: [{ points: [0, 1, 3, 5, 10, 11, 12, 14].map((x) => [x, rope(p, x, 0)] as [number, number]) }],
});

/** Displacements to plot at time t: five points 1 m apart that include every corner. */
const xs = (p: P) => [1, 2, 3, 4, 5].map((k) => p.t + k);
const points = (p: P): [number, number][] => xs(p).map((x) => [x, rope(p, x, p.t)]);

export default defineQuestion({
  id: 'ibp-c3-pulse-superposition',
  version: 1,
  title: 'Two pulses on a rope: the principle of superposition',
  courses: ['ib-physics-sl'],
  topic: 'ibp.C.3',
  standards: ['ibp.C.3.5'],
  style: 'IB',
  paper: 'Paper 2 style',
  types: ['graph-reading', 'graph-drawing', 'calculation', 'multiple-choice'],
  difficulty: 2,

  params: {
    hA: { choices: [2, 3], base: 2 },
    hB: { choices: [-2, -1, 1, 2], base: -1 },
    t: { choices: [3.5, 4, 4.5], base: 4, dp: 1 },
  },

  compute: () => {
    const tMeet = (peakB(0) - peakA(0)) / 2;
    return { tMeet };
  },

  stem: () =>
    `Two pulses travel towards each other along a long rope, each at a speed of ${Q('1.0', 'm s-1')}. The graph shows the rope at $t = 0$: pulse A, on the left, moves to the right; pulse B, on the right, moves to the left.`,
  figure: ({ p }) => figure(p),

  parts: [
    {
      label: '(a)',
      marks: 1,
      prompt: () => 'Calculate the time at which the peaks of the two pulses meet.',
      response: { kind: 'numeric', answer: 'tMeet', symbol: 't', unit: 's', positive: true },
      solution: ({ r }) => [{ text: 'The peaks start 8.0 m apart (at $x = 3.0$ m and $x = 11.0$ m) and approach each other at a combined speed of 2.0 m s⁻¹:', math: tex`t = \frac{8.0}{2.0} = ${fmtA(r.tMeet)}\ ${u('s')}` }],
      markscheme: ({ r }) => [{ mark: tex`$t = ${fmtA(r.tMeet)}\ ${u('s')}$` }],
    },
    {
      label: '(b)',
      marks: 3,
      prompt: ({ p, d }) =>
        `On the axes, draw the shape of the rope at $t = ${d.t}$ s. Plot the displacement of the rope at $x = ${xs(p).join('$, $')}$ m and join the points with straight lines. Outside this range the rope is undisturbed.`,
      response: { kind: 'graph', axes: () => axes(), expected: ({ p }) => points(p), markBy: 'points' },
      solution: ({ p, d }) => {
        const xa = peakA(p.t);
        const xb = peakB(p.t);
        const pts = points(p);
        return [
          { text: `In ${d.t} s each pulse moves ${d.t} m, so the peak of A is at $x = ${xa}$ m and the peak of B at $x = ${xb}$ m. Where the pulses overlap, the displacement of the rope is the sum of the displacements of the two pulses (the principle of superposition).` },
          {
            text: `Adding the two pulses point by point: ${pts.map(([x, y]) => `$y(${x}) = ${fmtA(pulseA(p, x, p.t))} + (${fmtA(pulseB(p, x, p.t))}) = ${y}$ cm`).join('; ')}. The rope is straight between these points (the dashed lines show the two pulses separately, as working).`,
            graph: {
              ...axes(),
              series: [
                { points: [[0, 0], ...pts, [14, 0]] as [number, number][] },
                { points: [[peakA(p.t) - 2, 0], [peakA(p.t), p.hA], [peakA(p.t) + 2, 0]], dashed: true },
                { points: [[peakB(p.t) - 1, 0], [peakB(p.t), p.hB], [peakB(p.t) + 1, 0]], dashed: true },
                { points: pts, markersOnly: true },
              ],
            },
          },
        ];
      },
      markscheme: ({ p }) => {
        const pts = points(p);
        return [
          { mark: 'Displacements of the two pulses added where they overlap: the resultant is drawn, not the separate pulses' },
          { mark: `Resultant displacements ${pts.map(([x, y]) => `${y} cm at ${x} m`).join(', ')}` },
          { mark: `Straight lines between neighbouring points, with $y = 0$ at $x = ${pts[0][0]}$ m and $x = ${pts[pts.length - 1][0]}$ m` },
          { note: `The separate pulses (peaks at $x = ${peakA(p.t)}$ m and $x = ${peakB(p.t)}$ m) may be shown as working, but earn no marks on their own.` },
          { note: 'Online: one mark for every point of the five in the right place, scaled to 3 marks.' },
        ];
      },
    },
    {
      label: '(c)',
      marks: 1,
      prompt: () => 'What happens to the pulses after they have passed through each other?',
      response: {
        kind: 'mcq',
        options: () => [
          { text: 'Each continues with its original shape, size and speed.', correct: true },
          { text: 'They combine into one pulse that stays where they met.' },
          { text: 'Each continues with the shape of the other pulse.' },
          { text: 'They cancel out, so both disappear.' },
        ],
      },
      solution: () => [{ text: 'Superposition only adds the displacements where the pulses overlap; the pulses do not affect each other. Once they have passed, each travels on exactly as before.' }],
      markscheme: () => [{ note: 'They emerge unchanged.' }],
    },
  ],
});
