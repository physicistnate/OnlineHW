import { defineQuestion } from '../../../engine/define';
import { fmtA, fmtW } from '../../../engine/numbers';
import { Q, tex, unitTex as u } from '../../../engine/units';

export default defineQuestion({
  id: 'ibp-d4-coil-enters-field',
  version: 1,
  title: 'A square coil pulled into a magnetic field: emf, current, force and energy',
  courses: ['ib-physics-hl'],
  level: 'HL',
  topic: 'ibp.D.4',
  standards: ['ibp.D.4.2', 'ibp.D.4.3'],
  uses: ['ibp.D.3.4'],
  style: 'IB',
  paper: 'Paper 2 style',
  types: ['calculation'],
  difficulty: 3,

  params: {
    N: { choices: [10, 20, 50], base: 20 },
    L: { choices: [5, 8, 10, 12], base: 10 },
    B: { choices: [0.2, 0.3, 0.4, 0.5], base: 0.4, dp: 1 },
    v: { choices: [0.5, 1.0, 1.5, 2.0], base: 1.0, dp: 1 },
    R: { choices: [2, 4, 5, 8], base: 4 },
  },

  compute: (p, c) => {
    const L = p.L / 100;
    const emf = p.N * p.B * L * p.v;
    const I = c.carry(emf, 'emf') / p.R;
    const Ic = c.carry(I, 'I');
    const F = p.N * p.B * Ic * L;
    const W = c.carry(F, 'F') * L;
    // The same energy as heat in the coil: I²R for the time L/v that the coil takes to enter.
    const W__heat = Ic ** 2 * p.R * (L / p.v);
    return { L, emf, I, F, W, W__heat, t: L / p.v };
  },

  stem: ({ d }) =>
    `A square coil of ${d.N} turns, each of side ${Q(d.L, 'cm')}, has a total resistance of ${Q(d.R, 'Ω')}. It is pulled at a constant speed of ${Q(d.v, 'm s-1')} into a region of uniform magnetic field of ${Q(d.B, 'T')}. The plane of the coil is perpendicular to the field, and its leading side is parallel to the straight edge of the field region.`,

  parts: [
    {
      label: '(a)',
      marks: 2,
      prompt: () => 'Calculate the emf induced in the coil while it is entering the field.',
      response: { kind: 'numeric', answer: 'emf', symbol: '\\varepsilon', unit: 'V', positive: true },
      solution: ({ d, r }) => [
        {
          text: 'Only the leading side is in the field and cutting field lines, so each turn has an emf $BLv$. Equivalently, the flux linkage $NBLx$ grows at the rate $NBLv$:',
          math: tex`\varepsilon = NBLv = ${d.N} \times ${d.B} \times ${fmtW(r.L)} \times ${d.v} = ${fmtA(r.emf)}\ ${u('V')}`,
        },
      ],
      markscheme: ({ r }) => [{ mark: '$\\varepsilon = NBLv$ (or $N|\\Delta\\Phi|/\\Delta t$)' }, { mark: tex`$\varepsilon = ${fmtA(r.emf)}\ ${u('V')}$` }],
    },
    {
      label: '(b)',
      marks: 1,
      prompt: () => 'Calculate the current in the coil.',
      response: { kind: 'numeric', answer: 'I', symbol: 'I', unit: 'A', positive: true },
      solution: ({ d, r }) => [{ math: tex`I = \frac{\varepsilon}{R} = \frac{${fmtW(r.emf)}}{${d.R}} = ${fmtA(r.I)}\ ${u('A')}` }],
      markscheme: ({ r }) => [{ mark: tex`$I = ${fmtA(r.I)}\ ${u('A')}$` }, { note: 'Allow ECF from (a).' }],
    },
    {
      label: '(c)',
      marks: 2,
      prompt: () => 'Calculate the force needed to keep the coil moving at constant speed while it enters the field.',
      response: { kind: 'numeric', answer: 'F', symbol: 'F', unit: 'N', positive: true },
      solution: ({ d, r }) => [
        {
          text: 'The current in the leading side of each turn feels a force $BIL$. By Lenz’s law it opposes the motion, so the pulling force must balance the total:',
          math: tex`F = NBIL = ${d.N} \times ${d.B} \times ${fmtW(r.I)} \times ${fmtW(r.L)} = ${fmtA(r.F)}\ ${u('N')}`,
        },
        { text: 'The forces on the two sides that are partly in the field are equal and opposite, and cancel.' },
      ],
      markscheme: ({ r }) => [{ mark: '$F = NBIL$ (all $N$ turns)' }, { mark: tex`$F = ${fmtA(r.F)}\ ${u('N')}$` }, { note: 'Allow ECF from (b).' }],
    },
    {
      label: '(d)',
      marks: 2,
      prompt: () => 'Calculate the energy transferred to thermal energy in the coil while it enters the field.',
      response: { kind: 'numeric', answer: 'W', symbol: 'W', unit: 'J', positive: true },
      solution: ({ r }) => [
        {
          text: 'The speed is constant, so all the work done by the pulling force becomes thermal energy in the coil. The force acts while the coil moves forward by one side length:',
          math: tex`W = FL = ${fmtW(r.F)} \times ${fmtW(r.L)} = ${fmtA(r.W)}\ ${u('J')}`,
        },
        { text: `The same energy comes from $W = I^2Rt$, with $t = L/v = ${fmtW(r.t)}$ s.` },
      ],
      markscheme: ({ r }) => [
        { mark: '$W = Fs$ with $s = L$ (or $W = I^2Rt$ with $t = L/v$)' },
        { mark: tex`$W = ${fmtA(r.W)}\ ${u('J')}$` },
        { note: 'Allow ECF from (c), or from (b) when $W = I^2Rt$ is used.' },
      ],
    },
  ],
});
