import { defineQuestion } from '../../../engine/define';
import { fmtA, fmtW } from '../../../engine/numbers';
import { Q, tex, unitTex as u } from '../../../engine/units';

const BODIES: Record<string, { name: string; g: number }> = {
  mars: { name: 'Mars', g: 3.71 },
  moon: { name: 'the Moon', g: 1.62 },
};

export default defineQuestion({
  id: 'ibp-c1-pendulum-clock',
  version: 1,
  title: 'A pendulum clock on Earth and in space',
  courses: ['ib-physics-sl'],
  topic: 'ibp.C.1',
  standards: ['ibp.C.1.4', 'ibp.C.1.1', 'ibp.C.1.2'],
  style: 'IB',
  paper: 'Paper 2 style',
  types: ['calculation', 'multiple-choice'],
  difficulty: 2,

  params: {
    T: { choices: [1, 1.5, 2], base: 2, dp: 1 },
    body: { choices: Object.keys(BODIES), base: 'mars' },
    h: { choices: [1, 6, 24], base: 1 },
  },

  compute: (p, c) => {
    const L = (c.g * p.T ** 2) / (4 * Math.PI ** 2);
    const T2 = 2 * Math.PI * Math.sqrt(c.carry(L, 'L', 3) / BODIES[p.body].g);
    const T2c = c.carry(T2, 'T2', 3);
    // The clock counts swings, each as T seconds: in h real hours it falls behind by h(1 − T/T₂) hours.
    const lag = p.h * 60 * (1 - p.T / T2c); // minutes
    return { L, T2, lag };
  },

  stem: ({ p, d }) =>
    `A pendulum clock is built so that its pendulum has a period of ${Q(d.T, 's')} on Earth; the clock counts the swings. Treat the pendulum as a simple pendulum. The gravitational field strength on ${BODIES[p.body].name} is ${Q(BODIES[p.body].g, 'N kg-1')}.`,

  parts: [
    {
      label: '(a)',
      marks: 2,
      prompt: () => 'Calculate the length of the pendulum.',
      response: { kind: 'numeric', answer: 'L', symbol: 'l', unit: 'm', positive: true },
      solution: ({ d, r, g }) => [{ math: tex`T = 2\pi\sqrt{\frac{l}{g}} \;\Rightarrow\; l = \frac{gT^2}{4\pi^2} = \frac{${g} \times ${d.T}^2}{4\pi^2} = ${fmtA(r.L)}\ ${u('m')}` }],
      markscheme: ({ r }) => [{ mark: '$T = 2\\pi\\sqrt{l/g}$ rearranged' }, { mark: tex`$l = ${fmtA(r.L)}\ ${u('m')}$` }],
    },
    {
      label: '(b)',
      marks: 2,
      prompt: ({ p }) => `The clock is taken to ${BODIES[p.body].name}. Calculate the period of the pendulum there.`,
      response: { kind: 'numeric', answer: 'T2', symbol: 'T', unit: 's', positive: true },
      solution: ({ p, r }) => [{ math: tex`T = 2\pi\sqrt{\frac{${fmtW(r.L)}}{${BODIES[p.body].g}}} = ${fmtA(r.T2)}\ ${u('s')}` }],
      markscheme: ({ r }) => [{ mark: '$T = 2\\pi\\sqrt{l/g}$ with the length from (a) and the new value of $g$' }, { mark: tex`$T = ${fmtA(r.T2)}\ ${u('s')}$` }, { note: 'Allow ECF from (a).' }],
    },
    {
      label: '(c)',
      marks: 2,
      prompt: ({ p, d }) => `On ${BODIES[p.body].name}, the clock still counts each swing as ${Q(d.T, 's')}. By how many minutes does it fall behind in ${d.h} ${p.h === 1 ? 'hour' : 'hours'} of real time?`,
      response: { kind: 'numeric', answer: 'lag', symbol: '\\Delta t', unit: 'min', positive: true },
      solution: ({ d, r }) => [
        { text: `In ${d.h} × 60 minutes of real time the pendulum makes fewer swings, each counted as ${d.T} s, so the clock shows only a fraction $T_{\\mathrm{Earth}}/T$ of the real time:`, math: tex`\Delta t = ${Number(d.h) * 60} \times \left(1 - \frac{${d.T}}{${fmtW(r.T2)}}\right) = ${fmtA(r.lag)}\ \text{min}` },
      ],
      markscheme: ({ r }) => [{ mark: 'Time shown = real time × $T_{\\mathrm{Earth}}/T$' }, { mark: tex`$${fmtA(r.lag)}$ min` }, { note: 'Allow ECF from (b).' }],
    },
    {
      label: '(d)',
      marks: 1,
      prompt: () => 'Why does a pendulum clock keep good time even as the swings slowly get smaller?',
      response: {
        kind: 'mcq',
        options: () => [
          { text: 'For small swings the period does not depend on the amplitude: the oscillations are isochronous.', correct: true },
          { text: 'The period gets longer as the amplitude falls, which the clock corrects for.' },
          { text: 'The mass of the bob keeps the period constant.' },
          { text: 'The frequency increases as the amplitude falls, cancelling the energy lost.' },
        ],
      },
      solution: () => [{ text: 'For small angles the pendulum moves with simple harmonic motion, and its period $2\\pi\\sqrt{l/g}$ depends only on the length and $g$, not on the amplitude or the mass.' }],
      markscheme: () => [{ note: 'Isochronous: period independent of amplitude (small angles).' }],
    },
  ],
});
