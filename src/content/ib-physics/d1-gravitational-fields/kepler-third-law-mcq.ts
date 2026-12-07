import { defineQuestion } from '../../../engine/define';
import { fmt } from '../../../engine/numbers';
import { Q, tex } from '../../../engine/units';

export default defineQuestion({
  id: 'ibp-d1-kepler-third-law-mcq',
  version: 1,
  title: 'The period of a satellite further out: Kepler’s third law',
  courses: ['ib-physics-sl'],
  topic: 'ibp.D.1',
  standards: ['ibp.D.1.1', 'ibp.D.1.5'],
  style: 'IB',
  paper: 'Paper 1A style (multiple choice)',
  types: ['multiple-choice'],
  difficulty: 2,

  params: {
    n: { choices: [4, 9, 16], base: 4 },
    T: { choices: [1.5, 2.0, 2.5, 3.0, 4.0, 5.0], base: 2.0, dp: 1 },
  },

  compute: (p) => ({
    right: p.T * p.n ** 1.5,
    linear: p.T * p.n,
    square: p.T * p.n ** 2,
    twoThirds: p.T * p.n ** (2 / 3),
    factor: p.n ** 1.5,
  }),

  stem: ({ d }) =>
    `Two satellites, X and Y, move in circular orbits around the same planet. The radius of the orbit of X is ${d.n} times the radius of the orbit of Y. The orbital period of Y is ${Q(d.T, 'h')}. What is the orbital period of X?`,

  parts: [
    {
      label: '',
      marks: 1,
      prompt: () => '',
      response: {
        kind: 'mcq',
        options: ({ r }) => [
          { text: Q(fmt(r.right), 'h'), correct: true },
          { text: Q(fmt(r.linear), 'h') },
          { text: Q(fmt(r.square), 'h') },
          { text: Q(fmt(r.twoThirds), 'h') },
        ],
      },
      solution: ({ d, r }) => [
        {
          text: 'Kepler’s third law: for orbits around the same body, $T^2 \\propto r^3$, so $T \\propto r^{3/2}$.',
          math: tex`T_X = ${d.T} \times ${d.n}^{3/2} = ${d.T} \times ${fmt(r.factor)} = ${fmt(r.right)}\ \mathrm{h}`,
        },
        {
          text: `The answer ${Q(fmt(r.linear), 'h')} makes the period proportional to the radius, and ${Q(fmt(r.square), 'h')} to its square. ${Q(fmt(r.twoThirds), 'h')} uses the law the wrong way round, $r^3 \\propto T^2$ read as $T \\propto r^{2/3}$.`,
        },
      ],
      markscheme: () => [{ note: 'T² ∝ r³, so T ∝ r^(3/2).' }],
    },
  ],
});
