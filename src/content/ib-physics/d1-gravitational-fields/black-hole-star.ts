import { defineQuestion } from '../../../engine/define';
import { fmtA, fmtW } from '../../../engine/numbers';
import { Q, tex, unitTex as u } from '../../../engine/units';
import { IB } from '../constants';

const YEAR = 3.16e7;

/** Mass of the black hole (kg) that the given orbit implies. */
const mass = (r: number, v: number) => ((v * 1e3) ** 2 * r * IB.AU) / IB.G;

export default defineQuestion({
  id: 'ibp-d1-black-hole-star',
  version: 1,
  title: 'Weighing the black hole at the centre of the Milky Way',
  courses: ['ib-physics-sl'],
  topic: 'ibp.D.1',
  standards: ['ibp.D.1.5', 'ibp.D.1.2', 'ibp.D.1.3'],
  style: 'IB',
  paper: 'Paper 2 style',
  types: ['calculation'],
  difficulty: 2,

  params: {
    r: { choices: [600, 800, 1000, 1200, 1500, 2000], base: 1000 },
    v: { min: 1200, max: 2600, step: 100, base: 1900 },
  },
  // Close to the measured mass of the black hole, about four million times the mass of the Sun.
  constraint: (p) => {
    const ratio = mass(p.r, p.v) / IB.Msun;
    return ratio >= 3.5e6 && ratio <= 4.6e6;
  },

  compute: (p, c) => {
    const r = p.r * IB.AU;
    const v = p.v * 1e3;
    const M = (v ** 2 * r) / IB.G;
    const Mc = c.carry(M, 'M');
    const ratio = Mc / IB.Msun;
    const T = (2 * Math.PI * r) / v / YEAR;
    const g = v ** 2 / r;
    // Or from the mass in (a): g = GM/r².
    const g__mass = (IB.G * Mc) / r ** 2;
    return { rm: r, vm: v, M, ratio, T, Ts: (2 * Math.PI * r) / v, g, g__mass };
  },

  stem: ({ d }) =>
    `Astronomers have followed stars that orbit the black hole at the centre of the Milky Way. One star moves in an orbit of radius ${Q(d.r, 'AU')} at a speed of ${Q(d.v, 'km s-1')}. Treat the orbit as a circle, and the mass of the star as negligible compared with the mass of the black hole. ($1\\ \\mathrm{AU} = 1.50 \\times 10^{11}$ m, $1\\ \\mathrm{year} = 3.16 \\times 10^{7}$ s, mass of the Sun $= 1.99 \\times 10^{30}$ kg.)`,

  parts: [
    {
      label: '(a)',
      marks: 2,
      prompt: () => 'Calculate the mass of the black hole.',
      response: { kind: 'numeric', answer: 'M', symbol: 'M', unit: 'kg', positive: true },
      solution: ({ d, r }) => [
        {
          text: 'The gravitational force of the black hole provides the centripetal force on the star:',
          math: tex`\frac{GMm}{r^2} = \frac{mv^2}{r} \;\Rightarrow\; M = \frac{v^2 r}{G}`,
        },
        { math: tex`M = \frac{(${d.v} \times 10^{3})^2 \times ${d.r} \times 1.50 \times 10^{11}}{6.67 \times 10^{-11}} = ${fmtA(r.M)}\ ${u('kg')}` },
      ],
      markscheme: ({ r }) => [{ mark: '$GMm/r^2 = mv^2/r$, with $r$ and $v$ in SI units' }, { mark: tex`$M = ${fmtA(r.M)}\ ${u('kg')}$` }],
    },
    {
      label: '(b)',
      marks: 1,
      prompt: () => 'Calculate the mass of the black hole as a multiple of the mass of the Sun.',
      response: { kind: 'numeric', answer: 'ratio', symbol: 'M/M_{\\odot}', positive: true },
      solution: ({ r }) => [
        { math: tex`\frac{M}{M_{\odot}} = \frac{${fmtW(r.M)}}{1.99 \times 10^{30}} = ${fmtA(r.ratio)}` },
        { text: 'This is the mass enclosed by the orbit of the star. The orbit alone does not show what form that mass takes, but the result agrees with the mass of the black hole at the centre of the Milky Way, about four million solar masses, which has been identified by other observations.' },
      ],
      markscheme: ({ r }) => [{ mark: tex`$${fmtA(r.ratio)}$ solar masses` }, { note: 'Allow ECF from (a).' }],
    },
    {
      label: '(c)',
      marks: 2,
      prompt: () => 'Calculate the orbital period of the star, in years.',
      response: { kind: 'numeric', answer: 'T', symbol: 'T', unit: 'years', positive: true },
      solution: ({ d, r }) => [
        { math: tex`T = \frac{2\pi r}{v} = \frac{2\pi \times ${d.r} \times 1.50 \times 10^{11}}{${d.v} \times 10^{3}} = ${fmtW(r.Ts)}\ ${u('s')}` },
        { math: tex`T = \frac{${fmtW(r.Ts)}}{3.16 \times 10^{7}} = ${fmtA(r.T)}\ ${u('years')}` },
      ],
      markscheme: ({ r }) => [{ mark: '$T = 2\\pi r/v$' }, { mark: tex`$T = ${fmtA(r.T)}$ years` }],
    },
    {
      label: '(d)',
      marks: 1,
      prompt: () => 'Calculate the gravitational field strength of the black hole at the orbit of the star.',
      response: { kind: 'numeric', answer: 'g', symbol: 'g', unit: 'N kg-1', positive: true },
      solution: ({ d, r }) => [
        {
          text: 'The field strength is the force per unit mass, which here is the centripetal acceleration of the star:',
          math: tex`g = \frac{v^2}{r} = \frac{(${d.v} \times 10^{3})^2}{${d.r} \times 1.50 \times 10^{11}} = ${fmtA(r.g)}\ ${u('N kg-1')}`,
        },
        { text: `The same value comes from $g = GM/r^2$ with the mass from (a): $${fmtA(r.g__mass)}\\ \\mathrm{N\\,kg^{-1}}$.` },
      ],
      markscheme: ({ r }) => [{ mark: tex`$g = ${fmtA(r.g)}\ ${u('N kg-1')}$` }, { note: 'Allow ECF from (a) when $g = GM/r^2$ is used.' }],
    },
  ],
});
