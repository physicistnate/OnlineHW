import { defineQuestion } from '../../../engine/define';
import { fmtA, fmtW } from '../../../engine/numbers';
import { Q, tex, unitTex as u } from '../../../engine/units';
import { IB } from '../constants';

/** Right-angled triangles PAB with the right angle at A: AP, AB and BP in cm. */
const SHAPES: Record<string, [number, number, number]> = {
  g1: [6, 8, 10],
  g2: [3, 4, 5],
  g3: [8, 6, 10],
  g4: [5, 12, 13],
  g5: [4, 3, 5],
};
/** The test charge moved from P to M, C. */
const Q_TEST = 2.0e-9;

const potentials = (shape: string, q1: number, q2: number) => {
  const [AP, AB, BP] = SHAPES[shape].map((x) => x / 100);
  const VP = IB.k * 1e-9 * (q1 / AP - q2 / BP);
  const VM = (IB.k * 1e-9 * (q1 - q2)) / (AB / 2);
  return { AP, AB, BP, VP, VM };
};

export default defineQuestion({
  id: 'ibp-d2-potential-two-charges',
  version: 1,
  title: 'Electric potential of two point charges, and the work done moving a charge',
  courses: ['ib-physics-hl'],
  level: 'HL',
  topic: 'ibp.D.2',
  standards: ['ibp.D.2.7', 'ibp.D.2.9'],
  style: 'IB',
  paper: 'Paper 2 style',
  types: ['calculation'],
  difficulty: 3,

  params: {
    shape: { choices: Object.keys(SHAPES), base: 'g1' },
    q1: { choices: [2, 3, 4, 5, 6], base: 4 },
    q2: { choices: [1, 2, 3, 4], base: 3 },
  },
  // Keep both potentials, and the difference between them, well away from zero.
  constraint: (p) => {
    const { AP, VP, VM } = potentials(p.shape, p.q1, p.q2);
    return Math.abs(VP) >= (0.25 * IB.k * 1e-9 * p.q1) / AP && Math.abs(VM - VP) >= 0.25 * Math.max(Math.abs(VM), Math.abs(VP));
  },

  compute: (p, c) => {
    const { AP, AB, BP, VP, VM } = potentials(p.shape, p.q1, p.q2);
    const W = Q_TEST * (c.carry(VM, 'VM') - c.carry(VP, 'VP'));
    const Ep = (IB.k * p.q1 * 1e-9 * -p.q2 * 1e-9) / AB;
    return { AP, AB, BP, VP, VM, W, Ep };
  },

  stem: ({ d, p }) => {
    const [AP, AB, BP] = SHAPES[p.shape];
    return `A point charge of ${Q(`+${d.q1}`, 'nC')} is fixed at point A, and a point charge of ${Q(`−${d.q2}`, 'nC')} is fixed at point B, ${Q(AB, 'cm')} from A. Point P is ${Q(AP, 'cm')} from A and ${Q(BP, 'cm')} from B, so that the angle PAB is a right angle. Point M is halfway between A and B. Take the potential to be zero far from the charges.`;
  },

  parts: [
    {
      label: '(a)',
      marks: 2,
      prompt: () => 'Calculate the electric potential at P.',
      response: { kind: 'numeric', answer: 'VP', symbol: 'V_P', unit: 'V' },
      solution: ({ d, r }) => [
        {
          text: 'Potential is a scalar, so the potentials due to the two charges add as numbers, each with the sign of its charge:',
          math: tex`V_P = \frac{kq_A}{r_A} + \frac{kq_B}{r_B} = 8.99 \times 10^{9} \times \left(\frac{${d.q1} \times 10^{-9}}{${fmtW(r.AP)}} + \frac{-${d.q2} \times 10^{-9}}{${fmtW(r.BP)}}\right) = ${fmtA(r.VP)}\ ${u('V')}`,
        },
      ],
      markscheme: ({ r }) => [{ mark: 'Sum of $kq/r$ for both charges, with signs' }, { mark: tex`$V_P = ${fmtA(r.VP)}\ ${u('V')}$` }],
    },
    {
      label: '(b)',
      marks: 1,
      prompt: () => 'Calculate the electric potential at M.',
      response: { kind: 'numeric', answer: 'VM', symbol: 'V_M', unit: 'V' },
      solution: ({ d, r }) => [
        {
          text: 'M is the same distance, half of AB, from both charges:',
          math: tex`V_M = \frac{k(q_A + q_B)}{r} = \frac{8.99 \times 10^{9} \times (${d.q1} - ${d.q2}) \times 10^{-9}}{${fmtW(r.AB / 2)}} = ${fmtA(r.VM)}\ ${u('V')}`,
        },
      ],
      markscheme: ({ r }) => [{ mark: tex`$V_M = ${fmtA(r.VM)}\ ${u('V')}$` }],
    },
    {
      label: '(c)',
      marks: 2,
      prompt: () => 'A small charge of $+2.0$ nC is moved slowly from P to M. Calculate the work done on it by the external force that moves it.',
      response: { kind: 'numeric', answer: 'W', symbol: 'W', unit: 'J' },
      solution: ({ r }) => [
        { math: tex`W = q\Delta V = q(V_M - V_P) = 2.0 \times 10^{-9} \times (${fmtW(r.VM)} - ${r.VP < 0 ? `(${fmtW(r.VP)})` : fmtW(r.VP)}) = ${fmtA(r.W)}\ ${u('J')}` },
        {
          text:
            r.W > 0
              ? 'The answer is positive: the charge moves to a higher potential, so work must be done on it against the field. The path taken does not matter.'
              : 'The answer is negative: the charge moves to a lower potential, so the field does the work, and the external force has to hold the charge back. The path taken does not matter.',
        },
      ],
      markscheme: ({ r }) => [{ mark: '$W = q(V_M - V_P)$' }, { mark: tex`$W = ${fmtA(r.W)}\ ${u('J')}$, with the correct sign` }, { note: 'Allow ECF from (a) and (b).' }],
    },
    {
      label: '(d)',
      marks: 2,
      prompt: () => 'Calculate the electric potential energy of the two fixed charges.',
      response: { kind: 'numeric', answer: 'Ep', symbol: 'E_p', unit: 'J' },
      solution: ({ d, r }) => [
        { math: tex`E_p = \frac{kq_Aq_B}{r} = \frac{8.99 \times 10^{9} \times ${d.q1} \times 10^{-9} \times (-${d.q2} \times 10^{-9})}{${fmtW(r.AB)}} = ${fmtA(r.Ep)}\ ${u('J')}` },
        { text: 'The potential energy is negative because the charges attract: work must be done to separate them to infinity, where the potential energy would be zero.' },
      ],
      markscheme: ({ r }) => [{ mark: '$E_p = kq_Aq_B/r$ with $r = $ AB' }, { mark: tex`$E_p = ${fmtA(r.Ep)}\ ${u('J')}$ (negative sign needed)` }],
    },
  ],
});
