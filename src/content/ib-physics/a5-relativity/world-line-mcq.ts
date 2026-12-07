import { defineQuestion } from '../../../engine/define';
import { cosD, fmt, sinD, tanD } from '../../../engine/numbers';
import { tex } from '../../../engine/units';

export default defineQuestion({
  id: 'ibp-a5-world-line-mcq',
  version: 1,
  title: 'Speed from the angle of a world line',
  courses: ['ib-physics-hl'],
  level: 'HL',
  topic: 'ibp.A.5',
  standards: ['ibp.A.5.9'],
  style: 'IB',
  paper: 'Paper 1A style (multiple choice)',
  types: ['multiple-choice'],
  difficulty: 2,

  params: {
    theta: { min: 25, max: 40, step: 1, base: 30 },
  },

  compute: (p) => ({
    tan: tanD(p.theta),
    sin: sinD(p.theta),
    cos: cosD(p.theta),
    cot: 1 / tanD(p.theta),
  }),

  stem: ({ d }) =>
    `A space-time diagram for an observer has a vertical $ct$ axis and a horizontal $x$ axis drawn to the same scale. The world line of a particle moving at constant velocity is a straight line at an angle of $${d.theta}^{\\circ}$ to the $ct$ axis. What is the speed of the particle relative to the observer?`,

  parts: [
    {
      label: '',
      marks: 1,
      prompt: () => '',
      response: {
        kind: 'mcq',
        options: ({ r }) => [
          { text: `$${fmt(r.tan)}c$`, correct: true },
          { text: `$${fmt(r.sin)}c$` },
          { text: `$${fmt(r.cos)}c$` },
          { text: `$${fmt(r.cot)}c$` },
        ],
      },
      solution: ({ d, r }) => [
        {
          text: 'In a time $\\Delta t$ the particle moves a distance $\\Delta x = v\\Delta t$, while the world line rises by $c\\Delta t$ up the $ct$ axis. The angle $\\theta$ between the world line and the $ct$ axis therefore satisfies',
          math: tex`\tan\theta = \frac{\Delta x}{c\Delta t} = \frac{v}{c} \quad\Rightarrow\quad v = c\tan ${d.theta}^{\circ} = ${fmt(r.tan)}c`,
        },
        {
          text: `The answers $${fmt(r.sin)}c$ and $${fmt(r.cos)}c$ use the wrong trigonometric ratio. The answer $${fmt(r.cot)}c$ measures the angle from the $x$ axis instead of the $ct$ axis; it is faster than light, which no particle can be. The world line of light is at $45^{\\circ}$ to both axes.`,
        },
      ],
      markscheme: () => [{ note: 'tan θ = v/c, with θ measured from the ct axis.' }],
    },
  ],
});
