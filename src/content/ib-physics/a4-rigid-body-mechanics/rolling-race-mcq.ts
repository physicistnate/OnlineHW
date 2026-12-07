import { defineQuestion } from '../../../engine/define';
import { tex } from '../../../engine/units';

export default defineQuestion({
  id: 'ibp-a4-rolling-race-mcq',
  version: 1,
  title: 'A race between a sphere, a cylinder and a hoop',
  courses: ['ib-physics-hl'],
  level: 'HL',
  topic: 'ibp.A.4',
  standards: ['ibp.A.4.8', 'ibp.A.4.4'],
  uses: ['ibp.A.3.4'],
  style: 'IB',
  paper: 'Paper 1A style (multiple choice)',
  types: ['multiple-choice'],
  difficulty: 3,

  params: {},

  compute: () => ({}),

  stem: () =>
    'A solid sphere, a solid cylinder and a thin hoop are released together from rest at the top of the same slope. They have different masses and different radii, and each rolls down the slope without slipping. Their moments of inertia about their axes are $\\tfrac{2}{5}mr^2$, $\\tfrac{1}{2}mr^2$ and $mr^2$ respectively. In which order do they reach the bottom?',

  parts: [
    {
      label: '',
      marks: 1,
      prompt: () => '',
      response: {
        kind: 'mcq',
        options: () => [
          { text: 'sphere first, then cylinder, then hoop', correct: true },
          { text: 'hoop first, then cylinder, then sphere' },
          { text: 'all three at the same time' },
          { text: 'it depends on their masses and radii' },
        ],
      },
      solution: () => [
        {
          text: 'Write the moment of inertia as $I = kmr^2$. Rolling without slipping means $\\omega = v/r$, so after falling through a height $h$,',
          math: tex`mgh = \tfrac{1}{2}mv^2 + \tfrac{1}{2}kmr^2\left(\frac{v}{r}\right)^2 = \tfrac{1}{2}(1 + k)mv^2 \quad\Rightarrow\quad v = \sqrt{\frac{2gh}{1 + k}}`,
        },
        {
          text: 'The mass and the radius cancel, so they make no difference. At every height, the object with the smallest $k$ is moving fastest, because the smallest share of its energy goes into rotation. The sphere ($k = \\tfrac{2}{5}$) arrives first, then the cylinder ($k = \\tfrac{1}{2}$), then the hoop ($k = 1$).',
        },
        {
          text: 'The reversed order would follow from thinking that more rotational inertia helps an object roll; the objects would arrive together only if they slid down a frictionless slope without rotating.',
        },
      ],
      markscheme: () => [{ note: 'v = √(2gh/(1 + k)), independent of m and r; smallest k fastest.' }],
    },
  ],
});
