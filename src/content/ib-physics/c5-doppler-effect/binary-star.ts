import { defineQuestion } from '../../../engine/define';
import { fmtA, fmtW } from '../../../engine/numbers';
import { Q, tex, unitTex as u } from '../../../engine/units';
import type { GraphSpec } from '../../../engine/types';
import { IB } from '../constants';

interface P {
  P: number;
  a: number;
  q: number;
}

const LAM0 = 656.3; // nm, hydrogen-alpha
const MASS_WORDS: Record<number, string> = { 0.5: 'half the mass of star B', 1.5: '1.5 times the mass of star B', 2: 'twice the mass of star B' };

/** Peak shift for star B, in units of 10⁻² nm: m_A v_A = m_B v_B, so b = q a. */
const bAmp = (p: P) => p.q * p.a;

const axes = (p: P): GraphSpec => {
  const top = 2 * Math.ceil((Math.max(p.a, bAmp(p)) + 1) / 2);
  return {
    x: { label: 't / days', min: 0, max: p.P, major: p.P / 4, minor: p.P / 8 },
    y: { label: 'Δλ / 10⁻² nm', min: -top, max: top, major: 2, minor: 1 },
  };
};

/** Star A's shift, a sin(2πt/P), drawn on the axes. */
const curveA = (p: P): [number, number][] =>
  Array.from({ length: 121 }, (_, i) => {
    const t = (p.P * i) / 120;
    return [Number(t.toFixed(4)), Number((p.a * Math.sin((2 * Math.PI * t) / p.P)).toFixed(4)) || 0] as [number, number];
  });

/** Star B's shift, −b sin(2πt/P): a sine curve like A's, opposite in sign, for the worked solution. */
const curveB = (p: P): [number, number][] =>
  Array.from({ length: 121 }, (_, i) => {
    const t = (p.P * i) / 120;
    return [Number(t.toFixed(4)), Number((-bAmp(p) * Math.sin((2 * Math.PI * t) / p.P)).toFixed(4)) || 0] as [number, number];
  });

/** Star B's shift: opposite in sign to A's, at every quarter period. */
const pointsB = (p: P): [number, number][] =>
  [0, 1, 2, 3, 4].map((k) => [(k * p.P) / 4, [0, -bAmp(p), 0, bAmp(p), 0][k] || 0] as [number, number]);

export default defineQuestion({
  id: 'ibp-c5-binary-star',
  version: 1,
  title: 'Drawing the spectrum shifts of a binary star',
  courses: ['ib-physics-sl'],
  topic: 'ibp.C.5',
  standards: ['ibp.C.5.2', 'ibp.C.5.1'],
  uses: ['ibp.A.2.6', 'ibp.A.2.9'],
  style: 'IB',
  paper: 'Paper 2 style',
  types: ['graph-reading', 'calculation', 'graph-drawing'],
  difficulty: 3,

  params: {
    P: { choices: [4, 6, 8, 10], base: 6 },
    a: { choices: [2, 4, 6], base: 4, dp: 1 },
    q: { choices: [0.5, 1.5, 2], base: 2 },
  },

  compute: (p, c) => {
    const vA = (IB.c * p.a * 1e-2) / LAM0 / 1e3; // km s⁻¹
    const vB = c.carry(vA, 'vA', 3) * p.q;
    const r = (c.carry(vA, 'vA', 3) * 1e3 * p.P * 86400) / (2 * Math.PI);
    return { vA, vB, r };
  },

  stem: ({ p, d }) =>
    `Two stars, A and B, orbit their common centre of mass in circles, once every ${d.P} days. The Earth lies in the plane of their orbits. Star A has ${MASS_WORDS[p.q]}. The graph shows how the shift $\\Delta\\lambda$ of the hydrogen-alpha line in the spectrum of star A varies with time $t$ over one orbit. In the laboratory this line has a wavelength of ${Q(LAM0, 'nm')}; a positive $\\Delta\\lambda$ is an increase in wavelength.`,
  figure: ({ p }) => ({ ...axes(p), series: [{ points: curveA(p) }] }),

  parts: [
    {
      label: '(a)',
      marks: 2,
      prompt: () => 'Use the graph to calculate the greatest speed of star A along the line of sight, in km s⁻¹.',
      response: { kind: 'numeric', answer: 'vA', symbol: 'v_A', unit: 'km s-1', positive: true },
      solution: ({ d, r }) => [{ text: `The greatest shift is $${d.a} \\times 10^{-2}$ nm.`, math: tex`v_A = \frac{c\,\Delta\lambda}{\lambda} = \frac{3.00 \times 10^{8} \times ${d.a} \times 10^{-2}}{${LAM0}} = ${fmtW(r.vA * 1e3)}\ ${u('m s-1')} = ${fmtA(r.vA)}\ ${u('km s-1')}` }],
      markscheme: ({ r }) => [{ mark: '$\\Delta\\lambda/\\lambda = v/c$ with the peak shift' }, { mark: tex`$v_A = ${fmtA(r.vA)}\ ${u('km s-1')}$` }],
    },
    {
      label: '(b)',
      marks: 2,
      prompt: () => 'The centre of mass of the two stars is at rest relative to the Earth, so the total momentum of the stars is zero. Calculate the greatest speed of star B along the line of sight.',
      response: { kind: 'numeric', answer: 'vB', symbol: 'v_B', unit: 'km s-1', positive: true },
      solution: ({ p, d, r }) => [
        { math: tex`m_A v_A = m_B v_B \;\Rightarrow\; v_B = \frac{m_A}{m_B}\,v_A = ${d.q} \times ${fmtW(r.vA)} = ${fmtA(r.vB)}\ ${u('km s-1')}` },
        { text: p.q > 1 ? 'The less massive star, B, moves faster.' : 'The less massive star, A, moves faster.' },
      ],
      markscheme: ({ r }) => [{ mark: 'Momenta equal and opposite: $m_A v_A = m_B v_B$' }, { mark: tex`$v_B = ${fmtA(r.vB)}\ ${u('km s-1')}$` }, { note: 'Allow ECF from (a).' }],
    },
    {
      label: '(c)',
      marks: 3,
      prompt: ({ d }) => `The same line in the spectrum of star B is also shifted. On the axes, which show star A’s graph, draw the graph of the shift for star B by plotting its value at $t = 0$ and every quarter of an orbit until $t = ${d.P}$ days (five points).`,
      response: { kind: 'graph', axes: ({ p }) => ({ ...axes(p), series: [{ points: curveA(p) }] }), expected: ({ p }) => pointsB(p), markBy: 'points', join: 'none' },
      solution: ({ p, d }) => [
        {
          text: `The stars are always on opposite sides of the centre of mass, moving in opposite directions: when A moves away from the Earth, B moves towards it. So B’s shift always has the opposite sign to A’s, and its size is ${d.q} times A’s, since B’s speed is ${d.q} times A’s and $\\Delta\\lambda \\propto v$. Its peaks are at $\\pm${fmtA(bAmp(p))} \\times 10^{-2}$ nm. Like A’s, B’s shift varies sinusoidally (the dashed curve), so between the five points the graph is a smooth curve, not straight lines.`,
          graph: { ...axes(p), series: [{ points: curveA(p) }, { points: curveB(p), dashed: true }, { points: pointsB(p), markersOnly: true }] },
        },
      ],
      markscheme: ({ p }) => [
        { mark: 'Shift opposite in sign to star A’s at every time' },
        { mark: tex`Peaks of $\pm${fmtA(bAmp(p))} \times 10^{-2}$ nm` },
        { mark: 'Zero when A’s shift is zero; same period' },
        { note: 'Online: one mark for every point of the five in the right place, scaled to 3 marks.' },
      ],
    },
    {
      label: '(d)',
      marks: 2,
      prompt: () => 'Calculate the radius of the orbit of star A.',
      response: { kind: 'numeric', answer: 'r', symbol: 'r_A', unit: 'm', positive: true },
      solution: ({ d, r }) => [
        { text: 'Star A moves round its circle at the speed found in (a):', math: tex`v = \frac{2\pi r}{T} \;\Rightarrow\; r_A = \frac{v_A T}{2\pi} = \frac{${fmtW(r.vA)} \times 10^{3} \times ${d.P} \times 86\,400}{2\pi} = ${fmtA(r.r)}\ ${u('m')}` },
      ],
      markscheme: ({ r }) => [{ mark: '$v = 2\\pi r/T$ with $T$ in seconds' }, { mark: tex`$r_A = ${fmtA(r.r)}\ ${u('m')}$` }, { note: 'Allow ECF from (a).' }],
    },
  ],
});
