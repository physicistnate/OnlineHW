import { defineQuestion } from '../../../engine/define';

const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
/** A fraction n/d in LaTeX, in lowest terms. */
const frac = ([n, d]: [number, number]) => {
  const k = gcd(n, d);
  const [a, b] = [n / k, d / k];
  return b === 1 ? `$${a}$` : `$\\tfrac{${a}}{${b}}$`;
};

/** emf ratio Q/P, and the three wrong ratios, as fractions [numerator, denominator]. */
function ratios(n: number, k: number, size: string): { right: [number, number]; wrong: [number, number][] } {
  return size === 'larger'
    ? { right: [n * k * k, 1], wrong: [[n * k, 1], [n, k * k], [k * k, 1]] }
    : { right: [n, k * k], wrong: [[n, k], [n * k * k, 1], [1, k * k]] };
}

export default defineQuestion({
  id: 'ibp-d4-coils-emf-mcq',
  version: 1,
  title: 'Comparing the emfs induced in two coils in the same changing field',
  courses: ['ib-physics-hl'],
  level: 'HL',
  topic: 'ibp.D.4',
  standards: ['ibp.D.4.2', 'ibp.D.4.1'],
  style: 'IB',
  paper: 'Paper 1A style (multiple choice)',
  types: ['multiple-choice'],
  difficulty: 2,

  params: {
    n: { choices: [2, 3, 4, 5], base: 3 },
    k: { choices: [2, 3], base: 2 },
    size: { choices: ['larger', 'smaller'], base: 'smaller' },
  },
  // Four different options.
  constraint: (p) => {
    const { right, wrong } = ratios(p.n, p.k, p.size);
    return new Set([right, ...wrong].map(([a, b]) => (a / b).toFixed(6))).size === 4;
  },

  compute: () => ({}),

  stem: ({ d, p }) =>
    `Two flat circular coils, P and Q, are placed side by side with their planes perpendicular to the same uniform magnetic field. The field strength is changing at a steady rate. Q has ${d.n} times as many turns as P, and the radius of Q is ${p.size === 'larger' ? `${d.k} times` : `$\\tfrac{1}{${d.k}}$ of`} the radius of P. What is $\\dfrac{\\text{emf induced in Q}}{\\text{emf induced in P}}$?`,

  parts: [
    {
      label: '',
      marks: 1,
      prompt: () => '',
      response: {
        kind: 'mcq',
        ordered: true,
        options: ({ p }) => {
          const { right, wrong } = ratios(p.n, p.k, p.size);
          return [right, ...wrong]
            .sort((x, y) => x[0] / x[1] - y[0] / y[1])
            .map((r) => (r === right ? { text: frac(r), correct: true } : { text: frac(r) }));
        },
      },
      solution: ({ d, p }) => {
        const { right, wrong } = ratios(p.n, p.k, p.size);
        const area = p.size === 'larger' ? `${Number(d.k) ** 2}` : `\\tfrac{1}{${Number(d.k) ** 2}}`;
        return [
          {
            text: `By Faraday’s law the size of the emf is $|\\varepsilon| = N\\dfrac{|\\Delta\\Phi|}{\\Delta t} = NA\\dfrac{|\\Delta B|}{\\Delta t}$, and the rate of change of $B$ is the same for both coils. Area is proportional to the square of the radius, so the area of Q is $${area}$ times the area of P. The ratio is $${d.n} \\times ${area}$, which is ${frac(right)}.`,
          },
          {
            text: `The value ${frac(wrong[0])} treats the area as proportional to the radius; ${frac(wrong[1])} has the area ratio upside down; and ${frac(wrong[2])} leaves out the number of turns.`,
          },
        ];
      },
      markscheme: () => [{ note: '|ε| = NA |ΔB|/Δt, with A ∝ r².' }],
    },
  ],
});
