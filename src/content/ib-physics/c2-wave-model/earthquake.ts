import { defineQuestion } from '../../../engine/define';
import { fmtA, fmtW } from '../../../engine/numbers';
import { Q, tex, unitTex as u } from '../../../engine/units';

export default defineQuestion({
  id: 'ibp-c2-earthquake',
  version: 1,
  title: 'Locating an earthquake from its P waves and S waves',
  courses: ['ib-physics-sl'],
  topic: 'ibp.C.2',
  standards: ['ibp.C.2.1', 'ibp.C.2.2'],
  style: 'IB',
  paper: 'Paper 2 style',
  types: ['calculation', 'multiple-choice'],
  difficulty: 2,

  params: {
    vP: { choices: [6, 6.5, 7, 8], base: 6, dp: 1 },
    vS: { choices: [3.5, 4, 4.5], base: 3.5, dp: 1 },
    dt: { choices: [20, 30, 45, 60, 90], base: 30 },
    f: { choices: [0.5, 1, 2, 4], base: 2, dp: 1 },
  },
  constraint: (p) => p.vP - p.vS >= 2,

  compute: (p, c) => {
    // The S waves arrive Δt after the P waves: d/v_S − d/v_P = Δt.
    const d = (p.dt * p.vP * p.vS) / (p.vP - p.vS); // km
    const tP = c.carry(d, 'd', 3) / p.vP; // s
    const lam = p.vS / p.f; // km
    return { d, tP, lam };
  },

  stem: ({ d }) =>
    `An earthquake sends two kinds of wave through the rock of the Earth's crust: primary (P) waves, which travel at ${Q(d.vP, 'km s-1')}, and secondary (S) waves, which travel at ${Q(d.vS, 'km s-1')}. At a seismometer some distance from the earthquake, the S waves arrive ${Q(d.dt, 's')} after the P waves.`,

  parts: [
    {
      label: '(a)',
      marks: 1,
      prompt: () => 'P waves are longitudinal and S waves are transverse. Which row describes the motion of the rock as each wave passes?',
      response: {
        kind: 'mcq',
        columns: ['P waves', 'S waves'],
        options: () => [
          { cells: ['parallel to the direction the wave travels', 'perpendicular to the direction the wave travels'], correct: true },
          { cells: ['perpendicular to the direction the wave travels', 'parallel to the direction the wave travels'] },
          { cells: ['moves along with the wave', 'perpendicular to the direction the wave travels'] },
          { cells: ['parallel to the direction the wave travels', 'moves along with the wave'] },
        ],
      },
      solution: () => [{ text: 'In a longitudinal wave the particles oscillate parallel to the direction of energy transfer; in a transverse wave they oscillate perpendicular to it. In both, the rock only oscillates about its own position: the wave transfers energy, not matter.' }],
      markscheme: () => [{ note: 'P: parallel; S: perpendicular.' }],
    },
    {
      label: '(b)',
      marks: 2,
      prompt: () => 'Determine the distance of the seismometer from the earthquake.',
      response: { kind: 'numeric', answer: 'd', symbol: 'd', unit: 'km', positive: true },
      solution: ({ d, r }) => [
        { text: 'Both waves travel the same distance $d$, and the S waves take $\\Delta t$ longer:', math: tex`\frac{d}{v_\mathrm{S}} - \frac{d}{v_\mathrm{P}} = \Delta t \;\Rightarrow\; d = \frac{\Delta t\,v_\mathrm{P}v_\mathrm{S}}{v_\mathrm{P} - v_\mathrm{S}}` },
        { math: tex`d = \frac{${d.dt} \times ${d.vP} \times ${d.vS}}{${d.vP} - ${d.vS}} = ${fmtA(r.d)}\ ${u('km')}` },
      ],
      markscheme: ({ r }) => [{ mark: 'Difference of the travel times equated to $\\Delta t$' }, { mark: tex`$d = ${fmtA(r.d)}\ ${u('km')}$` }],
    },
    {
      label: '(c)',
      marks: 1,
      prompt: () => 'Calculate the time taken by the P waves to reach the seismometer.',
      response: { kind: 'numeric', answer: 'tP', symbol: 't', unit: 's', positive: true },
      solution: ({ d, r }) => [{ math: tex`t = \frac{d}{v_\mathrm{P}} = \frac{${fmtW(r.d)}}{${d.vP}} = ${fmtA(r.tP)}\ ${u('s')}` }],
      markscheme: ({ r }) => [{ mark: tex`$t = ${fmtA(r.tP)}\ ${u('s')}$` }, { note: 'Allow ECF from (b).' }],
    },
    {
      label: '(d)',
      marks: 1,
      prompt: ({ d }) => `The S waves have a frequency of ${Q(d.f, 'Hz')}. Calculate their wavelength, in km.`,
      response: { kind: 'numeric', answer: 'lam', symbol: '\\lambda', unit: 'km', positive: true },
      solution: ({ d, r }) => [{ math: tex`v = f\lambda \;\Rightarrow\; \lambda = \frac{v}{f} = \frac{${d.vS}}{${d.f}} = ${fmtA(r.lam)}\ ${u('km')}` }],
      markscheme: ({ r }) => [{ mark: tex`$\lambda = ${fmtA(r.lam)}\ ${u('km')}$` }],
    },
    {
      label: '(e)',
      marks: 1,
      prompt: () => 'Seismometers on the opposite side of the Earth detect P waves but no S waves. What is the reason?',
      response: {
        kind: 'mcq',
        options: () => [
          { text: 'The outer core is liquid, and transverse waves cannot travel through a liquid.', correct: true },
          { text: 'S waves are slower, so they have not arrived when the measurement stops.' },
          { text: 'S waves are longitudinal, so they are absorbed by the solid inner core.' },
          { text: 'S waves carry no energy, so they die out quickly.' },
        ],
      },
      solution: () => [{ text: 'A transverse wave needs a medium that resists being sheared sideways. A liquid does not, so S waves cannot cross the liquid outer core. Longitudinal P waves (compressions) can, which is how seismologists first discovered that the outer core is liquid.' }],
      markscheme: () => [{ note: 'Liquid outer core; transverse waves cannot pass through liquids.' }],
    },
  ],
});
