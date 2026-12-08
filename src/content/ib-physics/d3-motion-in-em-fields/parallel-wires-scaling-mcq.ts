import { defineQuestion } from '../../../engine/define';

const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
/** n/d as a multiple of f in LaTeX: "\tfrac{3}{2}f", "2f", "f". */
const ofF = (n: number, d: number) => {
  const k = gcd(n, d);
  const [a, b] = [n / k, d / k];
  if (b === 1) return a === 1 ? '$f$' : `$${a}f$`;
  return `$\\tfrac{${a}}{${b}}f$`;
};

export default defineQuestion({
  id: 'ibp-d3-parallel-wires-scaling-mcq',
  version: 1,
  title: 'Changing the currents and separation of two parallel wires',
  courses: ['ib-physics-sl'],
  topic: 'ibp.D.3',
  standards: ['ibp.D.3.5'],
  style: 'IB',
  paper: 'Paper 1A style (multiple choice)',
  types: ['multiple-choice'],
  difficulty: 2,

  params: {
    a: { choices: [2, 3, 4], base: 2 },
    b: { choices: [1, 2, 3], base: 3 },
    s: { choices: [2, 3, 4], base: 2 },
  },

  compute: (p) => ({ ab: p.a * p.b }),

  stem: ({ d, p }) =>
    `Two long straight parallel wires carry currents in the same direction, and the force per unit length on each wire has size $f$. The current in one wire is then reversed and multiplied by ${d.a}. The current in the other wire is ${p.b === 1 ? 'unchanged' : `multiplied by ${d.b}`}, and the separation of the wires is multiplied by ${d.s}. Which row describes the new force per unit length between the wires?`,

  parts: [
    {
      label: '',
      marks: 1,
      prompt: () => '',
      response: {
        kind: 'mcq',
        columns: ['Size', 'Attract or repel'],
        options: ({ p }) => {
          const right = ofF(p.a * p.b, p.s);
          const square = ofF(p.a * p.b, p.s ** 2);
          return [
            { cells: [right, 'Repel'], correct: true },
            { cells: [right, 'Attract'] },
            { cells: [square, 'Repel'] },
            { cells: [square, 'Attract'] },
          ];
        },
      },
      solution: ({ d, p, r }) => [
        {
          text: `The force per unit length is $f = \\dfrac{F}{L} = \\dfrac{\\mu_0 I_1 I_2}{2\\pi r}$: it is proportional to each current and inversely proportional to the separation. The currents multiply it by $${d.a} \\times ${d.b} = ${r.ab}$ and the separation divides it by $${d.s}$, so the new force per unit length is ${ofF(p.a * p.b, p.s)}.`,
        },
        {
          text: `The currents are now in opposite directions, so the wires repel. The size ${ofF(p.a * p.b, p.s ** 2)} divides by the square of the separation, as for point charges; the field of a long straight wire falls only as $1/r$.`,
        },
      ],
      markscheme: () => [{ note: 'f = F/L ∝ I₁I₂/r; opposite currents repel.' }],
    },
  ],
});
