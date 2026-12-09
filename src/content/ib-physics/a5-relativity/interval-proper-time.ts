import { defineQuestion } from '../../../engine/define';
import { fmtA, fmtW } from '../../../engine/numbers';
import { Q, tex, unitTex as u } from '../../../engine/units';

export default defineQuestion({
  id: 'ibp-a5-interval-proper-time',
  version: 1,
  title: 'A journey to a star: proper time from the space-time interval',
  courses: ['ib-physics-hl'],
  level: 'HL',
  topic: 'ibp.A.5',
  standards: ['ibp.A.5.5', 'ibp.A.5.6', 'ibp.A.5.7', 'ibp.A.5.3'],
  style: 'IB',
  paper: 'Paper 2 style',
  types: ['calculation'],
  difficulty: 2,

  params: {
    D: { min: 4, max: 12, step: 0.5, base: 8, dp: 1 },
    v: { min: 0.5, max: 0.9, step: 0.05, base: 0.8, dp: 2 },
  },

  compute: (p, c) => {
    const t = p.D / p.v;
    const tc = c.carry(t, 't', 3);
    c.assume(tc > p.D);
    // (cτ)² = (ct)² − D², with c = 1 ly per year.
    const tau = Math.sqrt(tc ** 2 - p.D ** 2);
    // Or by time dilation: τ = t/γ.
    const tau__dilation = c.carry(t, 't') * Math.sqrt(1 - p.v ** 2);
    const L = p.D * Math.sqrt(1 - p.v ** 2);
    // Or from the proper time in (b): the star approaches at v for Δt₀, so L = vΔt₀. A
    // proper time must be less than the Earth's time D/v.
    const tauc = c.carry(tau, 'tau');
    c.assume(tauc > 0 && tauc < p.D / p.v);
    const L__time = p.v * tauc;
    const tReceive = c.carry(t, 't') + p.D;
    return { t, tau, tau__dilation, L, L__time, tReceive, gamma: 1 / Math.sqrt(1 - p.v ** 2) };
  },

  stem: ({ d }) =>
    `A star is ${Q(d.D, 'ly')} from the Earth, measured in the frame of the Earth. A spacecraft leaves the Earth and travels to the star at a constant speed of $${d.v}c$ relative to the Earth. Ignore the time taken to speed up and slow down, and the motion of the star relative to the Earth. Use $c = 1\\ \\mathrm{ly\\,year^{-1}}$.`,

  parts: [
    {
      label: '(a)',
      marks: 1,
      prompt: () => 'Calculate the time the journey takes in the frame of the Earth.',
      response: { kind: 'numeric', answer: 't', symbol: '\\Delta t', unit: 'years', positive: true },
      solution: ({ d, r }) => [{ math: tex`\Delta t = \frac{D}{v} = \frac{${d.D}}{${d.v}} = ${fmtA(r.t)}\ ${u('years')}` }],
      markscheme: ({ r }) => [{ mark: tex`$\Delta t = ${fmtA(r.t)}\ ${u('years')}$` }],
    },
    {
      label: '(b)',
      marks: 2,
      prompt: () => 'Use the space-time interval to calculate the time the journey takes on a clock carried by the spacecraft.',
      response: { kind: 'numeric', answer: 'tau', symbol: '\\Delta t_0', unit: 'years', positive: true },
      solution: ({ d, r }) => [
        {
          text: 'The departure from the Earth and the arrival at the star happen at the same place in the frame of the spacecraft, so its clock measures the proper time $\\Delta t_0$, with $\\Delta x\' = 0$. The space-time interval is the same in both frames:',
          math: tex`(c\Delta t_0)^2 - 0^2 = (c\Delta t)^2 - (\Delta x)^2 \quad\Rightarrow\quad \Delta t_0 = \sqrt{${fmtW(r.t)}^2 - ${d.D}^2} = ${fmtA(r.tau)}\ ${u('years')}`,
        },
        {
          text: 'Check with time dilation, $\\Delta t_0 = \\Delta t/\\gamma$:',
          math: tex`\Delta t_0 = ${fmtW(r.t)} \times \sqrt{1 - ${d.v}^2} = ${fmtA(r.tau__dilation)}\ ${u('years')}`,
        },
      ],
      markscheme: ({ r }) => [{ mark: '$(c\\Delta t_0)^2 = (c\\Delta t)^2 - (\\Delta x)^2$, with $\\Delta x\' = 0$ for the spacecraft' }, { mark: tex`$\Delta t_0 = ${fmtA(r.tau)}\ ${u('years')}$` }, { note: 'Allow ECF from (a).' }],
    },
    {
      label: '(c)',
      marks: 1,
      prompt: () => 'Calculate the distance from the Earth to the star in the frame of the spacecraft.',
      response: { kind: 'numeric', answer: 'L', symbol: 'L', unit: 'ly', positive: true },
      solution: ({ d, r }) => [
        {
          text: 'The Earth–star distance is a proper length in the Earth’s frame. In the spacecraft’s frame the Earth and star move, so the distance between them is contracted.',
          math: tex`L = \frac{L_0}{\gamma} = ${d.D} \times \sqrt{1 - ${d.v}^2} = ${fmtA(r.L)}\ ${u('ly')}`,
        },
        {
          text: `In the spacecraft’s frame the star approaches at $${d.v}c$ and must cover only this shorter distance, which takes $L/v = ${fmtA(r.tau__dilation)}$ years, in agreement with (b). So the distance also follows from (b): $L = v\\Delta t_0$.`,
        },
      ],
      markscheme: ({ r }) => [{ mark: tex`$L = ${fmtA(r.L)}\ ${u('ly')}$` }, { note: 'Or $L = v\\Delta t_0$: allow ECF from (b).' }],
    },
    {
      label: '(d)',
      marks: 1,
      prompt: () => 'When the spacecraft arrives at the star, it sends a radio signal to the Earth. Calculate the time, measured on the Earth from the moment of departure, at which the signal arrives.',
      response: { kind: 'numeric', answer: 'tReceive', symbol: 't', unit: 'years', positive: true },
      solution: ({ d, r }) => [
        {
          text: 'By the second postulate, the radio signal travels at $c$ in the frame of the Earth, whatever the motion of the spacecraft that sends it. It covers the distance to the star in $D/c$.',
          math: tex`t = \Delta t + \frac{D}{c} = ${fmtW(r.t)} + ${d.D} = ${fmtA(r.tReceive)}\ ${u('years')}`,
        },
      ],
      markscheme: ({ r }) => [{ mark: tex`$t = ${fmtA(r.tReceive)}\ ${u('years')}$` }, { note: 'Allow ECF from (a).' }],
    },
  ],
});
