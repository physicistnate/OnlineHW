import { defineQuestion } from '../../../engine/define';
import { fmtA, fmtW } from '../../../engine/numbers';
import { Q, tex, unitTex as u } from '../../../engine/units';

export default defineQuestion({
  id: 'ibp-a4-stool-dumbbells',
  version: 1,
  title: 'Pulling in dumbbells on a rotating stool',
  courses: ['ib-physics-hl'],
  level: 'HL',
  topic: 'ibp.A.4',
  standards: ['ibp.A.4.6', 'ibp.A.4.4', 'ibp.A.4.8'],
  style: 'IB',
  paper: 'Paper 2 style',
  types: ['calculation'],
  difficulty: 2,

  params: {
    I0: { min: 1.2, max: 3, step: 0.1, base: 1.8, dp: 1 },
    m: { min: 1, max: 5, step: 0.5, base: 3, dp: 1 },
    r1: { min: 0.6, max: 0.9, step: 0.05, base: 0.75, dp: 2 },
    r2: { min: 0.15, max: 0.3, step: 0.05, base: 0.2, dp: 2 },
    w1: { min: 1, max: 4, step: 0.2, base: 2, dp: 1 },
  },

  // Pulling the dumbbells in at least halves the moment of inertia.
  constraint: (p) => p.I0 + 2 * p.m * p.r1 ** 2 >= 2 * (p.I0 + 2 * p.m * p.r2 ** 2),

  compute: (p, c) => {
    const I1 = p.I0 + 2 * p.m * p.r1 ** 2;
    const I2 = p.I0 + 2 * p.m * p.r2 ** 2;
    // Each moment of inertia is written down once (to at least 3 s.f.) and reused.
    const I1c = c.carry(I1, 'I1', 3);
    const I2c = c.carry(I2, 'I2', 3);
    const w2 = (I1c * p.w1) / I2c;
    const E1 = 0.5 * I1c * p.w1 ** 2;
    const E2 = 0.5 * I2c * c.carry(w2, 'w2', 3) ** 2;
    return { I1, I2, w2, E1, E2, ratio: I1 / I2 };
  },

  stem: ({ d }) =>
    `A student sits on a stool that can rotate freely about a vertical axis. The moment of inertia of the student and stool about the axis is ${Q(d.I0, 'kg m2')}. The student holds a dumbbell of mass ${Q(d.m, 'kg')} in each hand, with both arms stretched out so that each dumbbell is ${Q(d.r1, 'm')} from the axis. The student is set rotating at an angular speed of ${Q(d.w1, 'rad s-1')} and then pulls both dumbbells in until each is ${Q(d.r2, 'm')} from the axis. Treat the dumbbells as point masses, and ignore friction and any change in the moment of inertia of the student’s arms.`,

  parts: [
    {
      label: '(a)',
      marks: 1,
      prompt: () => 'Calculate the total moment of inertia about the axis with the arms stretched out.',
      response: { kind: 'numeric', answer: 'I1', symbol: 'I_1', unit: 'kg m2', positive: true },
      solution: ({ d, r }) => [
        {
          text: 'Each dumbbell is a point mass, so it adds $mr^2$ to the moment of inertia.',
          math: tex`I_1 = I_0 + 2mr_1^2 = ${d.I0} + 2 \times ${d.m} \times ${d.r1}^2 = ${fmtA(r.I1)}\ ${u('kg m2')}`,
        },
      ],
      markscheme: ({ r }) => [{ mark: tex`$I_1 = ${fmtA(r.I1)}\ ${u('kg m2')}$` }],
    },
    {
      label: '(b)',
      marks: 1,
      prompt: () => 'Calculate the total moment of inertia about the axis with the dumbbells pulled in.',
      response: { kind: 'numeric', answer: 'I2', symbol: 'I_2', unit: 'kg m2', positive: true },
      solution: ({ d, r }) => [{ math: tex`I_2 = I_0 + 2mr_2^2 = ${d.I0} + 2 \times ${d.m} \times ${d.r2}^2 = ${fmtA(r.I2)}\ ${u('kg m2')}` }],
      markscheme: ({ r }) => [{ mark: tex`$I_2 = ${fmtA(r.I2)}\ ${u('kg m2')}$` }],
    },
    {
      label: '(c)',
      marks: 2,
      prompt: () => 'Calculate the angular speed of the student with the dumbbells pulled in.',
      response: { kind: 'numeric', answer: 'w2', symbol: '\\omega_2', unit: 'rad s-1', positive: true },
      solution: ({ d, r }) => [
        {
          text: 'There is no external torque about the axis (the student’s arms exert only internal forces), so the angular momentum is conserved.',
          math: tex`I_1\omega_1 = I_2\omega_2 \quad\Rightarrow\quad \omega_2 = \frac{I_1\omega_1}{I_2} = \frac{${fmtW(r.I1)} \times ${d.w1}}{${fmtW(r.I2)}} = ${fmtA(r.w2)}\ ${u('rad s-1')}`,
        },
      ],
      markscheme: ({ r }) => [{ mark: 'Angular momentum conserved: $I_1\\omega_1 = I_2\\omega_2$' }, { mark: tex`$\omega_2 = ${fmtA(r.w2)}\ ${u('rad s-1')}$` }, { note: 'Allow ECF from (a) and (b).' }],
    },
    {
      label: '(d)',
      marks: 2,
      prompt: () => 'Calculate the rotational kinetic energy of the student, stool and dumbbells after the dumbbells have been pulled in.',
      response: { kind: 'numeric', answer: 'E2', symbol: 'E_k', unit: 'J', positive: true },
      solution: ({ d, r }) => [
        {
          text: 'Use $E_k = \\tfrac{1}{2}I\\omega^2$ with the values after the dumbbells are pulled in.',
          math: tex`E_k = \tfrac{1}{2}I_2\omega_2^2 = \tfrac{1}{2} \times ${fmtW(r.I2)} \times ${fmtW(r.w2)}^2 = ${fmtA(r.E2)}\ ${u('J')}`,
        },
        {
          text: 'Before, the kinetic energy was',
          math: tex`E_k = \tfrac{1}{2}I_1\omega_1^2 = \tfrac{1}{2} \times ${fmtW(r.I1)} \times ${d.w1}^2 = ${fmtW(r.E1)}\ ${u('J')}`,
        },
        {
          text: `The kinetic energy has increased even though the angular momentum has not changed: $E_k = L^2/2I$, so with $L$ constant it is multiplied by $I_1/I_2 = ${fmtW(r.ratio)}$. The extra energy comes from the work the student’s muscles do in pulling the dumbbells inwards.`,
        },
      ],
      markscheme: ({ r }) => [{ mark: 'Use of $E_k = \\tfrac{1}{2}I\\omega^2$ (or $L^2/2I$)' }, { mark: tex`$E_k = ${fmtA(r.E2)}\ ${u('J')}$` }, { note: 'Allow ECF from (b) and (c).' }],
    },
  ],
});
