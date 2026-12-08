import { defineQuestion } from '../../../engine/define';
import { fmtA, fmtW } from '../../../engine/numbers';
import { Q, tex, unitTex as u } from '../../../engine/units';

/** μ₀/2π, T m A⁻¹. */
const K = 2e-7;
const forces = (IX: number, IY: number, IZ: number, a: number, b: number) => ({
  FX: (K * IX * IY) / (a / 100),
  FZ: (K * IZ * IY) / (b / 100),
});

export default defineQuestion({
  id: 'ibp-d3-three-wires',
  version: 1,
  title: 'Three parallel wires: the resultant force on the middle wire',
  courses: ['ib-physics-sl'],
  topic: 'ibp.D.3',
  standards: ['ibp.D.3.5'],
  style: 'IB',
  paper: 'Paper 2 style',
  types: ['calculation'],
  difficulty: 2,

  params: {
    IX: { choices: [10, 20, 30, 40], base: 20 },
    IY: { choices: [5, 10, 15], base: 10 },
    IZ: { choices: [10, 15, 20, 25], base: 15 },
    a: { choices: [2, 3, 4, 5], base: 3 },
    b: { choices: [2, 3, 4, 5, 6], base: 4 },
  },
  // Keep the resultant well away from zero.
  constraint: (p) => {
    const { FX, FZ } = forces(p.IX, p.IY, p.IZ, p.a, p.b);
    return Math.abs(FX - FZ) >= 0.2 * Math.max(FX, FZ);
  },

  compute: (p, c) => {
    const { FX, FZ } = forces(p.IX, p.IY, p.IZ, p.a, p.b);
    const net = c.carry(FX, 'FX', 3) - c.carry(FZ, 'FZ', 3);
    const x = ((p.a + p.b) * p.IX) / (p.IX + p.IZ);
    return { FX, FZ, net, x };
  },

  stem: ({ d }) =>
    `Three long straight parallel wires X, Y and Z lie in the same plane, with Y between X and Z. Y is ${Q(d.a, 'cm')} from X and ${Q(d.b, 'cm')} from Z. The wires carry currents of ${Q(d.IX, 'A')}, ${Q(d.IY, 'A')} and ${Q(d.IZ, 'A')}, all in the same direction. $\\mu_0 = 4\\pi \\times 10^{-7}$ T m A⁻¹.`,

  parts: [
    {
      label: '(a)',
      marks: 2,
      prompt: () => 'Calculate the force per unit length on Y due to the current in X.',
      response: { kind: 'numeric', answer: 'FX', symbol: 'F/L', unit: 'N m-1', positive: true },
      solution: ({ d, r }) => [{ math: tex`\frac{F}{L} = \frac{\mu_0 I_X I_Y}{2\pi r} = \frac{4\pi \times 10^{-7} \times ${d.IX} \times ${d.IY}}{2\pi \times ${fmtW(Number(d.a) / 100)}} = ${fmtA(r.FX)}\ ${u('N m-1')}` }],
      markscheme: ({ r }) => [{ mark: '$F/L = \\mu_0 I_1 I_2 / 2\\pi r$ with $r$ in metres' }, { mark: tex`$F/L = ${fmtA(r.FX)}\ ${u('N m-1')}$` }],
    },
    {
      label: '(b)',
      marks: 1,
      prompt: () => 'Calculate the force per unit length on Y due to the current in Z.',
      response: { kind: 'numeric', answer: 'FZ', symbol: 'F/L', unit: 'N m-1', positive: true },
      solution: ({ d, r }) => [{ math: tex`\frac{F}{L} = \frac{4\pi \times 10^{-7} \times ${d.IZ} \times ${d.IY}}{2\pi \times ${fmtW(Number(d.b) / 100)}} = ${fmtA(r.FZ)}\ ${u('N m-1')}` }],
      markscheme: ({ r }) => [{ mark: tex`$F/L = ${fmtA(r.FZ)}\ ${u('N m-1')}$` }],
    },
    {
      label: '(c)',
      marks: 2,
      prompt: () => 'Calculate the resultant force per unit length on Y. Take the direction towards X as positive.',
      response: { kind: 'numeric', answer: 'net', symbol: 'F/L', unit: 'N m-1' },
      solution: ({ r }) => [
        {
          text: 'Currents in the same direction attract, so X pulls Y towards X and Z pulls Y towards Z: the forces are in opposite directions.',
          math: tex`\frac{F}{L} = ${fmtW(r.FX)} - ${fmtW(r.FZ)} = ${fmtA(r.net)}\ ${u('N m-1')}`,
        },
        { text: r.net > 0 ? 'The answer is positive: the resultant force on Y is towards X.' : 'The answer is negative: the resultant force on Y is towards Z.' },
      ],
      markscheme: ({ r }) => [{ mark: 'Forces subtracted (opposite directions)' }, { mark: tex`$F/L = ${fmtA(r.net)}\ ${u('N m-1')}$, with the correct sign` }, { note: 'Allow ECF from (a) and (b).' }],
    },
    {
      label: '(d)',
      marks: 2,
      prompt: () => 'Y is moved along the line between X and Z, which stay where they are. Calculate the distance of Y from X when the resultant force on Y is zero, in cm.',
      response: { kind: 'numeric', answer: 'x', symbol: 'x', unit: 'cm', positive: true },
      solution: ({ d, p, r }) => [
        {
          text: `X and Z are $${Number(d.a) + Number(d.b)}$ cm apart. With Y a distance $x$ from X, the two forces are equal when (the factor $\\mu_0 I_Y/2\\pi$ cancels):`,
          math: tex`\frac{${d.IX}}{x} = \frac{${d.IZ}}{${Number(d.a) + Number(d.b)} - x} \;\Rightarrow\; x = \frac{${Number(d.a) + Number(d.b)} \times ${d.IX}}{${d.IX} + ${d.IZ}} = ${fmtA(r.x)}\ ${u('cm')}`,
        },
        {
          text: `The current in Y does not matter: it is in both forces. ${
            p.IX === p.IZ ? 'X and Z carry equal currents, so Y is midway between them.' : 'Y is closer to the wire with the smaller current.'
          }`,
        },
      ],
      markscheme: ({ r }) => [{ mark: '$I_X/x = I_Z/(d - x)$' }, { mark: tex`$x = ${fmtA(r.x)}\ ${u('cm')}$` }],
    },
  ],
});
