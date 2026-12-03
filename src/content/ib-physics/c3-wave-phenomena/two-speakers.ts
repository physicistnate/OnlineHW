import { defineQuestion } from '../../../engine/define';
import { fmtA, fmtW } from '../../../engine/numbers';
import { Q, tex, unitTex as u } from '../../../engine/units';

const V = 340;

interface P {
  f: number;
  m: number;
  r1: number;
}

/** Path difference (m): m half-wavelengths. */
const delta = (p: P) => (p.m * V) / p.f / 2;
const r2 = (p: P) => Math.round((p.r1 + delta(p)) * 1e6) / 1e6;
const loud = (p: P) => p.m % 2 === 0;

export default defineQuestion({
  id: 'ibp-c3-two-speakers',
  version: 1,
  title: 'Two loudspeakers: loud and quiet spots from the path difference',
  courses: ['ib-physics-sl'],
  topic: 'ibp.C.3',
  standards: ['ibp.C.3.5'],
  uses: ['ibp.C.2.2'],
  style: 'IB',
  paper: 'Paper 2 style',
  types: ['calculation', 'multiple-choice'],
  difficulty: 2,

  params: {
    f: { choices: [200, 400, 500, 680, 850], base: 680 },
    m: { choices: [1, 2, 3, 4, 5], base: 3 },
    r1: { choices: [3, 4, 5], base: 4, dp: 1 },
  },

  compute: (p, c) => {
    const lam = V / p.f;
    const dr = r2(p) - p.r1;
    const n = dr / c.carry(lam, 'lam', 3);
    const fmin = V / (2 * dr);
    return { lam, r2: r2(p), dr, n, fmin };
  },

  stem: ({ d, r }) =>
    `Two loudspeakers at an outdoor concert are connected to the same signal generator, so they emit sound waves in phase, of frequency ${Q(d.f, 'Hz')}. A listener at point P is ${Q(d.r1, 'm')} from one loudspeaker and ${Q(fmtA(r.r2), 'm')} from the other. The speed of sound is ${Q(V, 'm s-1')}.`,

  parts: [
    {
      label: '(a)',
      marks: 1,
      prompt: () => 'Calculate the wavelength of the sound.',
      response: { kind: 'numeric', answer: 'lam', symbol: '\\lambda', unit: 'm', positive: true },
      solution: ({ d, r }) => [{ math: tex`\lambda = \frac{v}{f} = \frac{${V}}{${d.f}} = ${fmtA(r.lam)}\ ${u('m')}` }],
      markscheme: ({ r }) => [{ mark: tex`$\lambda = ${fmtA(r.lam)}\ ${u('m')}$` }],
    },
    {
      label: '(b)',
      marks: 2,
      prompt: () => 'Calculate the path difference at P as a number of wavelengths.',
      response: { kind: 'numeric', answer: 'n', symbol: '\\Delta/\\lambda', unit: '', positive: true },
      solution: ({ d, r }) => [
        { math: tex`\Delta = ${fmtA(r.r2)} - ${d.r1} = ${fmtA(r.dr)}\ \mathrm{m}` },
        { math: tex`\frac{\Delta}{\lambda} = \frac{${fmtA(r.dr)}}{${fmtW(r.lam)}} = ${fmtA(r.n)}` },
      ],
      markscheme: ({ r }) => [{ mark: tex`Path difference $= ${fmtA(r.dr)}$ m` }, { mark: tex`$= ${fmtA(r.n)}\lambda$` }, { note: 'Allow ECF from (a).' }],
    },
    {
      label: '(c)',
      marks: 1,
      prompt: () => 'What does the listener at P hear?',
      response: {
        kind: 'mcq',
        ordered: true,
        options: ({ p }) => [
          { text: 'A loud sound: the waves arrive in phase and interfere constructively.', correct: loud(p) },
          { text: 'A loud sound: the waves arrive in antiphase and interfere constructively.' },
          { text: 'A quiet sound: the waves arrive in antiphase and interfere destructively.', correct: !loud(p) },
          { text: 'A quiet sound: the waves arrive in phase and interfere destructively.' },
        ],
      },
      solution: ({ p }) => [
        {
          text: loud(p)
            ? 'The path difference is a whole number of wavelengths, $n\\lambda$, so the waves arrive in phase and their displacements add: constructive interference.'
            : 'The path difference is a whole number of wavelengths plus a half, $(n + \\tfrac{1}{2})\\lambda$, so the waves arrive in antiphase and their displacements cancel: destructive interference. (The sound is not silent: the two waves have slightly different amplitudes at P, and sound also reflects off the ground.)',
        },
      ],
      markscheme: ({ p }) => [{ note: loud(p) ? 'Loud: constructive, path difference nλ.' : 'Quiet: destructive, path difference (n + ½)λ.' }],
    },
    {
      label: '(d)',
      marks: 2,
      prompt: () => 'The frequency of the signal generator is changed. Calculate the lowest frequency that gives destructive interference at P.',
      response: { kind: 'numeric', answer: 'fmin', symbol: 'f', unit: 'Hz', positive: true },
      solution: ({ r }) => [
        { text: 'The longest wavelength that gives destructive interference has a path difference of half a wavelength:', math: tex`\Delta = \frac{\lambda}{2} \;\Rightarrow\; \lambda = 2 \times ${fmtA(r.dr)} = ${fmtW(2 * r.dr)}\ \mathrm{m}` },
        { math: tex`f = \frac{v}{\lambda} = \frac{${V}}{${fmtW(2 * r.dr)}} = ${fmtA(r.fmin)}\ ${u('Hz')}` },
      ],
      markscheme: ({ r }) => [{ mark: 'Path difference $= \\lambda/2$' }, { mark: tex`$f = ${fmtA(r.fmin)}\ ${u('Hz')}$` }],
    },
    {
      label: '(e)',
      marks: 1,
      prompt: () => 'Noise-cancelling headphones play a sound that cancels the noise reaching the ear. How must the sound from the headphones compare with the noise at the ear?',
      response: {
        kind: 'mcq',
        options: () => [
          { text: 'Same frequency and amplitude, in antiphase (a phase difference of $\\pi$)', correct: true },
          { text: 'Same frequency and amplitude, in phase' },
          { text: 'Twice the frequency, in phase' },
          { text: 'Half the amplitude, in antiphase' },
        ],
      },
      solution: () => [{ text: 'For complete cancellation the two displacements must be equal and opposite at every instant: the same frequency and amplitude with a phase difference of $\\pi$ (half a cycle).' }],
      markscheme: () => [{ note: 'Equal amplitude and frequency, antiphase.' }],
    },
  ],
});
