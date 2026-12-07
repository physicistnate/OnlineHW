import { defineQuestion } from '../../../engine/define';
import { fmtA, fmtW, fmtWA } from '../../../engine/numbers';
import { Q, tex, unitTex as u } from '../../../engine/units';

export default defineQuestion({
  id: 'ibp-a3-cyclist-hill',
  version: 1,
  title: 'The power a cyclist needs to climb a hill',
  courses: ['ib-physics-sl'],
  topic: 'ibp.A.3',
  standards: ['ibp.A.3.5', 'ibp.A.3.2', 'ibp.A.3.3', 'ibp.A.3.6'],
  style: 'IB',
  paper: 'Paper 2 style',
  types: ['calculation'],
  difficulty: 2,

  params: {
    m: { min: 60, max: 100, step: 2, base: 80 },
    s: { min: 400, max: 1500, step: 50, base: 800 },
    h: { min: 20, max: 100, step: 5, base: 40 },
    v: { min: 3, max: 7, step: 0.2, base: 4, dp: 1 },
    Fr: { min: 8, max: 30, step: 1, base: 15 },
    eff: { min: 0.2, max: 0.26, step: 0.01, base: 0.24, dp: 2 },
  },
  // A road gradient of 3% to 10%, and a useful power a fit cyclist can keep up (120 W to 450 W).
  constraint: (p) => {
    const P = (p.m * 9.8 * (p.h / p.s) + p.Fr) * p.v;
    return p.h / p.s >= 0.03 && p.h / p.s <= 0.1 && P >= 120 && P <= 450;
  },

  compute: (p, c) => {
    const g = c.g;
    const Ep = p.m * g * p.h;
    const W = p.Fr * p.s;
    const t = c.carry(p.s / p.v, undefined, 3);
    const P = (c.carry(Ep, 'Ep') + c.carry(W, 'W')) / t;
    // Or as force × velocity: the driving force balances the weight component and the resistive force.
    const P__force = ((p.m * g * p.h) / p.s + p.Fr) * p.v;
    const Pin = c.carry(P, 'P') / p.eff;
    return { Ep, W, t, P, P__force, Pin };
  },

  stem: ({ d }) =>
    `A cyclist climbs a hill at a constant speed of ${Q(d.v, 'm s-1')}. The road is straight, ${Q(d.s, 'm')} long, and rises through a vertical height of ${Q(d.h, 'm')}. The total mass of the cyclist and bicycle is ${Q(d.m, 'kg')}. Air resistance and friction together exert a constant resistive force of ${Q(d.Fr, 'N')} on the cyclist and bicycle.`,

  parts: [
    {
      label: '(a)',
      marks: 1,
      prompt: () => 'Calculate the gain in gravitational potential energy of the cyclist and bicycle during the climb.',
      response: { kind: 'numeric', answer: 'Ep', symbol: '\\Delta E_p', unit: 'J', positive: true },
      solution: ({ d, r, g }) => [{ math: tex`\Delta E_p = mg\Delta h = ${d.m} \times ${g} \times ${d.h} = ${fmtWA(r.Ep)}\ ${u('J')}` }],
      markscheme: ({ r }) => [{ mark: tex`$\Delta E_p = ${fmtA(r.Ep)}\ ${u('J')}$` }],
    },
    {
      label: '(b)',
      marks: 1,
      prompt: () => 'Calculate the work done against the resistive force during the climb.',
      response: { kind: 'numeric', answer: 'W', symbol: 'W', unit: 'J', positive: true },
      solution: ({ d, r }) => [
        {
          text: 'The resistive force acts along the road, against the motion, over the whole length of the road.',
          math: tex`W = Fs = ${d.Fr} \times ${d.s} = ${fmtWA(r.W)}\ ${u('J')}`,
        },
      ],
      markscheme: ({ r }) => [{ mark: tex`$W = ${fmtA(r.W)}\ ${u('J')}$` }],
    },
    {
      label: '(c)',
      marks: 3,
      prompt: () => 'Calculate the useful power output of the cyclist.',
      response: { kind: 'numeric', answer: 'P', symbol: 'P', unit: 'W', positive: true },
      solution: ({ d, r, g }) => [
        {
          text: 'The speed is constant, so the kinetic energy does not change. All the useful work the cyclist does goes into gravitational potential energy and into work against the resistive force. The time taken for the climb is',
          math: tex`t = \frac{s}{v} = \frac{${d.s}}{${d.v}} = ${fmtW(r.t)}\ ${u('s')}`,
        },
        {
          math: tex`P = \frac{\Delta E_p + W}{t} = \frac{${fmtW(r.Ep)} + ${fmtW(r.W)}}{${fmtW(r.t)}} = ${fmtA(r.P)}\ ${u('W')}`,
        },
        {
          text: 'Check with $P = Fv$: the driving force balances the component of the weight down the slope, $mg\\sin\\theta = mg\\,\\Delta h/s$, and the resistive force.',
          math: tex`P = \left(\frac{mg\,\Delta h}{s} + F_r\right)v = \left(\frac{${d.m} \times ${g} \times ${d.h}}{${d.s}} + ${d.Fr}\right) \times ${d.v} = ${fmtA(r.P__force)}\ ${u('W')}`,
        },
      ],
      markscheme: ({ r }) => [
        { mark: tex`$t = ${fmtW(r.t)}\ ${u('s')}$` },
        { mark: 'Useful work $= \\Delta E_p + W$' },
        { mark: tex`$P = ${fmtA(r.P)}\ ${u('W')}$` },
        { note: 'Allow ECF from (a) and (b).' },
      ],
    },
    {
      label: '(d)',
      marks: 1,
      prompt: ({ d }) => `The efficiency of the cyclist’s muscles is ${d.eff}. Calculate the rate at which the cyclist transfers chemical energy from food.`,
      response: { kind: 'numeric', answer: 'Pin', symbol: 'P_{\\text{in}}', unit: 'W', positive: true },
      solution: ({ d, r }) => [
        {
          text: 'Efficiency is the useful power output divided by the total power input.',
          math: tex`P_{\text{in}} = \frac{P}{\eta} = \frac{${fmtW(r.P)}}{${d.eff}} = ${fmtA(r.Pin)}\ ${u('W')}`,
        },
      ],
      markscheme: ({ r }) => [{ mark: tex`$P_{\text{in}} = ${fmtA(r.Pin)}\ ${u('W')}$` }, { note: 'Allow ECF from (c).' }],
    },
  ],
});
