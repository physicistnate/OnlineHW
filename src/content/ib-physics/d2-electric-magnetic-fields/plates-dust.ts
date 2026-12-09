import { defineQuestion } from '../../../engine/define';
import { fmtA, fmtW } from '../../../engine/numbers';
import { Q, tex, unitTex as u } from '../../../engine/units';
import { IB } from '../constants';

/** How the electric force compares with the weight, for a ratio F/W. */
function comparison(k: number): string {
  if (k >= 10) return 'The electric force is much larger than the weight, so it dominates the motion of the particle.';
  if (k >= 3) return 'The electric force is several times the weight, so it dominates the motion of the particle, although the weight is not negligible.';
  if (k > 1) return 'The electric force is larger than the weight, but only by a small factor, so the weight also has a noticeable effect on the motion of the particle.';
  return 'The electric force is no larger than the weight.';
}

export default defineQuestion({
  id: 'ibp-d2-plates-dust',
  version: 1,
  title: 'A charged dust particle between the plates of a smoke precipitator',
  courses: ['ib-physics-sl'],
  topic: 'ibp.D.2',
  standards: ['ibp.D.2.5', 'ibp.D.2.4', 'ibp.D.2.1'],
  style: 'IB',
  paper: 'Paper 2 style',
  types: ['calculation', 'multiple-choice'],
  difficulty: 1,

  params: {
    V: { choices: [10, 15, 20, 25, 30], base: 20 },
    d: { choices: [4, 5, 6, 8, 10], base: 5 },
    n: { choices: [50, 100, 200, 400, 500], base: 200 },
    m: { choices: [2.0, 4.0, 5.0, 8.0], base: 5.0, dp: 1 },
  },

  compute: (p, c) => {
    const E = (p.V * 1e3) / (p.d / 100);
    const q = p.n * IB.e;
    const F = c.carry(q, 'q') * c.carry(E, 'E');
    const W = p.m * 1e-14 * c.g;
    const ratio = c.carry(F, 'F') / W;
    return { E, q, F, W, ratio };
  },

  stem: ({ d }) =>
    `In an electrostatic precipitator, smoke from a chimney passes between two vertical metal plates ${Q(d.d, 'cm')} apart. The potential difference between the plates is ${Q(d.V, 'kV')}, and the field between them is uniform. A dust particle of mass $${d.m} \\times 10^{-14}$ kg in the smoke has gained ${d.n} electrons.`,

  parts: [
    {
      label: '(a)',
      marks: 1,
      prompt: () => 'Calculate the electric field strength between the plates.',
      response: { kind: 'numeric', answer: 'E', symbol: 'E', unit: 'V m-1', positive: true },
      solution: ({ d, r }) => [{ math: tex`E = \frac{V}{d} = \frac{${d.V} \times 10^{3}}{${fmtW(Number(d.d) / 100)}} = ${fmtA(r.E)}\ ${u('V m-1')}` }],
      markscheme: ({ r }) => [{ mark: tex`$E = ${fmtA(r.E)}\ ${u('V m-1')}$` }],
    },
    {
      label: '(b)',
      marks: 1,
      prompt: () => 'Calculate the magnitude of the charge on the dust particle.',
      response: { kind: 'numeric', answer: 'q', symbol: 'q', unit: 'C', positive: true },
      solution: ({ d, r }) => [
        { text: 'Charge comes in whole numbers of the elementary charge:', math: tex`q = ne = ${d.n} \times 1.60 \times 10^{-19} = ${fmtA(r.q)}\ ${u('C')}` },
      ],
      markscheme: ({ r }) => [{ mark: tex`$q = ${fmtA(r.q)}\ ${u('C')}$` }],
    },
    {
      label: '(c)',
      marks: 2,
      prompt: () => 'Calculate the magnitude of the electric force on the dust particle.',
      response: { kind: 'numeric', answer: 'F', symbol: 'F', unit: 'N', positive: true },
      solution: ({ r }) => [{ math: tex`F = qE = ${fmtW(r.q)} \times ${fmtW(r.E)} = ${fmtA(r.F)}\ ${u('N')}` }],
      markscheme: ({ r }) => [{ mark: '$F = qE$' }, { mark: tex`$F = ${fmtA(r.F)}\ ${u('N')}$` }, { note: 'Allow ECF from (a) and (b).' }],
    },
    {
      label: '(d)',
      marks: 1,
      prompt: () => 'Calculate the ratio of the electric force on the particle to its weight.',
      response: { kind: 'numeric', answer: 'ratio', symbol: 'F/W', unit: '', positive: true },
      solution: ({ d, r }) => [
        { math: tex`W = mg = ${d.m} \times 10^{-14} \times 9.8 = ${fmtW(r.W)}\ ${u('N')}` },
        { math: tex`\frac{F}{W} = \frac{${fmtW(r.F)}}{${fmtW(r.W)}} = ${fmtA(r.ratio)}` },
        { text: comparison(r.ratio) },
      ],
      markscheme: ({ r }) => [{ mark: tex`Ratio $= ${fmtA(r.ratio)}$` }, { note: 'Allow ECF from (c).' }],
    },
    {
      label: '(e)',
      marks: 1,
      prompt: () => 'Towards which plate does the dust particle move, and why?',
      response: {
        kind: 'mcq',
        options: () => [
          { text: 'Towards the positive plate: the particle is negative, so the electric force on it is opposite to the field.', correct: true },
          { text: 'Towards the negative plate: the electric force on any charge is in the direction of the field.' },
          { text: 'Towards the positive plate: the electric force on any charge is in the direction of the field.' },
          { text: 'Towards neither plate: in a uniform field the forces from the two plates cancel.' },
        ],
      },
      solution: () => [
        {
          text: 'The field points from the positive plate to the negative plate: it is the direction of the force on a positive charge. The particle has gained electrons, so it is negative and the force on it is opposite to the field, towards the positive plate. The field between the plates is uniform but not zero, so the force does not cancel.',
        },
      ],
      markscheme: () => [{ note: 'Positive plate; force on a negative charge is opposite to the field.' }],
    },
  ],
});
