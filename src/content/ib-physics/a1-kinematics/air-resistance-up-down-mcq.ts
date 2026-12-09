import { defineQuestion } from '../../../engine/define';

export default defineQuestion({
  id: 'ibp-a1-air-resistance-up-down-mcq',
  version: 1,
  title: 'Rising and falling with air resistance',
  courses: ['ib-physics-sl'],
  topic: 'ibp.A.1',
  standards: ['ibp.A.1.7'],
  uses: ['ibp.A.2.1'],
  style: 'IB',
  paper: 'Paper 1A style (multiple choice)',
  types: ['multiple-choice'],
  difficulty: 2,

  params: {},

  compute: () => ({}),

  stem: () =>
    'A ball is thrown vertically upwards and falls back to the point from which it was thrown. Air resistance on the ball is not negligible. Which row compares the upward part of the motion with the downward part?',

  parts: [
    {
      label: '',
      marks: 1,
      prompt: () => '',
      response: {
        kind: 'mcq',
        columns: ['Time taken', 'Magnitude of the acceleration'],
        options: () => [
          { cells: ['shorter on the way up', 'greater on the way up'], correct: true },
          { cells: ['the same both ways', 'the same both ways'] },
          { cells: ['longer on the way up', 'greater on the way up'] },
          { cells: ['shorter on the way up', 'smaller on the way up'] },
        ],
      },
      solution: () => [
        {
          text: 'On the way up, both the weight and the air resistance act downwards, against the motion, so while the ball is moving the magnitude of the acceleration is greater than $g$.',
        },
        {
          text: 'On the way down, the air resistance acts upwards, against the motion, while the weight still acts downwards. The resultant force is smaller than the weight, so while the ball is moving the magnitude of the acceleration is less than $g$. At the top, where the ball is momentarily at rest, there is no air resistance and the acceleration is exactly $g$.',
        },
        {
          text: 'Both parts cover the same distance between the point of release and the top, where the ball is momentarily at rest. Imagine the upward part run backwards: it starts from rest at the top and covers that distance with an acceleration that is greater than $g$ whenever the ball is moving. The real downward part starts from rest at the top too, but its acceleration is less than $g$ whenever the ball is moving, so it takes longer. The time up is shorter than the time down.',
        },
        {
          text: 'Equal times and equal accelerations would be true only without air resistance.',
        },
      ],
      markscheme: () => [{ note: 'While moving: up, weight and drag both downwards, |a| > g; down, drag opposes weight, |a| < g; lower speeds, so a longer time.' }],
    },
  ],
});
