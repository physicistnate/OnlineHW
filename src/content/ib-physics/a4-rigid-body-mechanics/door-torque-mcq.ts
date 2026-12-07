import { defineQuestion } from '../../../engine/define';
import { Q, tex, unitTex as u } from '../../../engine/units';

export default defineQuestion({
  id: 'ibp-a4-door-torque-mcq',
  version: 1,
  title: 'Which push gives a door the largest torque?',
  courses: ['ib-physics-hl'],
  level: 'HL',
  topic: 'ibp.A.4',
  standards: ['ibp.A.4.1'],
  style: 'IB',
  paper: 'Paper 1A style (multiple choice)',
  types: ['multiple-choice'],
  difficulty: 2,

  params: {},

  compute: () => ({}),

  stem: () =>
    'A door is pushed by a horizontal force. Each option gives the size of the force, the distance from the hinges to the point where it acts, and the angle between the force and the plane of the door. Which force produces the largest torque about the hinges?',

  parts: [
    {
      label: '',
      marks: 1,
      prompt: () => '',
      response: {
        kind: 'mcq',
        columns: ['Force', 'Distance from the hinges', 'Angle to the door'],
        options: () => [
          { cells: [Q(30, 'N'), Q('0.80', 'm'), Q(90, 'deg')], correct: true },
          { cells: [Q(60, 'N'), Q('0.80', 'm'), Q(20, 'deg')] },
          { cells: [Q(45, 'N'), Q('0.90', 'm'), Q(30, 'deg')] },
          { cells: [Q(70, 'N'), Q('0.30', 'm'), Q(90, 'deg')] },
        ],
      },
      solution: () => [
        {
          text: 'The torque is $\\tau = Fr\\sin\\theta$, where $\\theta$ is the angle between the force and the line from the hinges to the point where the force acts (here, the plane of the door). Only the component of the force perpendicular to the door turns it.',
          math: tex`30 \times 0.80 \times \sin 90^{\circ} = 24\ ${u('N m')}, \qquad 60 \times 0.80 \times \sin 20^{\circ} = 16.4\ ${u('N m')}`,
        },
        {
          math: tex`45 \times 0.90 \times \sin 30^{\circ} = 20.3\ ${u('N m')}, \qquad 70 \times 0.30 \times \sin 90^{\circ} = 21\ ${u('N m')}`,
        },
        {
          text: 'The smallest force gives the largest torque, because it acts far from the hinges and perpendicular to the door. The $60\\ \\mathrm{N}$ force has the largest product of force and distance, but it acts at only $20^{\\circ}$ to the door, so most of it pushes along the door towards the hinges; using $\\cos\\theta$ instead of $\\sin\\theta$ would wrongly make it the largest. The $70\\ \\mathrm{N}$ force acts too close to the hinges.',
        },
      ],
      markscheme: () => [{ note: 'τ = Fr sin θ: 24 N m, 16.4 N m, 20.3 N m, 21 N m.' }],
    },
  ],
});
