import { defineQuestion } from '../../../engine/define';
import { fmtA, fmtW } from '../../../engine/numbers';
import { Q, tex, unitTex as u } from '../../../engine/units';
import type { GraphSpec } from '../../../engine/types';

interface P {
  lam: number;
  A: number;
}

/** Displacement of the air (μm, positive to the right) against position (m) at one instant. */
const figure = (p: P): GraphSpec => ({
  x: { label: 'x / m', min: 0, max: 2 * p.lam, major: p.lam / 4, minor: p.lam / 8 },
  y: { label: 'displacement / μm', min: -8, max: 8, major: 2, minor: 1 },
  series: [
    {
      points: Array.from({ length: 97 }, (_, i) => {
        const x = (2 * p.lam * i) / 96;
        return [Number(x.toFixed(5)), Number((p.A * Math.sin((2 * Math.PI * x) / p.lam)).toFixed(5)) || 0] as [number, number];
      }),
    },
  ],
});

const V_AIR = 340;
const V_WATER = 1500;

export default defineQuestion({
  id: 'ibp-c2-sound-wave-graph',
  version: 1,
  title: 'A sound wave: compressions and rarefactions from a displacement–distance graph',
  courses: ['ib-physics-sl'],
  topic: 'ibp.C.2',
  standards: ['ibp.C.2.4', 'ibp.C.2.3', 'ibp.C.2.2'],
  style: 'IB',
  paper: 'Paper 2 style',
  types: ['graph-reading', 'calculation', 'multiple-choice'],
  difficulty: 3,

  params: {
    lam: { choices: [0.4, 0.5, 0.8, 1], base: 0.8, dp: 1 },
    A: { choices: [2, 4, 6], base: 4 },
  },

  compute: (p, c) => {
    const f = V_AIR / c.carry(p.lam, 'lam', 3);
    const lamW = V_WATER / c.carry(f, 'f', 3);
    return { A: p.A, lam: p.lam, f, lamW };
  },

  stem: () =>
    `A loudspeaker plays a steady note. The graph shows, at one instant, the displacement of layers of air from their undisturbed positions against the distance $x$ from the loudspeaker. A positive displacement is away from the loudspeaker (to the right). The speed of sound in air is ${Q(V_AIR, 'm s-1')}.`,
  figure: ({ p }) => figure(p),

  parts: [
    {
      label: '(a)',
      marks: 1,
      prompt: () => 'State the amplitude of the oscillation of the air, in μm.',
      response: { kind: 'numeric', answer: 'A', symbol: 'A', unit: 'μm', positive: true },
      solution: ({ d }) => [{ text: `The greatest displacement of a layer of air is ${d.A} μm. (The air moves back and forth by only a few micrometres even for a loud sound.)` }],
      markscheme: ({ d }) => [{ mark: `${d.A} μm` }],
    },
    {
      label: '(b)',
      marks: 1,
      prompt: () => 'State the wavelength of the sound.',
      response: { kind: 'numeric', answer: 'lam', symbol: '\\lambda', unit: 'm', positive: true },
      solution: ({ d }) => [{ text: `The pattern repeats every $\\lambda = ${d.lam}$ m.` }],
      markscheme: ({ d }) => [{ mark: `$\\lambda = ${d.lam}$ m` }],
    },
    {
      label: '(c)',
      marks: 1,
      prompt: () => 'Calculate the frequency of the note.',
      response: { kind: 'numeric', answer: 'f', symbol: 'f', unit: 'Hz', positive: true },
      solution: ({ d, r }) => [{ math: tex`f = \frac{v}{\lambda} = \frac{${V_AIR}}{${d.lam}} = ${fmtA(r.f)}\ ${u('Hz')}` }],
      markscheme: ({ r }) => [{ mark: tex`$f = ${fmtA(r.f)}\ ${u('Hz')}$` }, { note: 'Allow ECF from (b).' }],
    },
    {
      label: '(d)',
      marks: 1,
      prompt: ({ d }) => `At which position between $x = 0$ and $x = ${d.lam}$ m is the centre of a compression?`,
      response: {
        kind: 'mcq',
        ordered: true,
        options: ({ p }) =>
          [1, 2, 3, 4].map((k) => ({ text: `$x = ${Number(((k * p.lam) / 4).toFixed(3))}$ m`, correct: k === 2 })),
      },
      solution: ({ p }) => [
        {
          text: `At a compression the layers of air on both sides have moved towards it. Just to the left of $x = ${Number((p.lam / 2).toFixed(3))}$ m the displacement is positive (air moved right, towards it); just to the right it is negative (air moved left, towards it). So the air is crowded together there: a compression, at a point of zero displacement. At $x = ${p.lam}$ m the air on both sides has moved away: a rarefaction. Where the displacement is greatest the air is at its normal spacing.`,
        },
      ],
      markscheme: ({ p }) => [{ note: `x = ${Number((p.lam / 2).toFixed(3))} m (zero displacement, neighbours displaced towards it).` }],
    },
    {
      label: '(e)',
      marks: 2,
      prompt: () => `The sound passes into water, where it travels at ${Q(V_WATER, 'm s-1')}. Calculate its wavelength in the water.`,
      response: { kind: 'numeric', answer: 'lamW', symbol: '\\lambda', unit: 'm', positive: true },
      solution: ({ r }) => [
        { text: 'The frequency is set by the source, so it does not change when the sound enters the water; the wavelength changes with the speed.', math: tex`\lambda = \frac{v}{f} = \frac{${V_WATER}}{${fmtW(r.f)}} = ${fmtA(r.lamW)}\ ${u('m')}` },
      ],
      markscheme: ({ r }) => [{ mark: 'Same frequency in water' }, { mark: tex`$\lambda = ${fmtA(r.lamW)}\ ${u('m')}$` }, { note: 'Allow ECF from (c).' }],
    },
  ],
});
