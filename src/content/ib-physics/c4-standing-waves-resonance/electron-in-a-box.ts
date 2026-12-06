import { defineQuestion } from '../../../engine/define';
import { fmtA, fmtW } from '../../../engine/numbers';
import { Q, tex, unitTex as u } from '../../../engine/units';
import type { GraphSpec } from '../../../engine/types';
import { IB } from '../constants';

interface P {
  L: number;
  n: number;
}

const axes = (p: P): GraphSpec => ({
  x: { label: 'x / nm', min: 0, max: p.L, major: p.L / 6, minor: p.L / 12 },
  y: { label: 'ψ (arbitrary units)', min: -1.5, max: 1.5, major: 0.5, minor: 0.25 },
});

/** ψ = sin(nπx/L) at every node and antinode. */
const points = (p: P): [number, number][] =>
  Array.from({ length: 2 * p.n + 1 }, (_, k) => [Math.round(((k * p.L) / (2 * p.n)) * 1e6) / 1e6, Math.round(Math.sin((k * Math.PI) / 2) * 1e6) / 1e6 || 0] as [number, number]);

const curve = (p: P): [number, number][] =>
  Array.from({ length: 121 }, (_, i) => {
    const x = (p.L * i) / 120;
    return [Number(x.toFixed(5)), Number(Math.sin((p.n * Math.PI * x) / p.L).toFixed(5)) || 0] as [number, number];
  });

export default defineQuestion({
  id: 'ibp-c4-electron-in-a-box',
  version: 1,
  title: 'Standing matter waves: an electron trapped in a box',
  courses: ['ib-physics-hl'],
  level: 'HL',
  topic: 'ibp.C.4',
  standards: ['ibp.C.4.1', 'ibp.C.4.3'],
  uses: ['ibp.E.2.3'],
  style: 'IB',
  paper: 'Paper 2 style',
  types: ['graph-drawing', 'calculation', 'multiple-choice'],
  difficulty: 3,

  params: {
    L: { choices: [0.6, 0.9, 1.2, 1.5, 1.8, 2.4], base: 0.6, dp: 1 },
    n: { choices: [2, 3], base: 2 },
  },

  compute: (p, c) => {
    const lam = (2 * p.L) / p.n; // nm
    const pm = IB.h / (c.carry(lam, 'lam', 3) * 1e-9);
    const E = c.carry(pm, 'pm', 3) ** 2 / (2 * IB.me) / IB.e; // eV
    return { lam, pm, E };
  },

  stem: ({ p, d }) =>
    `In a simple model of a nanowire, an electron is trapped in a one-dimensional “box” of length ${Q(d.L, 'nm')}. Its de Broglie wave forms a standing wave in the box. The walls are boundaries the electron cannot pass, so its wavefunction $\\psi$ is zero at both walls, like a string fixed at both ends. The electron is in the state with ${p.n} antinodes ($n = ${p.n}$).`,

  parts: [
    {
      label: '(a)',
      marks: 3,
      prompt: ({ p }) => `On the axes, draw the wavefunction $\\psi$ of the electron from $x = 0$ to $x = ${p.L}$ nm, taking its first maximum as $+1$. Plot $\\psi$ at every node and antinode (${2 * p.n + 1} points), including the walls.`,
      response: { kind: 'graph', axes: ({ p }) => axes(p), expected: ({ p }) => points(p), markBy: 'points', join: 'none' },
      solution: ({ p }) => [
        { text: `The boundary conditions make $\\psi = 0$ at $x = 0$ and $x = L$, so the box holds a whole number of half-wavelengths: $L = n\\lambda/2$. With $n = ${p.n}$ there are ${p.n} loops, with nodes at $x = ${points(p).filter(([, y]) => y === 0).map(([x]) => x).join(',\\ ')}$ nm; neighbouring loops have opposite signs.`, graph: { ...axes(p), series: [{ points: curve(p) }, { points: points(p), markersOnly: true }] } },
      ],
      markscheme: ({ p }) => [
        { mark: 'Nodes at both walls' },
        { mark: `${p.n} loops, with nodes equally spaced` },
        { mark: 'Neighbouring loops of opposite sign, peaks at ±1' },
        { note: 'Online: one mark for every point in the right place, scaled to 3 marks.' },
      ],
    },
    {
      label: '(b)',
      marks: 1,
      prompt: () => 'State the de Broglie wavelength of the electron, in nm.',
      response: { kind: 'numeric', answer: 'lam', symbol: '\\lambda', unit: 'nm', positive: true },
      solution: ({ p, d, r }) => [{ math: tex`\lambda = \frac{2L}{n} = \frac{2 \times ${d.L}}{${p.n}} = ${fmtA(r.lam)}\ ${u('nm')}` }],
      markscheme: ({ r }) => [{ mark: tex`$\lambda = ${fmtA(r.lam)}\ ${u('nm')}$` }],
    },
    {
      label: '(c)',
      marks: 1,
      prompt: () => 'Calculate the magnitude of the momentum of the electron.',
      response: { kind: 'numeric', answer: 'pm', symbol: 'p', unit: 'kg m s-1', positive: true },
      solution: ({ r }) => [{ math: tex`p = \frac{h}{\lambda} = \frac{6.63 \times 10^{-34}}{${fmtW(r.lam)} \times 10^{-9}} = ${fmtA(r.pm)}\ ${u('kg m s-1')}` }],
      markscheme: ({ r }) => [{ mark: tex`$p = ${fmtA(r.pm)}\ ${u('kg m s-1')}$` }, { note: 'Allow ECF from (b).' }],
    },
    {
      label: '(d)',
      marks: 2,
      prompt: () => 'Calculate the kinetic energy of the electron, in eV.',
      response: { kind: 'numeric', answer: 'E', symbol: 'E_\\mathrm{k}', unit: 'eV', positive: true },
      solution: ({ r }) => [
        { math: tex`E_\mathrm{k} = \frac{p^2}{2m_\mathrm{e}} = \frac{(${fmtW(r.pm)})^2}{2 \times 9.11 \times 10^{-31}} = ${fmtW(r.E * IB.e)}\ \mathrm{J}` },
        { math: tex`E_\mathrm{k} = \frac{${fmtW(r.E * IB.e)}}{1.60 \times 10^{-19}} = ${fmtA(r.E)}\ ${u('eV')}` },
      ],
      markscheme: ({ r }) => [{ mark: '$E_\\mathrm{k} = p^2/2m$' }, { mark: tex`$E_\mathrm{k} = ${fmtA(r.E)}\ ${u('eV')}$` }, { note: 'Allow ECF from (c).' }],
    },
    {
      label: '(e)',
      marks: 1,
      prompt: () => 'The probability of finding the electron near a point is proportional to $|\\psi|^2$ there. Where is the electron least likely to be found?',
      response: {
        kind: 'mcq',
        options: () => [
          { text: 'At the nodes of the wavefunction, where $|\\psi|^2 = 0$', correct: true },
          { text: 'At the antinodes, where $\\psi$ is largest' },
          { text: 'Wherever $\\psi$ is negative' },
          { text: 'It is equally likely to be found anywhere in the box' },
        ],
      },
      solution: () => [{ text: 'The probability density $|\\psi|^2$ is zero at the nodes and greatest at the antinodes, whether $\\psi$ is positive or negative there. Only certain wavelengths fit in the box, so only certain energies are allowed: the electron’s energy is quantised, just as a string fixed at both ends has only certain frequencies.' }],
      markscheme: () => [{ note: 'At the nodes.' }],
    },
  ],
});
