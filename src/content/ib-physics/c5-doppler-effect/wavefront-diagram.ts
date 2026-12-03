import { defineQuestion } from '../../../engine/define';
import { fmtA } from '../../../engine/numbers';
import { Q, tex, unitTex as u } from '../../../engine/units';
import type { GraphSeries, GraphSpec } from '../../../engine/types';

interface P {
  lam0: number;
  uT: number;
  f: number;
}

const YMAX = 12;

/** A circle of radius r centred at (cx, 0), cut off at |y| = YMAX: one or two arcs. */
const circle = (cx: number, r: number): GraphSeries[] => {
  const arc = (from: number, to: number) => ({
    points: Array.from({ length: 61 }, (_, i) => {
      const a = from + ((to - from) * i) / 60;
      return [Number((cx + r * Math.cos(a)).toFixed(4)), Number((r * Math.sin(a)).toFixed(4))] as [number, number];
    }),
  });
  if (r <= YMAX) return [arc(0, 2 * Math.PI)];
  const m = Math.asin(YMAX / r);
  return [arc(-m, m), arc(Math.PI - m, Math.PI + m)];
};

/** Wavefronts emitted at t = 0, T and 2T from x = −uT, 0 and uT, seen at t = 3T; the dot is the source now. */
const figure = (p: P): GraphSpec => ({
  x: { label: 'x / cm', min: -18, max: 18, major: 2, minor: 1 },
  y: { label: 'y / cm', min: -YMAX, max: YMAX, major: 2, minor: 1 },
  series: [...circle(-p.uT, 3 * p.lam0), ...circle(0, 2 * p.lam0), ...circle(p.uT, p.lam0), { points: [[2 * p.uT, 0]], showPoints: true }],
});

export default defineQuestion({
  id: 'ibp-c5-wavefront-diagram',
  version: 1,
  title: 'Wavefronts from a moving source in a ripple tank',
  courses: ['ib-physics-sl'],
  topic: 'ibp.C.5',
  standards: ['ibp.C.5.1'],
  uses: ['ibp.C.2.2', 'ibp.C.3.1'],
  style: 'IB',
  paper: 'Paper 2 style',
  types: ['graph-reading', 'calculation', 'multiple-choice'],
  difficulty: 2,

  params: {
    lam0: { choices: [4, 5], base: 5 },
    uT: { choices: [1, 2], base: 1 },
    f: { choices: [2, 3, 4, 5], base: 4 },
  },

  compute: (p, c) => {
    const lf = p.lam0 - p.uT;
    const lb = p.lam0 + p.uT;
    const v = p.lam0 * p.f; // cm s⁻¹
    const us = (p.f * (c.carry(lb, 'lb', 3) - c.carry(lf, 'lf', 3))) / 2;
    const ff = v / c.carry(lf, 'lf', 3);
    return { lf, lb, v, us, ff };
  },

  stem: ({ d, r }) =>
    `A dipper vibrating at ${Q(d.f, 'Hz')} moves steadily in the positive $x$ direction across a ripple tank. The diagram shows, from above, three crests it made, one per period; the dot is the dipper now. The waves travel at ${Q(r.v, 'cm s-1')} across the water.`,
  figure: ({ p }) => figure(p),

  parts: [
    {
      label: '(a)',
      marks: 1,
      prompt: () => 'Use the diagram to state the wavelength of the waves in front of the dipper (to its right).',
      response: { kind: 'numeric', answer: 'lf', symbol: '\\lambda', unit: 'cm', positive: true },
      solution: ({ p, r }) => [{ text: `Along the positive $x$-axis the crests are at $x = ${p.lam0 + p.uT}$, $${2 * p.lam0}$ and $${3 * p.lam0 - p.uT}$ cm, so the wavelength is ${r.lf} cm.` }],
      markscheme: ({ r }) => [{ mark: `$\\lambda = ${r.lf}$ cm` }],
    },
    {
      label: '(b)',
      marks: 1,
      prompt: () => 'Use the diagram to state the wavelength of the waves behind the dipper (to its left).',
      response: { kind: 'numeric', answer: 'lb', symbol: '\\lambda', unit: 'cm', positive: true },
      solution: ({ p, r }) => [{ text: `Along the negative $x$-axis the crests are at $x = ${p.uT - p.lam0}$, $${-2 * p.lam0}$ and $${-3 * p.lam0 - p.uT}$ cm, so the wavelength is ${r.lb} cm.` }],
      markscheme: ({ r }) => [{ mark: `$\\lambda = ${r.lb}$ cm` }],
    },
    {
      label: '(c)',
      marks: 2,
      prompt: () => 'Determine the speed of the dipper.',
      response: { kind: 'numeric', answer: 'us', symbol: 'u', unit: 'cm s-1', positive: true },
      solution: ({ d, r }) => [
        { text: 'In one period $T$ the dipper moves $uT$ towards the crest it made last, so the wavelength in front is $(v - u)T$ and behind it is $(v + u)T$. The difference is $2uT$:', math: tex`u = \frac{f(\lambda_\mathrm{behind} - \lambda_\mathrm{front})}{2} = \frac{${d.f} \times (${r.lb} - ${r.lf})}{2} = ${fmtA(r.us)}\ ${u('cm s-1')}` },
      ],
      markscheme: ({ r }) => [{ mark: 'Difference in wavelengths $= 2uT$' }, { mark: tex`$u = ${fmtA(r.us)}\ ${u('cm s-1')}$` }, { note: 'Allow ECF from (a) and (b).' }],
    },
    {
      label: '(d)',
      marks: 1,
      prompt: () => 'Calculate the frequency of the waves arriving at a stationary detector in front of the dipper.',
      response: { kind: 'numeric', answer: 'ff', symbol: 'f', unit: 'Hz', positive: true },
      solution: ({ r }) => [{ text: 'The waves still travel at $v$ through the water, but their wavelength in front is shorter:', math: tex`f = \frac{v}{\lambda} = \frac{${r.v}}{${r.lf}} = ${fmtA(r.ff)}\ ${u('Hz')}` }],
      markscheme: ({ r }) => [{ mark: tex`$f = ${fmtA(r.ff)}\ ${u('Hz')}$` }, { note: 'Allow ECF from (a).' }],
    },
    {
      label: '(e)',
      marks: 1,
      prompt: () => 'How does the speed of the waves in front of the dipper compare with their speed behind it?',
      response: {
        kind: 'mcq',
        ordered: true,
        options: () => [{ text: 'Faster in front' }, { text: 'The same: the speed is set by the water, not by the source', correct: true }, { text: 'Faster behind' }],
      },
      solution: () => [{ text: 'Each crest spreads out from where it was made at the speed of waves in the water, whatever the motion of the source. The moving source changes only the spacing of the crests, so the wavelength and frequency differ in front and behind; the speed does not.' }],
      markscheme: () => [{ note: 'The same.' }],
    },
  ],
});
