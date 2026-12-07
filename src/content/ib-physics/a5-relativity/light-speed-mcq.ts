import { defineQuestion } from '../../../engine/define';

export default defineQuestion({
  id: 'ibp-a5-light-speed-mcq',
  version: 1,
  title: 'The speed of a light pulse from a moving spacecraft',
  courses: ['ib-physics-hl'],
  level: 'HL',
  topic: 'ibp.A.5',
  standards: ['ibp.A.5.3', 'ibp.A.5.2'],
  style: 'IB',
  paper: 'Paper 1A style (multiple choice)',
  types: ['multiple-choice'],
  difficulty: 1,

  params: {
    v: { min: 0.2, max: 0.8, step: 0.05, base: 0.4, dp: 2 },
  },

  compute: (p) => ({ less: 1 - p.v, more: 1 + p.v }),

  stem: ({ d }) =>
    `A spacecraft moves directly away from the Earth at $${d.v}c$ relative to the Earth. It sends a pulse of light back towards the Earth. Which row gives the speed of the light pulse measured by an observer on the spacecraft and by an observer on the Earth?`,

  parts: [
    {
      label: '',
      marks: 1,
      prompt: () => '',
      response: {
        kind: 'mcq',
        columns: ['Observer on the spacecraft', 'Observer on the Earth'],
        options: ({ r }) => [
          { cells: ['$c$', '$c$'], correct: true },
          { cells: ['$c$', `$${r.less.toFixed(2)}c$`] },
          { cells: [`$${r.more.toFixed(2)}c$`, '$c$'] },
          { cells: ['$c$', `$${r.more.toFixed(2)}c$`] },
        ],
      },
      solution: ({ r }) => [
        {
          text: 'The second postulate of special relativity: the speed of light in a vacuum is the same, $c$, for all inertial observers, whatever the motion of the source or of the observer. Both observers measure $c$.',
        },
        {
          text: `The row with $${r.less.toFixed(2)}c$ for the Earth subtracts the speeds, as Galilean relativity would; the row with $${r.more.toFixed(2)}c$ for the Earth adds them. The row with $${r.more.toFixed(2)}c$ for the spacecraft assumes that light travels at $c$ relative to the Earth, so that the spacecraft would see it leave faster. Experiments, such as measurements of light from moving sources, show none of these effects.`,
        },
      ],
      markscheme: () => [{ note: 'Second postulate: c in every inertial frame.' }],
    },
  ],
});
