import { defineQuestion } from '../../../engine/define';

export default defineQuestion({
  id: 'ibp-d3-selector-mcq',
  version: 1,
  title: 'Which particles pass straight through a velocity selector?',
  courses: ['ib-physics-sl'],
  topic: 'ibp.D.3',
  standards: ['ibp.D.3.3'],
  style: 'IB',
  paper: 'Paper 1A style (multiple choice)',
  types: ['multiple-choice'],
  difficulty: 3,

  params: {},

  compute: () => ({}),

  stem: () =>
    'A beam of protons moving at speed $v$ passes undeflected through a velocity selector, in which uniform electric and magnetic fields are at right angles to each other and to the beam. The fields are not changed. Which of these beams would also pass through undeflected?',

  parts: [
    {
      label: '',
      marks: 1,
      prompt: () => '',
      response: {
        kind: 'mcq',
        options: () => [
          { text: 'Electrons moving at speed $v$ in the same direction as the protons', correct: true },
          { text: 'Protons moving at speed $2v$ in the same direction' },
          { text: 'Alpha particles moving at speed $\\tfrac{1}{2}v$ in the same direction' },
          { text: 'Protons moving at speed $v$ in the opposite direction' },
        ],
      },
      solution: () => [
        {
          text: 'A particle passes undeflected when the electric and magnetic forces on it balance: $qE = qvB$, so $v = \\dfrac{E}{B}$. The charge cancels, and the mass does not appear, so any charged particle moving at this speed in this direction passes through.',
        },
        {
          text: 'For electrons both forces reverse, so they still balance. Protons at $2v$ feel twice the magnetic force but the same electric force. For alpha particles both forces are doubled by the larger charge, but halving the speed halves the magnetic force again, so the forces do not balance. For protons moving the opposite way the magnetic force reverses but the electric force does not, so the two forces point the same way.',
        },
      ],
      markscheme: () => [{ note: 'v = E/B for any charge or mass; the direction of motion matters.' }],
    },
  ],
});
