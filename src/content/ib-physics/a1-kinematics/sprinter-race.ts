import { defineQuestion } from '../../../engine/define';
import { fmtA, fmtW } from '../../../engine/numbers';
import { Q, tex, unitTex as u } from '../../../engine/units';

export default defineQuestion({
  id: 'ibp-a1-sprinter-race',
  version: 1,
  title: 'A sprinter in a 100 m race',
  courses: ['ib-physics-sl'],
  topic: 'ibp.A.1',
  standards: ['ibp.A.1.4', 'ibp.A.1.5', 'ibp.A.1.3'],
  style: 'IB',
  paper: 'Paper 2 style',
  types: ['calculation'],
  difficulty: 2,

  params: {
    t1: { min: 2, max: 4, step: 0.1, base: 3, dp: 1 },
    v: { min: 9, max: 11.5, step: 0.1, base: 10, dp: 1 },
  },

  compute: (p, c) => {
    const a = p.v / p.t1;
    // Area under the v–t graph (a triangle), or s = ½at² with the acceleration from (a).
    const s1 = 0.5 * p.v * p.t1;
    const s1__a = 0.5 * c.carry(a, 'a') * p.t1 ** 2;
    const rest = c.carry(100 - c.carry(s1, 's1'));
    const t2 = c.carry(rest / p.v);
    const t = p.t1 + t2;
    const vavg = 100 / c.carry(t, 't');
    return { a, s1, s1__a, rest, t2, t, vavg };
  },

  stem: ({ d }) =>
    `In a ${Q(100, 'm')} race, a sprinter starts from rest and accelerates uniformly for the first ${Q(d.t1, 's')}, reaching a top speed of ${Q(d.v, 'm s-1')}. The sprinter then runs at this constant speed until the finish line.`,

  parts: [
    {
      label: '(a)',
      marks: 1,
      prompt: () => 'Calculate the acceleration of the sprinter during the first part of the race.',
      response: { kind: 'numeric', answer: 'a', symbol: 'a', unit: 'm s-2', positive: true },
      solution: ({ d, r }) => [
        {
          text: 'Acceleration is the rate of change of velocity. The sprinter starts from rest.',
          math: tex`a = \frac{\Delta v}{\Delta t} = \frac{${d.v} - 0}{${d.t1}} = ${fmtA(r.a)}\ ${u('m s-2')}`,
        },
      ],
      markscheme: ({ r }) => [{ mark: tex`$a = ${fmtA(r.a)}\ ${u('m s-2')}$` }],
    },
    {
      label: '(b)',
      marks: 1,
      prompt: ({ d }) => `Calculate the distance covered by the sprinter in the first ${Q(d.t1, 's')}.`,
      response: { kind: 'numeric', answer: 's1', symbol: 's_1', unit: 'm', positive: true },
      solution: ({ d, r }) => [
        {
          text: 'The distance is the area under the velocity–time graph. While accelerating, the graph is a straight line from the origin, so the area is a triangle.',
          math: tex`s_1 = \tfrac{1}{2} \times ${d.t1} \times ${d.v} = ${fmtA(r.s1)}\ ${u('m')}`,
        },
        {
          text: 'Check with an equation of motion and the acceleration from (a).',
          math: tex`s_1 = \tfrac{1}{2}a\,t^2 = \tfrac{1}{2} \times ${fmtW(r.a)} \times ${d.t1}^2 = ${fmtA(r.s1__a)}\ ${u('m')}`,
        },
      ],
      markscheme: ({ r }) => [{ mark: tex`$s_1 = ${fmtA(r.s1)}\ ${u('m')}$` }, { note: 'Allow ECF from (a).' }],
    },
    {
      label: '(c)',
      marks: 2,
      prompt: () => 'Calculate the time taken by the sprinter to run the whole race.',
      response: { kind: 'numeric', answer: 't', symbol: 't', unit: 's', positive: true },
      solution: ({ d, r }) => [
        {
          text: 'The rest of the race is run at constant speed.',
          math: tex`100 - ${fmtW(r.s1)} = ${fmtW(r.rest)}\ ${u('m')}, \qquad t_2 = \frac{${fmtW(r.rest)}}{${d.v}} = ${fmtW(r.t2)}\ ${u('s')}`,
        },
        {
          text: 'Add the time spent accelerating.',
          math: tex`t = ${d.t1} + ${fmtW(r.t2)} = ${fmtA(r.t)}\ ${u('s')}`,
        },
      ],
      markscheme: ({ r }) => [
        { mark: 'Time at constant speed $= (100 - s_1)/v$' },
        { mark: tex`$t = ${fmtA(r.t)}\ ${u('s')}$` },
        { note: 'Allow ECF from (b).' },
      ],
    },
    {
      label: '(d)',
      marks: 1,
      prompt: () => 'Calculate the average speed of the sprinter for the whole race.',
      response: { kind: 'numeric', answer: 'vavg', symbol: '\\bar{v}', unit: 'm s-1', positive: true },
      solution: ({ d, r }) => [
        {
          text: 'Average speed is the total distance divided by the total time. It is less than the top speed because of the slow start.',
          math: tex`\bar{v} = \frac{100}{${fmtW(r.t)}} = ${fmtA(r.vavg)}\ ${u('m s-1')}`,
        },
        {
          text: `For comparison, the top speed was ${Q(d.v, 'm s-1')}.`,
        },
      ],
      markscheme: ({ r }) => [{ mark: tex`$\bar{v} = ${fmtA(r.vavg)}\ ${u('m s-1')}$` }, { note: 'Allow ECF from (c).' }],
    },
  ],
});
