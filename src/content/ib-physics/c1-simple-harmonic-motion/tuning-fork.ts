import { defineQuestion } from '../../../engine/define';
import { fmt, fmtA, fmtW } from '../../../engine/numbers';
import { Q, tex, unitTex as u } from '../../../engine/units';

export default defineQuestion({
  id: 'ibp-c1-tuning-fork',
  version: 1,
  title: 'The prongs of a tuning fork',
  courses: ['ib-physics-sl'],
  topic: 'ibp.C.1',
  standards: ['ibp.C.1.2', 'ibp.C.1.1', 'ibp.C.1.5'],
  style: 'IB',
  paper: 'Paper 2 style',
  types: ['calculation', 'multiple-choice'],
  difficulty: 2,

  params: {
    f: { choices: [256, 320, 384, 440, 480, 512], base: 440 },
    A: { choices: [0.5, 0.8, 1, 1.2], base: 1, dp: 1 }, // mm
  },

  compute: (p, c) => {
    const T = 1000 / p.f; // ms
    const omega = 2 * Math.PI * p.f;
    const w = c.carry(omega, 'omega', 3);
    const vmax = w * p.A * 1e-3;
    const amax = w ** 2 * p.A * 1e-3;
    return { T, omega, vmax, amax };
  },

  stem: ({ d }) =>
    `A musician strikes a tuning fork to check the tuning of an instrument. The fork sounds a note of frequency ${Q(d.f, 'Hz')}. The tip of each prong moves in simple harmonic motion with an amplitude of ${Q(d.A, 'mm')}.`,

  parts: [
    {
      label: '(a)',
      marks: 1,
      prompt: () => 'Calculate the period of the oscillation of the prongs, in ms.',
      response: { kind: 'numeric', answer: 'T', symbol: 'T', unit: 'ms', positive: true },
      solution: ({ d, r }) => [{ math: tex`T = \frac{1}{f} = \frac{1}{${d.f}} = ${fmtA(r.T / 1000)}\ ${u('s')} = ${fmtA(r.T)}\ ${u('ms')}` }],
      markscheme: ({ r }) => [{ mark: tex`$T = ${fmtA(r.T)}\ ${u('ms')}$` }],
    },
    {
      label: '(b)',
      marks: 1,
      prompt: () => 'Calculate the angular frequency of the oscillation.',
      response: { kind: 'numeric', answer: 'omega', symbol: '\\omega', unit: 'rad s-1', positive: true },
      solution: ({ d, r }) => [{ math: tex`\omega = 2\pi f = 2\pi \times ${d.f} = ${fmtA(r.omega)}\ ${u('rad s-1')}` }],
      markscheme: ({ r }) => [{ mark: tex`$\omega = ${fmtA(r.omega)}\ ${u('rad s-1')}$` }],
    },
    {
      label: '(c)',
      marks: 2,
      prompt: () => 'Calculate the maximum speed of the tip of a prong.',
      response: { kind: 'numeric', answer: 'vmax', symbol: 'v_{\\max}', unit: 'm s-1', positive: true },
      solution: ({ d, r }) => [
        { text: 'The speed is greatest at the equilibrium position:', math: tex`v_{\max} = \omega x_0 = ${fmtW(r.omega)} \times ${d.A} \times 10^{-3} = ${fmtA(r.vmax)}\ ${u('m s-1')}` },
      ],
      markscheme: ({ r }) => [{ mark: '$v_{\\max} = \\omega x_0$ with $x_0$ in metres' }, { mark: tex`$v_{\max} = ${fmtA(r.vmax)}\ ${u('m s-1')}$` }, { note: 'Allow ECF from (b).' }],
    },
    {
      label: '(d)',
      marks: 2,
      prompt: () => 'Calculate the maximum magnitude of the acceleration of the tip of a prong.',
      response: { kind: 'numeric', answer: 'amax', symbol: 'a_{\\max}', unit: 'm s-2', positive: true },
      solution: ({ d, r }) => [
        { text: 'The size of the acceleration $a = -\\omega^2 x$ is greatest at the maximum displacement:', math: tex`a_{\max} = \omega^2 x_0 = ${fmtW(r.omega)}^2 \times ${d.A} \times 10^{-3} = ${fmtA(r.amax)}\ ${u('m s-2')}` },
        { text: `That is about ${fmt(r.amax / 9.81, 2)} times the acceleration of free fall: a small amplitude at a high frequency still needs a very large force, because the acceleration grows with $\\omega^2$.` },
      ],
      markscheme: ({ r }) => [{ mark: '$a_{\\max} = \\omega^2 x_0$' }, { mark: tex`$a_{\max} = ${fmtA(r.amax)}\ ${u('m s-2')}$` }, { note: 'Allow ECF from (b).' }],
    },
    {
      label: '(e)',
      marks: 1,
      prompt: () => 'The fork is struck harder, so that the amplitude of the prongs doubles. What happens to the frequency of the note and to the maximum speed of the prongs?',
      response: {
        kind: 'mcq',
        columns: ['Frequency', 'Maximum speed'],
        options: () => [
          { cells: ['unchanged', 'doubles'], correct: true },
          { cells: ['doubles', 'doubles'] },
          { cells: ['unchanged', 'unchanged'] },
          { cells: ['doubles', 'unchanged'] },
        ],
      },
      solution: () => [{ text: 'Simple harmonic motion is isochronous: the period, and so the frequency of the note, does not depend on the amplitude. The note is louder but at the same pitch, which is why a tuning fork is useful. Since $v_{\\max} = \\omega x_0$ with $\\omega$ unchanged, doubling $x_0$ doubles the maximum speed.' }],
      markscheme: () => [{ note: 'Frequency unchanged, maximum speed doubles.' }],
    },
    {
      label: '(f)',
      marks: 1,
      prompt: () => 'Where in its oscillation does the tip of a prong have the greatest kinetic energy?',
      response: {
        kind: 'mcq',
        options: () => [
          { text: 'At the equilibrium position, where its speed is greatest', correct: true },
          { text: 'At its maximum displacement, where its acceleration is greatest in size' },
          { text: 'Halfway between the equilibrium position and its maximum displacement' },
          { text: 'Everywhere equally, because its total energy is constant' },
        ],
      },
      solution: () => [{ text: 'During each cycle the energy changes between elastic potential energy in the bent metal (greatest at the maximum displacement, where the prong is momentarily at rest) and kinetic energy (greatest at the equilibrium position). The total stays almost constant; it falls slowly as the fork gives energy to the air as sound, so the amplitude dies away but the pitch does not change.' }],
      markscheme: () => [{ note: 'At the equilibrium position.' }],
    },
  ],
});
