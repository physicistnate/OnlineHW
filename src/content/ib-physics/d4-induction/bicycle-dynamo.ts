import { defineQuestion } from '../../../engine/define';
import { fmtA, fmtW } from '../../../engine/numbers';
import { Q, tex, unitTex as u } from '../../../engine/units';

const peak = (p: { v: number; r: number; N: number; B: number; A: number }) => p.N * p.B * p.A * 1e-4 * (p.v / (p.r / 100));

export default defineQuestion({
  id: 'ibp-d4-bicycle-dynamo',
  version: 1,
  title: 'A bicycle dynamo: angular velocity, peak emf and frequency',
  courses: ['ib-physics-hl'],
  level: 'HL',
  topic: 'ibp.D.4',
  standards: ['ibp.D.4.4'],
  uses: ['ibp.A.2.9'],
  style: 'IB',
  paper: 'Paper 2 style',
  types: ['calculation'],
  difficulty: 2,

  params: {
    v: { choices: [3, 4, 5, 6, 8], base: 5 },
    r: { choices: [0.8, 1.0, 1.2, 1.5], base: 1.0, dp: 1 },
    N: { choices: [100, 200, 300, 400], base: 200 },
    B: { choices: [0.05, 0.1, 0.15, 0.2], base: 0.1, dp: 2 },
    A: { choices: [1.0, 1.5, 2.0, 2.5], base: 2.0, dp: 1 },
    target: { choices: [6, 9, 12], base: 6 },
  },
  // A peak emf of a few volts now, and a cycling speed for the target that a cyclist could reach.
  constraint: (p) => {
    const e0 = peak(p);
    const vT = (p.target / e0) * p.v;
    return e0 >= 0.5 && e0 < p.target && vT <= 15;
  },

  compute: (p, c) => {
    const w = p.v / (p.r / 100);
    const wc = c.carry(w, 'w');
    const e0 = p.N * p.B * p.A * 1e-4 * wc;
    const f = wc / (2 * Math.PI);
    // The peak emf is proportional to the speed.
    const vT = (p.target / c.carry(e0, 'e0')) * p.v;
    return { w, e0, f, vT };
  },

  stem: ({ d }) =>
    `A bicycle dynamo has a small drive wheel of radius ${Q(d.r, 'cm')} that presses against the tyre and turns without slipping. Inside the dynamo, a coil of ${d.N} turns, each of area ${Q(d.A, 'cm^2')}, turns with the drive wheel in a uniform magnetic field of ${Q(d.B, 'T')}, about an axis perpendicular to the field. The bicycle moves at ${Q(d.v, 'm s-1')}.`,

  parts: [
    {
      label: '(a)',
      marks: 1,
      prompt: () => 'Calculate the angular velocity of the coil.',
      response: { kind: 'numeric', answer: 'w', symbol: '\\omega', unit: 'rad s-1', positive: true },
      solution: ({ d, r }) => [
        { text: 'The rim of the drive wheel moves at the same speed as the tyre, which is the speed of the bicycle:', math: tex`\omega = \frac{v}{r} = \frac{${d.v}}{${fmtW(Number(d.r) / 100)}} = ${fmtA(r.w)}\ ${u('rad s-1')}` },
      ],
      markscheme: ({ r }) => [{ mark: tex`$\omega = ${fmtA(r.w)}\ ${u('rad s-1')}$` }],
    },
    {
      label: '(b)',
      marks: 2,
      prompt: () => 'Calculate the peak emf of the dynamo.',
      response: { kind: 'numeric', answer: 'e0', symbol: '\\varepsilon_0', unit: 'V', positive: true },
      solution: ({ d, r }) => [
        {
          text: 'The flux linkage is $NBA\\cos\\omega t$, so the emf is $NBA\\omega\\sin\\omega t$, with peak value:',
          math: tex`\varepsilon_0 = NBA\omega = ${d.N} \times ${d.B} \times ${d.A} \times 10^{-4} \times ${fmtW(r.w)} = ${fmtA(r.e0)}\ ${u('V')}`,
        },
      ],
      markscheme: ({ r }) => [{ mark: '$\\varepsilon_0 = NBA\\omega$ with $A$ in m²' }, { mark: tex`$\varepsilon_0 = ${fmtA(r.e0)}\ ${u('V')}$` }, { note: 'Allow ECF from (a).' }],
    },
    {
      label: '(c)',
      marks: 1,
      prompt: () => 'Calculate the frequency of the alternating emf.',
      response: { kind: 'numeric', answer: 'f', symbol: 'f', unit: 'Hz', positive: true },
      solution: ({ r }) => [
        { text: 'The emf goes through one cycle for each turn of the coil:', math: tex`f = \frac{\omega}{2\pi} = \frac{${fmtW(r.w)}}{2\pi} = ${fmtA(r.f)}\ ${u('Hz')}` },
      ],
      markscheme: ({ r }) => [{ mark: tex`$f = ${fmtA(r.f)}\ ${u('Hz')}$` }, { note: 'Allow ECF from (a).' }],
    },
    {
      label: '(d)',
      marks: 2,
      prompt: ({ d }) => `A lamp needs a peak emf of ${Q(d.target, 'V')}. Calculate the speed at which the bicycle must move for the dynamo to give this.`,
      response: { kind: 'numeric', answer: 'vT', symbol: 'v', unit: 'm s-1', positive: true },
      solution: ({ d, r }) => [
        {
          text: 'The peak emf is proportional to $\\omega$, and so to the speed of the bicycle:',
          math: tex`v = ${d.v} \times \frac{${d.target}}{${fmtW(r.e0)}} = ${fmtA(r.vT)}\ ${u('m s-1')}`,
        },
        { text: 'Riding faster also raises the frequency of the emf in the same proportion.' },
      ],
      markscheme: ({ r }) => [{ mark: '$\\varepsilon_0 \\propto \\omega \\propto v$' }, { mark: tex`$v = ${fmtA(r.vT)}\ ${u('m s-1')}$` }, { note: 'Allow ECF from (b).' }],
    },
  ],
});
