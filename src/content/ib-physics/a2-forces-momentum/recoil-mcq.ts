import { defineQuestion } from '../../../engine/define';
import { cosD, fmt, fmtW, sinD } from '../../../engine/numbers';
import { Q, tex, unitTex as u } from '../../../engine/units';

export default defineQuestion({
  id: 'ibp-a2-recoil-mcq',
  version: 1,
  title: 'A skater throws a ball at an angle',
  courses: ['ib-physics-sl'],
  topic: 'ibp.A.2',
  standards: ['ibp.A.2.6', 'ibp.A.2.1'],
  style: 'IB',
  paper: 'Paper 1A style (multiple choice)',
  types: ['multiple-choice'],
  difficulty: 3,

  params: {
    M: { min: 45, max: 80, step: 5, base: 60 },
    m: { min: 2, max: 5, step: 0.5, base: 4, dp: 1 },
    v: { min: 4, max: 8, step: 0.5, base: 6, dp: 1 },
    theta: { min: 25, max: 40, step: 1, base: 30 },
  },

  compute: (p, c) => {
    const px = p.m * p.v * cosD(p.theta);
    return {
      px,
      V: c.carry(px) / p.M,
      whole: (p.m * p.v) / p.M,
      vertical: (p.m * p.v * sinD(p.theta)) / p.M,
      energy: p.v * cosD(p.theta) * Math.sqrt(p.m / p.M),
    };
  },

  stem: ({ d }) =>
    `A skater stands at rest on smooth, horizontal ice, holding a medicine ball of mass ${Q(d.m, 'kg')}. The mass of the skater is ${Q(d.M, 'kg')}. The skater throws the ball forwards with a velocity of ${Q(d.v, 'm s-1')} at ${Q(d.theta, 'deg')} above the horizontal. Friction between the skates and the ice is negligible. What is the speed of the skater immediately after the throw?`,

  parts: [
    {
      label: '',
      marks: 1,
      prompt: () => '',
      response: {
        kind: 'mcq',
        options: ({ r }) => [
          { text: Q(fmt(r.V), 'm s-1'), correct: true },
          { text: Q(fmt(r.whole), 'm s-1') },
          { text: Q(fmt(r.vertical), 'm s-1') },
          { text: Q(fmt(r.energy), 'm s-1') },
        ],
      },
      solution: ({ d, r }) => [
        {
          text: 'There is no horizontal external force on the skater and ball, so their total horizontal momentum is conserved and stays zero. Their vertical momentum is not conserved: while the skater throws, the ice pushes up on the skates with an extra force.',
        },
        {
          text: 'The horizontal momentum of the ball is',
          math: tex`p_x = m v\cos\theta = ${d.m} \times ${d.v} \times \cos ${d.theta}^{\circ} = ${fmtW(r.px)}\ ${u('kg m s-1')}`,
        },
        {
          text: 'The skater gains a horizontal momentum of the same size in the opposite direction.',
          math: tex`V = \frac{p_x}{M} = \frac{${fmtW(r.px)}}{${d.M}} = ${fmt(r.V)}\ ${u('m s-1')}`,
        },
        {
          text: `The answer ${Q(fmt(r.whole), 'm s-1')} uses the whole velocity of the ball rather than its horizontal component, and ${Q(fmt(r.vertical), 'm s-1')} uses its vertical component. The answer ${Q(fmt(r.energy), 'm s-1')} gives the skater the same kinetic energy as the horizontal motion of the ball, but it is momentum, not kinetic energy, that is conserved: the skater’s muscles supply the kinetic energy.`,
        },
      ],
      markscheme: () => [{ note: 'Horizontal momentum is conserved: MV = mv cos θ.' }],
    },
  ],
});
