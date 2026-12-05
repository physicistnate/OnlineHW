import { defineQuestion } from '../../../engine/define';
import { fmtA, fmtW } from '../../../engine/numbers';
import { Q, tex, unitTex as u } from '../../../engine/units';

const DEG = Math.PI / 180;

const LASERS: Record<string, { name: string; nm: number }> = {
  green: { name: 'green', nm: 532 },
  red: { name: 'red', nm: 633 },
};

/** A 650 nm laser pointer reflected from a disc: first-order angle (degrees). */
const DISCS: Record<string, { name: string; angle: number }> = {
  cd: { name: 'a CD', angle: 24 },
  dvd: { name: 'a DVD', angle: 61 },
};

export default defineQuestion({
  id: 'ibp-c3-grating-disc',
  version: 2,
  title: 'Diffraction gratings: a spectrometer and the tracks on a disc',
  courses: ['ib-physics-hl'],
  level: 'HL',
  topic: 'ibp.C.3',
  standards: ['ibp.C.3.8'],
  style: 'IB',
  paper: 'Paper 2 style',
  types: ['calculation', 'multiple-choice'],
  difficulty: 3,

  params: {
    N: { choices: [300, 500, 600], base: 600 },
    laser: { choices: Object.keys(LASERS), base: 'red' },
    disc: { choices: Object.keys(DISCS), base: 'cd' },
  },

  compute: (p, c) => {
    const lam = LASERS[p.laser].nm / 1000; // μm
    const d = 1000 / p.N; // μm
    const dc = c.carry(d, 'd', 3);
    c.assume(2 * lam <= dc); // a second order exists only if 2λ ≤ d
    const th2 = Math.asin((2 * lam) / dc) / DEG;
    const ratio = dc / lam;
    const nmax = Math.floor(ratio);
    const track = 0.65 / Math.sin(DISCS[p.disc].angle * DEG); // μm
    return { d, th2, ratio, nmax, track };
  },

  stem: ({ p, d }) =>
    `A diffraction grating has ${d.N} lines per mm. Light from a ${LASERS[p.laser].name} laser of wavelength ${Q(LASERS[p.laser].nm, 'nm')} is incident normally on it.`,

  parts: [
    {
      label: '(a)',
      marks: 1,
      prompt: () => 'Calculate the separation of neighbouring lines of the grating, in μm.',
      response: { kind: 'numeric', answer: 'd', symbol: 'd', unit: 'μm', positive: true },
      solution: ({ d, r }) => [{ math: tex`d = \frac{1}{${d.N}}\ \mathrm{mm} = ${fmtA(r.d / 1000)}\ \mathrm{mm} = ${fmtA(r.d)}\ ${u('μm')}` }],
      markscheme: ({ r }) => [{ mark: tex`$d = ${fmtA(r.d)}\ ${u('μm')}$` }],
    },
    {
      label: '(b)',
      marks: 2,
      prompt: () => 'Calculate the angle between the second-order maximum and the straight-through direction.',
      response: { kind: 'numeric', answer: 'th2', symbol: '\\theta', unit: 'deg', positive: true },
      solution: ({ p, r }) => [{ math: tex`n\lambda = d\sin\theta \;\Rightarrow\; \sin\theta = \frac{2 \times ${LASERS[p.laser].nm / 1000}}{${fmtW(r.d)}} \;\Rightarrow\; \theta = ${fmtA(r.th2)}^{\circ}` }],
      markscheme: ({ r }) => [{ mark: '$n\\lambda = d\\sin\\theta$ with $n = 2$' }, { mark: tex`$\theta = ${fmtA(r.th2)}^{\circ}$` }, { note: 'Allow ECF from (a).' }],
    },
    {
      label: '(c)',
      marks: 2,
      prompt: () => 'Determine the highest order of maximum that can be observed.',
      response: { kind: 'numeric', answer: 'nmax', symbol: 'n', unit: '', positive: true, integer: true },
      solution: ({ p, r }) => [
        { text: 'The angle cannot exceed 90°, so $\\sin\\theta \\le 1$ and $n \\le d/\\lambda$:', math: tex`\frac{d}{\lambda} = \frac{${fmtW(r.d)}}{${LASERS[p.laser].nm / 1000}} = ${fmtW(r.ratio)}` },
        { text: `$n$ must be a whole number, so the highest order is $n = ${r.nmax}$.` },
      ],
      markscheme: ({ r }) => [{ mark: '$\\sin\\theta \\le 1$, so $n \\le d/\\lambda$' }, { mark: `$n = ${r.nmax}$` }],
    },
    {
      label: '(d)',
      marks: 2,
      prompt: ({ p }) =>
        `The closely spaced tracks on ${DISCS[p.disc].name} also act as a grating. Light from a laser pointer of wavelength ${Q(650, 'nm')} is shone along the normal to the surface of the disc. The first-order maximum of the light diffracted back from the tracks is at ${Q(DISCS[p.disc].angle, 'deg')} to the normal. Calculate the spacing of the tracks, in μm.`,
      response: { kind: 'numeric', answer: 'track', symbol: 'd', unit: 'μm', positive: true },
      solution: ({ p, r }) => [
        {
          text: 'With the light arriving along the normal, the grating equation is the same as for normal incidence on a transmission grating, with $\\theta$ measured from the normal:',
          math: tex`d = \frac{n\lambda}{\sin\theta} = \frac{1 \times 0.650}{\sin ${DISCS[p.disc].angle}^{\circ}} = ${fmtA(r.track)}\ ${u('μm')}`,
        },
      ],
      markscheme: ({ r }) => [{ mark: '$d = \\lambda/\\sin\\theta$' }, { mark: tex`$d = ${fmtA(r.track)}\ ${u('μm')}$` }],
    },
    {
      label: '(e)',
      marks: 1,
      prompt: () => 'Compared with a double slit of the same slit separation, how do the maxima produced by the grating differ?',
      response: {
        kind: 'mcq',
        options: () => [
          { text: 'They are at the same angles, but much narrower and brighter.', correct: true },
          { text: 'They are at larger angles and wider.' },
          { text: 'They are at the same angles and of the same width, but dimmer.' },
          { text: 'They are closer together and wider.' },
        ],
      },
      solution: () => [{ text: 'The maxima are where neighbouring slits give a path difference $n\\lambda$, which depends only on $d$, so the angles are the same. With many slits, the waves cancel almost completely as soon as the angle moves slightly away from a maximum, so the maxima are very sharp; and more slits let through more light, so they are brighter. That is why gratings are used to measure wavelengths precisely.' }],
      markscheme: () => [{ note: 'Same positions; sharper and brighter.' }],
    },
  ],
});
