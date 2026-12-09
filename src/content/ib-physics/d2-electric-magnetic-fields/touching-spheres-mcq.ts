import { defineQuestion } from '../../../engine/define';
import { Q } from '../../../engine/units';

const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
/** n/d as a multiple of F in LaTeX: "\tfrac{4}{5}F", "2F". */
const ofF = (n: number, d: number) => {
  const k = gcd(n, d);
  const [a, b] = [n / k, d / k];
  if (b === 1) return a === 1 ? '$F$' : `$${a}F$`;
  return `$\\tfrac{${a}}{${b}}F$`;
};

export default defineQuestion({
  id: 'ibp-d2-touching-spheres-mcq',
  version: 1,
  title: 'The force between two charged spheres after they touch',
  courses: ['ib-physics-sl'],
  topic: 'ibp.D.2',
  standards: ['ibp.D.2.1', 'ibp.D.2.3'],
  style: 'IB',
  paper: 'Paper 1A style (multiple choice)',
  types: ['multiple-choice'],
  difficulty: 3,

  params: {
    q1: { choices: [4, 5, 6, 8, 9, 10, 12], base: 10 },
    q2: { choices: [1, 2, 3], base: 2 },
  },

  compute: (p) => ({ total: p.q1 - p.q2, each: (p.q1 - p.q2) / 2, before: p.q1 * p.q2 }),

  stem: ({ d }) =>
    `Two identical small conducting spheres carry charges of ${Q(`+${d.q1}`, 'nC')} and ${Q(`−${d.q2}`, 'nC')}. When their centres are a distance $r$ apart they attract each other with a force of size $F$. The spheres are touched together and then returned to the same separation $r$. Which row describes the force between them now?`,

  parts: [
    {
      label: '',
      marks: 1,
      prompt: () => '',
      response: {
        kind: 'mcq',
        columns: ['Size of the force', 'Attract or repel'],
        options: ({ p }) => {
          const right = ofF((p.q1 - p.q2) ** 2, 4 * p.q1 * p.q2);
          const added = ofF((p.q1 + p.q2) ** 2, 4 * p.q1 * p.q2);
          return [
            { cells: [right, 'Repel'], correct: true },
            { cells: [right, 'Attract'] },
            { cells: [added, 'Repel'] },
            { cells: [added, 'Attract'] },
          ];
        },
      },
      solution: ({ d, p, r }) => {
        const right = ofF((p.q1 - p.q2) ** 2, 4 * p.q1 * p.q2);
        const added = ofF((p.q1 + p.q2) ** 2, 4 * p.q1 * p.q2);
        return [
          {
            text: `Charge is conserved: the total charge is $${d.q1} - ${d.q2} = ${r.total}$ nC, and identical spheres share it equally, so each now has $+${r.each}$ nC. Both charges are positive, so the spheres repel.`,
          },
          {
            text: `By Coulomb’s law the force is proportional to the product of the charges: it was $${d.q1} \\times ${d.q2} = ${r.before}$ and is now $${r.each}^2 = ${r.each ** 2}$ (in nC²). The force is therefore ${right}.`,
          },
          { text: `The size ${added} comes from sharing $${d.q1} + ${d.q2}$ nC, as if the negative charge were positive; this breaks the conservation of charge. The spheres cannot still attract, because they now have charges of the same sign.` },
        ];
      },
      markscheme: () => [{ note: 'Charge shared equally after contact; F ∝ q₁q₂; like charges repel.' }],
    },
  ],
});
