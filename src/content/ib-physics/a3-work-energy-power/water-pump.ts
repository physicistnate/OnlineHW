import { defineQuestion } from '../../../engine/define';
import { fmtA, fmtW } from '../../../engine/numbers';
import { Q, tex, unitTex as u } from '../../../engine/units';

export default defineQuestion({
  id: 'ibp-a3-water-pump',
  version: 1,
  title: 'The efficiency of a pump raising water from a well',
  courses: ['ib-physics-sl'],
  topic: 'ibp.A.3',
  standards: ['ibp.A.3.5', 'ibp.A.3.6', 'ibp.A.3.3', 'ibp.A.3.1'],
  style: 'IB',
  paper: 'Paper 2 style',
  types: ['calculation'],
  difficulty: 2,

  params: {
    h: { min: 8, max: 25, step: 1, base: 12 },
    Q: { min: 30, max: 90, step: 5, base: 60 },
    v: { min: 3, max: 8, step: 0.5, base: 5, dp: 1 },
    Pin: { min: 100, max: 1000, step: 10, base: 220 },
  },
  // A realistic efficiency, between 0.45 and 0.85.
  constraint: (p) => {
    const eff = ((p.Q / 60) * (9.8 * p.h + 0.5 * p.v ** 2)) / p.Pin;
    return eff >= 0.45 && eff <= 0.85;
  },

  compute: (p, c) => {
    const rate = p.Q / 60;
    const Pg = c.carry(rate, 'rate') * c.g * p.h;
    const Pk = 0.5 * c.carry(rate, 'rate') * p.v ** 2;
    const eff = (c.carry(Pg, 'Pg') + c.carry(Pk, 'Pk')) / p.Pin;
    return { rate, Pg, Pk, eff };
  },

  stem: ({ d }) =>
    `An electric pump raises water from a well. The water is lifted through a vertical height of ${Q(d.h, 'm')} and leaves the end of the pipe at a speed of ${Q(d.v, 'm s-1')}. The pump delivers ${Q(d.Q, 'L')} of water per minute, and the electrical power supplied to it is ${Q(d.Pin, 'W')}. The mass of ${Q('1.0', 'L')} of water is ${Q('1.0', 'kg')}. The water in the well is at rest.`,

  parts: [
    {
      label: '(a)',
      marks: 1,
      prompt: () => 'Calculate the mass of water delivered per second.',
      response: { kind: 'numeric', answer: 'rate', symbol: '\\frac{\\Delta m}{\\Delta t}', unit: 'kg s-1', positive: true },
      solution: ({ d, r }) => [
        {
          text: `Each minute the pump delivers ${Q(d.Q, 'L')} of water, which has a mass of ${Q(d.Q, 'kg')}. There are 60 seconds in a minute.`,
          math: tex`\frac{\Delta m}{\Delta t} = \frac{${d.Q}}{60} = ${fmtA(r.rate)}\ ${u('kg s-1')}`,
        },
      ],
      markscheme: ({ r }) => [{ mark: tex`$\Delta m/\Delta t = ${fmtA(r.rate)}\ ${u('kg s-1')}$` }],
    },
    {
      label: '(b)',
      marks: 1,
      prompt: () => 'Calculate the rate at which the gravitational potential energy of the water increases.',
      response: { kind: 'numeric', answer: 'Pg', symbol: 'P_p', unit: 'W', positive: true },
      solution: ({ d, r, g }) => [
        {
          text: 'Each second, a mass $\\Delta m/\\Delta t$ of water is raised through the height $h$.',
          math: tex`P_p = \frac{\Delta m}{\Delta t}\,gh = ${fmtW(r.rate)} \times ${g} \times ${d.h} = ${fmtA(r.Pg)}\ ${u('W')}`,
        },
      ],
      markscheme: ({ r }) => [{ mark: tex`$P_p = ${fmtA(r.Pg)}\ ${u('W')}$` }, { note: 'Allow ECF from (a).' }],
    },
    {
      label: '(c)',
      marks: 1,
      prompt: () => 'Calculate the rate at which the kinetic energy of the water increases.',
      response: { kind: 'numeric', answer: 'Pk', symbol: 'P_k', unit: 'W', positive: true },
      solution: ({ d, r }) => [
        {
          text: 'Each second, a mass $\\Delta m/\\Delta t$ of water is given the speed $v$, starting from rest.',
          math: tex`P_k = \tfrac{1}{2}\,\frac{\Delta m}{\Delta t}\,v^2 = \tfrac{1}{2} \times ${fmtW(r.rate)} \times ${d.v}^2 = ${fmtA(r.Pk)}\ ${u('W')}`,
        },
      ],
      markscheme: ({ r }) => [{ mark: tex`$P_k = ${fmtA(r.Pk)}\ ${u('W')}$` }, { note: 'Allow ECF from (a).' }],
    },
    {
      label: '(d)',
      marks: 2,
      prompt: () => 'Calculate the efficiency of the pump, as a decimal fraction.',
      response: { kind: 'numeric', answer: 'eff', symbol: '\\eta', positive: true, max: 1 },
      solution: ({ d, r }) => [
        {
          text: 'The useful power output is the total rate at which the water gains energy. Efficiency is the useful power output divided by the power input.',
          math: tex`\eta = \frac{P_p + P_k}{P_{\text{in}}} = \frac{${fmtW(r.Pg)} + ${fmtW(r.Pk)}}{${d.Pin}} = ${fmtA(r.eff)}`,
        },
      ],
      markscheme: ({ r }) => [{ mark: 'Useful power output $= P_p + P_k$' }, { mark: tex`$\eta = ${fmtA(r.eff)}$` }, { note: 'Allow ECF from (b) and (c).' }],
    },
  ],
});
