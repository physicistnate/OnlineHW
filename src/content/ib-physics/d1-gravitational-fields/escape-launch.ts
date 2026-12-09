import { defineQuestion } from '../../../engine/define';
import { fmtA, fmtW } from '../../../engine/numbers';
import { Q, tex, unitTex as u } from '../../../engine/units';
import { IB } from '../constants';

/** Airless bodies: mass (kg) and mean radius (m), as the question gives them. */
const BODIES: Record<string, { name: string; M: number; Mtex: string; R: number; Rtex: string }> = {
  moon: { name: 'the Moon', M: 7.35e22, Mtex: '7.35 \\times 10^{22}', R: 1.74e6, Rtex: '1.74 \\times 10^{6}' },
  mercury: { name: 'Mercury', M: 3.3e23, Mtex: '3.30 \\times 10^{23}', R: 2.44e6, Rtex: '2.44 \\times 10^{6}' },
  europa: { name: 'Europa', M: 4.8e22, Mtex: '4.80 \\times 10^{22}', R: 1.56e6, Rtex: '1.56 \\times 10^{6}' },
  ceres: { name: 'Ceres', M: 9.39e20, Mtex: '9.39 \\times 10^{20}', R: 4.7e5, Rtex: '4.70 \\times 10^{5}' },
};
/** How the stem describes each body. */
const INTRO: Record<string, string> = {
  moon: 'the Moon',
  mercury: 'the planet Mercury',
  europa: 'Europa, one of the moons of Jupiter',
  ceres: 'Ceres, the largest body in the asteroid belt',
};
const HEIGHT: Record<number, string> = { 1: 'equal to the radius of', 2: 'equal to twice the radius of', 3: 'equal to three times the radius of' };
/** How many times too much energy mgh gives, for 2, 3 and 4 radii from the centre. */
const TIMES: Record<number, string> = { 2: 'twice', 3: 'three times', 4: 'four times' };

export default defineQuestion({
  id: 'ibp-d1-escape-launch',
  version: 1,
  title: 'Launching a probe from an airless world: potential, escape speed and launch speed',
  courses: ['ib-physics-hl'],
  level: 'HL',
  topic: 'ibp.D.1',
  standards: ['ibp.D.1.6', 'ibp.D.1.9', 'ibp.D.1.8'],
  style: 'IB',
  paper: 'Paper 2 style',
  types: ['calculation'],
  difficulty: 2,

  params: {
    body: { choices: Object.keys(BODIES), base: 'moon' },
    k: { choices: [1, 2, 3], base: 1 },
    m: { min: 100, max: 500, step: 50, base: 200 },
  },

  compute: (p, c) => {
    const B = BODIES[p.body];
    const V = (-IB.G * B.M) / B.R;
    // The potential of an attracting body is negative. A positive value from (a) has no
    // escape speed (v = √(−2V)), so it is not carried; a negative value of the wrong size is.
    const Vc = c.carry(V, 'V', 3);
    c.assume(Vc < 0);
    const Vs = -Vc;
    const vEsc = Math.sqrt(2 * Vs);
    const n = p.k + 1; // the maximum height is n radii from the centre
    const dEp = p.m * Vs * (p.k / n);
    const dEpc = c.carry(dEp, 'dEp');
    c.assume(dEpc > 0);
    const v = Math.sqrt((2 * dEpc) / p.m);
    // The same speed from the change in potential, without the mass.
    const v__potential = Math.sqrt(2 * Vs * (p.k / n));
    return { V, vEsc, Vh: V / n, dEp, v, v__potential, n };
  },

  stem: ({ d, p }) => {
    const B = BODIES[p.body];
    return `A probe of mass ${Q(d.m, 'kg')} is launched vertically upwards from the surface of ${INTRO[p.body]}, which has no atmosphere. The mass of ${B.name} is $${B.Mtex}$ kg and its radius is $${B.Rtex}$ m.`;
  },

  parts: [
    {
      label: '(a)',
      marks: 2,
      prompt: ({ p }) => `Calculate the gravitational potential at the surface of ${BODIES[p.body].name}.`,
      response: { kind: 'numeric', answer: 'V', symbol: 'V', unit: 'J kg-1' },
      solution: ({ p, r }) => {
        const B = BODIES[p.body];
        return [
          { math: tex`V = -\frac{GM}{R} = -\frac{6.67 \times 10^{-11} \times ${B.Mtex}}{${B.Rtex}} = ${fmtA(r.V)}\ ${u('J kg-1')}` },
          { text: 'The potential is negative because the zero of potential is at infinity, and work must be done on a mass to take it there.' },
        ];
      },
      markscheme: ({ r }) => [{ mark: '$V = -GM/R$' }, { mark: tex`$V = ${fmtA(r.V)}\ ${u('J kg-1')}$ (negative sign needed)` }],
    },
    {
      label: '(b)',
      marks: 2,
      prompt: ({ p }) => `Calculate the escape speed from the surface of ${BODIES[p.body].name}.`,
      response: { kind: 'numeric', answer: 'vEsc', symbol: 'v_{\\text{esc}}', unit: 'm s-1', positive: true },
      solution: ({ r }) => [
        {
          text: 'To escape, the probe must just reach infinity, where its potential energy is zero, so its total energy at launch must be at least zero:',
          math: tex`\tfrac{1}{2}mv^2 + mV = 0 \;\Rightarrow\; v_{\text{esc}} = \sqrt{-2V} = \sqrt{2 \times ${fmtW(-r.V)}} = ${fmtA(r.vEsc)}\ ${u('m s-1')}`,
        },
      ],
      markscheme: ({ r }) => [
        { mark: '$\\tfrac{1}{2}mv^2 = GMm/R$ (or $v = \\sqrt{-2V}$)' },
        { mark: tex`$v_{\text{esc}} = ${fmtA(r.vEsc)}\ ${u('m s-1')}$` },
        { note: 'Allow ECF from (a).' },
      ],
    },
    {
      label: '(c)',
      marks: 2,
      prompt: ({ p }) => `The probe rises to a maximum height above the surface ${HEIGHT[p.k]} ${BODIES[p.body].name}. Calculate the increase in the gravitational potential energy of the probe.`,
      response: { kind: 'numeric', answer: 'dEp', symbol: '\\Delta E_p', unit: 'J', positive: true },
      solution: ({ d, r }) => [
        {
          text: `At the top the probe is $${r.n}R$ from the centre, so the potential there is $V/${r.n}$:`,
          math: tex`V_{\text{top}} = \frac{${fmtW(r.V)}}{${r.n}} = ${fmtW(r.Vh)}\ ${u('J kg-1')}`,
        },
        { math: tex`\Delta E_p = m\Delta V = ${d.m} \times (${fmtW(r.Vh)} - (${fmtW(r.V)})) = ${fmtA(r.dEp)}\ ${u('J')}` },
        { text: `Using $mgh$ with the field strength at the surface would give ${TIMES[r.n]} this value: the field strength falls as the probe rises, so $mgh$ only works for heights much smaller than the radius.` },
      ],
      markscheme: ({ r }) => [
        { mark: tex`Potential at the top $= V/${r.n}$, and $\Delta E_p = m\Delta V$` },
        { mark: tex`$\Delta E_p = ${fmtA(r.dEp)}\ ${u('J')}$` },
        { note: 'Allow ECF from (a).' },
      ],
    },
    {
      label: '(d)',
      marks: 2,
      prompt: () => 'Calculate the speed with which the probe was launched.',
      response: { kind: 'numeric', answer: 'v', symbol: 'v', unit: 'm s-1', positive: true },
      solution: ({ d, r }) => [
        {
          text: 'All the kinetic energy at launch becomes gravitational potential energy at the top:',
          math: tex`\tfrac{1}{2}mv^2 = \Delta E_p \;\Rightarrow\; v = \sqrt{\frac{2 \times ${fmtW(r.dEp)}}{${d.m}}} = ${fmtA(r.v)}\ ${u('m s-1')}`,
        },
        { text: `This is less than the escape speed found in (b): the probe has negative total energy, so it stops and falls back.` },
      ],
      markscheme: ({ r }) => [
        { mark: '$\\tfrac{1}{2}mv^2 = \\Delta E_p$' },
        { mark: tex`$v = ${fmtA(r.v)}\ ${u('m s-1')}$` },
        { note: 'Allow ECF from (c), or from (a) when $v = \\sqrt{2\\Delta V}$.' },
      ],
    },
  ],
});
