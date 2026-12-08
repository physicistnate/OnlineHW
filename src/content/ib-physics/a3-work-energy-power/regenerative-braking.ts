import { defineQuestion } from '../../../engine/define';
import { fmtA, fmtW } from '../../../engine/numbers';
import { Q, tex, unitTex as u } from '../../../engine/units';

export default defineQuestion({
  id: 'ibp-a3-regenerative-braking',
  version: 1,
  title: 'Regenerative braking in an electric car',
  courses: ['ib-physics-sl'],
  topic: 'ibp.A.3',
  standards: ['ibp.A.3.6', 'ibp.A.3.3', 'ibp.A.3.5', 'ibp.A.3.1'],
  style: 'IB',
  paper: 'Paper 2 style',
  types: ['calculation'],
  difficulty: 2,

  params: {
    m: { min: 1200, max: 2200, step: 50, base: 1600 },
    v1: { min: 60, max: 110, step: 5, base: 90 },
    v2: { min: 20, max: 50, step: 5, base: 30 },
    t: { min: 3, max: 10, step: 0.5, base: 6, dp: 1 },
    eff: { min: 0.5, max: 0.75, step: 0.01, base: 0.65, dp: 2 },
    eta: { min: 0.8, max: 0.95, step: 0.01, base: 0.9, dp: 2 },
  },
  // A clear drop in speed.
  constraint: (p) => p.v1 - p.v2 >= 30,

  compute: (p, c) => {
    const u1 = c.carry(p.v1 / 3.6, undefined, 4);
    const u2 = c.carry(p.v2 / 3.6, undefined, 4);
    const dEk = 0.5 * p.m * (u1 ** 2 - u2 ** 2);
    const Es = p.eff * c.carry(dEk, 'dEk');
    const P = c.carry(Es, 'Es') / p.t;
    const vNew = Math.sqrt(u2 ** 2 + (2 * p.eta * c.carry(Es, 'Es')) / p.m);
    return { u1, u2, dEk, Es, P, vNew, vNewKmh: vNew * 3.6 };
  },

  stem: ({ d }) =>
    `An electric car of mass ${Q(d.m, 'kg')} is travelling at ${Q(d.v1, 'km h-1')} along a level road. The driver brakes, and the car slows to ${Q(d.v2, 'km h-1')} in ${Q(d.t, 's')}. The car uses regenerative braking: its motor acts as a generator and charges the battery. A fraction ${d.eff} of the kinetic energy lost by the car is stored in the battery.`,

  parts: [
    {
      label: '(a)',
      marks: 2,
      prompt: () => 'Calculate the kinetic energy lost by the car.',
      response: { kind: 'numeric', answer: 'dEk', symbol: '|\\Delta E_k|', unit: 'J', positive: true },
      solution: ({ d, r }) => [
        {
          text: 'Convert the speeds to metres per second: divide by $3.6$, because $1\\ \\mathrm{km\\,h^{-1}} = \\tfrac{1000}{3600}\\ \\mathrm{m\\,s^{-1}}$.',
          math: tex`v_1 = \frac{${d.v1}}{3.6} = ${fmtW(r.u1)}\ ${u('m s-1')}, \qquad v_2 = \frac{${d.v2}}{3.6} = ${fmtW(r.u2)}\ ${u('m s-1')}`,
        },
        {
          math: tex`|\Delta E_k| = \tfrac{1}{2}m\left(v_1^2 - v_2^2\right) = \tfrac{1}{2} \times ${d.m} \times \left(${fmtW(r.u1)}^2 - ${fmtW(r.u2)}^2\right) = ${fmtA(r.dEk)}\ ${u('J')}`,
        },
      ],
      markscheme: ({ r }) => [{ mark: 'Speeds converted to m s⁻¹' }, { mark: tex`$|\Delta E_k| = ${fmtA(r.dEk)}\ ${u('J')}$` }],
    },
    {
      label: '(b)',
      marks: 1,
      prompt: () => 'Calculate the energy stored in the battery.',
      response: { kind: 'numeric', answer: 'Es', symbol: 'E', unit: 'J', positive: true },
      solution: ({ d, r }) => [{ math: tex`E = ${d.eff} \times ${fmtW(r.dEk)} = ${fmtA(r.Es)}\ ${u('J')}` }],
      markscheme: ({ r }) => [{ mark: tex`$E = ${fmtA(r.Es)}\ ${u('J')}$` }, { note: 'Allow ECF from (a).' }],
    },
    {
      label: '(c)',
      marks: 1,
      prompt: () => 'Calculate the average power with which energy is stored in the battery during the braking.',
      response: { kind: 'numeric', answer: 'P', symbol: 'P', unit: 'W', positive: true },
      solution: ({ d, r }) => [{ math: tex`P = \frac{E}{t} = \frac{${fmtW(r.Es)}}{${d.t}} = ${fmtA(r.P)}\ ${u('W')}` }],
      markscheme: ({ r }) => [{ mark: tex`$P = ${fmtA(r.P)}\ ${u('W')}$` }, { note: 'Allow ECF from (b).' }],
    },
    {
      label: '(d)',
      marks: 2,
      prompt: ({ d }) =>
        `Later, the car is travelling at ${Q(d.v2, 'km h-1')} again, and the stored energy is used to accelerate it. The battery and motor transfer this energy to kinetic energy of the car with an efficiency of ${d.eta}. Ignore resistive forces. Calculate the speed that the car reaches using only this stored energy.`,
      response: { kind: 'numeric', answer: 'vNew', symbol: 'v', unit: 'm s-1', positive: true },
      solution: ({ d, r }) => [
        {
          text: 'The useful energy output adds to the kinetic energy the car already has.',
          math: tex`\tfrac{1}{2}mv^2 = \tfrac{1}{2}mv_2^2 + \eta E \quad\Rightarrow\quad v = \sqrt{v_2^2 + \frac{2\eta E}{m}}`,
        },
        {
          math: tex`v = \sqrt{${fmtW(r.u2)}^2 + \frac{2 \times ${d.eta} \times ${fmtW(r.Es)}}{${d.m}}} = ${fmtA(r.vNew)}\ ${u('m s-1')}`,
        },
        {
          text: `This is ${Q(fmtA(r.vNewKmh), 'km h-1')}, well below the ${Q(d.v1, 'km h-1')} the car started at: energy is dissipated both when the battery is charged and when it is discharged.`,
        },
      ],
      markscheme: ({ r }) => [{ mark: '$\\tfrac{1}{2}mv^2 = \\tfrac{1}{2}mv_2^2 + \\eta E$' }, { mark: tex`$v = ${fmtA(r.vNew)}\ ${u('m s-1')}$` }, { note: 'Allow ECF from (b).' }],
    },
  ],
});
