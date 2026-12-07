import { defineQuestion } from '../../../engine/define';
import { fmt, fmtW } from '../../../engine/numbers';
import { Q, tex, unitTex as u } from '../../../engine/units';

export default defineQuestion({
  id: 'ibp-a1-drop-and-throw-mcq',
  version: 1,
  title: 'One ball dropped, one thrown horizontally',
  courses: ['ib-physics-sl'],
  topic: 'ibp.A.1',
  standards: ['ibp.A.1.6'],
  style: 'IB',
  paper: 'Paper 1A style (multiple choice)',
  types: ['multiple-choice'],
  difficulty: 1,

  params: {
    h: { min: 10, max: 50, step: 5, base: 20 },
    u: { min: 5, max: 15, step: 1, base: 8 },
  },

  compute: (p, c) => {
    const g = c.g;
    const vy = c.carry(Math.sqrt(2 * g * p.h));
    return {
      t: Math.sqrt((2 * p.h) / g),
      vy,
      vY: Math.sqrt(p.u ** 2 + vy ** 2),
    };
  },

  stem: ({ d }) =>
    `Ball X is released from rest at the top of a tower ${Q(d.h, 'm')} high. At the same instant, an identical ball Y is thrown horizontally from the same height with a speed of ${Q(d.u, 'm s-1')}. Air resistance is negligible and the ground is level. Which row compares the two balls?`,

  parts: [
    {
      label: '',
      marks: 1,
      prompt: () => '',
      response: {
        kind: 'mcq',
        columns: ['Time to reach the ground', 'Speed just before reaching the ground'],
        options: () => [
          { cells: ['the same for X and Y', 'the same for X and Y'] },
          { cells: ['longer for Y', 'greater for Y'] },
          { cells: ['the same for X and Y', 'greater for Y'], correct: true },
          { cells: ['longer for Y', 'the same for X and Y'] },
        ],
      },
      solution: ({ d, r, g }) => [
        {
          text: 'The horizontal and vertical motions are independent. Both balls start with zero vertical velocity and have the same downward acceleration $g$, so they fall the same height in the same time. Y’s horizontal velocity does not change that.',
          math: tex`t = \sqrt{\frac{2h}{g}} = \sqrt{\frac{2 \times ${d.h}}{${g}}} = ${fmt(r.t)}\ ${u('s')} \quad\text{for both balls}`,
        },
        {
          text: 'Both balls reach the ground with the same vertical component of velocity.',
          math: tex`v_y = \sqrt{2gh} = \sqrt{2 \times ${g} \times ${d.h}} = ${fmtW(r.vy)}\ ${u('m s-1')}`,
        },
        {
          text: 'X has only this vertical component. Y also keeps its horizontal component, so its speed is greater.',
          math: tex`v_Y = \sqrt{${d.u}^2 + ${fmtW(r.vy)}^2} = ${fmt(r.vY)}\ ${u('m s-1')} \;>\; ${fmtW(r.vy)}\ ${u('m s-1')}`,
        },
      ],
      markscheme: () => [],
    },
  ],
});
