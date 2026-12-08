import { defineQuestion } from '../../../engine/define';
import { fmtA, fmtW } from '../../../engine/numbers';
import { Q, tex, unitTex as u } from '../../../engine/units';
import { IB } from '../constants';

/** Mass of the Moon, kg. */
const M_MOON = 7.35e22;
const GME = IB.G * IB.ME;
const GMM = IB.G * M_MOON;
/** At the point where the fields cancel, x/(D − x) = √(M_E/M_M). */
const K = Math.sqrt(IB.ME / M_MOON);
/** Where the Moon is in its orbit for each distance (closest, average, furthest). */
const PLACE: Record<string, string> = { '3.63': 'at its closest to', '3.84': 'at its average distance from', '4.06': 'at its furthest from' };

export default defineQuestion({
  id: 'ibp-d1-earth-moon-potential',
  version: 1,
  title: 'Between the Earth and the Moon: the potential where the field is zero, and the energy to get there',
  courses: ['ib-physics-hl'],
  level: 'HL',
  topic: 'ibp.D.1',
  standards: ['ibp.D.1.6', 'ibp.D.1.8', 'ibp.D.1.3', 'ibp.D.1.9'],
  style: 'IB',
  paper: 'Paper 2 style',
  types: ['calculation'],
  difficulty: 3,

  params: {
    D: { choices: [3.63, 3.84, 4.06], base: 3.84, dp: 2 },
    m: { min: 200, max: 1000, step: 100, base: 500 },
  },

  compute: (p, c) => {
    const Dm = p.D * 1e8;
    const xN = (K * Dm) / (1 + K);
    const x = c.carry(xN, 'xN', 3);
    c.assume(x > 0 && x < Dm); // N lies between the Earth and the Moon
    const VN = (-GME / x - GMM / (Dm - x)) / 1e6; // MJ kg⁻¹
    const VS = -GME / IB.RE / 1e6;
    const dV = c.carry(VN, 'VN') - c.carry(VS, 'VS');
    c.assume(dV > 0); // the probe gains potential on the way out
    const W = p.m * dV * 1e6;
    const Wc = c.carry(W, 'W');
    c.assume(Wc > 0);
    const v = Math.sqrt((2 * Wc) / p.m);
    // The same speed straight from the potentials, without the mass.
    const v__potential = Math.sqrt(2 * dV * 1e6);
    const vEsc = Math.sqrt(-2 * VS * 1e6);
    return { Dm, xN, toMoon: Dm - xN, VN, VS, W, v, v__potential, vEsc };
  },

  stem: ({ d }) =>
    `A space probe of mass ${Q(d.m, 'kg')} is to be launched from the surface of the Earth towards the Moon. At the time of the launch the Moon is ${PLACE[d.D]} the Earth, and the distance between the centres of the Earth and the Moon is $${d.D} \\times 10^{8}$ m. Point N lies on the line between their centres, where the resultant gravitational field strength of the Earth and the Moon is zero. The mass of the Earth is $5.97 \\times 10^{24}$ kg, its radius is $6.37 \\times 10^{6}$ m and the mass of the Moon is $7.35 \\times 10^{22}$ kg. Ignore the motion of the Moon, the rotation of the Earth and air resistance.`,

  parts: [
    {
      label: '(a)',
      marks: 2,
      prompt: () => 'Calculate the distance of N from the centre of the Earth.',
      response: { kind: 'numeric', answer: 'xN', symbol: 'x', unit: 'm', positive: true },
      solution: ({ d, r }) => [
        {
          text: 'At N the two fields are equal in size and opposite in direction. With $x$ the distance from the centre of the Earth and $D$ the distance between the centres:',
          math: tex`\frac{GM_E}{x^2} = \frac{GM_M}{(D - x)^2} \;\Rightarrow\; \frac{x}{D - x} = \sqrt{\frac{M_E}{M_M}} = \sqrt{\frac{5.97 \times 10^{24}}{7.35 \times 10^{22}}} = ${fmtW(K)}`,
        },
        { math: tex`x = \frac{${fmtW(K)} \times ${d.D} \times 10^{8}}{1 + ${fmtW(K)}} = ${fmtA(r.xN)}\ ${u('m')}` },
        { text: 'N is about nine tenths of the way to the Moon, because the mass of the Moon is only about one eightieth of the mass of the Earth.' },
      ],
      markscheme: ({ r }) => [{ mark: '$GM_E/x^2 = GM_M/(D - x)^2$' }, { mark: tex`$x = ${fmtA(r.xN)}\ ${u('m')}$` }],
    },
    {
      label: '(b)',
      marks: 2,
      prompt: () => 'Calculate the gravitational potential at N, in MJ kg⁻¹.',
      response: { kind: 'numeric', answer: 'VN', symbol: 'V_N', unit: 'MJ kg-1' },
      solution: ({ r }) => [
        {
          text: 'Potential is a scalar, so the potentials due to the Earth and the Moon add. Both are negative.',
          math: tex`V_N = -\frac{GM_E}{x} - \frac{GM_M}{D - x}`,
        },
        {
          math: tex`V_N = -\frac{6.67 \times 10^{-11} \times 5.97 \times 10^{24}}{${fmtW(r.xN)}} - \frac{6.67 \times 10^{-11} \times 7.35 \times 10^{22}}{${fmtW(r.toMoon)}} = ${fmtW(r.VN * 1e6)}\ ${u('J kg-1')} = ${fmtA(r.VN)}\ ${u('MJ kg-1')}`,
        },
        { text: 'The field is zero at N but the potential is not. At each point on the line between the centres, the field is minus the gradient of the potential there, $g_x = -\\dfrac{dV}{dx}$. N is where the potential is at a maximum along the line, so the gradient there is zero.' },
      ],
      markscheme: ({ r }) => [
        { mark: 'Sum of the two potentials, each $-GM/r$' },
        { mark: tex`$V_N = ${fmtA(r.VN)}\ ${u('MJ kg-1')}$` },
        { note: 'Allow ECF from (a).' },
      ],
    },
    {
      label: '(c)',
      marks: 1,
      prompt: () => 'Calculate the gravitational potential at the surface of the Earth, in MJ kg⁻¹. The potential there due to the Moon is negligible.',
      response: { kind: 'numeric', answer: 'VS', symbol: 'V_S', unit: 'MJ kg-1' },
      solution: ({ r }) => [
        { math: tex`V_S = -\frac{GM_E}{R_E} = -\frac{6.67 \times 10^{-11} \times 5.97 \times 10^{24}}{6.37 \times 10^{6}} = ${fmtW(r.VS * 1e6)}\ ${u('J kg-1')} = ${fmtA(r.VS)}\ ${u('MJ kg-1')}` },
        { text: 'The Moon would add only about $-0.01$ MJ kg⁻¹ here.' },
      ],
      markscheme: ({ r }) => [{ mark: tex`$V_S = ${fmtA(r.VS)}\ ${u('MJ kg-1')}$` }],
    },
    {
      label: '(d)',
      marks: 2,
      prompt: () => 'Calculate the minimum energy needed to move the probe from the surface of the Earth to N.',
      response: { kind: 'numeric', answer: 'W', symbol: 'W', unit: 'J', positive: true },
      solution: ({ d, r }) => [
        {
          text: 'The work done against gravity is the mass times the increase in potential:',
          math: tex`W = m(V_N - V_S) = ${d.m} \times (${fmtW(r.VN)} - (${fmtW(r.VS)})) \times 10^{6} = ${fmtA(r.W)}\ ${u('J')}`,
        },
        { text: 'On the Earth’s side of N the resultant field points back towards the Earth, and beyond N it points towards the Moon. N is a point of unstable equilibrium, so this energy is a threshold. A probe launched with exactly this energy would approach N ever more slowly without passing it. With any more energy than this it passes N, and the Moon’s pull then carries it the rest of the way.' },
      ],
      markscheme: ({ r }) => [
        { mark: '$W = m\\Delta V$' },
        { mark: tex`$W = ${fmtA(r.W)}\ ${u('J')}$` },
        { note: 'Allow ECF from (b) and (c).' },
      ],
    },
    {
      label: '(e)',
      marks: 1,
      prompt: () => 'Calculate the threshold launch speed: the probe must leave the surface of the Earth faster than this to reach N.',
      response: { kind: 'numeric', answer: 'v', symbol: 'v', unit: 'm s-1', positive: true },
      solution: ({ d, r }) => [
        { math: tex`\tfrac{1}{2}mv^2 = W \;\Rightarrow\; v = \sqrt{\frac{2W}{m}} = \sqrt{\frac{2 \times ${fmtW(r.W)}}{${d.m}}} = ${fmtA(r.v)}\ ${u('m s-1')}` },
        { text: 'Like the energy in (d), this speed is a threshold. Launched at exactly this speed, the probe would approach N ever more slowly without reaching it. Launched any faster, it reaches N in a finite time, still moving, and passes it.' },
        {
          text: `This is only a little less than the escape speed from the surface of the Earth, $\\sqrt{2GM_E/R_E} = ${fmtA(r.vEsc / 1e3)}$ km s⁻¹: most of the work against gravity is done close to the Earth, where the field is strongest.`,
        },
      ],
      markscheme: ({ r }) => [{ mark: tex`$v = ${fmtA(r.v)}\ ${u('m s-1')}$` }, { note: 'Allow ECF from (d), or from (b) and (c) when $v = \\sqrt{2\\Delta V}$.' }],
    },
  ],
});
