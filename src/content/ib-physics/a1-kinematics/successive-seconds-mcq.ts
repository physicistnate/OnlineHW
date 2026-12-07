import { defineQuestion } from '../../../engine/define';
import { fmt } from '../../../engine/numbers';
import { Q, tex, unitTex as u } from '../../../engine/units';

const ORDINAL: Record<number, string> = { 3: 'third', 4: 'fourth', 5: 'fifth' };

export default defineQuestion({
  id: 'ibp-a1-successive-seconds-mcq',
  version: 1,
  title: 'Distance travelled in a later second of uniform acceleration',
  courses: ['ib-physics-sl'],
  topic: 'ibp.A.1',
  standards: ['ibp.A.1.4'],
  style: 'IB',
  paper: 'Paper 1A style (multiple choice)',
  types: ['multiple-choice'],
  difficulty: 2,

  params: {
    d1: { min: 0.5, max: 3, step: 0.1, base: 1.2, dp: 1 },
    n: { choices: [3, 4, 5], base: 3 },
  },

  compute: (p) => ({
    a: 2 * p.d1,
    nth: (2 * p.n - 1) * p.d1,
    total: p.n ** 2 * p.d1,
    beforeTotal: (p.n - 1) ** 2 * p.d1,
    linear: p.n * p.d1,
  }),

  stem: ({ p, d }) =>
    `An object starts from rest and accelerates uniformly in a straight line. It travels ${Q(d.d1, 'm')} during the first second of its motion. What distance does it travel during the ${ORDINAL[p.n]} second of its motion?`,

  parts: [
    {
      label: '',
      marks: 1,
      prompt: () => '',
      response: {
        kind: 'mcq',
        options: ({ r }) => [
          { text: Q(fmt(r.linear), 'm') },
          { text: Q(fmt(r.nth), 'm'), correct: true },
          { text: Q(fmt(r.beforeTotal), 'm') },
          { text: Q(fmt(r.total), 'm') },
        ],
      },
      solution: ({ p, d, r }) => [
        {
          text: 'From rest, $s = \\tfrac{1}{2}at^2$. In the first second, $t = 1\\ \\mathrm{s}$, which gives the acceleration.',
          math: tex`${d.d1} = \tfrac{1}{2}a \times 1^2 \quad\Rightarrow\quad a = ${fmt(r.a)}\ ${u('m s-2')}`,
        },
        {
          text: `The distance travelled during the ${ORDINAL[p.n]} second is the distance after ${p.n} s minus the distance after ${p.n - 1} s.`,
          math: tex`\Delta s = \tfrac{1}{2}a\left(${p.n}^2 - ${p.n - 1}^2\right) = ${2 * p.n - 1} \times ${d.d1} = ${fmt(r.nth)}\ ${u('m')}`,
        },
        {
          text: `From rest, the distances in successive seconds are in the ratio 1 : 3 : 5 : 7 : …, so the ${ORDINAL[p.n]} second gives ${2 * p.n - 1} times the first. The other options are the total distance after ${p.n} s (${p.n}² times the first second), the total after ${p.n - 1} s, and ${p.n} times the first second, which would be true only if the distance grew in proportion to the time.`,
        },
      ],
      markscheme: () => [],
    },
  ],
});
