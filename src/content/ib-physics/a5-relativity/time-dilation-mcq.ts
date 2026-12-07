import { defineQuestion } from '../../../engine/define';
import { fmt, fmtW } from '../../../engine/numbers';
import { Q, tex, unitTex as u } from '../../../engine/units';

export default defineQuestion({
  id: 'ibp-a5-time-dilation-mcq',
  version: 1,
  title: 'How long a meal lasts on a fast spacecraft',
  courses: ['ib-physics-hl'],
  level: 'HL',
  topic: 'ibp.A.5',
  standards: ['ibp.A.5.6', 'ibp.A.5.5'],
  style: 'IB',
  paper: 'Paper 1A style (multiple choice)',
  types: ['multiple-choice'],
  difficulty: 2,

  params: {
    v: { choices: [0.5, 0.6, 0.8, 0.9], base: 0.8, dp: 2 },
    tau: { min: 10, max: 60, step: 5, base: 30 },
  },

  compute: (p, c) => {
    const gamma = 1 / Math.sqrt(1 - p.v ** 2);
    const g = c.carry(gamma);
    return { gamma, dilated: g * p.tau, contracted: p.tau / g, same: p.tau, squared: g ** 2 * p.tau };
  },

  stem: ({ d }) =>
    `An astronaut on a spacecraft that moves at $${d.v}c$ relative to the Earth eats a meal. The meal lasts ${Q(d.tau, 'min')}, measured by a clock on the spacecraft. How long does the meal last according to observers on the Earth?`,

  parts: [
    {
      label: '',
      marks: 1,
      prompt: () => '',
      response: {
        kind: 'mcq',
        options: ({ r }) => [
          { text: Q(fmt(r.dilated), 'min'), correct: true },
          { text: Q(fmt(r.contracted), 'min') },
          { text: Q(fmt(r.same), 'min') },
          { text: Q(fmt(r.squared), 'min') },
        ],
      },
      solution: ({ d, r }) => [
        {
          text: 'The start and the end of the meal happen at the same place on the spacecraft, so the spacecraft clock measures the proper time, $\\Delta t_0$. Observers on the Earth see the spacecraft clock moving, and measure a longer, dilated time.',
          math: tex`\gamma = \frac{1}{\sqrt{1 - ${d.v}^2}} = ${fmtW(r.gamma)}, \qquad \Delta t = \gamma\Delta t_0 = ${fmtW(r.gamma)} \times ${d.tau} = ${fmt(r.dilated)}\ ${u('min')}`,
        },
        {
          text: `The answer ${Q(fmt(r.contracted), 'min')} divides by $\\gamma$ instead of multiplying, which would make the moving clock run fast. An unchanged ${Q(fmt(r.same), 'min')} ignores time dilation, and ${Q(fmt(r.squared), 'min')} multiplies by $\\gamma^2$.`,
        },
      ],
      markscheme: () => [{ note: 'Proper time on the spacecraft; Δt = γΔt₀ on the Earth.' }],
    },
  ],
});
