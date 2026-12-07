import { defineQuestion } from '../../../engine/define';
import { fmt, fmtW } from '../../../engine/numbers';
import { Q, tex, unitTex as u } from '../../../engine/units';

export default defineQuestion({
  id: 'ibp-a3-ramp-work-mcq',
  version: 1,
  title: 'Force and work pushing a box up a ramp',
  courses: ['ib-physics-sl'],
  topic: 'ibp.A.3',
  standards: ['ibp.A.3.2', 'ibp.A.3.3'],
  uses: ['ibp.A.2.2'],
  style: 'IB',
  paper: 'Paper 1A style (multiple choice)',
  types: ['multiple-choice'],
  difficulty: 2,

  params: {
    m: { min: 10, max: 40, step: 1, base: 20 },
    h: { min: 0.8, max: 2, step: 0.1, base: 1.2, dp: 1 },
    L: { min: 3, max: 8, step: 0.5, base: 5, dp: 1 },
  },
  // A gentle ramp, so the force along it is clearly smaller than the weight.
  constraint: (p) => p.L >= 2.5 * p.h,

  compute: (p, c) => {
    const W = p.m * c.g;
    const F = (W * p.h) / p.L;
    return { W, F, work: c.carry(F) * p.L, Ep: W * p.h, Wlen: W * p.L };
  },

  stem: ({ d }) =>
    `A box of mass ${Q(d.m, 'kg')} is pushed at constant speed up a ramp of length ${Q(d.L, 'm')} onto a platform ${Q(d.h, 'm')} high. The push is parallel to the ramp, and friction is negligible. Which row gives the magnitude of the push and the work done by the push?`,

  parts: [
    {
      label: '',
      marks: 1,
      prompt: () => '',
      response: {
        kind: 'mcq',
        columns: ['Push', 'Work done'],
        options: ({ r }) => [
          { cells: [Q(fmt(r.F), 'N'), Q(fmt(r.Ep), 'J')], correct: true },
          { cells: [Q(fmt(r.W), 'N'), Q(fmt(r.Ep), 'J')] },
          { cells: [Q(fmt(r.F), 'N'), Q(fmt(r.Wlen), 'J')] },
          { cells: [Q(fmt(r.W), 'N'), Q(fmt(r.Wlen), 'J')] },
        ],
      },
      solution: ({ d, r, g }) => [
        {
          text: 'The box moves at constant speed and there is no friction, so the push balances the component of the weight down the ramp, $mg\\sin\\theta$, where $\\sin\\theta = h/L$.',
          math: tex`F = \frac{mgh}{L} = \frac{${d.m} \times ${g} \times ${d.h}}{${d.L}} = ${fmt(r.F)}\ ${u('N')}`,
        },
        {
          text: 'The push acts along the whole length of the ramp, in the direction of motion.',
          math: tex`W = FL = ${fmtW(r.F)} \times ${d.L} = ${fmt(r.work)}\ ${u('J')}`,
        },
        {
          text: `This is the gain in gravitational potential energy, $mgh$, of the box. Lifting the box straight up would need a force equal to its weight, ${Q(fmt(r.W), 'N')}, but the same work: the ramp reduces the force by increasing the distance. The rows with ${Q(fmt(r.W), 'N')} take the push to be the whole weight, and the rows with ${Q(fmt(r.Wlen), 'J')} multiply the weight by the length of the ramp instead of the height.`,
        },
      ],
      markscheme: () => [{ note: 'F = mg sin θ = mgh/L; W = FL = mgh.' }],
    },
  ],
});
