import { defineQuestion } from '../../../engine/define';
import { cosD, fmt, sinD } from '../../../engine/numbers';
import { Q } from '../../../engine/units';

export default defineQuestion({
  id: 'ibp-d4-flux-angle-mcq',
  version: 1,
  title: 'Flux linkage of a coil at an angle to the field',
  courses: ['ib-physics-hl'],
  level: 'HL',
  topic: 'ibp.D.4',
  standards: ['ibp.D.4.1'],
  style: 'IB',
  paper: 'Paper 1A style (multiple choice)',
  types: ['multiple-choice'],
  difficulty: 2,

  params: {
    N: { choices: [50, 100, 200], base: 100 },
    B: { choices: [0.2, 0.4, 0.5], base: 0.4, dp: 1 },
    A: { choices: [10, 20, 50], base: 20 },
    theta: { choices: [20, 30, 40, 50, 60, 70], base: 30 },
  },

  compute: (p) => {
    const NBA = p.N * p.B * p.A * 1e-4;
    return { right: NBA * sinD(p.theta), cosine: NBA * cosD(p.theta), oneTurn: (NBA / p.N) * sinD(p.theta), NBA };
  },

  stem: ({ d }) =>
    `A flat coil of ${d.N} turns, each of area ${Q(d.A, 'cm^2')}, is in a uniform magnetic field of ${Q(d.B, 'T')}. The plane of the coil makes an angle of ${Q(d.theta, 'deg')} with the direction of the field. What is the magnetic flux linkage of the coil?`,

  parts: [
    {
      label: '',
      marks: 1,
      prompt: () => '',
      response: {
        kind: 'mcq',
        ordered: true,
        options: ({ r }) =>
          [r.oneTurn, r.right, r.cosine, r.NBA]
            .sort((x, y) => x - y)
            .map((x) => (x === r.right ? { text: Q(fmt(x), 'Wb'), correct: true } : { text: Q(fmt(x), 'Wb') })),
      },
      solution: ({ d, r }) => [
        {
          text: `In $\\Phi = BA\\cos\\phi$, the angle $\\phi$ is between the field and the normal to the coil. The normal is at 90° to the plane, so here $\\phi = 90^{\\circ} - ${d.theta}^{\\circ}$ and $\\cos\\phi = \\sin ${d.theta}^{\\circ}$. The flux linkage is $N\\Phi = NBA\\sin ${d.theta}^{\\circ} = ${fmt(r.right)}$ Wb.`,
        },
        {
          text: `The value ${Q(fmt(r.cosine), 'Wb')} uses the angle with the plane as if it were the angle with the normal; ${Q(fmt(r.oneTurn), 'Wb')} is the flux through one turn, not the flux linkage; and ${Q(fmt(r.NBA), 'Wb')} would be right only if the field were perpendicular to the plane of the coil.`,
        },
      ],
      markscheme: () => [{ note: 'NΦ = NBA cos φ with φ measured from the normal: here NBA sin θ.' }],
    },
  ],
});
