import { defineQuestion } from '../../../engine/define';
import { fmtA, fmtW } from '../../../engine/numbers';
import { Q, tex, unitTex as u } from '../../../engine/units';
import { IB } from '../constants';

export default defineQuestion({
  id: 'ibp-d3-electron-gun',
  version: 1,
  title: 'Electrons accelerated across the gap of an electron gun',
  courses: ['ib-physics-sl'],
  topic: 'ibp.D.3',
  standards: ['ibp.D.3.1'],
  uses: ['ibp.D.2.5', 'ibp.A.1.4'],
  style: 'IB',
  paper: 'Paper 2 style',
  types: ['calculation'],
  difficulty: 2,

  params: {
    V: { choices: [500, 800, 1000, 1200, 1500, 2000, 2500, 3000], base: 1500 },
    d: { choices: [1.0, 1.5, 2.0, 2.5, 3.0], base: 2.0, dp: 1 },
  },

  compute: (p, c) => {
    const Ek = IB.e * p.V;
    const v = Math.sqrt((2 * c.carry(Ek, 'Ek')) / IB.me);
    const E = p.V / (p.d / 100);
    const a = (IB.e * c.carry(E, 'E')) / IB.me;
    const vc = c.carry(v, 'v');
    const ac = c.carry(a, 'a');
    c.assume(vc > 0 && ac > 0);
    const t = vc / ac;
    // The same time from the mean speed, v/2, over the gap ...
    const t__mean = (2 * (p.d / 100)) / vc;
    // ... or from s = ½at².
    const t__accel = Math.sqrt((2 * (p.d / 100)) / ac);
    return { Ek, v, E, a, t, t__mean, t__accel };
  },

  stem: ({ d }) =>
    `In an electron gun, electrons leave a hot cathode with negligible speed and are accelerated towards an anode ${Q(d.d, 'cm')} away. The potential difference between the cathode and the anode is ${Q(d.V, 'V')}, and the electric field between them is uniform.`,

  parts: [
    {
      label: '(a)',
      marks: 1,
      prompt: () => 'Calculate the kinetic energy, in J, of an electron when it reaches the anode.',
      response: { kind: 'numeric', answer: 'Ek', symbol: 'E_k', unit: 'J', positive: true },
      solution: ({ d, r }) => [
        { text: 'The work done on the electron by the field is $eV$:', math: tex`E_k = eV = 1.60 \times 10^{-19} \times ${d.V} = ${fmtA(r.Ek)}\ ${u('J')}` },
      ],
      markscheme: ({ r }) => [{ mark: tex`$E_k = ${fmtA(r.Ek)}\ ${u('J')}$` }],
    },
    {
      label: '(b)',
      marks: 2,
      prompt: () => 'Calculate the speed of an electron when it reaches the anode.',
      response: { kind: 'numeric', answer: 'v', symbol: 'v', unit: 'm s-1', positive: true },
      solution: ({ r }) => [{ math: tex`\tfrac{1}{2}m_ev^2 = E_k \;\Rightarrow\; v = \sqrt{\frac{2 \times ${fmtW(r.Ek)}}{9.11 \times 10^{-31}}} = ${fmtA(r.v)}\ ${u('m s-1')}` }],
      markscheme: ({ r }) => [{ mark: '$\\tfrac{1}{2}m_ev^2 = eV$' }, { mark: tex`$v = ${fmtA(r.v)}\ ${u('m s-1')}$` }, { note: 'Allow ECF from (a).' }],
    },
    {
      label: '(c)',
      marks: 1,
      prompt: () => 'Calculate the electric field strength between the cathode and the anode.',
      response: { kind: 'numeric', answer: 'E', symbol: 'E', unit: 'V m-1', positive: true },
      solution: ({ d, r }) => [{ math: tex`E = \frac{V}{d} = \frac{${d.V}}{${fmtW(Number(d.d) / 100)}} = ${fmtA(r.E)}\ ${u('V m-1')}` }],
      markscheme: ({ r }) => [{ mark: tex`$E = ${fmtA(r.E)}\ ${u('V m-1')}$` }],
    },
    {
      label: '(d)',
      marks: 2,
      prompt: () => 'Calculate the acceleration of an electron between the cathode and the anode.',
      response: { kind: 'numeric', answer: 'a', symbol: 'a', unit: 'm s-2', positive: true },
      solution: ({ r }) => [
        { text: 'The electric force $eE$ is the only force that matters: the weight of an electron is far smaller.', math: tex`a = \frac{eE}{m_e} = \frac{1.60 \times 10^{-19} \times ${fmtW(r.E)}}{9.11 \times 10^{-31}} = ${fmtA(r.a)}\ ${u('m s-2')}` },
      ],
      markscheme: ({ r }) => [{ mark: '$a = eE/m_e$' }, { mark: tex`$a = ${fmtA(r.a)}\ ${u('m s-2')}$` }, { note: 'Allow ECF from (c).' }],
    },
    {
      label: '(e)',
      marks: 2,
      prompt: () => 'Calculate the time an electron takes to travel from the cathode to the anode.',
      response: { kind: 'numeric', answer: 't', symbol: 't', unit: 's', positive: true },
      solution: ({ r }) => [
        { text: 'The acceleration is uniform, so the speed rises steadily from zero to $v$:', math: tex`t = \frac{v}{a} = \frac{${fmtW(r.v)}}{${fmtW(r.a)}} = ${fmtA(r.t)}\ ${u('s')}` },
        { text: `The same time comes from the mean speed, $t = \\dfrac{d}{v/2}$, or from $d = \\tfrac{1}{2}at^2$.` },
      ],
      markscheme: ({ r }) => [{ mark: '$t = v/a$, or $d = \\tfrac{1}{2}vt$, or $d = \\tfrac{1}{2}at^2$' }, { mark: tex`$t = ${fmtA(r.t)}\ ${u('s')}$` }, { note: 'Allow ECF from (b) or (d).' }],
    },
  ],
});
