import { defineQuestion } from '../../../engine/define';
import { atanD, fmtA, fmtW } from '../../../engine/numbers';
import { Q, tex, unitTex as u } from '../../../engine/units';
import { IB } from '../constants';

export default defineQuestion({
  id: 'ibp-d2-right-angle-field',
  version: 1,
  title: 'The resultant electric field of two charges at right angles',
  courses: ['ib-physics-sl'],
  topic: 'ibp.D.2',
  standards: ['ibp.D.2.4', 'ibp.D.2.3'],
  style: 'IB',
  paper: 'Paper 2 style',
  types: ['calculation'],
  difficulty: 2,

  params: {
    qA: { choices: [2, 3, 4, 5, 6], base: 4 },
    qB: { choices: [1, 2, 3, 4, 5], base: 3 },
    a: { choices: [3, 4, 5, 6], base: 4 },
    b: { choices: [3, 4, 5, 6, 8], base: 3 },
  },

  compute: (p, c) => {
    const EA = (IB.k * p.qA * 1e-9) / (p.a / 100) ** 2;
    const EB = (IB.k * p.qB * 1e-9) / (p.b / 100) ** 2;
    const EAc = c.carry(EA, 'EA', 3);
    const EBc = c.carry(EB, 'EB', 3);
    c.assume(EAc > 0 && EBc > 0);
    const E = Math.sqrt(EAc ** 2 + EBc ** 2);
    const phi = atanD(EBc / EAc);
    return { EA, EB, E, phi };
  },

  stem: ({ d }) =>
    `A point charge of ${Q(`+${d.qA}`, 'nC')} is fixed at point A, and a point charge of ${Q(`−${d.qB}`, 'nC')} is fixed at point B. Point C is ${Q(d.a, 'cm')} from A and ${Q(d.b, 'cm')} from B, and the lines AC and BC are at right angles to each other.`,

  parts: [
    {
      label: '(a)',
      marks: 2,
      prompt: () => 'Calculate the electric field strength at C due to the charge at A.',
      response: { kind: 'numeric', answer: 'EA', symbol: 'E_A', unit: 'N C-1', positive: true },
      solution: ({ d, r }) => [{ math: tex`E_A = \frac{kq_A}{r^2} = \frac{8.99 \times 10^{9} \times ${d.qA} \times 10^{-9}}{(${fmtW(Number(d.a) / 100)})^2} = ${fmtA(r.EA)}\ ${u('N C-1')}` }],
      markscheme: ({ r }) => [{ mark: '$E = kq/r^2$ with $r$ in metres' }, { mark: tex`$E_A = ${fmtA(r.EA)}\ ${u('N C-1')}$` }],
    },
    {
      label: '(b)',
      marks: 1,
      prompt: () => 'Calculate the electric field strength at C due to the charge at B.',
      response: { kind: 'numeric', answer: 'EB', symbol: 'E_B', unit: 'N C-1', positive: true },
      solution: ({ d, r }) => [{ math: tex`E_B = \frac{8.99 \times 10^{9} \times ${d.qB} \times 10^{-9}}{(${fmtW(Number(d.b) / 100)})^2} = ${fmtA(r.EB)}\ ${u('N C-1')}` }],
      markscheme: ({ r }) => [{ mark: tex`$E_B = ${fmtA(r.EB)}\ ${u('N C-1')}$` }],
    },
    {
      label: '(c)',
      marks: 2,
      prompt: () => 'Calculate the magnitude of the resultant electric field strength at C.',
      response: { kind: 'numeric', answer: 'E', symbol: 'E', unit: 'N C-1', positive: true },
      solution: ({ r }) => [
        {
          text: 'Field strengths are vectors. At C the field of the positive charge points along AC, away from A, and the field of the negative charge points along CB, towards B. These directions are at right angles, so:',
          math: tex`E = \sqrt{E_A^2 + E_B^2} = \sqrt{(${fmtW(r.EA)})^2 + (${fmtW(r.EB)})^2} = ${fmtA(r.E)}\ ${u('N C-1')}`,
        },
      ],
      markscheme: ({ r }) => [{ mark: 'Vector addition of perpendicular fields (Pythagoras)' }, { mark: tex`$E = ${fmtA(r.E)}\ ${u('N C-1')}$` }, { note: 'Allow ECF from (a) and (b).' }],
    },
    {
      label: '(d)',
      marks: 2,
      prompt: () => 'Calculate the angle between the resultant field at C and the line AC.',
      response: { kind: 'numeric', answer: 'phi', symbol: '\\phi', unit: 'deg', positive: true },
      solution: ({ r }) => [
        { math: tex`\tan\phi = \frac{E_B}{E_A} = \frac{${fmtW(r.EB)}}{${fmtW(r.EA)}} \;\Rightarrow\; \phi = ${fmtA(r.phi)}^{\circ}` },
        { text: 'The resultant points away from A, turned through this angle towards B.' },
      ],
      markscheme: ({ r }) => [{ mark: '$\\tan\\phi = E_B/E_A$' }, { mark: tex`$\phi = ${fmtA(r.phi)}^{\circ}$` }, { note: 'Allow ECF from (a) and (b).' }],
    },
  ],
});
