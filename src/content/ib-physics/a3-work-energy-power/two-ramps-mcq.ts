import { defineQuestion } from '../../../engine/define';
import { fmt, fmtW } from '../../../engine/numbers';
import { Q, tex, unitTex as u } from '../../../engine/units';

export default defineQuestion({
  id: 'ibp-a3-two-ramps-mcq',
  version: 1,
  title: 'A skateboarder rides over two ramps',
  courses: ['ib-physics-sl'],
  topic: 'ibp.A.3',
  standards: ['ibp.A.3.4', 'ibp.A.3.3', 'ibp.A.3.1'],
  style: 'IB',
  paper: 'Paper 1A style (multiple choice)',
  types: ['multiple-choice'],
  difficulty: 2,

  params: {
    m: { min: 40, max: 80, step: 5, base: 60 },
    h1: { min: 3, max: 6, step: 0.2, base: 4, dp: 1 },
    h2: { min: 1, max: 2.5, step: 0.1, base: 1.5, dp: 1 },
  },
  // A clear drop overall, and a drop that differs from the height of the second ramp.
  constraint: (p) => p.h1 - p.h2 >= 1.5 && Math.abs(p.h1 - 2 * p.h2) >= 0.5,

  compute: (p, c) => {
    const g = c.g;
    const drop = p.h1 - p.h2;
    return {
      drop,
      v: Math.sqrt(2 * g * drop),
      vFirst: Math.sqrt(2 * g * p.h1),
      vSecond: Math.sqrt(2 * g * p.h2),
      vSum: Math.sqrt(2 * g * (p.h1 + p.h2)),
    };
  },

  stem: ({ d }) =>
    `A skateboarder of mass ${Q(d.m, 'kg')} starts from rest at the top of a curved ramp, ${Q(d.h1, 'm')} above the ground. The skateboarder rolls down the ramp, along the ground and up a second curved ramp, whose top is ${Q(d.h2, 'm')} above the ground. Resistive forces are negligible. What is the speed of the skateboarder at the top of the second ramp?`,

  parts: [
    {
      label: '',
      marks: 1,
      prompt: () => '',
      response: {
        kind: 'mcq',
        options: ({ r }) => [
          { text: Q(fmt(r.v), 'm s-1'), correct: true },
          { text: Q(fmt(r.vFirst), 'm s-1') },
          { text: Q(fmt(r.vSecond), 'm s-1') },
          { text: Q(fmt(r.vSum), 'm s-1') },
        ],
      },
      solution: ({ d, r, g }) => [
        {
          text: 'With no resistive forces, mechanical energy is conserved. The shapes of the ramps do not matter: only the overall drop in height between the start and the top of the second ramp does.',
          math: tex`\Delta h = ${d.h1} - ${d.h2} = ${fmtW(r.drop)}\ ${u('m')}`,
        },
        {
          text: 'The kinetic energy gained equals the gravitational potential energy lost, and the mass cancels.',
          math: tex`\tfrac{1}{2}mv^2 = mg\Delta h \quad\Rightarrow\quad v = \sqrt{2g\Delta h} = \sqrt{2 \times ${g} \times ${fmtW(r.drop)}} = ${fmt(r.v)}\ ${u('m s-1')}`,
        },
        {
          text: `The answer ${Q(fmt(r.vFirst), 'm s-1')} is the speed at the bottom of the first ramp, at ground level. The answer ${Q(fmt(r.vSecond), 'm s-1')} uses only the height of the second ramp, and ${Q(fmt(r.vSum), 'm s-1')} adds the two heights instead of subtracting them.`,
        },
      ],
      markscheme: () => [{ note: 'v = √(2g(h₁ − h₂)), independent of the mass and the shape of the ramps.' }],
    },
  ],
});
