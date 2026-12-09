import { defineQuestion } from '../../../engine/define';

export default defineQuestion({
  id: 'ibp-d2-dipole-midpoint-mcq',
  version: 1,
  title: 'Field and potential midway between equal and opposite charges',
  courses: ['ib-physics-hl'],
  level: 'HL',
  topic: 'ibp.D.2',
  standards: ['ibp.D.2.7', 'ibp.D.2.8'],
  style: 'IB',
  paper: 'Paper 1A style (multiple choice)',
  types: ['multiple-choice'],
  difficulty: 2,

  params: {},

  compute: () => ({}),

  stem: () => 'Two point charges, $+Q$ and $-Q$, are fixed a distance $2r$ apart. M is the point midway between them. Which row gives the electric field strength and the electric potential at M?',

  parts: [
    {
      label: '',
      marks: 1,
      prompt: () => '',
      response: {
        kind: 'mcq',
        columns: ['Electric field strength at M', 'Electric potential at M'],
        options: () => [
          { cells: ['$\\dfrac{2kQ}{r^2}$, towards $-Q$', '$0$'], correct: true },
          { cells: ['$\\dfrac{2kQ}{r^2}$, towards $+Q$', '$0$'] },
          { cells: ['$0$', '$0$'] },
          { cells: ['$0$', '$\\dfrac{2kQ}{r}$'] },
        ],
      },
      solution: () => [
        {
          text: 'Potential is a scalar: at M the two charges give $\\dfrac{kQ}{r}$ and $-\\dfrac{kQ}{r}$, which add to zero.',
        },
        {
          text: 'Field strength is a vector. Each charge gives a field of size $\\dfrac{kQ}{r^2}$ at M: away from $+Q$ and towards $-Q$, which is the same direction. The fields add to $\\dfrac{2kQ}{r^2}$, pointing towards $-Q$.',
        },
        {
          text: 'A zero potential does not mean a zero field: the field is the negative potential gradient, and at M the potential is falling steeply from the positive charge towards the negative one. The row with zero field and a potential of $\\dfrac{2kQ}{r}$ describes two equal positive charges, and the field does not point towards a positive charge.',
        },
      ],
      markscheme: () => [{ note: 'V = 0 (scalar sum); E = 2kQ/r² towards −Q (vector sum).' }],
    },
  ],
});
