import { defineQuestion } from '../../../engine/define';
import { fmt } from '../../../engine/numbers';
import { Q, tex, unitTex as u } from '../../../engine/units';

function options(p: { m1: number; m2: number; m3: number; r1: number; r2: number; r3: number }) {
  const M = p.m1 + p.m2 + p.m3;
  const sumMr = p.m1 * p.r1 + p.m2 * p.r2 + p.m3 * p.r3;
  return {
    M,
    I: p.m1 * p.r1 ** 2 + p.m2 * p.r2 ** 2 + p.m3 * p.r3 ** 2,
    atCentre: sumMr ** 2 / M,
    notSquared: sumMr,
    allOutside: M * p.r3 ** 2,
  };
}

export default defineQuestion({
  id: 'ibp-a4-point-masses-mcq',
  version: 1,
  title: 'Moment of inertia of three masses on a rod',
  courses: ['ib-physics-hl'],
  level: 'HL',
  topic: 'ibp.A.4',
  standards: ['ibp.A.4.4'],
  style: 'IB',
  paper: 'Paper 1A style (multiple choice)',
  types: ['multiple-choice'],
  difficulty: 2,

  params: {
    m1: { min: 0.1, max: 0.4, step: 0.05, base: 0.2, dp: 2 },
    m2: { min: 0.1, max: 0.4, step: 0.05, base: 0.3, dp: 2 },
    m3: { min: 0.2, max: 0.6, step: 0.05, base: 0.5, dp: 2 },
    r1: { min: 0.08, max: 0.14, step: 0.02, base: 0.1, dp: 2 },
    r2: { min: 0.18, max: 0.26, step: 0.02, base: 0.2, dp: 2 },
    r3: { min: 0.32, max: 0.44, step: 0.04, base: 0.4, dp: 2 },
  },
  // The four options differ from each other by at least 10%.
  constraint: (p) => {
    const o = options(p);
    const v = [o.I, o.atCentre, o.notSquared, o.allOutside].sort((a, b) => a - b);
    return v.every((x, i) => i === 0 || x >= 1.1 * v[i - 1]);
  },

  compute: (p) => options(p),

  stem: ({ d }) =>
    `Three small spheres are fixed to a light rod that can rotate about an axis through one end, perpendicular to the rod. Their masses and distances from the axis are ${Q(d.m1, 'kg')} at ${Q(d.r1, 'm')}, ${Q(d.m2, 'kg')} at ${Q(d.r2, 'm')} and ${Q(d.m3, 'kg')} at ${Q(d.r3, 'm')}. Treat the spheres as point masses. What is the moment of inertia of the system about the axis?`,

  parts: [
    {
      label: '',
      marks: 1,
      prompt: () => '',
      response: {
        kind: 'mcq',
        options: ({ r }) => [
          { text: Q(fmt(r.I), 'kg m2'), correct: true },
          { text: Q(fmt(r.atCentre), 'kg m2') },
          { text: Q(fmt(r.notSquared), 'kg m2') },
          { text: Q(fmt(r.allOutside), 'kg m2') },
        ],
      },
      solution: ({ d, r }) => [
        {
          text: 'For point masses, $I = \\sum mr^2$: each mass contributes its mass times the square of its own distance from the axis.',
          math: tex`I = ${d.m1} \times ${d.r1}^2 + ${d.m2} \times ${d.r2}^2 + ${d.m3} \times ${d.r3}^2 = ${fmt(r.I)}\ ${u('kg m2')}`,
        },
        {
          text: `The answer ${Q(fmt(r.atCentre), 'kg m2')} places the total mass, ${Q(fmt(r.M), 'kg')}, at the centre of mass; that gives the wrong moment of inertia, because the distances are squared before they are added. The answer ${Q(fmt(r.notSquared), 'kg m2')} forgets to square the distances, and ${Q(fmt(r.allOutside), 'kg m2')} places all the mass at the outermost distance.`,
        },
      ],
      markscheme: () => [{ note: 'I = Σmr² over the three masses.' }],
    },
  ],
});
