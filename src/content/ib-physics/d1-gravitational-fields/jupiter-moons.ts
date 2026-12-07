import { defineQuestion } from '../../../engine/define';
import { fmtA, fmtW } from '../../../engine/numbers';
import { Q, tex, unitTex as u } from '../../../engine/units';
import { IB } from '../constants';

/** Four of Jupiter's moons: orbital radius (m) and period (days), as the question gives them. */
const MOONS: Record<string, { name: string; r: number; rTex: string; T: number }> = {
  io: { name: 'Io', r: 4.22e8, rTex: '4.22 \\times 10^{8}', T: 1.77 },
  europa: { name: 'Europa', r: 6.71e8, rTex: '6.71 \\times 10^{8}', T: 3.55 },
  ganymede: { name: 'Ganymede', r: 1.07e9, rTex: '1.07 \\times 10^{9}', T: 7.15 },
  callisto: { name: 'Callisto', r: 1.88e9, rTex: '1.88 \\times 10^{9}', T: 16.7 },
};
/** Equatorial radius of Jupiter, m. */
const R_JUPITER = 7.15e7;
const DAY = 86400;

export default defineQuestion({
  id: 'ibp-d1-jupiter-moons',
  version: 1,
  title: 'Jupiter’s moons: the mass of Jupiter and Kepler’s third law',
  courses: ['ib-physics-sl'],
  topic: 'ibp.D.1',
  standards: ['ibp.D.1.5', 'ibp.D.1.1', 'ibp.D.1.3'],
  style: 'IB',
  paper: 'Paper 2 style',
  types: ['calculation'],
  difficulty: 2,

  params: {
    a: { choices: Object.keys(MOONS), base: 'io' },
    b: { choices: Object.keys(MOONS), base: 'callisto' },
  },
  constraint: (p) => p.a !== p.b,

  compute: (p, c) => {
    const A = MOONS[p.a];
    const B = MOONS[p.b];
    const Ts = A.T * DAY;
    const M = (4 * Math.PI ** 2 * A.r ** 3) / (IB.G * Ts ** 2);
    const Mc = c.carry(M, 'M');
    // Kepler's third law as a ratio: no need for the mass of Jupiter ...
    const TB = A.T * (B.r / A.r) ** 1.5;
    // ... or from the mass found in (a).
    const TB__mass = (2 * Math.PI * Math.sqrt(B.r ** 3 / (IB.G * Mc))) / DAY;
    const g = (IB.G * Mc) / R_JUPITER ** 2;
    const v = (2 * Math.PI * A.r) / Ts;
    return { Ts, M, TB, TB__mass, g, v };
  },

  stem: ({ p }) => {
    const A = MOONS[p.a];
    const B = MOONS[p.b];
    return `${A.name}, one of the moons of Jupiter, moves in a circular orbit of radius $${A.rTex}$ m with a period of ${Q(A.T, 'days')}. Another moon, ${B.name}, moves in a circular orbit of radius $${B.rTex}$ m. The radius of Jupiter is $7.15 \\times 10^{7}$ m.`;
  },

  parts: [
    {
      label: '(a)',
      marks: 3,
      prompt: () => 'Calculate the mass of Jupiter.',
      response: { kind: 'numeric', answer: 'M', symbol: 'M', unit: 'kg', positive: true },
      solution: ({ p, r }) => {
        const A = MOONS[p.a];
        return [
          { text: 'Gravity provides the centripetal force on the moon:', math: tex`\frac{GMm}{r^2} = \frac{4\pi^2 mr}{T^2} \;\Rightarrow\; M = \frac{4\pi^2 r^3}{GT^2}` },
          { math: tex`T = ${A.T} \times 86400 = ${fmtW(r.Ts)}\ ${u('s')}` },
          { math: tex`M = \frac{4\pi^2 \times (${A.rTex})^3}{6.67 \times 10^{-11} \times (${fmtW(r.Ts)})^2} = ${fmtA(r.M)}\ ${u('kg')}` },
        ];
      },
      markscheme: ({ r }) => [{ mark: 'Gravitational force = centripetal force' }, { mark: 'Period in seconds' }, { mark: tex`$M = ${fmtA(r.M)}\ ${u('kg')}$` }],
    },
    {
      label: '(b)',
      marks: 2,
      prompt: ({ p }) => `Use Kepler’s third law to calculate the orbital period of ${MOONS[p.b].name}, in days.`,
      response: { kind: 'numeric', answer: 'TB', symbol: 'T', unit: 'days', positive: true },
      solution: ({ p, r }) => {
        const A = MOONS[p.a];
        const B = MOONS[p.b];
        return [
          {
            text: 'Both moons orbit the same planet, so $T^2 \\propto r^3$ and $\\dfrac{T_2}{T_1} = \\left(\\dfrac{r_2}{r_1}\\right)^{3/2}$:',
            math: tex`T = ${A.T} \times \left(\frac{${B.rTex}}{${A.rTex}}\right)^{3/2} = ${fmtA(r.TB)}\ ${u('days')}`,
          },
          { text: `The same period comes from the mass of Jupiter found in (a): $T = 2\\pi\\sqrt{r^3/GM} = ${fmtA(r.TB__mass)}$ days.` },
          {
            text:
              B.r > A.r
                ? `${B.name} is further from Jupiter, so its period is longer.`
                : `${B.name} is closer to Jupiter, so its period is shorter.`,
          },
        ];
      },
      markscheme: ({ r }) => [
        { mark: '$T^2 \\propto r^3$ (or $T = 2\\pi\\sqrt{r^3/GM}$)' },
        { mark: tex`$T = ${fmtA(r.TB)}$ days` },
        { note: 'Allow ECF from (a) when the period is worked out from the mass of Jupiter.' },
      ],
    },
    {
      label: '(c)',
      marks: 2,
      prompt: () => 'Calculate the gravitational field strength at the surface of Jupiter.',
      response: { kind: 'numeric', answer: 'g', symbol: 'g', unit: 'N kg-1', positive: true },
      solution: ({ r }) => [
        { math: tex`g = \frac{GM}{R^2} = \frac{6.67 \times 10^{-11} \times ${fmtW(r.M)}}{(7.15 \times 10^{7})^2} = ${fmtA(r.g)}\ ${u('N kg-1')}` },
        { text: 'This is about two and a half times the field strength at the surface of the Earth.' },
      ],
      markscheme: ({ r }) => [{ mark: '$g = GM/R^2$' }, { mark: tex`$g = ${fmtA(r.g)}\ ${u('N kg-1')}$` }, { note: 'Allow ECF from (a).' }],
    },
    {
      label: '(d)',
      marks: 1,
      prompt: ({ p }) => `Calculate the orbital speed of ${MOONS[p.a].name}.`,
      response: { kind: 'numeric', answer: 'v', symbol: 'v', unit: 'm s-1', positive: true },
      solution: ({ p, r }) => [{ math: tex`v = \frac{2\pi r}{T} = \frac{2\pi \times ${MOONS[p.a].rTex}}{${fmtW(r.Ts)}} = ${fmtA(r.v)}\ ${u('m s-1')}` }],
      markscheme: ({ r }) => [{ mark: tex`$v = ${fmtA(r.v)}\ ${u('m s-1')}$` }],
    },
  ],
});
