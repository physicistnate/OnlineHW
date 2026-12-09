import { defineQuestion } from '../../../engine/define';
import { fmtA, fmtW } from '../../../engine/numbers';
import { Q, tex, unitTex as u } from '../../../engine/units';
import { IB } from '../constants';

/** Field strength at which air becomes conducting, N C⁻¹ (as the question gives it). */
const E_MAX = 3.0e6;

export default defineQuestion({
  id: 'ibp-d2-sphere-breakdown',
  version: 1,
  title: 'The field around a charged metal sphere, and the most charge it can hold',
  courses: ['ib-physics-sl'],
  topic: 'ibp.D.2',
  standards: ['ibp.D.2.4', 'ibp.D.2.1'],
  style: 'IB',
  paper: 'Paper 2 style',
  types: ['calculation'],
  difficulty: 2,

  params: {
    Q: { choices: [20, 30, 40, 50, 60, 80], base: 40 },
    R: { choices: [5, 8, 10, 12, 15, 20], base: 10 },
    x: { choices: [5, 10, 15, 20, 30], base: 10 },
  },

  compute: (p, c) => {
    const R = p.R / 100;
    const rP = R + p.x / 100;
    const E = (IB.k * p.Q * 1e-9) / R ** 2;
    const EP = (IB.k * p.Q * 1e-9) / rP ** 2;
    // The same field from (a), scaled by the inverse-square law.
    const EP__scaled = c.carry(E, 'E') * (R / rP) ** 2;
    const Qmax = ((E_MAX * R ** 2) / IB.k) * 1e6; // μC
    const N = (c.carry(Qmax, 'Qmax') * 1e-6) / IB.e;
    return { R, rP, E, EP, EP__scaled, Qmax, N };
  },

  stem: ({ d }) =>
    `A metal sphere of radius ${Q(d.R, 'cm')} on an insulating stand carries a charge of ${Q(`+${d.Q}`, 'nC')}. Outside the sphere, its electric field is the same as that of a point charge at its centre.`,

  parts: [
    {
      label: '(a)',
      marks: 2,
      prompt: () => 'Calculate the electric field strength at the surface of the sphere.',
      response: { kind: 'numeric', answer: 'E', symbol: 'E', unit: 'N C-1', positive: true },
      solution: ({ d, r }) => [{ math: tex`E = \frac{kQ}{R^2} = \frac{8.99 \times 10^{9} \times ${d.Q} \times 10^{-9}}{(${fmtW(r.R)})^2} = ${fmtA(r.E)}\ ${u('N C-1')}` }],
      markscheme: ({ r }) => [{ mark: '$E = kQ/r^2$ with $r$ the radius, in metres' }, { mark: tex`$E = ${fmtA(r.E)}\ ${u('N C-1')}$` }],
    },
    {
      label: '(b)',
      marks: 2,
      prompt: ({ d }) => `Calculate the electric field strength at a point ${Q(d.x, 'cm')} from the surface of the sphere.`,
      response: { kind: 'numeric', answer: 'EP', symbol: 'E', unit: 'N C-1', positive: true },
      solution: ({ d, r }) => [
        { text: 'The distance is measured from the centre:', math: tex`r = ${fmtW(r.R)} + ${fmtW(Number(d.x) / 100)} = ${fmtW(r.rP)}\ ${u('m')}` },
        { math: tex`E = \frac{kQ}{r^2} = \frac{8.99 \times 10^{9} \times ${d.Q} \times 10^{-9}}{(${fmtW(r.rP)})^2} = ${fmtA(r.EP)}\ ${u('N C-1')}` },
      ],
      markscheme: ({ r }) => [
        { mark: 'Distance from the centre $=$ radius $+$ distance from the surface' },
        { mark: tex`$E = ${fmtA(r.EP)}\ ${u('N C-1')}$` },
        { note: 'Allow ECF from (a) when the field is scaled by $(R/r)^2$.' },
      ],
    },
    {
      label: '(c)',
      marks: 2,
      prompt: () => 'Air next to the sphere becomes conducting, and the sphere discharges, when the electric field strength at its surface is greater than $3.0 \\times 10^{6}$ N C⁻¹. Calculate the greatest charge that the sphere can hold.',
      response: { kind: 'numeric', answer: 'Qmax', symbol: 'Q_{\\max}', unit: 'μC', positive: true },
      solution: ({ r }) => [
        { math: tex`Q_{\max} = \frac{E_{\max}R^2}{k} = \frac{3.0 \times 10^{6} \times (${fmtW(r.R)})^2}{8.99 \times 10^{9}} = ${fmtW(r.Qmax * 1e-6)}\ ${u('C')} = ${fmtA(r.Qmax)}\ ${u('μC')}` },
        { text: 'The greatest charge is proportional to $R^2$: a larger sphere can hold more charge before the air breaks down.' },
      ],
      markscheme: ({ r }) => [{ mark: '$E_{\\max} = kQ/R^2$ rearranged for $Q$' }, { mark: tex`$Q = ${fmtA(r.Qmax)}\ ${u('μC')}$` }],
    },
    {
      label: '(d)',
      marks: 1,
      prompt: () => 'The sphere was charged by removing electrons from it. Calculate the number of electrons that must be removed to give it the charge in (c).',
      response: { kind: 'numeric', answer: 'N', symbol: 'N', unit: '', positive: true },
      solution: ({ r }) => [
        { math: tex`N = \frac{Q}{e} = \frac{${fmtW(r.Qmax * 1e-6)}}{1.60 \times 10^{-19}} = ${fmtA(r.N)}` },
        { text: 'Charge is quantized: it is always a whole number of electron charges, although steps this small are far too small to notice here.' },
      ],
      markscheme: ({ r }) => [{ mark: tex`$N = ${fmtA(r.N)}$` }, { note: 'Allow ECF from (c).' }],
    },
  ],
});
