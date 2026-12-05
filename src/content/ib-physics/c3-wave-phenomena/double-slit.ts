import { defineQuestion } from '../../../engine/define';
import { fmtA, fmtW } from '../../../engine/numbers';
import { Q, tex, unitTex as u } from '../../../engine/units';

const LASERS: Record<string, { name: string; nm: number }> = {
  red: { name: 'a red laser', nm: 650 },
  green: { name: 'a green laser', nm: 532 },
  violet: { name: 'a violet laser', nm: 405 },
};

interface P {
  laser: string;
  d: number;
  D: number;
  X: number;
  n: number;
}

/** The unknown wavelength (nm) found from X, the width of 5 fringe spacings in mm. */
const unknown = (p: P) => ((p.X / 5) * 1e-3 * (p.d * 1e-3)) / p.D / 1e-9;

export default defineQuestion({
  id: 'ibp-c3-double-slit',
  version: 1,
  title: 'Young’s double-slit experiment with a laser',
  courses: ['ib-physics-sl'],
  topic: 'ibp.C.3',
  standards: ['ibp.C.3.6', 'ibp.C.3.5'],
  style: 'IB',
  paper: 'Paper 2 style',
  types: ['calculation', 'multiple-choice'],
  difficulty: 2,

  params: {
    laser: { choices: Object.keys(LASERS), base: 'red' },
    d: { choices: [0.2, 0.25, 0.4, 0.5], base: 0.25, dp: 2 },
    D: { choices: [1.5, 2, 2.5], base: 2, dp: 1 },
    X: { choices: [6, 8, 10, 12, 15, 20], base: 20 },
    n: { choices: [1, 2, 3], base: 2 },
  },
  // The second light source must be visible light.
  constraint: (p) => unknown(p) >= 400 && unknown(p) <= 700,

  compute: (p) => {
    const lam = LASERS[p.laser].nm;
    const s = ((lam * 1e-9 * p.D) / (p.d * 1e-3)) * 1000; // mm
    const path = (p.n - 0.5) * lam; // nm
    const lam2 = unknown(p);
    return { s, path, lam2 };
  },

  stem: ({ p, d }) =>
    `Light from ${LASERS[p.laser].name} of wavelength ${Q(LASERS[p.laser].nm, 'nm')} passes through two narrow slits ${Q(d.d, 'mm')} apart. An interference pattern of bright and dark fringes forms on a screen ${Q(d.D, 'm')} from the slits.`,

  parts: [
    {
      label: '(a)',
      marks: 2,
      prompt: () => 'Calculate the separation of the bright fringes on the screen, in mm.',
      response: { kind: 'numeric', answer: 's', symbol: 's', unit: 'mm', positive: true },
      solution: ({ p, d, r }) => [{ math: tex`s = \frac{\lambda D}{d} = \frac{${LASERS[p.laser].nm} \times 10^{-9} \times ${d.D}}{${d.d} \times 10^{-3}} = ${fmtW(r.s / 1000)}\ \mathrm{m} = ${fmtA(r.s)}\ ${u('mm')}` }],
      markscheme: ({ r }) => [{ mark: 'Units converted to metres' }, { mark: tex`$s = ${fmtA(r.s)}\ ${u('mm')}$` }],
    },
    {
      label: '(b)',
      marks: 1,
      prompt: ({ p }) => `Calculate the path difference between the two waves at the ${['first', 'second', 'third'][p.n - 1]} dark fringe from the centre of the pattern, in nm.`,
      response: { kind: 'numeric', answer: 'path', symbol: '\\Delta', unit: 'nm', positive: true },
      solution: ({ p, r }) => [
        { text: `At a dark fringe the waves arrive in antiphase: the path difference is a whole number of wavelengths plus half a wavelength. The ${['first', 'second', 'third'][p.n - 1]} dark fringe has $(n + \\tfrac{1}{2})\\lambda$ with $n = ${p.n - 1}$:`, math: tex`\Delta = ${p.n - 0.5} \times ${LASERS[p.laser].nm} = ${fmtA(r.path)}\ ${u('nm')}` },
      ],
      markscheme: ({ r }) => [{ mark: tex`$\Delta = ${fmtA(r.path)}\ ${u('nm')}$` }],
    },
    {
      label: '(c)',
      marks: 1,
      prompt: () => 'Which change, on its own, would increase the separation of the bright fringes?',
      response: {
        kind: 'mcq',
        options: () => [
          { text: 'Moving the screen further from the slits', correct: true },
          { text: 'Using slits that are further apart' },
          { text: 'Using light of a shorter wavelength' },
          { text: 'Using a brighter laser of the same wavelength' },
        ],
      },
      solution: () => [{ text: 'From $s = \\lambda D/d$, the separation increases with $D$ and $\\lambda$ and decreases with $d$. The brightness of the laser changes the intensity of the fringes, not where they are.' }],
      markscheme: () => [{ note: 'Increase D.' }],
    },
    {
      label: '(d)',
      marks: 2,
      prompt: ({ d }) => `The laser is replaced by a different light source, with the same slits and screen. The distance across 5 fringe separations is now ${Q(d.X, 'mm')}. Calculate the wavelength of the light, in nm.`,
      response: { kind: 'numeric', answer: 'lam2', symbol: '\\lambda', unit: 'nm', positive: true },
      solution: ({ d, r }) => [
        { text: 'Measuring across several fringes reduces the uncertainty in $s$.', math: tex`s = \frac{${d.X}}{5} = ${Number(d.X) / 5}\ \mathrm{mm}` },
        { math: tex`\lambda = \frac{sd}{D} = \frac{${Number(d.X) / 5} \times 10^{-3} \times ${d.d} \times 10^{-3}}{${d.D}} = ${fmtW(r.lam2 * 1e-9)}\ \mathrm{m} = ${fmtA(r.lam2)}\ ${u('nm')}` },
      ],
      markscheme: ({ r }) => [{ mark: '$s$ = distance ÷ 5' }, { mark: tex`$\lambda = ${fmtA(r.lam2)}\ ${u('nm')}$` }],
    },
  ],
});
