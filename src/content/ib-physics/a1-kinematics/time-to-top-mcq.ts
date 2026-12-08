import { defineQuestion } from '../../../engine/define';
import { cosD, distinctAt2sf, fmt, fmtW, sinD } from '../../../engine/numbers';
import { Q, tex, unitTex as u } from '../../../engine/units';

export default defineQuestion({
  id: 'ibp-a1-time-to-top-mcq',
  version: 1,
  title: 'Time for a projectile to reach its highest point',
  courses: ['ib-physics-sl'],
  topic: 'ibp.A.1',
  standards: ['ibp.A.1.6'],
  style: 'IB',
  paper: 'Paper 1A style (multiple choice)',
  types: ['multiple-choice'],
  difficulty: 1,

  params: {
    v: { min: 10, max: 30, step: 1, base: 18 },
    theta: { min: 20, max: 70, step: 5, base: 35 },
  },
  // At 45° the sine and cosine options coincide, and at 30° the whole flight time equals v/g.
  // The answer must also differ from every other option at 2 s.f. (at 11 m/s and 70°, 1.06 s
  // and 1.12 s are both 1.1 s), using the g the options are shown with.
  constraint: (p) => {
    if (p.theta === 45 || p.theta === 30) return false;
    const g = 9.8;
    return distinctAt2sf((p.v * sinD(p.theta)) / g, [p.v * cosD(p.theta), 2 * p.v * sinD(p.theta), p.v].map((x) => x / g));
  },

  compute: (p, c) => {
    const g = c.g;
    const vy = c.carry(p.v * sinD(p.theta));
    return {
      vy,
      tTop: vy / g,
      tHorizontal: (p.v * cosD(p.theta)) / g,
      tFlight: (2 * vy) / g,
      tWhole: p.v / g,
    };
  },

  stem: ({ d }) =>
    `A ball is projected from level ground with a speed of ${Q(d.v, 'm s-1')} at an angle of ${Q(d.theta, 'deg')} above the horizontal. Air resistance is negligible. How long after it is projected does the ball reach the highest point of its path?`,

  parts: [
    {
      label: '',
      marks: 1,
      prompt: () => '',
      response: {
        kind: 'mcq',
        options: ({ r }) => [
          { text: Q(fmt(r.tFlight), 's') },
          { text: Q(fmt(r.tWhole), 's') },
          { text: Q(fmt(r.tHorizontal), 's') },
          { text: Q(fmt(r.tTop), 's'), correct: true },
        ],
      },
      solution: ({ d, r, g }) => [
        {
          text: 'Only the vertical motion decides when the ball is at its highest point: there the vertical component of velocity is zero. Take upwards as positive.',
          math: tex`v_y = v\sin\theta = ${d.v}\sin ${d.theta}^{\circ} = ${fmtW(r.vy)}\ ${u('m s-1')}`,
        },
        {
          text: 'The vertical velocity falls by $g$ every second, so use $v = u + at$ with $v = 0$ and $a = -g$.',
          math: tex`0 = ${fmtW(r.vy)} - ${g}\,t \quad\Rightarrow\quad t = \frac{${fmtW(r.vy)}}{${g}} = ${fmt(r.tTop)}\ ${u('s')}`,
        },
        {
          text: 'The other options come from using the whole launch speed ($v/g$), the horizontal component ($v\\cos\\theta/g$), or the time for the whole flight back to the ground ($2v\\sin\\theta/g$).',
        },
      ],
      markscheme: () => [],
    },
  ],
});
