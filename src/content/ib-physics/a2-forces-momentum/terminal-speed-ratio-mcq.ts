import { defineQuestion } from '../../../engine/define';
import { fmt } from '../../../engine/numbers';
import { Q, tex, unitTex as u } from '../../../engine/units';

export default defineQuestion({
  id: 'ibp-a2-terminal-speed-ratio-mcq',
  version: 1,
  title: 'Terminal speeds of two spheres in oil',
  courses: ['ib-physics-sl'],
  topic: 'ibp.A.2',
  standards: ['ibp.A.2.4', 'ibp.A.2.2'],
  uses: ['ibp.A.1.7'],
  style: 'IB',
  paper: 'Paper 1A style (multiple choice)',
  types: ['multiple-choice'],
  difficulty: 3,

  params: {
    v: { min: 1, max: 5, step: 0.2, base: 2.4, dp: 1 },
    n: { choices: [2, 3], base: 2 },
  },

  compute: (p) => ({
    vSquare: p.n ** 2 * p.v,
    vLinear: p.n * p.v,
    vCube: p.n ** 3 * p.v,
  }),

  stem: ({ p, d }) =>
    `A small steel sphere is dropped into a tall cylinder of oil and reaches a terminal speed of ${Q(d.v, 'cm s-1')}. A second steel sphere, with ${p.n === 2 ? 'twice' : 'three times'} the radius of the first, is dropped into the same oil. Stokes’ law applies to both spheres. What is the terminal speed of the second sphere?`,

  parts: [
    {
      label: '',
      marks: 1,
      prompt: () => '',
      response: {
        kind: 'mcq',
        options: ({ d, r }) => [
          { text: Q(fmt(r.vSquare), 'cm s-1'), correct: true },
          { text: Q(fmt(r.vLinear), 'cm s-1') },
          { text: Q(fmt(r.vCube), 'cm s-1') },
          { text: Q(fmt(Number(d.v)), 'cm s-1') },
        ],
      },
      solution: ({ p, d, r }) => [
        {
          text: 'At the terminal speed the resultant force is zero: the weight of the sphere is balanced by the buoyancy force and the viscous drag. For a sphere of radius $r$ and density $\\rho_s$ in a fluid of density $\\rho_f$ and viscosity $\\eta$,',
          math: tex`\tfrac{4}{3}\pi r^3 \rho_s g = \tfrac{4}{3}\pi r^3 \rho_f g + 6\pi\eta r v \quad\Rightarrow\quad v = \frac{2r^2(\rho_s - \rho_f)g}{9\eta}`,
        },
        {
          text: `The terminal speed is proportional to $r^2$, so multiplying the radius by ${p.n} multiplies the terminal speed by $${p.n}^2$.`,
          math: tex`v_2 = ${p.n}^2 \times ${d.v} = ${fmt(r.vSquare)}\ ${u('cm s-1')}`,
        },
        {
          text: `The weight and the buoyancy force grow with the volume, $r^3$, but the drag at a given speed grows only with $r$. At the terminal speed $v = (W - B)/(6\\pi\\eta r)$. The answer ${Q(fmt(r.vCube), 'cm s-1')} forgets that the drag grows with the radius; ${Q(fmt(r.vLinear), 'cm s-1')} would follow if the weight less the buoyancy grew only with the cross-sectional area, $r^2$, instead of the volume; and an unchanged terminal speed would follow if it grew only in proportion to $r$, like the drag, or if the spheres fell freely, where size makes no difference.`,
        },
      ],
      markscheme: () => [{ note: 'Weight − buoyancy ∝ r³, drag = 6πηrv ∝ rv, so v ∝ r².' }],
    },
  ],
});
