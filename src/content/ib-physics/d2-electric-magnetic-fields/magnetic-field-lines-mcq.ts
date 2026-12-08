import { defineQuestion } from '../../../engine/define';

export default defineQuestion({
  id: 'ibp-d2-magnetic-field-lines-mcq',
  version: 1,
  title: 'Magnetic field lines of magnets, wires and solenoids',
  courses: ['ib-physics-sl'],
  topic: 'ibp.D.2',
  standards: ['ibp.D.2.6'],
  style: 'IB',
  paper: 'Paper 1A style (multiple choice)',
  types: ['multiple-choice'],
  difficulty: 1,

  params: {},

  compute: () => ({}),

  stem: () => 'Which statement about magnetic field lines is correct?',

  parts: [
    {
      label: '',
      marks: 1,
      prompt: () => '',
      response: {
        kind: 'mcq',
        options: () => [
          { text: 'They do not begin or end on poles, because no isolated north or south pole exists: outside a bar magnet they run from the north pole to the south pole, and inside the magnet they continue from the south pole back to the north pole.', correct: true },
          { text: 'They start on north poles and end on south poles, in the same way that electric field lines start on positive charges and end on negative charges.' },
          { text: 'Around a long straight wire carrying a current, they point radially away from the wire.' },
          { text: 'Inside a long solenoid carrying a current, they are circles around the axis of the solenoid.' },
        ],
      },
      solution: () => [
        {
          text: 'No isolated north or south pole (a magnetic monopole) has ever been found, so there is nothing for a magnetic field line to start or end on. Outside a bar magnet the lines leave the north pole and enter the south pole, but they do not stop there: they continue through the magnet from south to north, so the lines of a bar magnet form closed loops.',
        },
        {
          text: 'The statement comparing poles with charges describes electric field lines, which do begin and end on charges. Around a straight wire the lines are circles centred on the wire, not radial lines. Inside a long solenoid the lines are straight, parallel to the axis and evenly spaced; the circles belong around a single straight wire.',
        },
      ],
      markscheme: () => [{ note: 'No magnetic monopoles, so no start or end points: N to S outside a bar magnet, S to N inside.' }],
    },
  ],
});
