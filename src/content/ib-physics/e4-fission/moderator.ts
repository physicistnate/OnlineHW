import { defineQuestion } from '../../../engine/define';
import { fmtA, fmtW } from '../../../engine/numbers';
import { Q, tex, unitTex as u } from '../../../engine/units';

/** Moderator nuclei: name and nucleon number (mass in units of the neutron mass). */
const MODERATORS: Record<string, { name: string; A: number }> = {
  D: { name: 'deuterium (in heavy water)', A: 2 },
  Be: { name: 'beryllium-9', A: 9 },
  C: { name: 'carbon-12 (in graphite)', A: 12 },
  O: { name: 'oxygen-16', A: 16 },
};
/** Thermal neutron energy, eV. */
const THERMAL = 0.025;
/** Fraction of its kinetic energy a neutron keeps in a head-on elastic collision with a nucleus of mass A. */
const fraction = (A: number) => ((A - 1) / (A + 1)) ** 2;

export default defineQuestion({
  id: 'ibp-e4-moderator',
  version: 2,
  title: 'Slowing neutrons down in a moderator',
  courses: ['ib-physics-sl'],
  topic: 'ibp.E.4',
  standards: ['ibp.E.4.3', 'ibp.E.4.2'],
  uses: ['ibp.A.2.8'],
  style: 'IB',
  paper: 'Paper 2 style',
  types: ['calculation', 'multiple-choice'],
  difficulty: 3,

  params: {
    mod: { choices: Object.keys(MODERATORS), base: 'C' },
    E0: { min: 1, max: 2, step: 0.1, base: 2, dp: 1 },
  },
  // The whole number of collisions is the same whether f is kept in full, to 4 s.f. or to 3 s.f.
  constraint: (p) => {
    const f = fraction(MODERATORS[p.mod as string].A);
    const n = (ff: number) => Math.log((THERMAL * 1e-6) / p.E0) / Math.log(ff);
    const exact = n(f);
    return exact - Math.floor(exact) > 0.02 && [Number(f.toPrecision(4)), Number(f.toPrecision(3))].every((ff) => Math.ceil(n(ff)) === Math.ceil(exact));
  },

  compute: (p, c) => {
    const A = MODERATORS[p.mod as string].A;
    const ratio = (A - 1) / (A + 1);
    const f = fraction(A);
    const E1 = p.E0 * f; // MeV
    // Solving E0 fⁿ = 0.025 eV gives a number that is not whole; the least whole number of
    // collisions that gets down to 0.025 eV is the next one up.
    const x = Math.log((THERMAL * 1e-6) / p.E0) / Math.log(c.carry(f, 'f', 3));
    const n = Math.ceil(Math.log((THERMAL * 1e-6) / p.E0) / Math.log(f));
    const before = p.E0 * 1e6 * f ** (n - 1); // eV, after n − 1 collisions
    const after = p.E0 * 1e6 * f ** n; // eV, after n collisions
    return { A, ratio, f, E1, x, n, before, after };
  },

  stem: ({ d, p }) =>
    `Fission neutrons start with a kinetic energy of about ${Q(d.E0, 'MeV')}. In a reactor they are slowed down by collisions with the nuclei of a moderator, here ${MODERATORS[p.mod as string].name}. Treat each collision as a head-on elastic collision with a nucleus at rest whose mass is $A$ times the neutron’s mass.`,

  parts: [
    {
      label: '(a)',
      marks: 2,
      prompt: () => 'In a head-on elastic collision, the neutron rebounds with $\\dfrac{A - 1}{A + 1}$ of its speed. Calculate the kinetic energy of the neutron after one collision, in MeV.',
      response: { kind: 'numeric', answer: 'E1', symbol: 'E_k', unit: 'MeV', positive: true },
      solution: ({ d, r }) => [
        {
          text: 'Kinetic energy is proportional to the square of the speed, so each collision multiplies the energy by $\\left(\\dfrac{A - 1}{A + 1}\\right)^2$. (This follows from conservation of momentum and of kinetic energy in the collision.)',
          math: tex`\left(\frac{${r.A} - 1}{${r.A} + 1}\right)^2 = ${fmtW(r.f)}, \qquad E_k = ${d.E0} \times ${fmtW(r.f)} = ${fmtA(r.E1)}\ ${u('MeV')}`,
        },
      ],
      markscheme: ({ r }) => [{ mark: 'Energy fraction $((A-1)/(A+1))^2$' }, { mark: tex`$E_k = ${fmtA(r.E1)}\ ${u('MeV')}$` }],
    },
    {
      label: '(b)',
      marks: 2,
      prompt: () => `Determine the least number of such collisions that reduces the kinetic energy of the neutron to the thermal energy of 0.025 eV or less.`,
      response: { kind: 'numeric', answer: 'n', symbol: 'n', positive: true, integer: true },
      solution: ({ d, r }) => [
        {
          text: 'After $n$ collisions the energy is $E_0 f^n$. Solve $E_0 f^n = 0.025$ eV using logarithms, keeping at least 3 significant figures of $f$:',
          math: tex`n = \frac{\ln(0.025 \times 10^{-6}/${d.E0})}{\ln ${fmtW(r.f)}} = ${fmtW(r.x)}`,
        },
        {
          text: `The number of collisions is a whole number. After ${r.n - 1} collisions the energy is still $${fmtA(r.before)}$ eV, above 0.025 eV; after ${r.n} it is $${fmtA(r.after)}$ eV. So the least number is ${r.n}.`,
        },
        { text: 'In practice more collisions are needed, because most collisions are not head-on.' },
      ],
      markscheme: ({ r }) => [{ mark: '$E_0 f^n = 0.025$ eV, with consistent units' }, { mark: tex`$n = ${r.n}$, the next whole number above ${fmtW(r.x)}` }],
    },
    {
      label: '(c)',
      marks: 1,
      prompt: () => 'Why are materials with light nuclei good moderators?',
      response: {
        kind: 'mcq',
        options: () => [
          { text: 'A neutron loses a large fraction of its energy in each collision with a nucleus of similar mass.', correct: true },
          { text: 'Light nuclei absorb neutrons easily.' },
          { text: 'Light nuclei repel neutrons electrically.' },
          { text: 'Neutrons bounce off light nuclei with more speed than they had.' },
        ],
      },
      solution: () => [
        {
          text: 'A neutron hitting a heavy nucleus bounces off with almost the same speed (like a ball off a wall). With a nucleus of similar mass, much of its kinetic energy is passed on, so fewer collisions are needed. A good moderator must also absorb few neutrons.',
        },
      ],
      markscheme: () => [{ note: 'Similar masses: large energy transfer per collision.' }],
    },
    {
      label: '(d)',
      marks: 1,
      prompt: () => 'Why must the neutrons be slowed down?',
      response: {
        kind: 'mcq',
        options: () => [
          { text: 'Slow (thermal) neutrons are much more likely to be absorbed by uranium-235 and cause fission, keeping the chain reaction going.', correct: true },
          { text: 'Fast neutrons would make the reactor explode.' },
          { text: 'Slow neutrons release more energy in each fission.' },
          { text: 'Fast neutrons cannot leave the fuel rods.' },
        ],
      },
      solution: () => [
        { text: 'Uranium-235 captures slow neutrons far more readily than fast ones. Without a moderator, too few neutrons would cause further fissions for a chain reaction in natural or slightly enriched uranium.' },
      ],
      markscheme: () => [{ note: 'Thermal neutrons are far more likely to cause fission.' }],
    },
  ],
});
