import { defineQuestion } from '../../../engine/define';
import { fmt, fmtW } from '../../../engine/numbers';
import { Q, tex, unitTex as u } from '../../../engine/units';

export default defineQuestion({
  id: 'ibp-a4-skater-spin-mcq',
  version: 1,
  title: 'A spinning skater pulls in their arms',
  courses: ['ib-physics-hl'],
  level: 'HL',
  topic: 'ibp.A.4',
  standards: ['ibp.A.4.6', 'ibp.A.4.8'],
  style: 'IB',
  paper: 'Paper 1A style (multiple choice)',
  types: ['multiple-choice'],
  difficulty: 2,

  params: {
    I1: { min: 2, max: 4, step: 0.2, base: 3, dp: 1 },
    I2: { min: 0.8, max: 1.6, step: 0.1, base: 1.2, dp: 1 },
    w1: { min: 2, max: 6, step: 0.5, base: 4, dp: 1 },
  },
  // A clear change in the moment of inertia.
  constraint: (p) => p.I1 / p.I2 >= 1.8,

  compute: (p) => {
    const w2 = (p.I1 * p.w1) / p.I2;
    return {
      L: p.I1 * p.w1,
      w2,
      E1: 0.5 * p.I1 * p.w1 ** 2,
      E2: 0.5 * p.I2 * w2 ** 2,
      Ewrong: 0.5 * p.I1 * w2 ** 2,
      wDown: (p.I2 * p.w1) / p.I1,
    };
  },

  stem: ({ d }) =>
    `An ice skater spins on the spot with their arms stretched out. Their moment of inertia about the axis of rotation is ${Q(d.I1, 'kg m2')} and their angular speed is ${Q(d.w1, 'rad s-1')}. They pull their arms in, reducing their moment of inertia to ${Q(d.I2, 'kg m2')}. Friction from the ice is negligible. Which row gives the new angular speed and the new rotational kinetic energy?`,

  parts: [
    {
      label: '',
      marks: 1,
      prompt: () => '',
      response: {
        kind: 'mcq',
        columns: ['Angular speed', 'Rotational kinetic energy'],
        options: ({ r }) => [
          { cells: [Q(fmt(r.w2), 'rad s-1'), Q(fmt(r.E2), 'J')], correct: true },
          { cells: [Q(fmt(r.w2), 'rad s-1'), Q(fmt(r.E1), 'J')] },
          { cells: [Q(fmt(r.w2), 'rad s-1'), Q(fmt(r.Ewrong), 'J')] },
          { cells: [Q(fmt(r.wDown), 'rad s-1'), Q(fmt(r.E1), 'J')] },
        ],
      },
      solution: ({ d, r }) => [
        {
          text: 'There is no external torque about the vertical axis, so the angular momentum is conserved.',
          math: tex`I_1\omega_1 = I_2\omega_2 \quad\Rightarrow\quad \omega_2 = \frac{${d.I1} \times ${d.w1}}{${d.I2}} = ${fmt(r.w2)}\ ${u('rad s-1')}`,
        },
        {
          text: 'The rotational kinetic energy is $E_k = \\tfrac{1}{2}I\\omega^2 = L^2/2I$. The angular momentum stays the same and $I$ decreases, so the kinetic energy increases.',
          math: tex`E_1 = \tfrac{1}{2} \times ${d.I1} \times ${d.w1}^2 = ${fmtW(r.E1)}\ ${u('J')}, \qquad E_2 = \frac{L^2}{2I_2} = \frac{${fmtW(r.L)}^2}{2 \times ${d.I2}} = ${fmt(r.E2)}\ ${u('J')}`,
        },
        {
          text: `The skater’s muscles do work pulling the arms in, which is where the extra energy comes from: the row that keeps ${Q(fmt(r.E1), 'J')} assumes that kinetic energy is conserved. The row with ${Q(fmt(r.Ewrong), 'J')} uses the new angular speed with the old moment of inertia, and the row with ${Q(fmt(r.wDown), 'rad s-1')} has the angular speed falling instead of rising.`,
        },
      ],
      markscheme: () => [{ note: 'L conserved: ω₂ = I₁ω₁/I₂; Eₖ = L²/2I increases.' }],
    },
  ],
});
