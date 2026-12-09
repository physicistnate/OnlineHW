import { defineQuestion } from '../../../engine/define';
import { fmt, fmtA, fmtW } from '../../../engine/numbers';
import { Q, tex, unitTex as u } from '../../../engine/units';
import { IB } from '../constants';

/** Half-life of muons in their rest frame, μs. */
const HALF_LIFE = 1.5;

export default defineQuestion({
  id: 'ibp-a5-muon-decay',
  version: 1,
  title: 'Muons from the upper atmosphere reach the ground',
  courses: ['ib-physics-hl'],
  level: 'HL',
  topic: 'ibp.A.5',
  standards: ['ibp.A.5.10', 'ibp.A.5.6', 'ibp.A.5.7', 'ibp.A.5.4', 'ibp.A.5.5'],
  style: 'IB',
  paper: 'Paper 2 style',
  types: ['calculation'],
  difficulty: 2,

  params: {
    H: { min: 8, max: 12, step: 0.5, base: 10, dp: 1 },
    v: { choices: [0.985, 0.99, 0.992, 0.994, 0.995, 0.996, 0.998], base: 0.99, dp: 3 },
  },

  compute: (p, c) => {
    const gamma = 1 / Math.sqrt(1 - p.v ** 2);
    // Journey time in the Earth's frame, in μs.
    const tE = ((p.H * 1000) / (p.v * IB.c)) * 1e6;
    // Each is written down once and reused (γ to at least 3 s.f.).
    const g = c.carry(gamma, 'gamma', 3);
    // A Lorentz factor is never less than 1: γ = 0.50 from (a) earns nothing later.
    c.assume(g >= 1);
    const t = c.carry(tE, 'tE');
    const tau = t / g;
    // Or in the muons' frame: the contracted distance at the same speed.
    const tau__contracted = (((p.H * 1000) / g) / (p.v * IB.c)) * 1e6;
    const n = c.carry(tau, 'tau', 3) / HALF_LIFE;
    // Or in the Earth's frame: the journey time over the dilated half-life γT½.
    const n__earth = t / (g * HALF_LIFE);
    const L = p.H / g;
    const nNaive = tE / HALF_LIFE;
    return { gamma, tE, tau, tau__contracted, n, n__earth, L, nNaive, survive: 0.5 ** n, naive: 0.5 ** nNaive };
  },

  stem: ({ d }) =>
    `Muons are produced by cosmic rays at a height of ${Q(d.H, 'km')} above the ground and travel vertically downwards at a speed of $${d.v}c$ relative to the ground. In their own rest frame, muons have a half-life of ${Q(HALF_LIFE, 'μs')}: the number of muons in a sample halves every ${Q(HALF_LIFE, 'μs')}.`,

  parts: [
    {
      label: '(a)',
      marks: 1,
      prompt: () => 'Calculate the Lorentz factor $\\gamma$ for the muons.',
      response: { kind: 'numeric', answer: 'gamma', symbol: '\\gamma', positive: true },
      solution: ({ d, r }) => [{ math: tex`\gamma = \frac{1}{\sqrt{1 - \dfrac{v^2}{c^2}}} = \frac{1}{\sqrt{1 - ${d.v}^2}} = ${fmtA(r.gamma)}` }],
      markscheme: ({ r }) => [{ mark: tex`$\gamma = ${fmtA(r.gamma)}$` }],
    },
    {
      label: '(b)',
      marks: 1,
      prompt: () => 'Calculate the time the muons take to reach the ground, measured in the frame of the ground.',
      response: { kind: 'numeric', answer: 'tE', symbol: 't', unit: 'μs', positive: true },
      solution: ({ d, r }) => [
        { math: tex`t = \frac{H}{v} = \frac{${d.H} \times 10^{3}\ \mathrm{m}}{${d.v} \times 3.0 \times 10^{8}\ \mathrm{m\,s^{-1}}} = ${fmtW(r.tE / 1e6)}\ \mathrm{s} = ${fmtA(r.tE)}\ ${u('μs')}` },
      ],
      markscheme: ({ r }) => [{ mark: tex`$t = ${fmtA(r.tE)}\ ${u('μs')}$` }],
    },
    {
      label: '(c)',
      marks: 2,
      prompt: () => 'Calculate the time the muons take to reach the ground, measured in the rest frame of the muons.',
      response: { kind: 'numeric', answer: 'tau', symbol: '\\Delta t_0', unit: 'μs', positive: true },
      solution: ({ r }) => [
        {
          text: 'The two events, the production of a muon and its arrival at the ground, happen at the same place in the muon’s frame, so a muon’s own clock measures the proper time between them. The ground observer measures a longer, dilated time: $\\Delta t = \\gamma\\Delta t_0$.',
          math: tex`\Delta t_0 = \frac{\Delta t}{\gamma} = \frac{${fmtW(r.tE)}}{${fmtW(r.gamma)}} = ${fmtA(r.tau)}\ ${u('μs')}`,
        },
        {
          text: 'Check in the muons’ frame: the ground rushes towards them at the same speed, but the thickness of atmosphere they cross is contracted to $H/\\gamma$.',
          math: tex`\Delta t_0 = \frac{H/\gamma}{v} = ${fmtA(r.tau__contracted)}\ ${u('μs')}`,
        },
      ],
      markscheme: ({ r }) => [
        { mark: 'The muons’ clocks measure the proper time: $\\Delta t_0 = \\Delta t/\\gamma$' },
        { mark: tex`$\Delta t_0 = ${fmtA(r.tau)}\ ${u('μs')}$` },
        { note: 'Allow ECF from (a) and (b).' },
      ],
    },
    {
      label: '(d)',
      marks: 2,
      prompt: () => 'Calculate the number of half-lives that pass for the muons during their journey.',
      response: { kind: 'numeric', answer: 'n', symbol: 'n', positive: true },
      solution: ({ r }) => [
        {
          text: 'The half-life is measured in the muons’ rest frame, so compare it with the time in that frame.',
          math: tex`n = \frac{\Delta t_0}{T_{1/2}} = \frac{${fmtW(r.tau)}}{${HALF_LIFE}} = ${fmtA(r.n)}`,
        },
        {
          text: `The same number comes from the ground frame, where the muons’ half-life is dilated to $\\gamma T_{1/2}$: $n = \\Delta t/(\\gamma T_{1/2}) = ${fmtA(r.n__earth)}$. A fraction of about $\\left(\\tfrac{1}{2}\\right)^{n} = ${fmt(r.survive, 2)}$ of the muons reaches the ground. Without relativity, $${fmtA(r.nNaive)}$ half-lives would pass and only about $${fmt(r.naive, 2)}$ of them would survive, far fewer than are detected: this is evidence for time dilation and length contraction.`,
        },
      ],
      markscheme: ({ r }) => [{ mark: 'Proper time divided by the (proper) half-life' }, { mark: tex`$n = ${fmtA(r.n)}$` }, { note: 'Allow ECF from (c).' }],
    },
    {
      label: '(e)',
      marks: 1,
      prompt: () => 'Calculate the thickness of the atmosphere that the muons travel through, measured in the rest frame of the muons.',
      response: { kind: 'numeric', answer: 'L', symbol: 'L', unit: 'km', positive: true },
      solution: ({ d, r }) => [
        {
          text: 'In the muons’ frame the atmosphere moves, so its thickness, a proper length in the ground frame, is contracted.',
          math: tex`L = \frac{L_0}{\gamma} = \frac{${d.H}}{${fmtW(r.gamma)}} = ${fmtA(r.L)}\ ${u('km')}`,
        },
      ],
      markscheme: ({ r }) => [{ mark: tex`$L = ${fmtA(r.L)}\ ${u('km')}$` }, { note: 'Allow ECF from (a).' }],
    },
  ],
});
