import { defineQuestion } from '../../../engine/define';
import { tex } from '../../../engine/units';

export default defineQuestion({
  id: 'ibp-a5-simultaneity-mcq',
  version: 1,
  title: 'Lightning strikes both ends of a moving train',
  courses: ['ib-physics-hl'],
  level: 'HL',
  topic: 'ibp.A.5',
  standards: ['ibp.A.5.8', 'ibp.A.5.3'],
  style: 'IB',
  paper: 'Paper 1A style (multiple choice)',
  types: ['multiple-choice'],
  difficulty: 2,

  params: {},

  compute: () => ({}),

  stem: () =>
    'A train moves at constant velocity past a platform. Lightning strikes the front and the back of the train. According to an observer on the platform, the two strikes happen at the same time. Which statement describes the strikes in the frame of the train?',

  parts: [
    {
      label: '',
      marks: 1,
      prompt: () => '',
      response: {
        kind: 'mcq',
        options: () => [
          { text: 'The strike at the front of the train happens first.', correct: true },
          { text: 'The strike at the back of the train happens first.' },
          { text: 'The two strikes happen at the same time.' },
          { text: 'Which strike happens first depends on where on the train the observer stands.' },
        ],
      },
      solution: () => [
        {
          text: 'Take the train’s direction of motion as positive $x$. In the platform frame the strikes are simultaneous, $\\Delta t = 0$, and the front of the train is further along, $\\Delta x > 0$. The Lorentz transformation gives the time between the strikes in the train frame:',
          math: tex`\Delta t' = \gamma\left(\Delta t - \frac{v\Delta x}{c^2}\right) = -\frac{\gamma v\Delta x}{c^2} < 0`,
        },
        {
          text: 'So $t\'$ is earlier for the strike at the front. Another way to see it: an observer at the middle of the train moves towards the light from the front and away from the light from the back. The light from the front arrives first, and in the train frame both flashes travel equal distances at the same speed $c$, so the front strike must have happened first.',
        },
        {
          text: 'Simultaneity is relative: events that are simultaneous in one frame are not simultaneous in a frame moving along the line joining them. Within the train frame the order does not depend on where an observer stands, once the travel time of the light is taken into account.',
        },
      ],
      markscheme: () => [{ note: "Δt' = −γvΔx/c²: the front strike comes first in the train frame." }],
    },
  ],
});
