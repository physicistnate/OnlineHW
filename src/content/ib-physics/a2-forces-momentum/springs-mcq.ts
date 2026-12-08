import { defineQuestion } from '../../../engine/define';
import { fmt } from '../../../engine/numbers';
import { Q, tex, unitTex as u } from '../../../engine/units';

export default defineQuestion({
  id: 'ibp-a2-springs-mcq',
  version: 1,
  title: 'Two springs side by side and end to end',
  courses: ['ib-physics-sl'],
  topic: 'ibp.A.2',
  standards: ['ibp.A.2.4', 'ibp.A.2.2'],
  style: 'IB',
  paper: 'Paper 1A style (multiple choice)',
  types: ['multiple-choice'],
  difficulty: 2,

  params: {
    x: { min: 2, max: 8, step: 0.4, base: 4, dp: 1 },
  },

  compute: (p) => ({ half: p.x / 2, twice: 2 * p.x }),

  stem: ({ d }) =>
    `A load hung from a single spring extends it by ${Q(d.x, 'cm')}. The same load is then supported by two of these springs in two ways. Side by side: the two springs hang from the same fixed support and hold up the two ends of a light horizontal bar, and the load hangs from the midpoint of the bar. End to end: one spring hangs from the other, and the load hangs from the lower spring. The springs obey Hooke’s law and have negligible mass. In each arrangement, how far does the load move down from the position it has when the springs are unstretched?`,

  parts: [
    {
      label: '',
      marks: 1,
      prompt: () => '',
      response: {
        kind: 'mcq',
        columns: ['Side by side', 'End to end'],
        options: ({ d, r }) => [
          { cells: [Q(fmt(r.half), 'cm'), Q(fmt(r.twice), 'cm')], correct: true },
          { cells: [Q(fmt(r.twice), 'cm'), Q(fmt(r.half), 'cm')] },
          { cells: [Q(fmt(r.half), 'cm'), Q(d.x, 'cm')] },
          { cells: [Q(d.x, 'cm'), Q(fmt(r.twice), 'cm')] },
        ],
      },
      solution: ({ d, r }) => [
        {
          text: 'By Hooke’s law the extension of a spring is proportional to the force stretching it. Side by side, each spring supports half of the load, so each extends by half as much, and the load moves down by that amount.',
          math: tex`x_{\text{side}} = \tfrac{1}{2} \times ${d.x} = ${fmt(r.half)}\ ${u('cm')}`,
        },
        {
          text: 'End to end, each spring supports the whole load: the upper spring holds up the lower spring, which passes on the whole weight of the load. Each spring extends by the full amount, and the load moves down by the sum of the two extensions.',
          math: tex`x_{\text{end}} = 2 \times ${d.x} = ${fmt(r.twice)}\ ${u('cm')}`,
        },
        {
          text: `The row with ${Q(d.x, 'cm')} side by side assumes each spring still carries the whole load; the row with ${Q(d.x, 'cm')} end to end assumes the springs share the load when one hangs from the other; and the row with ${Q(fmt(r.twice), 'cm')} side by side swaps the two arrangements.`,
        },
      ],
      markscheme: () => [{ note: 'Side by side: each spring carries half the load. End to end: each carries the whole load, and the extensions add.' }],
    },
  ],
});
