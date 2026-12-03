import { defineQuestion } from '../../../engine/define';
import { fmtA } from '../../../engine/numbers';
import { Q, tex, unitTex as u } from '../../../engine/units';

const V = 1540; // speed of sound in soft tissue, m s⁻¹

export default defineQuestion({
  id: 'ibp-c2-ultrasound-scan',
  version: 1,
  title: 'Medical ultrasound: wavelength, period and the depth of an echo',
  courses: ['ib-physics-sl'],
  topic: 'ibp.C.2',
  standards: ['ibp.C.2.4', 'ibp.C.2.2'],
  style: 'IB',
  paper: 'Paper 2 style',
  types: ['calculation', 'multiple-choice'],
  difficulty: 2,

  params: {
    f: { choices: [2, 3.5, 5, 7.5], base: 3.5, dp: 1 },
    t: { choices: [40, 60, 80, 120], base: 60 },
  },

  compute: (p) => {
    const lam = (V / (p.f * 1e6)) * 1000; // mm
    const T = 1 / p.f; // μs
    const depth = ((V * p.t * 1e-6) / 2) * 100; // cm
    return { lam, T, depth };
  },

  stem: ({ d }) =>
    `An ultrasound scanner sends pulses of sound of frequency ${Q(d.f, 'MHz')} into a patient's body and detects the echoes reflected from the boundaries between organs. The speed of sound in soft tissue is ${Q(V, 'm s-1')}.`,

  parts: [
    {
      label: '(a)',
      marks: 1,
      prompt: () => 'Calculate the wavelength of the ultrasound in soft tissue, in mm.',
      response: { kind: 'numeric', answer: 'lam', symbol: '\\lambda', unit: 'mm', positive: true },
      solution: ({ d, r }) => [{ math: tex`\lambda = \frac{v}{f} = \frac{${V}}{${d.f} \times 10^{6}} = ${fmtA(r.lam / 1000)}\ \mathrm{m} = ${fmtA(r.lam)}\ ${u('mm')}` }],
      markscheme: ({ r }) => [{ mark: tex`$\lambda = ${fmtA(r.lam)}\ ${u('mm')}$` }],
    },
    {
      label: '(b)',
      marks: 1,
      prompt: () => 'Calculate the period of the ultrasound, in μs.',
      response: { kind: 'numeric', answer: 'T', symbol: 'T', unit: 'μs', positive: true },
      solution: ({ d, r }) => [{ math: tex`T = \frac{1}{f} = \frac{1}{${d.f} \times 10^{6}} = ${fmtA(r.T * 1e-6)}\ \mathrm{s} = ${fmtA(r.T)}\ ${u('μs')}` }],
      markscheme: ({ r }) => [{ mark: tex`$T = ${fmtA(r.T)}\ ${u('μs')}$` }],
    },
    {
      label: '(c)',
      marks: 2,
      prompt: ({ d }) => `An echo from the surface of the kidney returns ${Q(d.t, 'μs')} after the pulse is sent. Calculate the depth of the kidney's surface below the skin, in cm.`,
      response: { kind: 'numeric', answer: 'depth', symbol: 'd', unit: 'cm', positive: true },
      solution: ({ d, r }) => [
        { text: 'The pulse travels to the boundary and back, so the depth is half the distance travelled:', math: tex`d = \frac{vt}{2} = \frac{${V} \times ${d.t} \times 10^{-6}}{2} = ${fmtA(r.depth / 100)}\ \mathrm{m} = ${fmtA(r.depth)}\ ${u('cm')}` },
      ],
      markscheme: ({ r }) => [{ mark: 'Distance travelled halved' }, { mark: tex`$d = ${fmtA(r.depth)}\ ${u('cm')}$` }],
    },
    {
      label: '(d)',
      marks: 1,
      prompt: () => 'Ultrasound is a longitudinal wave. How do the particles of the tissue move as it passes?',
      response: {
        kind: 'mcq',
        options: () => [
          { text: 'They oscillate parallel to the direction the wave travels, forming compressions and rarefactions.', correct: true },
          { text: 'They oscillate perpendicular to the direction the wave travels, forming crests and troughs.' },
          { text: 'They travel with the wave from the scanner to the organ and back.' },
          { text: 'They stay still; only the energy moves.' },
        ],
      },
      solution: () => [{ text: 'In a longitudinal wave each particle oscillates back and forth about its own position, along the direction of travel. Where neighbouring particles crowd together there is a compression (higher pressure); where they spread apart, a rarefaction. Energy is passed on; the tissue itself goes nowhere.' }],
      markscheme: () => [{ note: 'Parallel to the direction of travel; compressions and rarefactions.' }],
    },
    {
      label: '(e)',
      marks: 1,
      prompt: () => 'Scanners use higher frequencies to show finer detail. Why?',
      response: {
        kind: 'mcq',
        options: () => [
          { text: 'At the same speed, a higher frequency means a shorter wavelength, so smaller structures can be distinguished.', correct: true },
          { text: 'A higher frequency travels faster through tissue, so the echoes return sooner.' },
          { text: 'A higher frequency has a larger amplitude, so the echoes are louder.' },
          { text: 'A higher frequency penetrates deeper into the body.' },
        ],
      },
      solution: () => [{ text: 'The speed is set by the tissue, so $\\lambda = v/f$ falls as $f$ rises. Detail much smaller than a wavelength cannot be seen. The cost is that higher frequencies are absorbed more strongly, so they do not reach as deep: scanners use lower frequencies for deep organs.' }],
      markscheme: () => [{ note: 'Shorter wavelength (same speed).' }],
    },
  ],
});
