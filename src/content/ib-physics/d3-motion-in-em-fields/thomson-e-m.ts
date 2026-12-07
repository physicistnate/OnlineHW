import { defineQuestion } from '../../../engine/define';
import { fmtA, fmtW, roundSig } from '../../../engine/numbers';
import { Q, tex, unitTex as u } from '../../../engine/units';
import { IB } from '../constants';

/** The plate voltage that lets electrons accelerated through Va pass undeflected (3 s.f., as the question gives it). */
const plateVoltage = (Va: number, BmT: number, dcm: number) => roundSig(Math.sqrt((2 * IB.e * Va) / IB.me) * BmT * 1e-3 * dcm * 1e-2, 3);

export default defineQuestion({
  id: 'ibp-d3-thomson-e-m',
  version: 1,
  title: 'Measuring e/m for electrons with crossed electric and magnetic fields',
  courses: ['ib-physics-sl'],
  topic: 'ibp.D.3',
  standards: ['ibp.D.3.3', 'ibp.D.3.1', 'ibp.D.3.2'],
  uses: ['ibp.D.2.5'],
  style: 'IB',
  paper: 'Paper 2 style',
  types: ['calculation'],
  difficulty: 3,

  params: {
    Va: { choices: [1500, 2000, 2500, 3000], base: 2000 },
    B: { choices: [0.4, 0.5, 0.6, 0.8], base: 0.5, dp: 1 },
    d: { choices: [3, 4, 5], base: 4 },
  },

  compute: (p, c) => {
    const Vp = plateVoltage(p.Va, p.B, p.d);
    const E = Vp / (p.d / 100);
    const v = c.carry(E, 'E') / (p.B * 1e-3);
    const vc = c.carry(v, 'v');
    c.assume(vc > 0);
    const em = vc ** 2 / (2 * p.Va);
    const r = (IB.me * vc) / (IB.e * p.B * 1e-3);
    return { Vp, E, v, em, r };
  },

  stem: ({ d, r }) =>
    `In an experiment like J. J. Thomson’s, electrons are accelerated from rest through a potential difference of ${Q(d.Va, 'V')}. The beam then passes between two parallel plates ${Q(d.d, 'cm')} apart, with a potential difference of ${Q(r.Vp, 'V')} between them. A uniform magnetic field of ${Q(d.B, 'mT')}, perpendicular to both the electric field and the beam, is adjusted until the beam passes between the plates without being deflected.`,

  parts: [
    {
      label: '(a)',
      marks: 1,
      prompt: () => 'Calculate the electric field strength between the plates.',
      response: { kind: 'numeric', answer: 'E', symbol: 'E', unit: 'V m-1', positive: true },
      solution: ({ d, r }) => [{ math: tex`E = \frac{V}{d} = \frac{${r.Vp}}{${fmtW(Number(d.d) / 100)}} = ${fmtA(r.E)}\ ${u('V m-1')}` }],
      markscheme: ({ r }) => [{ mark: tex`$E = ${fmtA(r.E)}\ ${u('V m-1')}$` }],
    },
    {
      label: '(b)',
      marks: 2,
      prompt: () => 'Calculate the speed of the electrons.',
      response: { kind: 'numeric', answer: 'v', symbol: 'v', unit: 'm s-1', positive: true },
      solution: ({ d, r }) => [
        { text: 'Undeflected, the electric and magnetic forces are equal and opposite:', math: tex`eE = evB \;\Rightarrow\; v = \frac{E}{B} = \frac{${fmtW(r.E)}}{${d.B} \times 10^{-3}} = ${fmtA(r.v)}\ ${u('m s-1')}` },
      ],
      markscheme: ({ r }) => [{ mark: '$eE = evB$' }, { mark: tex`$v = ${fmtA(r.v)}\ ${u('m s-1')}$` }, { note: 'Allow ECF from (a).' }],
    },
    {
      label: '(c)',
      marks: 2,
      prompt: () => 'Use the accelerating potential difference to calculate the charge-to-mass ratio $e/m_e$ of the electron.',
      response: { kind: 'numeric', answer: 'em', symbol: 'e/m_e', unit: 'C kg-1', positive: true },
      solution: ({ d, r }) => [
        { text: 'The work done by the accelerating field becomes kinetic energy:', math: tex`eV = \tfrac{1}{2}m_ev^2 \;\Rightarrow\; \frac{e}{m_e} = \frac{v^2}{2V} = \frac{(${fmtW(r.v)})^2}{2 \times ${d.Va}} = ${fmtA(r.em)}\ ${u('C kg-1')}` },
        { text: 'Thomson found that this ratio was the same whatever metal the cathode was made of: the same particle, the electron, comes from every material.' },
      ],
      markscheme: ({ r }) => [{ mark: '$eV = \\tfrac{1}{2}m_ev^2$' }, { mark: tex`$e/m_e = ${fmtA(r.em)}\ ${u('C kg-1')}$` }, { note: 'Allow ECF from (b).' }],
    },
    {
      label: '(d)',
      marks: 2,
      prompt: () => 'The electric field is switched off, and the magnetic field is left on. Use $e$ and $m_e$ from the data booklet to calculate the radius of the path of the electrons in the magnetic field.',
      response: { kind: 'numeric', answer: 'r', symbol: 'r', unit: 'm', positive: true },
      solution: ({ d, r }) => [
        { text: 'The magnetic force now provides the centripetal force: $evB = \\dfrac{m_ev^2}{r}$.', math: tex`r = \frac{m_ev}{eB} = \frac{9.11 \times 10^{-31} \times ${fmtW(r.v)}}{1.60 \times 10^{-19} \times ${d.B} \times 10^{-3}} = ${fmtA(r.r)}\ ${u('m')}` },
      ],
      markscheme: ({ r }) => [{ mark: '$evB = m_ev^2/r$' }, { mark: tex`$r = ${fmtA(r.r)}\ ${u('m')}$` }, { note: 'Allow ECF from (b).' }],
    },
  ],
});
