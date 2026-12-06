import { defineQuestion } from '../../../engine/define';
import { fmtA, fmtW } from '../../../engine/numbers';
import { tex, unitTex as u } from '../../../engine/units';
import { IB } from '../constants';

const T0 = 288;

export default defineQuestion({
  id: 'ibp-b2-warmer-earth',
  version: 2,
  title: 'What would make the Earth warmer? Albedo, emissivity and the energy balance',
  courses: ['ib-physics-sl'],
  topic: 'ibp.B.2',
  standards: ['ibp.B.2.2', 'ibp.B.2.4', 'ibp.B.2.3'],
  uses: ['ibp.B.1.8'],
  style: 'IB',
  paper: 'Paper 2 style',
  types: ['calculation', 'multiple-choice'],
  difficulty: 3,

  params: {
    a: { choices: [0.28, 0.3, 0.32], base: 0.3, dp: 2 },
    dT: { choices: [0.5, 1, 1.5, 2], base: 1, dp: 1 },
  },

  compute: (p, c) => {
    const I = ((1 - p.a) * IB.S) / 4;
    const e = c.carry(I, 'I', 3) / (IB.sigma * T0 ** 4);
    const T1 = T0 + p.dT;
    const factor = (T1 / T0) ** 4;
    // (b) The same emissivity: the absorbed intensity (1 − α)S/4 must rise by (T1/T0)⁴.
    const a2 = 1 - (1 - p.a) * factor;
    const da = p.a - a2;
    // The same decrease worked out through e from (a). The albedo changes so little that
    // rounding e to 3 s.f. can move the decrease by 10 %, so e must be kept to 4 s.f. here
    // (a student's own e from (a) still follows through, whatever its precision).
    const da__e = p.a - (1 - (4 * c.carry(I / (IB.sigma * T0 ** 4), 'e', 4) * IB.sigma * T1 ** 4) / IB.S);
    // (c) The same albedo: the emissivity must fall by the factor (T0/T1)⁴.
    const ec = c.carry(e, 'e', 3);
    const e2 = ec / factor;
    const de = ec - e2;
    return { I, e, T1, factor, a2, da, da__e, e2, de };
  },

  stem: ({ d }) =>
    `In a simple energy-balance model, the Earth absorbs a mean intensity $(1 - \\alpha)S/4$ and radiates $e\\sigma T^4$, where $\\alpha = ${d.a}$ is the albedo, $S = 1.36 \\times 10^{3}\\ \\mathrm{W\\,m^{-2}}$ the solar constant and $e$ the emissivity of the Earth–atmosphere system. The mean surface temperature is ${T0} K. $\\sigma = 5.67 \\times 10^{-8}\\ \\mathrm{W\\,m^{-2}\\,K^{-4}}$.`,

  parts: [
    {
      label: '(a)',
      marks: 2,
      prompt: () => 'Calculate the emissivity $e$ of the Earth–atmosphere system.',
      response: { kind: 'numeric', answer: 'e', symbol: 'e', positive: true },
      solution: ({ d, r }) => [
        { math: tex`I = \frac{(1 - ${d.a}) \times 1360}{4} = ${fmtW(r.I)}\ ${u('W m-2')}` },
        { math: tex`e = \frac{${fmtW(r.I)}}{5.67 \times 10^{-8} \times ${T0}^4} = ${fmtA(r.e)}` },
      ],
      markscheme: ({ r }) => [{ mark: 'Absorbed intensity $(1 - \\alpha)S/4$' }, { mark: tex`$e = ${fmtA(r.e)}$` }],
    },
    {
      label: '(b)',
      marks: 2,
      prompt: ({ d }) =>
        `With the emissivity unchanged, by how much would the albedo have to decrease to make the mean surface temperature ${d.dT} K higher? The change is small, so keep at least four significant figures in your working.`,
      response: { kind: 'numeric', answer: 'da', symbol: "\\alpha - \\alpha'", positive: true },
      solution: ({ d, r }) => [
        {
          text: 'With the same $e$, the emitted intensity $e\\sigma T^4$, and so the absorbed intensity $(1 - \\alpha)S/4$, must rise by the factor',
          math: tex`\left(\frac{${r.T1}}{${T0}}\right)^4 = ${r.factor.toFixed(6)}`,
        },
        { math: tex`1 - \alpha' = (1 - ${d.a}) \times ${r.factor.toFixed(6)} = ${(1 - r.a2).toFixed(6)} \;\Rightarrow\; \alpha' = ${r.a2.toFixed(6)}` },
        { math: tex`\alpha - \alpha' = ${d.a} - ${r.a2.toFixed(6)} = ${fmtA(r.da)}` },
        {
          text: 'A very small fall in albedo, for example from less ice and snow, is enough. Working through $e$ gives the same answer only if $e$ is kept to at least four significant figures: rounding it to three can change the result by several per cent.',
        },
      ],
      markscheme: ({ r }) => [
        { mark: 'Same $e$: $(1 - \\alpha)$ rises by the factor $(T\'/T)^4$, or energy balance at the new temperature' },
        { mark: tex`$\alpha - \alpha' = ${fmtA(r.da)}$ (the new albedo is ${r.a2.toFixed(4)})` },
        { note: 'Allow ECF from (a) when the answer is worked out through $e$.' },
      ],
    },
    {
      label: '(c)',
      marks: 2,
      prompt: ({ d }) => `Instead, with the albedo unchanged, by how much would the emissivity have to decrease to make the mean surface temperature ${d.dT} K higher?`,
      response: { kind: 'numeric', answer: 'de', symbol: "e - e'", positive: true },
      solution: ({ r }) => [
        {
          text: 'With the same absorbed intensity, $e\\sigma T^4$ must stay the same, so $e$ must fall by the factor $(T/T\')^4$:',
          math: tex`e' = ${fmtW(r.e)} \times \left(\frac{${T0}}{${r.T1}}\right)^4 = ${r.e2.toFixed(6)}`,
        },
        { math: tex`e - e' = ${fmtW(r.e)} - ${r.e2.toFixed(6)} = ${fmtA(r.de)}` },
        { text: 'More greenhouse gases lower the effective emissivity: less of the surface’s radiation escapes to space.' },
      ],
      markscheme: ({ r }) => [
        { mark: 'Same absorbed intensity: $e$ falls by the factor $(T/T\')^4$' },
        { mark: tex`$e - e' = ${fmtA(r.de)}$` },
        { note: 'Allow ECF from (a).' },
      ],
    },
    {
      label: '(d)',
      marks: 1,
      prompt: () => 'Which change would also raise the equilibrium temperature in this model?',
      response: {
        kind: 'mcq',
        options: () => [
          { text: 'A decrease in the emissivity of the Earth–atmosphere system.', correct: true },
          { text: 'An increase in the albedo.' },
          { text: 'An increase in the emissivity of the Earth–atmosphere system.' },
          { text: 'A decrease in the solar constant.' },
        ],
      },
      solution: () => [{ text: 'From $(1 - \\alpha)S/4 = e\\sigma T^4$, $T$ rises if the absorbed intensity rises (lower albedo, larger $S$) or if $e$ falls.' }],
      markscheme: () => [{ note: 'Lower emissivity.' }],
    },
  ],
});
