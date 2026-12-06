import { defineQuestion } from '../../../engine/define';
import { fmtA, fmtW } from '../../../engine/numbers';
import { Q, tex, unitTex as u } from '../../../engine/units';

export default defineQuestion({
  id: 'ibp-c1-tuned-mass-damper',
  version: 1,
  title: 'The tuned mass damper in a skyscraper',
  courses: ['ib-physics-hl'],
  level: 'HL',
  topic: 'ibp.C.1',
  standards: ['ibp.C.1.6', 'ibp.C.1.7', 'ibp.C.1.4'],
  style: 'IB',
  paper: 'Paper 2 style',
  types: ['calculation', 'multiple-choice'],
  difficulty: 3,

  params: {
    T: { choices: [5, 6, 7, 8], base: 7 },
    m: { choices: [3, 4.5, 6], base: 6, dp: 1 },
    x0: { choices: [0.5, 0.8, 1, 1.5], base: 1, dp: 1 },
    x: { choices: [0.2, 0.3, 0.4], base: 0.4, dp: 1 },
  },
  constraint: (p) => p.x <= 0.8 * p.x0,

  compute: (p, c) => {
    const L = (c.g * p.T ** 2) / (4 * Math.PI ** 2);
    const w = (2 * Math.PI) / p.T;
    const wc = c.carry(w, 'w', 3);
    const vmax = wc * p.x0;
    const m = p.m * 1e5;
    // Total energy = greatest kinetic energy, ½mv²max (ECF from (b)) …
    const EJ = 0.5 * m * c.carry(vmax, 'vmax', 3) ** 2;
    const E = EJ / 1000; // kJ
    // … or ½mω²x₀² directly.
    const E__omega = (0.5 * m * wc ** 2 * p.x0 ** 2) / 1000;
    const v = wc * Math.sqrt(p.x0 ** 2 - p.x ** 2);
    return { L, w, vmax, EJ, E, E__omega, v };
  },

  stem: ({ d }) =>
    `Some very tall buildings sway in strong winds with a natural period of several seconds. A tuned mass damper reduces the swaying: a huge mass, hung like a pendulum near the top of the building, swings with the same period as the building. In one skyscraper the building sways with a period of ${Q(d.T, 's')} and the damper has a mass of ${Q(`${d.m} \\times 10^{5}`, 'kg')}. Treat the damper as a simple pendulum moving with simple harmonic motion.`,

  parts: [
    {
      label: '(a)',
      marks: 2,
      prompt: () => 'Calculate the length of pendulum needed for the damper to swing with the same period as the building.',
      response: { kind: 'numeric', answer: 'L', symbol: 'l', unit: 'm', positive: true },
      solution: ({ d, r, g }) => [{ math: tex`T = 2\pi\sqrt{\frac{l}{g}} \;\Rightarrow\; l = \frac{gT^2}{4\pi^2} = \frac{${g} \times ${d.T}^2}{4\pi^2} = ${fmtA(r.L)}\ ${u('m')}` }],
      markscheme: ({ r }) => [{ mark: '$T = 2\\pi\\sqrt{l/g}$ rearranged' }, { mark: tex`$l = ${fmtA(r.L)}\ ${u('m')}$` }],
    },
    {
      label: '(b)',
      marks: 2,
      prompt: ({ d }) => `During a storm the damper swings with an amplitude of ${Q(d.x0, 'm')}. Calculate its greatest speed.`,
      response: { kind: 'numeric', answer: 'vmax', symbol: 'v_{\\max}', unit: 'm s-1', positive: true },
      solution: ({ d, r }) => [{ math: tex`\omega = \frac{2\pi}{T} = \frac{2\pi}{${d.T}} = ${fmtW(r.w)}\ ${u('rad s-1')}` }, { math: tex`v_{\max} = \omega x_0 = ${fmtW(r.w)} \times ${d.x0} = ${fmtA(r.vmax)}\ ${u('m s-1')}` }],
      markscheme: ({ r }) => [{ mark: '$\\omega = 2\\pi/T$' }, { mark: tex`$v_{\max} = ${fmtA(r.vmax)}\ ${u('m s-1')}$` }],
    },
    {
      label: '(c)',
      marks: 2,
      prompt: () => 'Calculate the total energy of the oscillating damper, in kJ.',
      response: { kind: 'numeric', answer: 'E', symbol: 'E_\\mathrm{T}', unit: 'kJ', positive: true },
      solution: ({ d, r }) => [
        { text: 'At the centre of the swing all the energy is kinetic, so the total energy is the greatest kinetic energy:', math: tex`E_\mathrm{T} = \tfrac{1}{2}mv_{\max}^2 = \tfrac{1}{2}(${d.m} \times 10^{5})(${fmtW(r.vmax)})^2 = ${fmtW(r.EJ)}\ \mathrm{J} = ${fmtA(r.E)}\ ${u('kJ')}` },
        { text: 'Or directly:', math: tex`E_\mathrm{T} = \tfrac{1}{2}m\omega^2x_0^2 = \tfrac{1}{2}(${d.m} \times 10^{5})(${fmtW(r.w)})^2(${d.x0})^2 = ${fmtA(r.E__omega)}\ ${u('kJ')}` },
      ],
      markscheme: ({ r }) => [{ mark: '$E_\\mathrm{T} = \\tfrac{1}{2}mv_{\\max}^2$ or $\\tfrac{1}{2}m\\omega^2x_0^2$' }, { mark: tex`$E_\mathrm{T} = ${fmtA(r.E)}\ ${u('kJ')}$` }, { note: 'Allow ECF from (b).' }],
    },
    {
      label: '(d)',
      marks: 2,
      prompt: ({ d }) => `Calculate the speed of the damper when its displacement is ${Q(d.x, 'm')}.`,
      response: { kind: 'numeric', answer: 'v', symbol: 'v', unit: 'm s-1', positive: true },
      solution: ({ d, r }) => [{ math: tex`v = \omega\sqrt{x_0^2 - x^2} = ${fmtW(r.w)} \times \sqrt{${d.x0}^2 - ${d.x}^2} = ${fmtA(r.v)}\ ${u('m s-1')}` }],
      markscheme: ({ r }) => [{ mark: '$v = \\pm\\omega\\sqrt{x_0^2 - x^2}$' }, { mark: tex`$v = ${fmtA(r.v)}\ ${u('m s-1')}$` }],
    },
    {
      label: '(e)',
      marks: 1,
      prompt: () => 'In a lighter wind the damper swings with half the amplitude. What happens to its total energy?',
      response: {
        kind: 'mcq',
        ordered: true,
        options: () => [{ text: 'It falls to a quarter.', correct: true }, { text: 'It halves.' }, { text: 'It stays the same.' }, { text: 'It doubles.' }],
      },
      solution: () => [{ text: 'With the same $m$ and $\\omega$, $E_\\mathrm{T} = \\tfrac{1}{2}m\\omega^2x_0^2$ is proportional to the square of the amplitude: half the amplitude means a quarter of the energy. The period stays the same.' }],
      markscheme: () => [{ note: 'A quarter (E ∝ x₀²).' }],
    },
  ],
});
