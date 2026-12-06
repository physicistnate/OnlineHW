/**
 * Archived revision 1 of ibp-c1-buoy-graph, as published before review 11. Assignments made
 * with this revision keep showing it. Do not edit.
 */
import { defineQuestion } from '../../engine/define';
import { fmtA, fmtW } from '../../engine/numbers';
import { tex, unitTex as u } from '../../engine/units';
import type { GraphSpec } from '../../engine/types';

interface P {
  A: number;
  T: number;
  start: string;
}

/** Two periods of the buoy's displacement against time, starting at the top or at the middle (rising). */
const graph = (p: P): GraphSpec => {
  const n = 96;
  const curve = Array.from({ length: n + 1 }, (_, i) => {
    const t = (2 * p.T * i) / n;
    const ph = (2 * Math.PI * t) / p.T;
    return [Number(t.toFixed(4)), Number((p.A * (p.start === 'top' ? Math.cos(ph) : Math.sin(ph))).toFixed(4))] as [number, number];
  });
  return {
    x: { label: 't / s', min: 0, max: 2 * p.T, major: p.T / 2, minor: p.T / 4 },
    y: { label: 'x / m', min: -1, max: 1, major: 0.2, minor: 0.1 },
    series: [{ points: curve }],
  };
};

export default defineQuestion({
  id: 'ibp-c1-buoy-graph',
  version: 1,
  title: 'A buoy bobbing on the sea: amplitude, period and angular frequency from a graph',
  courses: ['ib-physics-sl'],
  topic: 'ibp.C.1',
  standards: ['ibp.C.1.2', 'ibp.C.1.1'],
  style: 'IB',
  paper: 'Paper 2 style',
  types: ['graph-reading', 'calculation', 'multiple-choice'],
  difficulty: 1,

  params: {
    A: { choices: [0.4, 0.5, 0.6, 0.8], base: 0.6, dp: 1 },
    T: { choices: [2, 3, 4, 5], base: 4 },
    start: { choices: ['top', 'middle'], base: 'top' },
  },

  compute: (p, c) => {
    const f = 1 / p.T;
    const w = (2 * Math.PI) / c.carry(p.T, 'T', 3);
    const amax = c.carry(w, 'w', 3) ** 2 * c.carry(p.A, 'A', 3);
    return { A: p.A, T: p.T, f, w, amax };
  },

  stem: () => 'As waves pass, a buoy moves up and down with simple harmonic motion. The graph shows how its vertical displacement $x$ from its equilibrium position varies with time $t$.',
  figure: ({ p }) => graph(p),

  parts: [
    {
      label: '(a)',
      marks: 1,
      prompt: () => 'State the amplitude of the oscillation.',
      response: { kind: 'numeric', answer: 'A', symbol: 'x_0', unit: 'm', positive: true },
      solution: ({ d }) => [{ text: `The amplitude is the greatest displacement from equilibrium: $x_0 = ${d.A}$ m (not the distance from the lowest to the highest point, which is twice as large).` }],
      markscheme: ({ d }) => [{ mark: `$x_0 = ${d.A}$ m` }],
    },
    {
      label: '(b)',
      marks: 1,
      prompt: () => 'State the period of the oscillation.',
      response: { kind: 'numeric', answer: 'T', symbol: 'T', unit: 's', positive: true },
      solution: ({ d }) => [{ text: `One complete cycle, for example from one maximum to the next, takes $T = ${d.T}$ s.` }],
      markscheme: ({ d }) => [{ mark: `$T = ${d.T}$ s` }],
    },
    {
      label: '(c)',
      marks: 1,
      prompt: () => 'Calculate the frequency of the oscillation.',
      response: { kind: 'numeric', answer: 'f', symbol: 'f', unit: 'Hz', positive: true },
      solution: ({ d, r }) => [{ math: tex`f = \frac{1}{T} = \frac{1}{${d.T}} = ${fmtA(r.f)}\ ${u('Hz')}` }],
      markscheme: ({ r }) => [{ mark: tex`$f = ${fmtA(r.f)}\ ${u('Hz')}$` }],
    },
    {
      label: '(d)',
      marks: 1,
      prompt: () => 'Calculate the angular frequency of the oscillation.',
      response: { kind: 'numeric', answer: 'w', symbol: '\\omega', unit: 'rad s-1', positive: true },
      solution: ({ d, r }) => [
        { math: tex`\omega = \frac{2\pi}{T} = \frac{2\pi}{${d.T}} = ${fmtA(r.w)}\ ${u('rad s-1')}` },
        { text: 'The angular frequency is how fast the phase of the motion advances: $2\\pi$ radians in every period.' },
      ],
      markscheme: ({ r }) => [{ mark: tex`$\omega = ${fmtA(r.w)}\ ${u('rad s-1')}$` }, { note: 'Allow ECF from (b).' }],
    },
    {
      label: '(e)',
      marks: 2,
      prompt: () => 'Use $a = -\\omega^2x$ to calculate the greatest acceleration of the buoy.',
      response: { kind: 'numeric', answer: 'amax', symbol: 'a', unit: 'm s-2', positive: true },
      solution: ({ d, r }) => [{ text: 'The acceleration is greatest where the displacement is greatest:', math: tex`a = \omega^2x_0 = ${fmtW(r.w)}^2 \times ${d.A} = ${fmtA(r.amax)}\ ${u('m s-2')}` }],
      markscheme: ({ r }) => [{ mark: 'Largest at $x = x_0$' }, { mark: tex`$a = ${fmtA(r.amax)}\ ${u('m s-2')}$` }, { note: 'Allow ECF from (a) and (d).' }],
    },
    {
      label: '(f)',
      marks: 1,
      prompt: () => 'Where is the buoy moving fastest?',
      response: {
        kind: 'mcq',
        options: () => [
          { text: 'As it passes through its equilibrium position, $x = 0$, where the gradient of the graph is steepest.', correct: true },
          { text: 'At its highest point, where its displacement is greatest.' },
          { text: 'At its lowest point, where its acceleration is greatest.' },
          { text: 'It moves at the same speed throughout the oscillation.' },
        ],
      },
      solution: () => [{ text: 'The velocity is the gradient of the displacement–time graph. It is steepest where the graph crosses $x = 0$, and zero at the maxima and minima, where the buoy turns round.' }],
      markscheme: () => [{ note: 'At the equilibrium position.' }],
    },
  ],
});
