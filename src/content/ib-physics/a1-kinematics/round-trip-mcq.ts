import { defineQuestion } from '../../../engine/define';
import { distinctAt2sf, fmt, fmtW } from '../../../engine/numbers';
import { Q, tex, unitTex as u } from '../../../engine/units';

export default defineQuestion({
  id: 'ibp-a1-round-trip-mcq',
  version: 1,
  title: 'Average speed and average velocity for a round trip',
  courses: ['ib-physics-sl'],
  topic: 'ibp.A.1',
  standards: ['ibp.A.1.2', 'ibp.A.1.3'],
  style: 'IB',
  paper: 'Paper 1A style (multiple choice)',
  types: ['multiple-choice'],
  difficulty: 2,

  params: {
    v1: { min: 10, max: 30, step: 2, base: 20 },
    v2: { min: 10, max: 30, step: 2, base: 12 },
  },
  // Speeds far enough apart that averaging the two speeds is clearly wrong, and that the two
  // averages still differ when rounded to 2 s.f. (24 and 30 give 26.7 and 27.0, both 27).
  constraint: (p) => Math.abs(p.v1 - p.v2) >= 6 && distinctAt2sf((2 * p.v1 * p.v2) / (p.v1 + p.v2), [(p.v1 + p.v2) / 2]),

  compute: (p) => ({
    harmonic: (2 * p.v1 * p.v2) / (p.v1 + p.v2),
    mean: (p.v1 + p.v2) / 2,
  }),

  stem: ({ d }) =>
    `A cyclist rides along a straight road from town P to town Q at an average speed of ${Q(d.v1, 'km h-1')}, and then immediately rides back from Q to P along the same road at an average speed of ${Q(d.v2, 'km h-1')}. Which row gives the average speed and the average velocity for the whole journey?`,

  parts: [
    {
      label: '',
      marks: 1,
      prompt: () => '',
      response: {
        kind: 'mcq',
        columns: ['Average speed', 'Average velocity'],
        options: ({ r }) => [
          { cells: [Q(fmt(r.mean), 'km h-1'), '$0$'] },
          { cells: [Q(fmt(r.harmonic), 'km h-1'), '$0$'], correct: true },
          { cells: [Q(fmt(r.harmonic), 'km h-1'), Q(fmt(r.harmonic), 'km h-1')] },
          { cells: [Q(fmt(r.mean), 'km h-1'), Q(fmt(r.mean), 'km h-1')] },
        ],
      },
      solution: ({ d, r }) => [
        {
          text: 'Average velocity is displacement divided by time. The cyclist ends where they started, so the displacement, and therefore the average velocity, is zero.',
        },
        {
          text: 'Average speed is total distance divided by total time. Call the distance from P to Q $d$. The two rides cover the same distance, so the slower one takes longer.',
          math: tex`\bar{v} = \frac{2d}{\dfrac{d}{v_1} + \dfrac{d}{v_2}} = \frac{2v_1 v_2}{v_1 + v_2} = \frac{2 \times ${d.v1} \times ${d.v2}}{${d.v1} + ${d.v2}} = ${fmt(r.harmonic)}\ ${u('km h-1')}`,
        },
        {
          text: `The average speed is not the mean of the two speeds, ${Q(fmtW(r.mean), 'km h-1')}: the cyclist spends more time at the lower speed, so the average is pulled towards it. The rows that give the same value for the average velocity as for the average speed ignore the change of direction.`,
        },
      ],
      markscheme: () => [],
    },
  ],
});
