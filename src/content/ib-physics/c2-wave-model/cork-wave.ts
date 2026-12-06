import { defineQuestion } from '../../../engine/define';
import { fmt, fmtA, fmtW } from '../../../engine/numbers';
import { Q, tex, unitTex as u } from '../../../engine/units';
import type { GraphSpec } from '../../../engine/types';

/** How the cork starts at t = 0, as a function of the phase θ = 2πt/T. */
const STARTS: Record<string, { motion: (th: number) => number; words: string }> = {
  up: { motion: Math.sin, words: 'at its equilibrium position, moving up' },
  down: { motion: (th) => -Math.sin(th), words: 'at its equilibrium position, moving down' },
  top: { motion: Math.cos, words: 'at its highest point' },
  bottom: { motion: (th) => -Math.cos(th), words: 'at its lowest point' },
};

interface P {
  lam: number;
  T: number;
  A: number;
  start: string;
}

const clean = (v: number) => Math.round(v * 1e6) / 1e6 || 0;
/** Displacement of the cork (cm) at time t (s). */
const cork = (p: P, t: number) => p.A * STARTS[p.start].motion((2 * Math.PI * t) / p.T);
/** The wave travels in +x, so the water at x does now what the cork did x/v earlier: y(x, 0) = y_cork(−x/v). */
const surface = (p: P, x: number) => cork(p, (-x / p.lam) * p.T);

const figure = (p: P): GraphSpec => ({
  x: { label: 't / s', min: 0, max: 2 * p.T, major: p.T / 2, minor: p.T / 4 },
  y: { label: 'y / cm', min: -4, max: 4, major: 1, minor: 0.5 },
  series: [{ points: Array.from({ length: 97 }, (_, i) => [clean((2 * p.T * i) / 96), clean(cork(p, (2 * p.T * i) / 96))] as [number, number]) }],
});

const axes = (p: P): GraphSpec => ({
  x: { label: 'x / cm', min: 0, max: 1.25 * p.lam, major: p.lam / 4, minor: p.lam / 8 },
  y: { label: 'y / cm', min: -4, max: 4, major: 1, minor: 0.5 },
});

const points = (p: P): [number, number][] => [0, 1, 2, 3, 4].map((k) => [clean((k * p.lam) / 4), clean(surface(p, (k * p.lam) / 4))]);

export default defineQuestion({
  id: 'ibp-c2-cork-wave',
  version: 1,
  title: 'A cork on a ripple tank: from the displacement–time graph to the shape of the wave',
  courses: ['ib-physics-sl'],
  topic: 'ibp.C.2',
  standards: ['ibp.C.2.3', 'ibp.C.2.2', 'ibp.C.2.1'],
  style: 'IB',
  paper: 'Paper 2 style',
  types: ['graph-reading', 'graph-drawing', 'calculation', 'multiple-choice'],
  difficulty: 3,

  params: {
    lam: { choices: [8, 12, 16, 20], base: 12 },
    T: { choices: [0.4, 0.5, 0.8], base: 0.4, dp: 1 },
    A: { choices: [1, 2, 3], base: 2 },
    start: { choices: Object.keys(STARTS), base: 'up' },
  },

  compute: (p, c) => {
    const v = p.lam / 100 / p.T; // m s⁻¹
    const lam = v * c.carry(p.T, 'T', 3) * 100; // cm
    return { T: p.T, v, lam };
  },

  stem: ({ r }) =>
    `Water waves travel across a ripple tank in the positive $x$ direction at ${Q(fmt(r.v, 2), 'm s-1')}. A small cork floats on the water at $x = 0$. The graph shows how the vertical displacement $y$ of the cork varies with time $t$.`,
  figure: ({ p }) => figure(p),

  parts: [
    {
      label: '(a)',
      marks: 1,
      prompt: () => 'State the period of the waves.',
      response: { kind: 'numeric', answer: 'T', symbol: 'T', unit: 's', positive: true },
      solution: ({ d }) => [{ text: `The cork makes one complete oscillation every $T = ${d.T}$ s, the period of the waves. The graph shows two periods.` }],
      markscheme: ({ d }) => [{ mark: `$T = ${d.T}$ s` }],
    },
    {
      label: '(b)',
      marks: 1,
      prompt: () => 'Calculate the wavelength of the waves, in cm.',
      response: { kind: 'numeric', answer: 'lam', symbol: '\\lambda', unit: 'cm', positive: true },
      solution: ({ d, r }) => [{ math: tex`\lambda = \frac{v}{f} = vT = ${fmt(r.v, 2)} \times ${d.T} = ${fmtW(r.lam / 100)}\ \mathrm{m} = ${fmtA(r.lam)}\ ${u('cm')}` }],
      markscheme: ({ r }) => [{ mark: tex`$\lambda = ${fmtA(r.lam)}\ ${u('cm')}$` }, { note: 'Allow ECF from (a).' }],
    },
    {
      label: '(c)',
      marks: 3,
      prompt: () =>
        'On the axes, draw the shape of the water surface at $t = 0$, from the cork at $x = 0$ to one wavelength away. Plot the displacement $y$ every quarter of a wavelength. (Hint: the wave moves in the positive $x$ direction, so the water a distance $x$ from the cork is now doing what the cork did a time $x/v$ ago.)',
      response: { kind: 'graph', axes: ({ p }) => axes(p), expected: ({ p }) => points(p), markBy: 'points', join: 'none' },
      solution: ({ p, d, r }) => {
        const pts = points(p);
        return [
          { text: `At $t = 0$ the cork is ${STARTS[p.start].words}, so $y = ${pts[0][1]}$ cm at $x = 0$.` },
          { text: `The water a quarter of a wavelength away ($x = ${pts[1][0]}$ cm) is a quarter of a period behind the cork: it is doing now what the cork did at $t = -T/4$, which is what the cork does again at $t = 3T/4$ (read from the graph: $y = ${pts[1][1]}$ cm). In the same way, the water at $x = \\lambda/2$ is where the cork is at $t = T/2$, and at $x = 3\\lambda/4$ where the cork is at $t = T/4$.` },
          { text: `So the surface reads $${pts.map(([, yy]) => yy).join(',\\ ')}$ cm at $x = ${pts.map(([xx]) => xx).join(',\\ ')}$ cm: a sine curve of amplitude ${d.A} cm and wavelength ${fmtA(r.lam)} cm.`, graph: { ...axes(p), series: [{ points: Array.from({ length: 81 }, (_, i) => [clean((p.lam * i) / 80), clean(surface(p, (p.lam * i) / 80))] as [number, number]) }, { points: pts, markersOnly: true }] } },
        ];
      },
      markscheme: ({ p }) => {
        const pts = points(p);
        return [
          { mark: `$y = ${pts[0][1]}$ cm at $x = 0$ and at $x = \\lambda$` },
          { mark: `$y = ${pts[1][1]}$ cm at $x = \\lambda/4$ (the water there is a quarter of a period behind the cork)` },
          { mark: `$y = ${pts[2][1]}$ cm at $x = \\lambda/2$ and $${pts[3][1]}$ cm at $x = 3\\lambda/4$` },
          { note: 'Online: one mark for every point of the five in the right place, scaled to 3 marks.' },
        ];
      },
    },
    {
      label: '(d)',
      marks: 1,
      prompt: () => 'Many waves pass the cork. Where is the cork after they have passed?',
      response: {
        kind: 'mcq',
        options: () => [
          { text: 'Still at $x = 0$: it only bobs up and down, because the waves transfer energy, not water.', correct: true },
          { text: 'Further along in the positive $x$ direction, carried by the waves.' },
          { text: 'Further back in the negative $x$ direction, pushed by the troughs.' },
          { text: 'At the bottom of the tank: the waves push it down.' },
        ],
      },
      solution: () => [{ text: 'Each part of the water surface oscillates about a fixed position. The wave pattern, and the energy it carries, moves across the tank; the water (and the cork) does not.' }],
      markscheme: () => [{ note: 'At x = 0: energy, not matter, is transferred.' }],
    },
  ],
});
