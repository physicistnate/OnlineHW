import { defineQuestion } from '../../../engine/define';
import { fmt, fmtA, fmtW } from '../../../engine/numbers';
import { Q, tex, unitTex as u } from '../../../engine/units';
import type { GraphSpec } from '../../../engine/types';

interface P {
  lam: number;
  T: number;
  A: number;
  dir: string;
  n: number;
}

/** +1 for a wave travelling to the right (+x), −1 to the left. */
const sgn = (p: P) => (p.dir === 'right' ? 1 : -1);
/** Displacement (cm) at position x (m) and time t (s): y = A sin(2πx/λ ∓ 2πt/T). */
const y = (p: P, x: number, t: number) => p.A * Math.sin((2 * Math.PI * x) / p.lam - (sgn(p) * 2 * Math.PI * t) / p.T);
const clean = (v: number) => Math.round(v * 1e6) / 1e6 || 0;
/** Position of particle P (m): n quarter-wavelengths from the end. */
const xP = (p: P) => (p.n * p.lam) / 4;

const figure = (p: P): GraphSpec => ({
  x: { label: 'x / m', min: 0, max: 2 * p.lam, major: p.lam / 4, minor: p.lam / 8 },
  y: { label: 'y / cm', min: -6, max: 6, major: 2, minor: 1 },
  series: [
    { points: Array.from({ length: 97 }, (_, i) => [clean((2 * p.lam * i) / 96), clean(y(p, (2 * p.lam * i) / 96, 0))] as [number, number]) },
    { points: [[clean(xP(p)), clean(y(p, xP(p), 0))]], showPoints: true },
  ],
});

const axes = (p: P): GraphSpec => ({
  x: { label: 't / s', min: 0, max: 1.25 * p.T, major: p.T / 4, minor: p.T / 8 },
  y: { label: 'y / cm', min: -6, max: 6, major: 2, minor: 1 },
});

/** The motion of P every quarter period. */
const points = (p: P): [number, number][] => [0, 1, 2, 3, 4].map((k) => [clean((k * p.T) / 4), clean(y(p, xP(p), (k * p.T) / 4))]);

/** P's velocity at t = 0: +1 up, −1 down, 0 at rest. */
const startMotion = (p: P) => {
  const v = -sgn(p) * Math.cos((2 * Math.PI * xP(p)) / p.lam);
  return Math.abs(v) < 1e-9 ? 0 : Math.sign(v);
};

export default defineQuestion({
  id: 'ibp-c2-rope-wave',
  version: 1,
  title: 'A wave on a rope: from the displacement–distance graph to the motion of one point',
  courses: ['ib-physics-sl'],
  topic: 'ibp.C.2',
  standards: ['ibp.C.2.3', 'ibp.C.2.2', 'ibp.C.2.1'],
  style: 'IB',
  paper: 'Paper 2 style',
  types: ['graph-reading', 'graph-drawing', 'calculation', 'multiple-choice'],
  difficulty: 3,

  params: {
    lam: { choices: [0.8, 1.2, 1.6, 2], base: 1.2, dp: 1 },
    T: { choices: [0.2, 0.4, 0.5], base: 0.4, dp: 1 },
    A: { choices: [2, 3, 4, 5], base: 4 },
    dir: { choices: ['right', 'left'], base: 'right' },
    n: { choices: [1, 2, 4, 6, 7], base: 2 },
  },

  compute: (p, c) => {
    const v = p.lam / p.T;
    const f = v / c.carry(p.lam, 'lam', 3);
    return { A: p.A, lam: p.lam, v, f, xP: xP(p) };
  },

  stem: ({ p, r }) =>
    `A transverse wave travels to the ${p.dir} along a long rope at a speed of ${Q(fmt(r.v, 2), 'm s-1')}. The graph shows the displacement $y$ of the rope against the distance $x$ along it at time $t = 0$. The dot marks a point P on the rope, at $x = ${fmtA(r.xP)}$ m.`,
  figure: ({ p }) => figure(p),

  parts: [
    {
      label: '(a)',
      marks: 1,
      prompt: () => 'State the amplitude of the wave, in cm.',
      response: { kind: 'numeric', answer: 'A', symbol: 'A', unit: 'cm', positive: true },
      solution: ({ d }) => [{ text: `The amplitude is the greatest displacement from the undisturbed position: $A = ${d.A}$ cm.` }],
      markscheme: ({ d }) => [{ mark: `$A = ${d.A}$ cm` }],
    },
    {
      label: '(b)',
      marks: 1,
      prompt: () => 'State the wavelength of the wave.',
      response: { kind: 'numeric', answer: 'lam', symbol: '\\lambda', unit: 'm', positive: true },
      solution: ({ d }) => [{ text: `The graph repeats itself every $\\lambda = ${d.lam}$ m (for example, from one crest to the next). There are two whole wavelengths on the graph.` }],
      markscheme: ({ d }) => [{ mark: `$\\lambda = ${d.lam}$ m` }],
    },
    {
      label: '(c)',
      marks: 1,
      prompt: () => 'Calculate the frequency of the wave.',
      response: { kind: 'numeric', answer: 'f', symbol: 'f', unit: 'Hz', positive: true },
      solution: ({ d, r }) => [{ math: tex`v = f\lambda \;\Rightarrow\; f = \frac{v}{\lambda} = \frac{${fmt(r.v, 2)}}{${d.lam}} = ${fmtA(r.f)}\ ${u('Hz')}` }],
      markscheme: ({ r }) => [{ mark: tex`$f = ${fmtA(r.f)}\ ${u('Hz')}$` }, { note: 'Allow ECF from (b).' }],
    },
    {
      label: '(d)',
      marks: 3,
      prompt: () => 'On the axes, draw the graph of the displacement $y$ of point P against time $t$ for one period, starting at $t = 0$. Plot the displacement every quarter of a period.',
      response: { kind: 'graph', axes: ({ p }) => axes(p), expected: ({ p }) => points(p), markBy: 'points', join: 'none' },
      solution: ({ p, d, r }) => {
        const start = clean(y(p, xP(p), 0));
        const m = startMotion(p);
        const towards = p.dir === 'right' ? 'left' : 'right';
        return [
          { text: `The period is $T = 1/f = 1/${fmtW(r.f)} = ${d.T}$ s. At $t = 0$, P has displacement ${start} cm (read from the graph).` },
          {
            text:
              m === 0
                ? `P is at a ${start > 0 ? 'crest' : 'trough'}, so it is momentarily at rest and next moves ${start > 0 ? 'down' : 'up'}.`
                : `To find which way P moves, look at the rope just to its ${towards}, where the wave is coming from: what is there now reaches P a moment later. That part of the rope is ${m > 0 ? 'above' : 'below'} P, so P moves ${m > 0 ? 'up' : 'down'} first.`,
          },
          { text: `P then moves with simple harmonic motion: a quarter period later it is at the next extreme or back at $y = 0$, and after one period it is where it started.`, graph: { ...axes(p), series: [{ points: Array.from({ length: 81 }, (_, i) => [clean((p.T * i) / 80), clean(y(p, xP(p), (p.T * i) / 80))] as [number, number]) }, { points: points(p), markersOnly: true }] } },
        ];
      },
      markscheme: ({ p }) => {
        const pts = points(p);
        return [
          { mark: `Starts at $y = ${pts[0][1]}$ cm and moves ${startMotion(p) === 0 ? (pts[0][1] > 0 ? 'down' : 'up') : startMotion(p) > 0 ? 'up' : 'down'} first` },
          { mark: `Sinusoidal with amplitude ${p.A} cm` },
          { mark: `Period ${p.T} s: back to $y = ${pts[0][1]}$ cm at $t = ${p.T}$ s` },
          { note: 'Online: one mark for every point of the five in the right place, scaled to 3 marks.' },
        ];
      },
    },
    {
      label: '(e)',
      marks: 1,
      prompt: () => 'What is the velocity of point P at $t = 0$?',
      response: {
        kind: 'mcq',
        ordered: true,
        options: ({ p }) => [
          { text: 'Upwards', correct: startMotion(p) > 0 },
          { text: 'Downwards', correct: startMotion(p) < 0 },
          { text: 'Zero', correct: startMotion(p) === 0 },
          { text: `To the ${p.dir}, along the rope with the wave` },
        ],
      },
      solution: ({ p }) => [
        {
          text:
            startMotion(p) === 0
              ? 'P is at an extreme of its motion (a crest or a trough), where it is momentarily at rest.'
              : `P is passing through its equilibrium position, where it moves fastest: ${startMotion(p) > 0 ? 'upwards' : 'downwards'}, as in (d). It never moves along the rope: the wave carries energy along the rope, not the rope itself.`,
        },
      ],
      markscheme: ({ p }) => [{ note: startMotion(p) === 0 ? 'Zero (P is at a crest or a trough).' : startMotion(p) > 0 ? 'Upwards.' : 'Downwards.' }],
    },
  ],
});
