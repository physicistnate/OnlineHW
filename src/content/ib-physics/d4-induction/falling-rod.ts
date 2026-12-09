import { defineQuestion } from '../../../engine/define';
import { fmtA, fmtW } from '../../../engine/numbers';
import { Q, tex, unitTex as u } from '../../../engine/units';

/** Terminal speed v = mgR/(B²L²), m s⁻¹. */
const terminal = (mg: number, B: number, Lcm: number, R: number) => (mg * R) / (B * (Lcm / 100)) ** 2;

export default defineQuestion({
  id: 'ibp-d4-falling-rod',
  version: 1,
  title: 'A rod falling between vertical rails reaches a terminal speed',
  courses: ['ib-physics-hl'],
  level: 'HL',
  topic: 'ibp.D.4',
  standards: ['ibp.D.4.2', 'ibp.D.4.3'],
  uses: ['ibp.D.3.4', 'ibp.A.2.2'],
  style: 'IB',
  paper: 'Paper 2 style',
  types: ['calculation', 'multiple-choice'],
  difficulty: 3,

  params: {
    m: { choices: [10, 20, 30, 50], base: 20 },
    B: { choices: [0.2, 0.4, 0.5, 0.8], base: 0.5, dp: 1 },
    L: { choices: [20, 25, 30, 40, 50], base: 40 },
    R: { choices: [0.5, 1.0, 2.0, 4.0], base: 2.0, dp: 1 },
  },
  // A terminal speed that a rod on real rails could reach.
  constraint: (p) => {
    const v = terminal((p.m / 1000) * 9.8, p.B, p.L, p.R);
    return v >= 0.5 && v <= 20;
  },

  compute: (p, c) => {
    const m = p.m / 1000;
    const L = p.L / 100;
    const W = m * c.g;
    const I = W / (p.B * L);
    const Ic = c.carry(I, 'I');
    const emf = Ic * p.R;
    const v = c.carry(emf, 'emf') / (p.B * L);
    const P = Ic ** 2 * p.R;
    // The same power as the rate at which gravity does work on the rod.
    const P__weight = W * c.carry(v, 'v');
    return { m, L, W, I, emf, v, P, P__weight };
  },

  stem: ({ d }) =>
    `A horizontal metal rod of mass ${Q(d.m, 'g')} slides without friction down two long vertical metal rails ${Q(d.L, 'cm')} apart, staying horizontal and in contact with both. The top ends of the rails are joined by a resistor of ${Q(d.R, 'Ω')}; the resistance of the rod and rails is negligible. A uniform horizontal magnetic field of ${Q(d.B, 'T')} acts at right angles to the plane of the rails. The rod is released from rest and soon falls at a constant, terminal speed.`,

  parts: [
    {
      label: '(a)',
      marks: 2,
      prompt: () => 'Calculate the current in the rod when it falls at its terminal speed.',
      response: { kind: 'numeric', answer: 'I', symbol: 'I', unit: 'A', positive: true },
      solution: ({ d, r }) => [
        {
          text: 'At the terminal speed the rod is in equilibrium: the upward magnetic force on the current in it balances its weight.',
          math: tex`BIL = mg \;\Rightarrow\; I = \frac{mg}{BL} = \frac{${fmtW(r.m)} \times 9.8}{${d.B} \times ${fmtW(r.L)}} = ${fmtA(r.I)}\ ${u('A')}`,
        },
      ],
      markscheme: ({ r }) => [{ mark: '$BIL = mg$' }, { mark: tex`$I = ${fmtA(r.I)}\ ${u('A')}$` }],
    },
    {
      label: '(b)',
      marks: 1,
      prompt: () => 'Calculate the emf induced in the rod at its terminal speed.',
      response: { kind: 'numeric', answer: 'emf', symbol: '\\varepsilon', unit: 'V', positive: true },
      solution: ({ d, r }) => [{ math: tex`\varepsilon = IR = ${fmtW(r.I)} \times ${d.R} = ${fmtA(r.emf)}\ ${u('V')}` }],
      markscheme: ({ r }) => [{ mark: tex`$\varepsilon = ${fmtA(r.emf)}\ ${u('V')}$` }, { note: 'Allow ECF from (a).' }],
    },
    {
      label: '(c)',
      marks: 2,
      prompt: () => 'Calculate the terminal speed of the rod.',
      response: { kind: 'numeric', answer: 'v', symbol: 'v', unit: 'm s-1', positive: true },
      solution: ({ d, r }) => [{ math: tex`\varepsilon = BvL \;\Rightarrow\; v = \frac{\varepsilon}{BL} = \frac{${fmtW(r.emf)}}{${d.B} \times ${fmtW(r.L)}} = ${fmtA(r.v)}\ ${u('m s-1')}` }],
      markscheme: ({ r }) => [{ mark: '$\\varepsilon = BvL$' }, { mark: tex`$v = ${fmtA(r.v)}\ ${u('m s-1')}$` }, { note: 'Allow ECF from (b).' }],
    },
    {
      label: '(d)',
      marks: 2,
      prompt: () => 'Calculate the power dissipated in the resistor when the rod falls at its terminal speed.',
      response: { kind: 'numeric', answer: 'P', symbol: 'P', unit: 'W', positive: true },
      solution: ({ d, r }) => [
        { math: tex`P = I^2R = (${fmtW(r.I)})^2 \times ${d.R} = ${fmtA(r.P)}\ ${u('W')}` },
        { text: `This equals the rate at which gravity does work on the rod, $mgv$: at the terminal speed all the gravitational potential energy the rod loses becomes thermal energy in the resistor.` },
      ],
      markscheme: ({ r }) => [
        { mark: '$P = I^2R$ (or $P = mgv$)' },
        { mark: tex`$P = ${fmtA(r.P)}\ ${u('W')}$` },
        { note: 'Allow ECF from (a), or from (c) when $P = mgv$ is used.' },
      ],
    },
    {
      label: '(e)',
      marks: 1,
      prompt: () => 'Why does the rod stop accelerating?',
      response: {
        kind: 'mcq',
        options: () => [
          { text: 'As it speeds up, the induced emf and current increase, so the upward magnetic force increases until it balances the weight.', correct: true },
          { text: 'As it speeds up, the induced current decreases, so the downward magnetic force decreases until it is zero.' },
          { text: 'The magnetic force on the rod is constant and equal to its weight from the moment it is released.' },
          { text: 'The resistor limits the current, so the rod cannot fall faster than the speed at which the current reaches its largest possible value.' },
        ],
      },
      solution: () => [
        {
          text: 'At release the rod is at rest: there is no emf, no current and no magnetic force, so it accelerates at $g$. As its speed increases, $\\varepsilon = BvL$ and the current increase, and the magnetic force $BIL$ grows. By Lenz’s law this force opposes the motion, so it points upwards. The acceleration falls to zero when the force equals the weight.',
        },
      ],
      markscheme: () => [{ note: 'Force BIL ∝ v grows until it equals mg (Lenz: it opposes the fall).' }],
    },
  ],
});
