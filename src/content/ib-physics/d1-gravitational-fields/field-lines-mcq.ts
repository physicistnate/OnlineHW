import { defineQuestion } from '../../../engine/define';

export default defineQuestion({
  id: 'ibp-d1-field-lines-mcq',
  version: 1,
  title: 'Gravitational field lines around the Earth',
  courses: ['ib-physics-sl'],
  topic: 'ibp.D.1',
  standards: ['ibp.D.1.4', 'ibp.D.1.3'],
  style: 'IB',
  paper: 'Paper 1A style (multiple choice)',
  types: ['multiple-choice'],
  difficulty: 1,

  params: {},

  compute: () => ({}),

  stem: () => 'Which statement about the gravitational field lines of the Earth is correct?',

  parts: [
    {
      label: '',
      marks: 1,
      prompt: () => '',
      response: {
        kind: 'mcq',
        options: () => [
          { text: 'Over a small region close to the surface the field lines are almost parallel and equally spaced, so the field there is almost uniform.', correct: true },
          { text: 'The field lines point radially outwards from the centre of the Earth.' },
          { text: 'Far from the Earth the field lines are closer together, because the field is stronger there.' },
          { text: 'Field lines from the Earth and from the Moon cross at the point between them where the field is zero.' },
        ],
      },
      solution: () => [
        {
          text: 'The field lines of a spherical mass are radial and point towards its centre: they show the direction of the force on a small mass. Their spacing shows the field strength, which falls as $1/r^2$, so far from the Earth the lines spread apart.',
        },
        {
          text: 'Over a region that is small compared with the radius of the Earth, the lines hardly spread at all: they are nearly parallel and equally spaced, which is why $g$ is taken as constant near the surface.',
        },
        {
          text: 'The statement about lines pointing outwards has the direction reversed; the one about lines getting closer further out has the strength reversed. Field lines never cross: at any point the resultant field has only one direction (or none, where it is zero).',
        },
      ],
      markscheme: () => [{ note: 'Radial and inwards; nearly parallel and uniform close to the surface.' }],
    },
  ],
});
