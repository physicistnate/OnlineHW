import { defineQuestion } from '../../../engine/define';
import { fmtA, fmtW } from '../../../engine/numbers';
import { Q, tex, unitTex as u } from '../../../engine/units';

/** Lowest point of a bungee jump: mg(L + x) = ½kx², as a fraction of the cord length. */
function stretchRatio(m: number, L: number, k: number, g: number): number {
  const r = (k * L) / (m * g);
  return (1 + Math.sqrt(1 + 2 * r)) / r;
}

export default defineQuestion({
  id: 'ibp-a3-bungee-jump',
  version: 1,
  title: 'How far a bungee cord stretches',
  courses: ['ib-physics-sl'],
  topic: 'ibp.A.3',
  standards: ['ibp.A.3.4', 'ibp.A.3.3'],
  uses: ['ibp.A.2.4', 'ibp.A.2.1'],
  style: 'IB',
  paper: 'Paper 2 style',
  types: ['calculation'],
  difficulty: 3,

  params: {
    m: { min: 50, max: 90, step: 1, base: 70 },
    L: { min: 10, max: 25, step: 1, base: 15 },
    k: { min: 60, max: 150, step: 5, base: 90 },
  },
  // The cord stretches by 0.8 to 2.5 times its length, and the jumper's largest acceleration is at most 25 m s⁻².
  constraint: (p) => {
    const ratio = stretchRatio(p.m, p.L, p.k, 9.8);
    const a = (p.k * ratio * p.L) / p.m - 9.8;
    return ratio >= 0.8 && ratio <= 2.5 && a <= 25;
  },

  compute: (p, c) => {
    const g = c.g;
    const W = p.m * g;
    const v = Math.sqrt(2 * g * p.L);
    // ½kx² − mgx − mgL = 0, the positive root.
    const x = (W + Math.sqrt(W ** 2 + 2 * p.k * W * p.L)) / p.k;
    // Or starting from the speed in (a): ½kx² − mgx − ½mv² = 0.
    const x__speed = (W + Math.sqrt(W ** 2 + p.k * p.m * c.carry(v, 'v') ** 2)) / p.k;
    const T = p.k * c.carry(x, 'x');
    const a = (c.carry(T, 'T', 3) - W) / p.m;
    return { W, v, x, x__speed, T, a };
  },

  stem: ({ d }) =>
    `A bungee jumper of mass ${Q(d.m, 'kg')} steps off a high platform. One end of an elastic cord is fixed to the platform and the other end to the jumper. The unstretched length of the cord is ${Q(d.L, 'm')}, and the cord obeys Hooke’s law with a spring constant of ${Q(d.k, 'N m-1')}. Treat the jumper as a point mass, and ignore air resistance and the mass of the cord.`,

  parts: [
    {
      label: '(a)',
      marks: 1,
      prompt: () => 'Calculate the speed of the jumper at the moment the cord becomes taut.',
      response: { kind: 'numeric', answer: 'v', symbol: 'v', unit: 'm s-1', positive: true },
      solution: ({ d, r, g }) => [
        {
          text: 'Until the cord becomes taut the jumper falls freely through the length of the cord, so the gravitational potential energy lost becomes kinetic energy: $\\tfrac{1}{2}mv^2 = mgL$.',
          math: tex`v = \sqrt{2gL} = \sqrt{2 \times ${g} \times ${d.L}} = ${fmtA(r.v)}\ ${u('m s-1')}`,
        },
      ],
      markscheme: ({ r }) => [{ mark: tex`$v = ${fmtA(r.v)}\ ${u('m s-1')}$` }],
    },
    {
      label: '(b)',
      marks: 3,
      prompt: () => 'At the lowest point of the jump the cord has extension $x$. Calculate $x$.',
      response: { kind: 'numeric', answer: 'x', symbol: 'x', unit: 'm', positive: true },
      solution: ({ d, r, g }) => [
        {
          text: 'The jumper is at rest at the platform and at rest again at the lowest point, a distance $L + x$ below the platform. All the gravitational potential energy lost is then stored as elastic potential energy in the cord.',
          math: tex`mg(L + x) = \tfrac{1}{2}kx^2 \quad\Rightarrow\quad \tfrac{1}{2}kx^2 - mgx - mgL = 0`,
        },
        {
          text: 'The weight of the jumper is',
          math: tex`mg = ${d.m} \times ${g} = ${fmtW(r.W)}\ ${u('N')}`,
        },
        {
          text: 'Solve the quadratic equation for $x$ and take the positive root: the negative root has no physical meaning here.',
          math: tex`x = \frac{mg + \sqrt{(mg)^2 + 2k\,mg\,L}}{k} = \frac{${fmtW(r.W)} + \sqrt{${fmtW(r.W)}^2 + 2 \times ${d.k} \times ${fmtW(r.W)} \times ${d.L}}}{${d.k}} = ${fmtA(r.x)}\ ${u('m')}`,
        },
      ],
      markscheme: ({ r }) => [
        { mark: 'Loss of gravitational potential energy $mg(L + x)$' },
        { mark: '$= \\tfrac{1}{2}kx^2$' },
        { mark: tex`$x = ${fmtA(r.x)}\ ${u('m')}$` },
        { note: 'Allow ECF from (a), with $\\tfrac{1}{2}mv^2 + mgx = \\tfrac{1}{2}kx^2$.' },
      ],
    },
    {
      label: '(c)',
      marks: 1,
      prompt: () => 'Calculate the tension in the cord at the lowest point.',
      response: { kind: 'numeric', answer: 'T', symbol: 'T', unit: 'N', positive: true },
      solution: ({ d, r }) => [{ math: tex`T = kx = ${d.k} \times ${fmtW(r.x)} = ${fmtA(r.T)}\ ${u('N')}` }],
      markscheme: ({ r }) => [{ mark: tex`$T = ${fmtA(r.T)}\ ${u('N')}$` }, { note: 'Allow ECF from (b).' }],
    },
    {
      label: '(d)',
      marks: 2,
      prompt: () => 'Calculate the magnitude of the acceleration of the jumper at the lowest point.',
      response: { kind: 'numeric', answer: 'a', symbol: 'a', unit: 'm s-2', positive: true },
      solution: ({ d, r }) => [
        {
          text: 'At the lowest point the tension is larger than the weight, so the resultant force, and the acceleration, are upwards even though the jumper is momentarily at rest.',
          math: tex`a = \frac{T - mg}{m} = \frac{${fmtW(r.T)} - ${fmtW(r.W)}}{${d.m}} = ${fmtA(r.a)}\ ${u('m s-2')}`,
        },
      ],
      markscheme: ({ r }) => [{ mark: 'Resultant force $= T - mg$' }, { mark: tex`$a = ${fmtA(r.a)}\ ${u('m s-2')}$` }, { note: 'Allow ECF from (c).' }],
    },
  ],
});
