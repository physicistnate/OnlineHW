import { defineQuestion } from '../../../engine/define';

export default defineQuestion({
  id: 'ibp-d4-eddy-brake-mcq',
  version: 1,
  title: 'Eddy currents: a solid and a slotted metal pendulum',
  courses: ['ib-physics-hl'],
  level: 'HL',
  topic: 'ibp.D.4',
  standards: ['ibp.D.4.3', 'ibp.D.4.2'],
  style: 'IB',
  paper: 'Paper 1A style (multiple choice)',
  types: ['multiple-choice'],
  difficulty: 2,

  params: {},

  compute: () => ({}),

  stem: () =>
    'A flat aluminium plate swings as a pendulum through the narrow gap between the poles of a strong magnet. A solid plate stops swinging after a few swings. A plate of the same size with many deep slots cut into it swings for much longer. What is the main reason?',

  parts: [
    {
      label: '',
      marks: 1,
      prompt: () => '',
      response: {
        kind: 'mcq',
        options: () => [
          { text: 'The slots break up the loops in which eddy currents flow, so the induced currents, and the magnetic forces that oppose the motion, are much smaller.', correct: true },
          { text: 'The slotted plate has less mass, so it has less kinetic energy to lose on each swing.' },
          { text: 'The slots let the magnetic field pass through the plate without inducing any emf in it.' },
          { text: 'In the slotted plate the eddy currents flow in the direction that helps the motion.' },
        ],
      },
      solution: () => [
        {
          text: 'As the plate enters and leaves the field, the flux through loops in the metal changes, and the induced emfs drive eddy currents round those loops. By Lenz’s law the forces on these currents oppose the motion, and the energy ends up as thermal energy in the plate.',
        },
        {
          text: 'The slots do not stop the emfs being induced, but they cut the paths around which large currents could flow, so the braking forces are much weaker. Induced currents always oppose the change that causes them, in any plate. A lighter plate does have less kinetic energy, but it also feels a smaller force and loses energy just as fast, so its mass is not the reason.',
        },
      ],
      markscheme: () => [{ note: 'Slots break up the eddy-current loops: smaller currents, smaller opposing force (Lenz).' }],
    },
  ],
});
