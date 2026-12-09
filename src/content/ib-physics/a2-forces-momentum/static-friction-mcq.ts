import { defineQuestion } from '../../../engine/define';
import { fmt } from '../../../engine/numbers';
import { Q, tex, unitTex as u } from '../../../engine/units';

export default defineQuestion({
  id: 'ibp-a2-static-friction-mcq',
  version: 1,
  title: 'Static and dynamic friction on a pushed crate',
  courses: ['ib-physics-sl'],
  topic: 'ibp.A.2',
  standards: ['ibp.A.2.3', 'ibp.A.2.2'],
  style: 'IB',
  paper: 'Paper 1A style (multiple choice)',
  types: ['multiple-choice'],
  difficulty: 2,

  params: {
    m: { min: 3, max: 8, step: 0.5, base: 5, dp: 1 },
    mus: { min: 0.5, max: 0.8, step: 0.05, base: 0.6, dp: 2 },
    mud: { min: 0.2, max: 0.45, step: 0.05, base: 0.4, dp: 2 },
    F1: { min: 10, max: 30, step: 2, base: 20 },
    F2: { min: 40, max: 90, step: 5, base: 40 },
  },
  // The smaller push clearly fails to move the crate and the larger one clearly does.
  constraint: (p) => {
    const max = p.mus * p.m * 9.8;
    return p.mud <= p.mus - 0.1 && p.F1 <= 0.8 * max && p.F2 >= 1.2 * max;
  },

  compute: (p, c) => ({
    max: p.mus * p.m * c.g,
    dyn: p.mud * p.m * c.g,
  }),

  stem: ({ d }) =>
    `A crate of mass ${Q(d.m, 'kg')} rests on a rough horizontal floor. The coefficient of static friction between the crate and the floor is ${d.mus} and the coefficient of dynamic friction is ${d.mud}. A worker pushes the crate horizontally, first with a force of ${Q(d.F1, 'N')} and then with a force of ${Q(d.F2, 'N')}. Which row gives the magnitude of the friction force on the crate in each case?`,

  parts: [
    {
      label: '',
      marks: 1,
      prompt: () => '',
      response: {
        kind: 'mcq',
        columns: ['Friction with the smaller push', 'Friction with the larger push'],
        options: ({ d, r }) => [
          { cells: [Q(d.F1, 'N'), Q(fmt(r.dyn), 'N')], correct: true },
          { cells: [Q(fmt(r.max), 'N'), Q(fmt(r.dyn), 'N')] },
          { cells: [Q(d.F1, 'N'), Q(fmt(r.max), 'N')] },
          { cells: [Q(d.F1, 'N'), Q(d.F2, 'N')] },
        ],
      },
      solution: ({ d, r, g }) => [
        {
          text: 'The largest friction force the floor can provide while the crate is at rest is',
          math: tex`F_{\max} = \mu_s m g = ${d.mus} \times ${d.m} \times ${g} = ${fmt(r.max)}\ ${u('N')}`,
        },
        {
          text: `The smaller push, ${Q(d.F1, 'N')}, is less than this, so the crate stays at rest. The resultant force on it is zero, so the static friction is exactly ${Q(d.F1, 'N')}: static friction grows only as large as it needs to be to stop the surfaces sliding.`,
        },
        {
          text: `The larger push, ${Q(d.F2, 'N')}, is more than the maximum static friction, so the crate slides. The friction is now dynamic.`,
          math: tex`F_f = \mu_d m g = ${d.mud} \times ${d.m} \times ${g} = ${fmt(r.dyn)}\ ${u('N')}`,
        },
        {
          text: `Giving ${Q(fmt(r.max), 'N')} for the crate at rest treats the maximum static friction as if it always acted. Giving it for the sliding crate uses the static coefficient once the surfaces slide. Giving ${Q(d.F2, 'N')} for the sliding crate would leave no resultant force, but the crate accelerates.`,
        },
      ],
      markscheme: () => [{ note: 'At rest: friction balances the push (up to μs F_N). Sliding: friction = μd F_N.' }],
    },
  ],
});
