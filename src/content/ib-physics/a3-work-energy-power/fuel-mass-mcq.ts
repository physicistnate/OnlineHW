import { defineQuestion } from '../../../engine/define';
import { fmt, fmtW } from '../../../engine/numbers';
import { Q, tex, unitTex as u } from '../../../engine/units';

/** Energy density of petrol, in J kg⁻¹. */
const PETROL = 46e6;

export default defineQuestion({
  id: 'ibp-a3-fuel-mass-mcq',
  version: 1,
  title: 'The mass of petrol used on a journey',
  courses: ['ib-physics-sl'],
  topic: 'ibp.A.3',
  standards: ['ibp.A.3.7', 'ibp.A.3.6', 'ibp.A.3.2'],
  style: 'IB',
  paper: 'Paper 1A style (multiple choice)',
  types: ['multiple-choice'],
  difficulty: 2,

  params: {
    F: { min: 400, max: 800, step: 50, base: 600 },
    d: { min: 10, max: 40, step: 5, base: 15 },
    eff: { min: 0.2, max: 0.35, step: 0.01, base: 0.25, dp: 2 },
  },

  compute: (p, c) => {
    const W = p.F * p.d * 1000;
    const Ein = c.carry(W) / p.eff;
    return {
      W,
      Ein,
      mass: c.carry(Ein) / PETROL,
      noEff: W / PETROL,
      timesEff: (p.eff * W) / PETROL,
      wasted: W / ((1 - p.eff) * PETROL),
    };
  },

  stem: ({ d }) =>
    `A car travels ${Q(d.d, 'km')} at constant speed along a level road against a constant resistive force of ${Q(d.F, 'N')}. The efficiency of its petrol engine is ${d.eff}, and the energy density of petrol is ${Q('46', 'MJ kg-1')}. What mass of petrol does the car use?`,

  parts: [
    {
      label: '',
      marks: 1,
      prompt: () => '',
      response: {
        kind: 'mcq',
        options: ({ r }) => [
          { text: Q(fmt(r.mass), 'kg'), correct: true },
          { text: Q(fmt(r.noEff), 'kg') },
          { text: Q(fmt(r.timesEff), 'kg') },
          { text: Q(fmt(r.wasted), 'kg') },
        ],
      },
      solution: ({ d, r }) => [
        {
          text: 'The speed is constant, so the driving force equals the resistive force. The useful work done by the engine is',
          math: tex`W = Fs = ${d.F} \times ${fmtW(Number(d.d) * 1000)} = ${fmtW(r.W)}\ ${u('J')}`,
        },
        {
          text: 'Only a fraction of the energy from the petrol becomes useful work, so the energy released by the petrol is larger:',
          math: tex`E_{\text{in}} = \frac{W}{\eta} = \frac{${fmtW(r.W)}}{${d.eff}} = ${fmtW(r.Ein)}\ ${u('J')}`,
        },
        {
          math: tex`m = \frac{E_{\text{in}}}{\text{energy density}} = \frac{${fmtW(r.Ein)}}{${fmtW(PETROL)}} = ${fmt(r.mass)}\ ${u('kg')}`,
        },
        {
          text: `The answer ${Q(fmt(r.noEff), 'kg')} ignores the efficiency, ${Q(fmt(r.timesEff), 'kg')} multiplies by the efficiency instead of dividing, and ${Q(fmt(r.wasted), 'kg')} divides by the fraction of the energy that is wasted instead of the fraction that is useful.`,
        },
      ],
      markscheme: () => [{ note: 'Useful work Fs ÷ efficiency ÷ energy density.' }],
    },
  ],
});
