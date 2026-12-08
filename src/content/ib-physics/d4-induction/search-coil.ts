import { defineQuestion } from '../../../engine/define';
import { fmtA, fmtW } from '../../../engine/numbers';
import { Q, tex, unitTex as u } from '../../../engine/units';

export default defineQuestion({
  id: 'ibp-d4-search-coil',
  version: 1,
  title: 'Measuring a magnetic field with a flip coil',
  courses: ['ib-physics-hl'],
  level: 'HL',
  topic: 'ibp.D.4',
  standards: ['ibp.D.4.1', 'ibp.D.4.2'],
  style: 'IB',
  paper: 'Paper 2 style',
  types: ['calculation', 'multiple-choice'],
  difficulty: 3,

  params: {
    N: { choices: [20, 40, 50, 100], base: 50 },
    A: { choices: [0.5, 1.0, 2.0], base: 1.0, dp: 1 },
    R: { choices: [10, 20, 25, 50], base: 25 },
    Q: { choices: [2.0, 3.0, 4.0, 5.0, 6.0], base: 4.0, dp: 1 },
    t: { choices: [0.05, 0.1, 0.2], base: 0.1, dp: 2 },
  },

  compute: (p, c) => {
    const link = p.Q * 1e-6 * p.R; // Wb
    const lc = c.carry(link, 'link');
    const B = (lc / (2 * p.N * p.A * 1e-4)) * 1e3; // mT
    const emf = (lc / p.t) * 1e3; // mV
    return { link, B, emf };
  },

  stem: ({ d }) =>
    `A small flat coil of ${d.N} turns, each of area ${Q(d.A, 'cm^2')}, is connected to an instrument that measures the total charge that flows through it. The total resistance of the circuit is ${Q(d.R, 'Ω')}. The coil is placed in a uniform magnetic field with its plane perpendicular to the field, and is then quickly turned over through 180°, so that the field passes through it the other way. A charge of ${Q(d.Q, 'μC')} flows.`,

  parts: [
    {
      label: '(a)',
      marks: 2,
      prompt: () => 'Calculate the magnitude of the change in the magnetic flux linkage of the coil.',
      response: { kind: 'numeric', answer: 'link', symbol: '|\\Delta(N\\Phi)|', unit: 'Wb', positive: true },
      solution: ({ d, r }) => [
        {
          text: 'While the coil turns, the average emf is $\\bar{\\varepsilon} = -\\dfrac{\\Delta(N\\Phi)}{\\Delta t}$ and the average current is $\\bar{\\varepsilon}/R$. The charge is the size of the current times the time, so the time cancels:',
          math: tex`Q = \frac{|\Delta(N\Phi)|}{R} \;\Rightarrow\; |\Delta(N\Phi)| = QR = ${d.Q} \times 10^{-6} \times ${d.R} = ${fmtA(r.link)}\ ${u('Wb')}`,
        },
      ],
      markscheme: ({ r }) => [{ mark: '$Q = |\\Delta(N\\Phi)|/R$' }, { mark: tex`$|\Delta(N\Phi)| = ${fmtA(r.link)}\ ${u('Wb')}$` }],
    },
    {
      label: '(b)',
      marks: 2,
      prompt: () => 'Calculate the magnetic flux density of the field, in mT.',
      response: { kind: 'numeric', answer: 'B', symbol: 'B', unit: 'mT', positive: true },
      solution: ({ d, r }) => [
        {
          text: 'Taking the first direction of the field through the coil as positive, the flux linkage goes from $+NBA$ to $-NBA$: a change of $-2NBA$, of magnitude $2NBA$.',
          math: tex`B = \frac{|\Delta(N\Phi)|}{2NA} = \frac{${fmtW(r.link)}}{2 \times ${d.N} \times ${d.A} \times 10^{-4}} = ${fmtW(r.B / 1e3)}\ ${u('T')} = ${fmtA(r.B)}\ ${u('mT')}`,
        },
      ],
      markscheme: ({ r }) => [{ mark: 'Magnitude of the change of flux linkage $= 2NBA$' }, { mark: tex`$B = ${fmtA(r.B)}\ ${u('mT')}$` }, { note: 'Allow ECF from (a).' }],
    },
    {
      label: '(c)',
      marks: 1,
      prompt: ({ d }) => `The coil is turned over in ${Q(d.t, 's')}. Calculate the magnitude of the average emf induced in it, in mV.`,
      response: { kind: 'numeric', answer: 'emf', symbol: '|\\bar{\\varepsilon}|', unit: 'mV', positive: true },
      solution: ({ d, r }) => [{ math: tex`|\bar{\varepsilon}| = \frac{|\Delta(N\Phi)|}{\Delta t} = \frac{${fmtW(r.link)}}{${d.t}} = ${fmtW(r.emf / 1e3)}\ ${u('V')} = ${fmtA(r.emf)}\ ${u('mV')}` }],
      markscheme: ({ r }) => [{ mark: tex`$|\bar{\varepsilon}| = ${fmtA(r.emf)}\ ${u('mV')}$` }, { note: 'Allow ECF from (a).' }],
    },
    {
      label: '(d)',
      marks: 1,
      prompt: () => 'The coil is turned over again in the same field, but twice as quickly. Which row compares the magnitudes of the charge that flows and of the average emf with those in (c)?',
      response: {
        kind: 'mcq',
        columns: ['Magnitude of the charge', 'Magnitude of the average emf'],
        options: () => [
          { cells: ['Unchanged', 'Doubled'], correct: true },
          { cells: ['Doubled', 'Doubled'] },
          { cells: ['Halved', 'Doubled'] },
          { cells: ['Unchanged', 'Unchanged'] },
        ],
      },
      solution: () => [
        {
          text: 'Turning the coil back reverses the flux linkage the other way, so the emf and the current have the opposite polarity: compare their sizes. The change in flux linkage has the same magnitude, $2NBA$, so the size of the average emf, $|\\Delta(N\\Phi)|/\\Delta t$, doubles when the time halves. The average current doubles too, but it flows for half the time, so the charge, $|\\Delta(N\\Phi)|/R$, has the same magnitude. This is why the method measures the field reliably: the result does not depend on how quickly the coil is turned.',
        },
      ],
      markscheme: () => [{ note: 'Magnitudes: Q = |Δ(NΦ)|/R is independent of the time; |ε| = |Δ(NΦ)|/Δt doubles.' }],
    },
  ],
});
