import { defineQuestion } from '../../../engine/define';
import { fmtA, fmtW } from '../../../engine/numbers';
import { Q, tex, unitTex as u } from '../../../engine/units';
import { IB } from '../constants';

/** Mass (kg) and radius (m) of each world, as the question gives them. */
const WORLDS: Record<string, { name: string; M: number; Mtex: string; R: number; Rtex: string }> = {
  moon: { name: 'the Moon', M: 7.35e22, Mtex: '7.35 \\times 10^{22}', R: 1.74e6, Rtex: '1.74 \\times 10^{6}' },
  mars: { name: 'Mars', M: 6.42e23, Mtex: '6.42 \\times 10^{23}', R: 3.39e6, Rtex: '3.39 \\times 10^{6}' },
  mercury: { name: 'Mercury', M: 3.3e23, Mtex: '3.30 \\times 10^{23}', R: 2.44e6, Rtex: '2.44 \\times 10^{6}' },
  titan: { name: 'Titan, the largest moon of Saturn,', M: 1.35e23, Mtex: '1.35 \\times 10^{23}', R: 2.57e6, Rtex: '2.57 \\times 10^{6}' },
};
const short = (key: string) => WORLDS[key].name.replace(', the largest moon of Saturn,', '');
const HEIGHT_WORDS: Record<number, string> = { 1: 'equal to its radius', 2: 'equal to twice its radius', 3: 'equal to three times its radius' };

export default defineQuestion({
  id: 'ibp-d1-surface-gravity',
  version: 1,
  title: 'Gravity on the Moon, Mars, Mercury and Titan',
  courses: ['ib-physics-sl'],
  topic: 'ibp.D.1',
  standards: ['ibp.D.1.3', 'ibp.D.1.2'],
  uses: ['ibp.A.1.4'],
  style: 'IB',
  paper: 'Paper 2 style',
  types: ['calculation'],
  difficulty: 2,

  params: {
    world: { choices: Object.keys(WORLDS), base: 'mars' },
    m: { min: 200, max: 1000, step: 100, base: 900 },
    v: { min: 4, max: 9, step: 1, base: 6 },
    k: { choices: [1, 2, 3], base: 1 },
  },

  compute: (p, c) => {
    const W = WORLDS[p.world];
    const g = (IB.G * W.M) / W.R ** 2;
    const gc = c.carry(g, 'g');
    const weight = p.m * gc;
    // Thrown straight up: v² = u² − 2gh with v = 0 at the top.
    const h = p.v ** 2 / (2 * gc);
    // At a height kR the distance from the centre is (k + 1)R.
    const gHigh = gc / (p.k + 1) ** 2;
    return { g, weight, h, gHigh, sq: (p.k + 1) ** 2 };
  },

  stem: ({ p }) => {
    const W = WORLDS[p.world];
    return `The mass of ${W.name} is $${W.Mtex}$ kg and its radius is $${W.Rtex}$ m. Ignore any effect of an atmosphere.`;
  },

  parts: [
    {
      label: '(a)',
      marks: 2,
      prompt: ({ p }) => `Calculate the gravitational field strength at the surface of ${short(p.world)}.`,
      response: { kind: 'numeric', answer: 'g', symbol: 'g', unit: 'N kg-1', positive: true },
      solution: ({ p, r }) => {
        const W = WORLDS[p.world];
        return [
          {
            text: 'A spherical body attracts as if all its mass were at its centre, so at the surface $r = R$:',
            math: tex`g = \frac{GM}{R^2} = \frac{6.67 \times 10^{-11} \times ${W.Mtex}}{(${W.Rtex})^2} = ${fmtA(r.g)}\ ${u('N kg-1')}`,
          },
        ];
      },
      markscheme: ({ r }) => [{ mark: '$g = GM/R^2$' }, { mark: tex`$g = ${fmtA(r.g)}\ ${u('N kg-1')}$` }],
    },
    {
      label: '(b)',
      marks: 1,
      prompt: ({ d, p }) => `Calculate the weight of a rover of mass ${Q(d.m, 'kg')} on the surface of ${short(p.world)}.`,
      response: { kind: 'numeric', answer: 'weight', symbol: 'W', unit: 'N', positive: true },
      solution: ({ d, r }) => [{ math: tex`W = mg = ${d.m} \times ${fmtW(r.g)} = ${fmtA(r.weight)}\ ${u('N')}` }],
      markscheme: ({ r }) => [{ mark: tex`$W = ${fmtA(r.weight)}\ ${u('N')}$` }, { note: 'Allow ECF from (a).' }],
    },
    {
      label: '(c)',
      marks: 2,
      prompt: ({ d }) => `An astronaut throws a small rock vertically upwards at ${Q(d.v, 'm s-1')}. Calculate the greatest height the rock reaches above the point of release.`,
      response: { kind: 'numeric', answer: 'h', symbol: 'h', unit: 'm', positive: true },
      solution: ({ d, r }) => [
        {
          text: 'The acceleration is $g$ downwards, so $v^2 = u^2 - 2gh$, with $v = 0$ at the highest point:',
          math: tex`h = \frac{u^2}{2g} = \frac{${d.v}^2}{2 \times ${fmtW(r.g)}} = ${fmtA(r.h)}\ ${u('m')}`,
        },
      ],
      markscheme: ({ r }) => [{ mark: '$v^2 = u^2 - 2gh$ with $v = 0$' }, { mark: tex`$h = ${fmtA(r.h)}\ ${u('m')}$` }, { note: 'Allow ECF from (a).' }],
    },
    {
      label: '(d)',
      marks: 2,
      prompt: ({ d, p }) => `An orbiting spacecraft is at a height above the surface of ${short(p.world)} ${HEIGHT_WORDS[Number(d.k)]}. Calculate the gravitational field strength at the spacecraft.`,
      response: { kind: 'numeric', answer: 'gHigh', symbol: 'g', unit: 'N kg-1', positive: true },
      solution: ({ d, r }) => [
        {
          text: `The distance from the centre is now $${Number(d.k) + 1}R$. The field strength is proportional to $1/r^2$, so it is divided by $${Number(d.k) + 1}^2 = ${r.sq}$:`,
          math: tex`g = \frac{${fmtW(r.g)}}{${r.sq}} = ${fmtA(r.gHigh)}\ ${u('N kg-1')}`,
        },
      ],
      markscheme: ({ d, r }) => [
        { mark: tex`Distance from the centre $= ${Number(d.k) + 1}R$, so $g \propto 1/r^2$ gives a factor of $\tfrac{1}{${r.sq}}$` },
        { mark: tex`$g = ${fmtA(r.gHigh)}\ ${u('N kg-1')}$` },
        { note: 'Allow ECF from (a).' },
      ],
    },
  ],
});
