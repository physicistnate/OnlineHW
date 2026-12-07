import { defineQuestion } from '../../../engine/define';

const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
/** n/d as a multiple of F in LaTeX: "\tfrac{3}{2}F", "6F". */
const ofF = (n: number, d: number) => {
  const k = gcd(n, d);
  const [a, b] = [n / k, d / k];
  return b === 1 ? `$${a}F$` : `$\\tfrac{${a}}{${b}}F$`;
};
const WORDS: Record<number, string> = { 2: 'doubled', 3: 'tripled', 4: 'multiplied by 4' };

export default defineQuestion({
  id: 'ibp-d1-inverse-square-mcq',
  version: 1,
  title: 'How the gravitational force changes with the masses and the distance',
  courses: ['ib-physics-sl'],
  topic: 'ibp.D.1',
  standards: ['ibp.D.1.2'],
  style: 'IB',
  paper: 'Paper 1A style (multiple choice)',
  types: ['multiple-choice'],
  difficulty: 1,

  params: {
    p: { choices: [2, 3, 4], base: 2 },
    q: { choices: [2, 3], base: 3 },
    s: { choices: [2, 3, 4], base: 2 },
  },
  // Four different answers: right, distance not squared, squared distance multiplied, the ratio upside down.
  constraint: (p) => {
    const vals = [(p.p * p.q) / p.s ** 2, (p.p * p.q) / p.s, p.p * p.q * p.s ** 2, p.s ** 2 / (p.p * p.q)];
    return new Set(vals.map((v) => v.toFixed(6))).size === 4;
  },

  compute: (p) => ({ pq: p.p * p.q, s2: p.s ** 2 }),

  stem: ({ d }) =>
    `Two spheres attract each other with a gravitational force $F$. The mass of one sphere is ${WORDS[Number(d.p)]} and the mass of the other is ${WORDS[Number(d.q)]}. At the same time the distance between their centres is ${WORDS[Number(d.s)]}. What is the new gravitational force between them?`,

  parts: [
    {
      label: '',
      marks: 1,
      prompt: () => '',
      response: {
        kind: 'mcq',
        options: ({ d }) => {
          const [p, q, s] = [Number(d.p), Number(d.q), Number(d.s)];
          return [
            { text: ofF(p * q, s * s), correct: true },
            { text: ofF(p * q, s) },
            { text: ofF(p * q * s * s, 1) },
            { text: ofF(s * s, p * q) },
          ];
        },
      },
      solution: ({ d, r }) => {
        const [p, q, s] = [Number(d.p), Number(d.q), Number(d.s)];
        return [
          {
            text: `Newton’s law of gravitation, $F = \\dfrac{Gm_1m_2}{r^2}$: the force is proportional to each mass and inversely proportional to the square of the distance. The masses multiply the force by $${p} \\times ${q} = ${r.pq}$, and the distance divides it by $${s}^2 = ${r.s2}$, so the new force is ${ofF(p * q, s * s)}.`,
          },
          {
            text: `The answer ${ofF(p * q, s)} divides by the distance instead of its square; ${ofF(p * q * s * s, 1)} multiplies by the square of the distance, as if the force grew with distance; and ${ofF(s * s, p * q)} turns the ratio upside down.`,
          },
        ];
      },
      markscheme: () => [{ note: 'F ∝ m₁m₂/r².' }],
    },
  ],
});
