import { defineQuestion } from '../../../engine/define';
import { fmt, fmtW } from '../../../engine/numbers';
import { Q, tex, unitTex as u } from '../../../engine/units';

/** Depth of each stair, in metres. */
const DEPTH = 0.25;

export default defineQuestion({
  id: 'ibp-a3-stair-power-mcq',
  version: 1,
  title: 'Power developed running up stairs',
  courses: ['ib-physics-sl'],
  topic: 'ibp.A.3',
  standards: ['ibp.A.3.5', 'ibp.A.3.3'],
  style: 'IB',
  paper: 'Paper 1A style (multiple choice)',
  types: ['multiple-choice'],
  difficulty: 2,

  params: {
    m: { min: 50, max: 80, step: 1, base: 60 },
    n: { min: 15, max: 30, step: 1, base: 20 },
    rise: { min: 0.16, max: 0.2, step: 0.01, base: 0.18, dp: 2 },
    t: { min: 4, max: 9, step: 0.5, base: 6, dp: 1 },
  },

  compute: (p, c) => {
    const g = c.g;
    const h = p.n * p.rise;
    const run = p.n * DEPTH;
    const len = Math.sqrt(h ** 2 + run ** 2);
    return {
      h,
      P: (p.m * g * h) / p.t,
      Plen: (p.m * g * len) / p.t,
      Prun: (p.m * g * run) / p.t,
      Pnog: (p.m * h) / p.t,
    };
  },

  stem: ({ d }) =>
    `A student of mass ${Q(d.m, 'kg')} runs up a flight of ${d.n} stairs in ${Q(d.t, 's')}. Each stair is ${Q(d.rise, 'm')} high and ${Q(DEPTH, 'm')} deep. What is the average useful power developed by the student in raising their body?`,

  parts: [
    {
      label: '',
      marks: 1,
      prompt: () => '',
      response: {
        kind: 'mcq',
        options: ({ r }) => [
          { text: Q(fmt(r.P), 'W'), correct: true },
          { text: Q(fmt(r.Plen), 'W') },
          { text: Q(fmt(r.Prun), 'W') },
          { text: Q(fmt(r.Pnog), 'W') },
        ],
      },
      solution: ({ d, r, g }) => [
        {
          text: 'The useful work done in raising the body is the gain in gravitational potential energy, which depends only on the vertical height gained.',
          math: tex`h = ${d.n} \times ${d.rise} = ${fmtW(r.h)}\ ${u('m')}`,
        },
        {
          math: tex`P = \frac{mgh}{t} = \frac{${d.m} \times ${g} \times ${fmtW(r.h)}}{${d.t}} = ${fmt(r.P)}\ ${u('W')}`,
        },
        {
          text: `The answer ${Q(fmt(r.Plen), 'W')} uses the distance along the slope of the stairs, and ${Q(fmt(r.Prun), 'W')} uses the horizontal distance: the weight does no work over horizontal motion. The answer ${Q(fmt(r.Pnog), 'W')} uses the mass instead of the weight.`,
        },
      ],
      markscheme: () => [{ note: 'P = mgh/t with the vertical height only.' }],
    },
  ],
});
