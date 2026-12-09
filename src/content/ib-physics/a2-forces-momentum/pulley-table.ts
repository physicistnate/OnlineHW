import { defineQuestion } from '../../../engine/define';
import { fmtA, fmtW } from '../../../engine/numbers';
import { Q, tex, unitTex as u } from '../../../engine/units';

export default defineQuestion({
  id: 'ibp-a2-pulley-table',
  version: 1,
  title: 'A block on a rough table pulled by a hanging mass',
  courses: ['ib-physics-sl'],
  topic: 'ibp.A.2',
  standards: ['ibp.A.2.2', 'ibp.A.2.3', 'ibp.A.2.1'],
  uses: ['ibp.A.1.4'],
  style: 'IB',
  paper: 'Paper 2 style',
  types: ['calculation'],
  difficulty: 2,

  params: {
    M: { min: 1, max: 4, step: 0.1, base: 2, dp: 1 },
    m: { min: 0.5, max: 3, step: 0.1, base: 1.2, dp: 1 },
    mu: { min: 0.1, max: 0.4, step: 0.02, base: 0.24, dp: 2 },
    d: { min: 0.4, max: 1, step: 0.1, base: 0.6, dp: 1 },
  },
  // The hanging weight is clearly larger than the friction, so the blocks speed up noticeably.
  constraint: (p) => ((p.m - p.mu * p.M) * 9.8) / (p.M + p.m) >= 1,

  compute: (p, c) => {
    const g = c.g;
    const Ff = p.mu * p.M * g;
    const a = (p.m * g - c.carry(Ff, 'Ff', 3)) / (p.M + p.m);
    // Tension from the hanging mass (mg − T = ma) or from the block (T − F = Ma).
    const T = p.m * (g - c.carry(a, 'a', 3));
    const T__block = p.M * c.carry(a, 'a', 3) + p.mu * p.M * g;
    const v = Math.sqrt(2 * c.carry(a, 'a') * p.d);
    return { Ff, a, T, T__block, v };
  },

  stem: ({ d }) =>
    `A block of mass ${Q(d.M, 'kg')} rests on a rough horizontal table. A light, inextensible string attached to the block passes over a light, frictionless pulley at the edge of the table and supports a hanging mass of ${Q(d.m, 'kg')}. The coefficient of dynamic friction between the block and the table is ${d.mu}. The system is released from rest, and the block slides towards the pulley.`,

  parts: [
    {
      label: '(a)',
      marks: 1,
      prompt: () => 'Calculate the friction force on the sliding block.',
      response: { kind: 'numeric', answer: 'Ff', symbol: 'F_f', unit: 'N', positive: true },
      solution: ({ d, r, g }) => [
        {
          text: 'The table is horizontal and nothing else pushes the block vertically, so the normal force equals the weight of the block. Dynamic friction is $F_f = \\mu_d F_N$.',
          math: tex`F_f = \mu_d M g = ${d.mu} \times ${d.M} \times ${g} = ${fmtA(r.Ff)}\ ${u('N')}`,
        },
      ],
      markscheme: ({ r }) => [{ mark: tex`$F_f = ${fmtA(r.Ff)}\ ${u('N')}$` }],
    },
    {
      label: '(b)',
      marks: 2,
      prompt: () => 'Calculate the magnitude of the acceleration of the block.',
      response: { kind: 'numeric', answer: 'a', symbol: 'a', unit: 'm s-2', positive: true },
      solution: ({ d, r, g }) => [
        {
          text: 'The string is inextensible, so the block and the hanging mass have the same size of acceleration. Apply Newton’s second law to each, in its own direction of motion.',
          math: tex`\text{hanging mass: } mg - T = ma, \qquad \text{block: } T - F_f = Ma`,
        },
        {
          text: 'Add the two equations: the tension cancels, leaving the resultant force on the whole system divided by its total mass.',
          math: tex`a = \frac{mg - F_f}{M + m} = \frac{${d.m} \times ${g} - ${fmtW(r.Ff)}}{${d.M} + ${d.m}} = ${fmtA(r.a)}\ ${u('m s-2')}`,
        },
      ],
      markscheme: ({ r }) => [
        { mark: 'Resultant force $mg - F_f$ acting on the total mass $M + m$' },
        { mark: tex`$a = ${fmtA(r.a)}\ ${u('m s-2')}$` },
        { note: 'Allow ECF from (a).' },
      ],
    },
    {
      label: '(c)',
      marks: 2,
      prompt: () => 'Calculate the tension in the string while the block is moving.',
      response: { kind: 'numeric', answer: 'T', symbol: 'T', unit: 'N', positive: true },
      solution: ({ d, r, g }) => [
        {
          text: 'Use Newton’s second law for the hanging mass: its weight minus the tension gives its acceleration.',
          math: tex`T = m(g - a) = ${d.m} \times (${g} - ${fmtW(r.a)}) = ${fmtA(r.T)}\ ${u('N')}`,
        },
        {
          text: 'Check with the block: the tension minus the friction gives its acceleration.',
          math: tex`T = Ma + \mu_d M g = ${d.M} \times ${fmtW(r.a)} + ${d.mu} \times ${d.M} \times ${g} = ${fmtA(r.T__block)}\ ${u('N')}`,
        },
        {
          text: 'The tension is less than the weight of the hanging mass, because that mass accelerates downwards.',
        },
      ],
      markscheme: ({ r }) => [
        { mark: 'Use of $mg - T = ma$ **or** $T - F_f = Ma$' },
        { mark: tex`$T = ${fmtA(r.T)}\ ${u('N')}$` },
        { note: 'Allow ECF from (b).' },
      ],
    },
    {
      label: '(d)',
      marks: 1,
      prompt: ({ d }) => `Calculate the speed of the block after it has moved ${Q(d.d, 'm')} from rest.`,
      response: { kind: 'numeric', answer: 'v', symbol: 'v', unit: 'm s-1', positive: true },
      solution: ({ d, r }) => [
        {
          text: 'The acceleration is uniform, so use $v^2 = u^2 + 2as$ with $u = 0$.',
          math: tex`v = \sqrt{2as} = \sqrt{2 \times ${fmtW(r.a)} \times ${d.d}} = ${fmtA(r.v)}\ ${u('m s-1')}`,
        },
      ],
      markscheme: ({ r }) => [{ mark: tex`$v = ${fmtA(r.v)}\ ${u('m s-1')}$` }, { note: 'Allow ECF from (b).' }],
    },
  ],
});
