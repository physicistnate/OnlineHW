import { defineQuestion } from '../../../engine/define';
import { fmtA, fmtW } from '../../../engine/numbers';
import { Q, tex, unitTex as u } from '../../../engine/units';
import { IB } from '../constants';

export default defineQuestion({
  id: 'ibp-d2-equipotentials',
  version: 1,
  title: 'Equipotential surfaces around a point charge and the potential gradient',
  courses: ['ib-physics-hl'],
  level: 'HL',
  topic: 'ibp.D.2',
  standards: ['ibp.D.2.8', 'ibp.D.2.7', 'ibp.D.2.9'],
  style: 'IB',
  paper: 'Paper 2 style',
  types: ['calculation', 'multiple-choice'],
  difficulty: 2,

  params: {
    Q: { choices: [2, 3, 4, 5, 6, 8], base: 5 },
    V1: { choices: [600, 900, 1200], base: 900 },
    n: { choices: [2, 3], base: 3 },
  },

  compute: (p, c) => {
    const kQ = IB.k * p.Q * 1e-9;
    const V2 = p.V1 / p.n;
    const r1 = kQ / p.V1;
    const r2 = kQ / V2;
    const dr = r2 - c.carry(r1, 'r1', 3);
    const drc = c.carry(dr, 'dr', 3);
    c.assume(drc > 0);
    const E = (p.V1 - V2) / drc;
    const W = 2 * IB.e * (p.V1 - V2);
    return { V2, r1, r2, dr, E, W, E1: p.V1 / r1, E2: V2 / r2 };
  },

  stem: ({ d, r }) =>
    `A point charge of ${Q(`+${d.Q}`, 'nC')} is fixed in a vacuum. The equipotential surfaces where the potential is ${Q(d.V1, 'V')} and ${Q(r.V2, 'V')} are two spheres centred on the charge. Take the potential to be zero far from the charge.`,

  parts: [
    {
      label: '(a)',
      marks: 2,
      prompt: ({ d }) => `Calculate the radius of the ${Q(d.V1, 'V')} equipotential surface.`,
      response: { kind: 'numeric', answer: 'r1', symbol: 'r', unit: 'm', positive: true },
      solution: ({ d, r }) => [{ math: tex`V = \frac{kQ}{r} \;\Rightarrow\; r = \frac{kQ}{V} = \frac{8.99 \times 10^{9} \times ${d.Q} \times 10^{-9}}{${d.V1}} = ${fmtA(r.r1)}\ ${u('m')}` }],
      markscheme: ({ r }) => [{ mark: '$V = kQ/r$' }, { mark: tex`$r = ${fmtA(r.r1)}\ ${u('m')}$` }],
    },
    {
      label: '(b)',
      marks: 2,
      prompt: () => 'Calculate the distance between the two equipotential surfaces.',
      response: { kind: 'numeric', answer: 'dr', symbol: '\\Delta r', unit: 'm', positive: true },
      solution: ({ d, r }) => [
        { math: tex`r_2 = \frac{kQ}{V_2} = \frac{8.99 \times 10^{9} \times ${d.Q} \times 10^{-9}}{${r.V2}} = ${fmtW(r.r2)}\ ${u('m')}` },
        { math: tex`\Delta r = ${fmtW(r.r2)} - ${fmtW(r.r1)} = ${fmtA(r.dr)}\ ${u('m')}` },
      ],
      markscheme: ({ r }) => [{ mark: 'Radius of the second surface' }, { mark: tex`$\Delta r = ${fmtA(r.dr)}\ ${u('m')}$` }, { note: 'Allow ECF from (a).' }],
    },
    {
      label: '(c)',
      marks: 2,
      prompt: () => 'Calculate the average electric field strength between the two surfaces.',
      response: { kind: 'numeric', answer: 'E', symbol: 'E', unit: 'V m-1', positive: true },
      solution: ({ d, r }) => [
        {
          text: `The field strength is the negative of the potential gradient. Going outwards, from the ${Q(d.V1, 'V')} surface to the ${Q(r.V2, 'V')} surface, the potential changes by $\\Delta V = ${r.V2} - ${d.V1} = -${Number(d.V1) - r.V2}$ V, so the average outward component of the field is:`,
          math: tex`E = -\frac{\Delta V}{\Delta r} = -\frac{${r.V2} - ${d.V1}}{${fmtW(r.dr)}} = ${fmtA(r.E)}\ ${u('V m-1')}`,
        },
        {
          text: 'It is positive: the field points outwards, away from the positive charge.',
        },
        {
          text: `The field is stronger near the charge: $kQ/r^2$ is $${fmtA(r.E1)}$ V m⁻¹ at the inner surface and $${fmtA(r.E2)}$ V m⁻¹ at the outer one. The average lies between them.`,
        },
      ],
      markscheme: ({ r }) => [{ mark: '$E = -\\Delta V/\\Delta r$, with $\\Delta V$ the outer potential minus the inner' }, { mark: tex`$E = ${fmtA(r.E)}\ ${u('V m-1')}$` }, { note: 'Allow ECF from (b).' }],
    },
    {
      label: '(d)',
      marks: 1,
      prompt: () => 'An alpha particle, of charge $+2e$, moves from the inner surface to the outer surface. Calculate the work done on it by the electric field.',
      response: { kind: 'numeric', answer: 'W', symbol: 'W', unit: 'J', positive: true },
      solution: ({ d, r }) => [
        { math: tex`W = -q\Delta V = -2 \times 1.60 \times 10^{-19} \times (${r.V2} - ${d.V1}) = ${fmtA(r.W)}\ ${u('J')}` },
        { text: 'The positive particle moves to a lower potential, so the field does positive work on it. The work depends only on the two potentials, not on the path.' },
      ],
      markscheme: ({ r }) => [{ mark: tex`$W = ${fmtA(r.W)}\ ${u('J')}$` }],
    },
    {
      label: '(e)',
      marks: 1,
      prompt: () => 'Equipotential surfaces are drawn around the charge at equal steps of potential, for example every 100 V. Which statement about them is correct?',
      response: {
        kind: 'mcq',
        options: () => [
          { text: 'They are spheres centred on the charge that get further apart further from the charge, and the field lines cross them at right angles.', correct: true },
          { text: 'They are spheres centred on the charge that are equally spaced, and the field lines cross them at right angles.' },
          { text: 'They are spheres centred on the charge that get closer together further from the charge, and the field lines run along them.' },
          { text: 'They are straight lines that spread out from the charge, and the field lines cross them at right angles.' },
        ],
      },
      solution: () => [
        {
          text: 'No work is done moving a charge along an equipotential surface, so the field must be at right angles to it. Around a point charge the surfaces are spheres. The field gets weaker further out, so the potential changes more slowly with distance, and equal steps of potential are spread over larger distances: the spheres get further apart. Equally spaced spheres would mean the same average field strength between each pair of neighbouring spheres, but the field of a point charge weakens with distance. The equipotentials of a uniform field, as between parallel plates, are equally spaced parallel planes.',
        },
      ],
      markscheme: () => [{ note: 'Concentric spheres, further apart further out; perpendicular to the field lines.' }],
    },
  ],
});
