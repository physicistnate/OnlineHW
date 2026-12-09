import { defineQuestion } from '../../../engine/define';
import { fmtA, fmtW } from '../../../engine/numbers';
import { Q, tex, unitTex as u } from '../../../engine/units';

export default defineQuestion({
  id: 'ibp-a2-drone-hover',
  version: 1,
  title: 'How a drone holds itself up',
  courses: ['ib-physics-sl'],
  topic: 'ibp.A.2',
  standards: ['ibp.A.2.7', 'ibp.A.2.1'],
  style: 'IB',
  paper: 'Paper 2 style',
  types: ['calculation'],
  difficulty: 2,

  params: {
    M: { min: 1.5, max: 6, step: 0.5, base: 3, dp: 1 },
    v: { min: 8, max: 20, step: 1, base: 12 },
    R: { min: 1, max: 12, step: 0.2, base: 3, dp: 1 },
  },
  // The larger air flow gives an upward acceleration of 0.5 to 5 m s⁻².
  constraint: (p) => {
    const a = (p.R * p.v - p.M * 9.8) / p.M;
    return a >= 0.5 && a <= 5;
  },

  compute: (p, c) => {
    const W = p.M * c.g;
    const rate = c.carry(W, 'W') / p.v;
    const thrust = p.R * p.v;
    const a = (thrust - c.carry(W, 'W', 3)) / p.M;
    return { W, rate, thrust, a };
  },

  stem: ({ d }) =>
    `A delivery drone of mass ${Q(d.M, 'kg')} hovers at a constant height. Its rotors push air vertically downwards: air that was at rest above the rotors leaves them at a speed of ${Q(d.v, 'm s-1')}. Assume that all the air passing through the rotors leaves at this speed, and that air resistance on the drone is negligible.`,

  parts: [
    {
      label: '(a)',
      marks: 1,
      prompt: () => 'Calculate the weight of the drone.',
      response: { kind: 'numeric', answer: 'W', symbol: 'W', unit: 'N', positive: true },
      solution: ({ d, r, g }) => [{ math: tex`W = mg = ${d.M} \times ${g} = ${fmtA(r.W)}\ ${u('N')}` }],
      markscheme: ({ r }) => [{ mark: tex`$W = ${fmtA(r.W)}\ ${u('N')}$` }],
    },
    {
      label: '(b)',
      marks: 2,
      prompt: () => 'Calculate the mass of air that the rotors must push downwards each second for the drone to hover.',
      response: { kind: 'numeric', answer: 'rate', symbol: '\\frac{\\Delta m}{\\Delta t}', unit: 'kg s-1', positive: true },
      solution: ({ d, r }) => [
        {
          text: 'The rotors exert a downward force on the air that equals the rate of change of the air’s momentum. Each second, a mass $\\Delta m/\\Delta t$ of air gains a downward speed $v$.',
          math: tex`F = \frac{\Delta p}{\Delta t} = \frac{\Delta m}{\Delta t}\,v`,
        },
        {
          text: 'By Newton’s third law the air pushes up on the rotors with a force of the same size. The drone hovers, so this upward force balances its weight.',
          math: tex`\frac{\Delta m}{\Delta t} = \frac{W}{v} = \frac{${fmtW(r.W)}}{${d.v}} = ${fmtA(r.rate)}\ ${u('kg s-1')}`,
        },
      ],
      markscheme: ({ r }) => [
        { mark: 'Force on the air $= (\\Delta m/\\Delta t)\\,v$, equal to the weight (Newton’s third law)' },
        { mark: tex`$\Delta m/\Delta t = ${fmtA(r.rate)}\ ${u('kg s-1')}$` },
        { note: 'Allow ECF from (a).' },
      ],
    },
    {
      label: '(c)',
      marks: 2,
      prompt: ({ d }) => `The rotors speed up so that they push ${Q(d.R, 'kg s-1')} of air downwards, still at ${Q(d.v, 'm s-1')}. Calculate the initial upward acceleration of the drone.`,
      response: { kind: 'numeric', answer: 'a', symbol: 'a', unit: 'm s-2', positive: true },
      solution: ({ d, r }) => [
        {
          text: 'The upward force on the drone is now larger than its weight.',
          math: tex`F = \frac{\Delta m}{\Delta t}\,v = ${d.R} \times ${d.v} = ${fmtW(r.thrust)}\ ${u('N')}`,
        },
        {
          text: 'Apply Newton’s second law to the drone, taking upwards as positive.',
          math: tex`a = \frac{F - W}{m} = \frac{${fmtW(r.thrust)} - ${fmtW(r.W)}}{${d.M}} = ${fmtA(r.a)}\ ${u('m s-2')}`,
        },
      ],
      markscheme: ({ r }) => [{ mark: 'Resultant force $= (\\Delta m/\\Delta t)\\,v - W$' }, { mark: tex`$a = ${fmtA(r.a)}\ ${u('m s-2')}$` }, { note: 'Allow ECF from (a).' }],
    },
  ],
});
