import { defineQuestion } from '../../../engine/define';

export default defineQuestion({
  id: 'ibp-d4-lenz-ring-mcq',
  version: 1,
  title: 'Lenz’s law: a magnet pulled away from a hanging ring',
  courses: ['ib-physics-hl'],
  level: 'HL',
  topic: 'ibp.D.4',
  standards: ['ibp.D.4.3'],
  style: 'IB',
  paper: 'Paper 1A style (multiple choice)',
  types: ['multiple-choice'],
  difficulty: 3,

  params: {},

  compute: () => ({}),

  stem: () =>
    'A light copper ring hangs from a long thread. A bar magnet is held on the axis of the ring, with its south pole facing the ring. The magnet is then pulled quickly away from the ring along the axis. Which row gives the direction of the current induced in the ring, seen from the magnet, and the direction of the force on the ring?',

  parts: [
    {
      label: '',
      marks: 1,
      prompt: () => '',
      response: {
        kind: 'mcq',
        columns: ['Current, seen from the magnet', 'Force on the ring'],
        options: () => [
          { cells: ['Anticlockwise', 'Towards the magnet'], correct: true },
          { cells: ['Clockwise', 'Towards the magnet'] },
          { cells: ['Anticlockwise', 'Away from the magnet'] },
          { cells: ['Clockwise', 'Away from the magnet'] },
        ],
      },
      solution: () => [
        {
          text: 'Field lines go into a south pole, so at the ring the field of the magnet points along the axis towards the magnet. As the magnet moves away, this flux through the ring falls. By Lenz’s law the induced current opposes the change: its own field through the ring also points towards the magnet.',
        },
        {
          text: 'The face of the ring nearest the magnet, where this field comes out, is therefore a north pole. By the right-hand grip rule, a current that is anticlockwise when you look at a face makes that face a north pole. A north pole attracts the retreating south pole, so the ring is pulled after the magnet: the force opposes the relative motion.',
        },
        {
          text: 'A clockwise current would make the facing side a south pole, which would push the ring away and help the magnet to separate from it; then energy would appear from nowhere. Pushing the ring away is what happens when a magnet is pushed towards it.',
        },
      ],
      markscheme: () => [{ note: 'The ring opposes the fall in flux: north pole facing the magnet (anticlockwise), attracted towards it.' }],
    },
  ],
});
