import { defineQuestion } from '../../../engine/define';

export default defineQuestion({
  id: 'ibp-d2-induction-spheres-mcq',
  version: 1,
  title: 'Charging two touching spheres by induction',
  courses: ['ib-physics-sl'],
  topic: 'ibp.D.2',
  standards: ['ibp.D.2.2', 'ibp.D.2.1'],
  style: 'IB',
  paper: 'Paper 1A style (multiple choice)',
  types: ['multiple-choice'],
  difficulty: 2,

  params: {},

  compute: () => ({}),

  stem: () =>
    'Two uncharged metal spheres, X and Y, stand on insulating supports and touch each other. A negatively charged rod is held close to X, on the side away from Y; the rod does not touch X. With the rod still in place, the spheres are moved apart. The rod is then taken away. Which row gives the final charges on X and Y?',

  parts: [
    {
      label: '',
      marks: 1,
      prompt: () => '',
      response: {
        kind: 'mcq',
        columns: ['Charge on X', 'Charge on Y'],
        options: () => [
          { cells: ['Positive', 'Negative'], correct: true },
          { cells: ['Negative', 'Positive'] },
          { cells: ['Negative', 'Negative'] },
          { cells: ['Zero', 'Zero'] },
        ],
      },
      solution: () => [
        {
          text: 'The negative rod repels free electrons in the metal. Some move from X across into Y, so X, next to the rod, is left with a positive charge and Y gains the same amount of negative charge. Separating the spheres while the rod is still there traps these charges, and they stay when the rod is taken away.',
        },
        {
          text: 'Charge is conserved: the two spheres started with no charge, and their final charges are equal and opposite. The row with both spheres negative would need charge to come from the rod, which never touched them. The row with no charges describes what would happen if the rod were taken away before the spheres were separated. The row with X negative has the electrons moving towards the negative rod.',
        },
      ],
      markscheme: () => [{ note: 'X positive, Y negative: electrons repelled from X into Y, then trapped.' }],
    },
  ],
});
