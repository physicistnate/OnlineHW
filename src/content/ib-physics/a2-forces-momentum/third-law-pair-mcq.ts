import { defineQuestion } from '../../../engine/define';

export default defineQuestion({
  id: 'ibp-a2-third-law-pair-mcq',
  version: 1,
  title: 'Forces on a person in an accelerating lift',
  courses: ['ib-physics-sl'],
  topic: 'ibp.A.2',
  standards: ['ibp.A.2.1', 'ibp.A.2.2', 'ibp.A.2.3'],
  style: 'IB',
  paper: 'Paper 1A style (multiple choice)',
  types: ['multiple-choice'],
  difficulty: 2,

  params: {},

  compute: () => ({}),

  stem: () => 'A person stands on the floor of a lift that is accelerating upwards. Which statement about the forces is correct?',

  parts: [
    {
      label: '',
      marks: 1,
      prompt: () => '',
      response: {
        kind: 'mcq',
        options: () => [
          { text: 'The force of the floor on the person is equal in magnitude to the force of the person on the floor.', correct: true },
          { text: 'The force of the floor on the person is greater in magnitude than the force of the person on the floor.' },
          { text: 'The force of the floor on the person is equal in magnitude to the weight of the person.' },
          { text: 'The weight of the person and the force of the floor on the person are a Newton’s third law pair.' },
        ],
      },
      solution: () => [
        {
          text: 'By Newton’s third law, when the floor pushes up on the person, the person pushes down on the floor with a force of the same magnitude. This is true whatever the motion, so the floor does not push harder on the person than the person pushes on the floor, even while the lift accelerates.',
        },
        {
          text: 'The person accelerates upwards, so by Newton’s second law the resultant force on them is upwards: the force of the floor on the person is greater than their weight, not equal to it.',
        },
        {
          text: 'The weight and the force of the floor both act on the person, so they cannot be a third law pair: the two forces of a pair act on different bodies. The partner of the person’s weight is the gravitational force of the person on the Earth.',
        },
      ],
      markscheme: () => [{ note: 'Third law pairs are equal in magnitude, act on different bodies, and are of the same type, whatever the motion.' }],
    },
  ],
});
