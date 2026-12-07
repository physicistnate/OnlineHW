import { defineQuestion } from '../../../engine/define';
import { fmtA, fmtW } from '../../../engine/numbers';
import { Q, tex, unitTex as u } from '../../../engine/units';
import { IB } from '../constants';

/** Mass of the Moon (kg) and the distance between the centres of the Earth and the Moon (m). */
const M_MOON = 7.35e22;
const D = 3.84e8;

export default defineQuestion({
  id: 'ibp-d1-earth-moon-spacecraft',
  version: 1,
  title: 'A spacecraft between the Earth and the Moon: the resultant gravitational field',
  courses: ['ib-physics-sl'],
  topic: 'ibp.D.1',
  standards: ['ibp.D.1.3', 'ibp.D.1.2'],
  style: 'IB',
  paper: 'Paper 2 style',
  types: ['calculation'],
  difficulty: 2,

  params: {
    // Distance from the centre of the Earth, in units of 10⁸ m (the resultant is zero near 3.46).
    x: { choices: [1.5, 2.0, 2.5, 3.0, 3.2, 3.3, 3.6, 3.7], base: 3.0, dp: 1 },
    m: { min: 500, max: 3000, step: 500, base: 1500 },
  },

  compute: (p, c) => {
    const x = p.x * 1e8;
    const gE = (IB.G * IB.ME) / x ** 2;
    const gM = (IB.G * M_MOON) / (D - x) ** 2;
    // Towards the Earth is positive.
    const gRes = c.carry(gE, 'gE', 3) - c.carry(gM, 'gM', 3);
    const F = p.m * Math.abs(c.carry(gRes, 'gRes'));
    return { gE, gM, gRes, F, toMoon: D - x };
  },

  stem: ({ d }) =>
    `A spacecraft of mass ${Q(d.m, 'kg')} is on the straight line between the centres of the Earth and the Moon, $${d.x} \\times 10^{8}$ m from the centre of the Earth. The distance between the centres of the Earth and the Moon is $3.84 \\times 10^{8}$ m. The mass of the Earth is $5.97 \\times 10^{24}$ kg and the mass of the Moon is $7.35 \\times 10^{22}$ kg. Ignore the fields of the Sun and the other planets.`,

  parts: [
    {
      label: '(a)',
      marks: 2,
      prompt: () => 'Calculate the gravitational field strength due to the Earth at the position of the spacecraft.',
      response: { kind: 'numeric', answer: 'gE', symbol: 'g_E', unit: 'N kg-1', positive: true },
      solution: ({ d, r }) => [
        { math: tex`g_E = \frac{GM_E}{r^2} = \frac{6.67 \times 10^{-11} \times 5.97 \times 10^{24}}{(${d.x} \times 10^{8})^2} = ${fmtA(r.gE)}\ ${u('N kg-1')}` },
      ],
      markscheme: ({ r }) => [{ mark: '$g = GM/r^2$ with $r$ from the centre of the Earth' }, { mark: tex`$g_E = ${fmtA(r.gE)}\ ${u('N kg-1')}$` }],
    },
    {
      label: '(b)',
      marks: 1,
      prompt: () => 'Calculate the gravitational field strength due to the Moon at the position of the spacecraft.',
      response: { kind: 'numeric', answer: 'gM', symbol: 'g_M', unit: 'N kg-1', positive: true },
      solution: ({ r }) => [
        { text: 'The distance from the centre of the Moon is $3.84 \\times 10^{8}$ m minus the distance from the centre of the Earth:', math: tex`d = ${fmtW(r.toMoon)}\ ${u('m')}` },
        { math: tex`g_M = \frac{GM_M}{d^2} = \frac{6.67 \times 10^{-11} \times 7.35 \times 10^{22}}{(${fmtW(r.toMoon)})^2} = ${fmtA(r.gM)}\ ${u('N kg-1')}` },
      ],
      markscheme: ({ r }) => [{ mark: tex`$g_M = ${fmtA(r.gM)}\ ${u('N kg-1')}$` }],
    },
    {
      label: '(c)',
      marks: 2,
      prompt: () => 'Calculate the resultant gravitational field strength at the position of the spacecraft. Take the direction towards the Earth as positive.',
      response: { kind: 'numeric', answer: 'gRes', symbol: 'g', unit: 'N kg-1' },
      solution: ({ r }) => [
        {
          text: 'The two fields point in opposite directions along the line: the Earth’s towards the Earth and the Moon’s towards the Moon. Field strengths are vectors, so subtract.',
          math: tex`g = g_E - g_M = ${fmtW(r.gE)} - ${fmtW(r.gM)} = ${fmtA(r.gRes)}\ ${u('N kg-1')}`,
        },
        {
          text:
            r.gRes > 0
              ? 'The resultant is positive: it points towards the Earth, because the spacecraft is still in the region where the Earth’s field is the stronger.'
              : 'The resultant is negative: it points towards the Moon. The spacecraft has passed the point where the two fields cancel, close to the Moon because the Moon’s mass is much smaller.',
        },
      ],
      markscheme: ({ r }) => [{ mark: 'Fields subtracted (opposite directions)' }, { mark: tex`$g = ${fmtA(r.gRes)}\ ${u('N kg-1')}$, with the correct sign` }, { note: 'Allow ECF from (a) and (b).' }],
    },
    {
      label: '(d)',
      marks: 1,
      prompt: () => 'Calculate the magnitude of the resultant gravitational force on the spacecraft.',
      response: { kind: 'numeric', answer: 'F', symbol: 'F', unit: 'N', positive: true },
      solution: ({ d, r }) => [{ math: tex`F = mg = ${d.m} \times ${fmtW(Math.abs(r.gRes))} = ${fmtA(r.F)}\ ${u('N')}` }],
      markscheme: ({ r }) => [{ mark: tex`$F = ${fmtA(r.F)}\ ${u('N')}$` }, { note: 'Allow ECF from (c).' }],
    },
  ],
});
