import { defineQuestion } from '../../../engine/define';
import { fmt, fmtW } from '../../../engine/numbers';
import { Q, tex } from '../../../engine/units';

export default defineQuestion({
  id: 'ibp-a4-fan-stopping-mcq',
  version: 1,
  title: 'How many turns a fan makes as it stops',
  courses: ['ib-physics-hl'],
  level: 'HL',
  topic: 'ibp.A.4',
  standards: ['ibp.A.4.3'],
  style: 'IB',
  paper: 'Paper 1A style (multiple choice)',
  types: ['multiple-choice'],
  difficulty: 2,

  params: {
    rpm: { min: 600, max: 2400, step: 100, base: 1200 },
    t: { min: 8, max: 30, step: 1, base: 15 },
  },

  compute: (p, c) => {
    const f = p.rpm / 60;
    const N = 0.5 * c.carry(f) * p.t;
    return { f, N, noHalf: f * p.t, radians: 2 * Math.PI * N, perMinute: 0.5 * p.rpm * p.t };
  },

  stem: ({ d }) =>
    `A fan is rotating at ${d.rpm} revolutions per minute when it is switched off. It slows down with a uniform angular deceleration and stops after ${Q(d.t, 's')}. How many revolutions does the fan make while it slows down?`,

  parts: [
    {
      label: '',
      marks: 1,
      prompt: () => '',
      response: {
        kind: 'mcq',
        options: ({ r }) => [
          { text: `$${fmt(r.N)}$`, correct: true },
          { text: `$${fmt(r.noHalf)}$` },
          { text: `$${fmt(r.radians)}$` },
          { text: `$${fmt(r.perMinute)}$` },
        ],
      },
      solution: ({ d, r }) => [
        {
          text: 'First convert the initial rate of rotation to revolutions per second.',
          math: tex`f_0 = \frac{${d.rpm}}{60} = ${fmtW(r.f)}\ \text{revolutions per second}`,
        },
        {
          text: 'The deceleration is uniform, so the average rate of rotation is half the initial rate (the angular version of $s = \\tfrac{1}{2}(u + v)t$ with $v = 0$).',
          math: tex`N = \tfrac{1}{2} \times ${fmtW(r.f)} \times ${d.t} = ${fmt(r.N)}`,
        },
        {
          text: `The answer $${fmt(r.noHalf)}$ assumes the fan keeps its initial speed for the whole time. The answer $${fmt(r.radians)}$ is the angle turned in radians, not the number of revolutions. The answer $${fmt(r.perMinute)}$ forgets to convert revolutions per minute to revolutions per second.`,
        },
      ],
      markscheme: () => [{ note: 'N = ½ f₀ t with f₀ in revolutions per second.' }],
    },
  ],
});
