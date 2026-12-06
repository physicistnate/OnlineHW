import { defineQuestion } from '../../../engine/define';
import { fmtA, fmtW } from '../../../engine/numbers';
import { Q, tex, unitTex as u } from '../../../engine/units';
import type { GraphSpec } from '../../../engine/types';

interface P {
  T: number;
  A: number;
  m: number;
}

const amax = (p: P) => (2 * Math.PI / p.T) ** 2 * p.A;

const axes = (): GraphSpec => ({
  x: { label: 'displacement x / m', min: -0.5, max: 0.5, major: 0.1, minor: 0.05 },
  y: { label: 'acceleration a / m s⁻²', min: -5, max: 5, major: 1, minor: 0.5 },
});

/** The ends of the line a = −ω²x, with a rounded to the 0.1 m s⁻² the points snap to. */
const points = (p: P): [number, number][] => {
  const a = Math.round(amax(p) * 10) / 10;
  return [
    [-p.A, a],
    [p.A, -a],
  ];
};

export default defineQuestion({
  id: 'ibp-c1-earthquake-sway',
  version: 1,
  title: 'A tall building swaying in an earthquake',
  courses: ['ib-physics-sl'],
  topic: 'ibp.C.1',
  standards: ['ibp.C.1.1', 'ibp.C.1.2', 'ibp.C.1.5'],
  uses: ['ibp.A.2.1'],
  style: 'IB',
  paper: 'Paper 2 style',
  types: ['calculation', 'graph-drawing', 'multiple-choice'],
  difficulty: 2,

  params: {
    T: { choices: [2, 2.5, 3], base: 2.5, dp: 1 },
    A: { choices: [0.25, 0.3, 0.4], base: 0.3, dp: 2 },
    m: { choices: [60, 70, 80], base: 70 },
  },

  compute: (p, c) => {
    const omega = (2 * Math.PI) / p.T;
    const am = c.carry(omega, 'omega', 3) ** 2 * p.A;
    const F = p.m * c.carry(am, 'am', 3);
    return { omega, am, F };
  },

  stem: ({ d }) =>
    `During an earthquake, the top floor of a tall office building sways from side to side in simple harmonic motion, with a period of ${Q(d.T, 's')} and an amplitude of ${Q(d.A, 'm')}. Tall buildings are designed to bend safely like this rather than break.`,

  parts: [
    {
      label: '(a)',
      marks: 1,
      prompt: () => 'Calculate the angular frequency of the oscillation.',
      response: { kind: 'numeric', answer: 'omega', symbol: '\\omega', unit: 'rad s-1', positive: true },
      solution: ({ d, r }) => [{ math: tex`\omega = \frac{2\pi}{T} = \frac{2\pi}{${d.T}} = ${fmtA(r.omega)}\ ${u('rad s-1')}` }],
      markscheme: ({ r }) => [{ mark: tex`$\omega = ${fmtA(r.omega)}\ ${u('rad s-1')}$` }],
    },
    {
      label: '(b)',
      marks: 2,
      prompt: () => 'Calculate the maximum magnitude of the acceleration of the top floor.',
      response: { kind: 'numeric', answer: 'am', symbol: 'a_{\\max}', unit: 'm s-2', positive: true },
      solution: ({ d, r }) => [{ math: tex`a_{\max} = \omega^2 x_0 = ${fmtW(r.omega)}^2 \times ${d.A} = ${fmtA(r.am)}\ ${u('m s-2')}` }],
      markscheme: ({ r }) => [{ mark: '$a = -\\omega^2 x$ at $x = x_0$' }, { mark: tex`$a_{\max} = ${fmtA(r.am)}\ ${u('m s-2')}$` }, { note: 'Allow ECF from (a).' }],
    },
    {
      label: '(c)',
      marks: 2,
      prompt: ({ d }) => `On the axes, draw the graph of the acceleration $a$ of the top floor against its displacement $x$, for $x$ from $-${d.A}$ m to $+${d.A}$ m. Plot the two ends of the line.`,
      response: { kind: 'graph', axes: () => axes(), expected: ({ p }) => points(p), snap: { x: 0.05, y: 0.1 }, tolerance: { x: 0.025, y: 0.1 }, markBy: 'points' },
      solution: ({ p, d, r }) => [
        {
          text: `In simple harmonic motion $a = -\\omega^2 x$: a straight line through the origin with gradient $-\\omega^2$. It runs from $(-${d.A},\\ +${fmtA(r.am)})$ to $(+${d.A},\\ -${fmtA(r.am)})$ and stops at the amplitude.`,
          graph: { ...axes(), series: [{ points: points(p), showPoints: true }] },
        },
      ],
      markscheme: ({ d, r }) => [
        { mark: tex`Straight line through the origin with a negative gradient` },
        { mark: tex`Ends at $x = \pm ${d.A}$ m, $a = \mp ${fmtA(r.am)}\ ${u('m s-2')}$` },
        { note: 'Online: one mark for each end of the line.' },
      ],
    },
    {
      label: '(d)',
      marks: 1,
      prompt: () => 'Which feature of this graph shows that the motion is simple harmonic?',
      response: {
        kind: 'mcq',
        options: () => [
          { text: 'It is a straight line through the origin with a negative gradient: the acceleration is proportional to the displacement and opposite to it.', correct: true },
          { text: 'The gradient of the line equals $-\\omega$, the angular frequency.' },
          { text: 'The size of the acceleration is greatest when the displacement is zero.' },
          { text: 'The line has the same length on both sides of the origin.' },
        ],
      },
      solution: () => [{ text: 'The defining condition for simple harmonic motion is $a \\propto -x$: the restoring acceleration is proportional to the displacement and always towards the equilibrium position. The gradient is $-\\omega^2$, not $-\\omega$.' }],
      markscheme: () => [{ note: 'Straight line through the origin, negative gradient.' }],
    },
    {
      label: '(e)',
      marks: 2,
      prompt: ({ d }) => `Calculate the maximum horizontal force that the floor must exert on a person of mass ${Q(d.m, 'kg')} standing on the top floor, so that the person moves with it.`,
      response: { kind: 'numeric', answer: 'F', symbol: 'F', unit: 'N', positive: true },
      solution: ({ d, r }) => [{ math: tex`F = m a_{\max} = ${d.m} \times ${fmtW(r.am)} = ${fmtA(r.F)}\ ${u('N')}` }, { text: 'Friction from the floor must provide this force, or the person slides.' }],
      markscheme: ({ r }) => [{ mark: '$F = ma$ with the maximum acceleration' }, { mark: tex`$F = ${fmtA(r.F)}\ ${u('N')}$` }, { note: 'Allow ECF from (b).' }],
    },
    {
      label: '(f)',
      marks: 1,
      prompt: () => 'How do the kinetic energy and the elastic potential energy of the swaying building change as the top floor moves from the equilibrium position to its maximum displacement?',
      response: {
        kind: 'mcq',
        columns: ['Kinetic energy', 'Elastic potential energy'],
        options: () => [
          { cells: ['decreases', 'increases'], correct: true },
          { cells: ['increases', 'decreases'] },
          { cells: ['decreases', 'decreases'] },
          { cells: ['stays the same', 'stays the same'] },
        ],
      },
      solution: () => [{ text: 'The top floor slows down as it moves out, so its kinetic energy decreases, while the building bends more and stores more elastic potential energy. Without damping the total energy stays constant; dampers in real buildings remove energy so that the swaying dies away.' }],
      markscheme: () => [{ note: 'Kinetic decreases, potential increases.' }],
    },
  ],
});
