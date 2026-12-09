import { defineQuestion } from '../../../engine/define';
import { fmtA, fmtW } from '../../../engine/numbers';
import { Q, tex, unitTex as u } from '../../../engine/units';

export default defineQuestion({
  id: 'ibp-a1-police-chase',
  version: 1,
  title: 'A police car catches a speeding car',
  courses: ['ib-physics-sl'],
  topic: 'ibp.A.1',
  standards: ['ibp.A.1.4', 'ibp.A.1.3', 'ibp.A.1.1'],
  style: 'IB',
  paper: 'Paper 2 style',
  types: ['calculation'],
  difficulty: 2,

  params: {
    v: { min: 15, max: 35, step: 1, base: 25 },
    a: { min: 1.5, max: 4, step: 0.1, base: 2.5, dp: 1 },
  },

  compute: (p, c) => {
    // Same starting point and same position again: v t = ½ a t².
    const t = (2 * p.v) / p.a;
    const s = p.v * c.carry(t, 't');
    const s__police = 0.5 * p.a * c.carry(t, 't') ** 2;
    const vp = p.a * c.carry(t, 't');
    // Largest gap: when the police car is as fast as the car.
    const tEqual = c.carry(p.v / p.a);
    const gap = p.v * tEqual - 0.5 * p.a * tEqual ** 2;
    const gap__formula = p.v ** 2 / (2 * p.a);
    return { t, s, s__police, vp, tEqual, gap, gap__formula };
  },

  stem: ({ d }) =>
    `A car travels along a straight road at a constant speed of ${Q(d.v, 'm s-1')}. At the instant it passes a stationary police car, the police car sets off after it with a uniform acceleration of ${Q(d.a, 'm s-2')}, in the same direction.`,

  parts: [
    {
      label: '(a)',
      marks: 2,
      prompt: () => 'Calculate the time taken for the police car to catch up with the car.',
      response: { kind: 'numeric', answer: 't', symbol: 't', unit: 's', positive: true },
      solution: ({ d, r }) => [
        {
          text: 'Both cars start from the same point at the same time. The car moves at constant speed and the police car starts from rest with uniform acceleration, so after a time $t$ their displacements are:',
          math: tex`s_{\text{car}} = v\,t, \qquad s_{\text{police}} = \tfrac{1}{2}a\,t^2`,
        },
        {
          text: 'The police car catches up when the displacements are equal. Divide by $t$ (the solution $t = 0$ is the start).',
          math: tex`v\,t = \tfrac{1}{2}a\,t^2 \quad\Rightarrow\quad t = \frac{2v}{a} = \frac{2 \times ${d.v}}{${d.a}} = ${fmtA(r.t)}\ ${u('s')}`,
        },
      ],
      markscheme: ({ r }) => [
        { mark: 'Equating the displacements: $vt = \\tfrac{1}{2}at^2$' },
        { mark: tex`$t = ${fmtA(r.t)}\ ${u('s')}$` },
        { note: 'Award [2] for a bald correct answer.' },
      ],
    },
    {
      label: '(b)',
      marks: 1,
      prompt: () => 'Calculate the distance travelled by the police car before it catches up.',
      response: { kind: 'numeric', answer: 's', symbol: 's', unit: 'm', positive: true },
      solution: ({ d, r }) => [
        {
          text: 'At that moment both cars have the same displacement, so use the car’s constant speed.',
          math: tex`s = v\,t = ${d.v} \times ${fmtW(r.t)} = ${fmtA(r.s)}\ ${u('m')}`,
        },
        {
          text: 'Check with the police car’s motion.',
          math: tex`s = \tfrac{1}{2}a\,t^2 = \tfrac{1}{2} \times ${d.a} \times ${fmtW(r.t)}^2 = ${fmtA(r.s__police)}\ ${u('m')}`,
        },
      ],
      markscheme: ({ r }) => [{ mark: tex`$s = ${fmtA(r.s)}\ ${u('m')}$` }, { note: 'Allow ECF from (a).' }],
    },
    {
      label: '(c)',
      marks: 1,
      prompt: () => 'Calculate the speed of the police car when it catches up with the car.',
      response: { kind: 'numeric', answer: 'vp', symbol: 'v', unit: 'm s-1', positive: true },
      solution: ({ d, r }) => [
        {
          text: 'The police car starts from rest, so $v = u + at$ with $u = 0$.',
          math: tex`v = a\,t = ${d.a} \times ${fmtW(r.t)} = ${fmtA(r.vp)}\ ${u('m s-1')}`,
        },
        {
          text: `This is twice the speed of the car, whatever the acceleration. Both cars cover the same distance in the same time, so they have the same average speed, ${Q(d.v, 'm s-1')}. For the police car, starting from rest with uniform acceleration, the average speed is half its final speed.`,
        },
      ],
      markscheme: ({ r }) => [{ mark: tex`$v = ${fmtA(r.vp)}\ ${u('m s-1')}$` }, { note: 'Allow ECF from (a).' }],
    },
    {
      label: '(d)',
      marks: 2,
      prompt: () => 'Before the police car catches up, the distance between the two cars first increases and then decreases. Calculate the greatest distance between them.',
      response: { kind: 'numeric', answer: 'gap', symbol: 'd', unit: 'm', positive: true },
      solution: ({ d, r }) => [
        {
          text: 'The gap grows while the car is faster than the police car and shrinks once the police car is faster. It is greatest when their speeds are equal.',
          math: tex`a\,t_1 = v \quad\Rightarrow\quad t_1 = \frac{v}{a} = \frac{${d.v}}{${d.a}} = ${fmtW(r.tEqual)}\ ${u('s')}`,
        },
        {
          text: 'The gap at that time is the difference between the two displacements.',
          math: tex`d = v\,t_1 - \tfrac{1}{2}a\,t_1^{\,2} = (${d.v} \times ${fmtW(r.tEqual)}) - (\tfrac{1}{2} \times ${d.a} \times ${fmtW(r.tEqual)}^2) = ${fmtA(r.gap)}\ ${u('m')}`,
        },
        {
          text: 'Substituting $t_1 = v/a$ gives the same result in one step.',
          math: tex`d = \frac{v^2}{2a} = \frac{${d.v}^2}{2 \times ${d.a}} = ${fmtA(r.gap__formula)}\ ${u('m')}`,
        },
      ],
      markscheme: ({ r }) => [{ mark: 'Greatest gap when the speeds are equal, at $t = v/a$' }, { mark: tex`$d = ${fmtA(r.gap)}\ ${u('m')}$` }],
    },
  ],
});
