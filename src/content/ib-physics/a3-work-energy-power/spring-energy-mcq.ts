import { defineQuestion } from '../../../engine/define';
import { fmt, fmtW } from '../../../engine/numbers';
import { Q, tex, unitTex as u } from '../../../engine/units';

export default defineQuestion({
  id: 'ibp-a3-spring-energy-mcq',
  version: 1,
  title: 'Extra energy stored by stretching a spring further',
  courses: ['ib-physics-sl'],
  topic: 'ibp.A.3',
  standards: ['ibp.A.3.3'],
  uses: ['ibp.A.2.4'],
  style: 'IB',
  paper: 'Paper 1A style (multiple choice)',
  types: ['multiple-choice'],
  difficulty: 2,

  params: {
    x: { min: 2, max: 6, step: 0.5, base: 2, dp: 1 },
    n: { choices: [2, 3], base: 2 },
    E: { min: 0.1, max: 0.9, step: 0.05, base: 0.3, dp: 2 },
  },

  compute: (p) => ({
    x2: p.n * p.x,
    total: p.n ** 2 * p.E,
    increase: (p.n ** 2 - 1) * p.E,
    linIncrease: (p.n - 1) * p.E,
    linTotal: p.n * p.E,
  }),

  stem: ({ d, r }) =>
    `A spring that obeys Hooke’s law stores ${Q(d.E, 'J')} of elastic potential energy when it is extended by ${Q(d.x, 'cm')}. The extension is increased to ${Q(fmtW(r.x2), 'cm')}. What is the increase in the elastic potential energy stored in the spring?`,

  parts: [
    {
      label: '',
      marks: 1,
      prompt: () => '',
      response: {
        kind: 'mcq',
        options: ({ r }) => [
          { text: Q(fmt(r.increase), 'J'), correct: true },
          { text: Q(fmt(r.total), 'J') },
          { text: Q(fmt(r.linIncrease), 'J') },
          { text: Q(fmt(r.linTotal), 'J') },
        ],
      },
      solution: ({ p, d, r }) => [
        {
          text: `The elastic potential energy is $E_p = \\tfrac{1}{2}kx^2$, so it is proportional to the square of the extension. The extension is multiplied by ${p.n}, so the energy is multiplied by $${p.n}^2$.`,
          math: tex`E_2 = ${p.n}^2 \times ${d.E} = ${fmtW(r.total)}\ ${u('J')}`,
        },
        {
          text: 'The question asks for the increase in the energy stored.',
          math: tex`\Delta E_p = ${fmtW(r.total)} - ${d.E} = ${fmt(r.increase)}\ ${u('J')}`,
        },
        {
          text: `The answer ${Q(fmt(r.total), 'J')} is the total energy stored at the larger extension, not the increase. The answers ${Q(fmt(r.linIncrease), 'J')} and ${Q(fmt(r.linTotal), 'J')} treat the energy as proportional to the extension, which is true of the force, not the energy.`,
        },
      ],
      markscheme: () => [{ note: 'Eₚ ∝ x², so E₂ = n²E₁; the increase is (n² − 1)E₁.' }],
    },
  ],
});
