import { defineQuestion } from '../../../engine/define';
import { fmtA, fmtW } from '../../../engine/numbers';
import { Q, tex, unitTex as u } from '../../../engine/units';
import type { GraphSpec } from '../../../engine/types';

const V = 340;

/** Pipe and harmonic: open at both ends (harmonic n) or closed at x = 0 (odd harmonic n). */
const MODES: Record<string, { open: boolean; n: number; words: string }> = {
  open1: { open: true, n: 1, words: 'open at both ends, sounding its first harmonic (fundamental)' },
  open2: { open: true, n: 2, words: 'open at both ends, sounding its second harmonic' },
  open3: { open: true, n: 3, words: 'open at both ends, sounding its third harmonic' },
  closed1: { open: false, n: 1, words: 'closed at the end $x = 0$ and open at the other end, sounding its first harmonic (fundamental)' },
  closed3: { open: false, n: 3, words: 'closed at the end $x = 0$ and open at the other end, sounding its third harmonic' },
};

interface P {
  L: number;
  mode: string;
  A: number;
}

const lambda = (p: P) => (MODES[p.mode].open ? (2 * p.L) / MODES[p.mode].n : (4 * p.L) / MODES[p.mode].n);

/** Amplitude of the air's oscillation at every node and antinode, from x = 0 to x = L. */
const points = (p: P): [number, number][] => {
  const q = lambda(p) / 4; // node to antinode
  const count = Math.round(p.L / q);
  return Array.from({ length: count + 1 }, (_, i) => {
    const x = Math.round(i * q * 1e6) / 1e6;
    const antinode = MODES[p.mode].open ? i % 2 === 0 : i % 2 === 1;
    return [x, antinode ? p.A : 0] as [number, number];
  });
};

const axes = (p: P): GraphSpec => ({
  x: { label: 'x / m', min: 0, max: p.L, major: p.L / 4, minor: p.L / 12 },
  y: { label: 'amplitude / mm', min: 0, max: 4, major: 1, minor: 0.5 },
});

/** The smooth amplitude envelope, for the worked solution. */
const envelope = (p: P): [number, number][] =>
  Array.from({ length: 121 }, (_, i) => {
    const x = (p.L * i) / 120;
    const k = (2 * Math.PI) / lambda(p);
    const a = MODES[p.mode].open ? Math.abs(Math.cos(k * x)) : Math.abs(Math.sin(k * x));
    return [Number(x.toFixed(5)), Number((p.A * a).toFixed(5))] as [number, number];
  });

export default defineQuestion({
  id: 'ibp-c4-pipe-pattern',
  version: 1,
  title: 'Boundary conditions in pipes: drawing a standing wave',
  courses: ['ib-physics-sl'],
  topic: 'ibp.C.4',
  standards: ['ibp.C.4.3', 'ibp.C.4.1'],
  style: 'IB',
  paper: 'Paper 2 style',
  types: ['graph-drawing', 'calculation', 'multiple-choice'],
  difficulty: 2,

  params: {
    L: { choices: [0.6, 1.2], base: 1.2, dp: 1 },
    mode: { choices: Object.keys(MODES), base: 'closed3' },
    A: { choices: [2, 3], base: 3 },
  },

  compute: (p, c) => {
    const lam = lambda(p);
    const f = V / c.carry(lam, 'lam', 3);
    return { lam, f };
  },

  stem: ({ p, d }) =>
    `A pipe of length ${Q(d.L, 'm')} is ${MODES[p.mode].words}. In the standing wave, the air oscillates along the pipe with an amplitude of ${Q(d.A, 'mm')} at the antinodes. The speed of sound is ${Q(V, 'm s-1')}.`,

  parts: [
    {
      label: '(a)',
      marks: 3,
      prompt: ({ p }) =>
        `On the axes, show how the amplitude of oscillation of the air varies along the pipe. Plot a point at every displacement node and every displacement antinode from $x = 0$ to $x = ${p.L}$ m (${points(p).length} points), including both ends.`,
      response: { kind: 'graph', axes: ({ p }) => axes(p), expected: ({ p }) => points(p), markBy: 'points', join: 'none' },
      solution: ({ p }) => {
        const pts = points(p);
        const nodes = pts.filter(([, a]) => a === 0).map(([x]) => x);
        const antinodes = pts.filter(([, a]) => a > 0).map(([x]) => x);
        return [
          {
            text: MODES[p.mode].open
              ? 'Air moves freely at an open end, so both ends are displacement antinodes.'
              : 'Air cannot move at the closed end, so $x = 0$ is a displacement node; the open end is an antinode.',
          },
          {
            text: `Nodes and antinodes alternate, a quarter of a wavelength apart. Here: nodes at $x = ${nodes.join(',\\ ')}$ m and antinodes at $x = ${antinodes.join(',\\ ')}$ m.`,
            graph: { ...axes(p), series: [{ points: envelope(p) }, { points: pts, markersOnly: true }] },
          },
        ];
      },
      markscheme: ({ p }) => [
        { mark: MODES[p.mode].open ? 'Antinodes at both ends' : 'Node at the closed end, antinode at the open end' },
        { mark: `Correct number of nodes and antinodes for harmonic ${MODES[p.mode].n}` },
        { mark: 'Nodes and antinodes equally spaced, alternating' },
        { note: 'Online: one mark for every point in the right place, scaled to 3 marks.' },
      ],
    },
    {
      label: '(b)',
      marks: 1,
      prompt: () => 'Calculate the wavelength of the sound.',
      response: { kind: 'numeric', answer: 'lam', symbol: '\\lambda', unit: 'm', positive: true },
      solution: ({ p, d, r }) => [
        {
          text: MODES[p.mode].open
            ? `The pipe holds ${MODES[p.mode].n} half-wavelength${MODES[p.mode].n > 1 ? 's' : ''}:`
            : `The pipe holds ${MODES[p.mode].n} quarter-wavelength${MODES[p.mode].n > 1 ? 's' : ''}:`,
          math: MODES[p.mode].open ? tex`\lambda = \frac{2L}{${MODES[p.mode].n}} = \frac{2 \times ${d.L}}{${MODES[p.mode].n}} = ${fmtA(r.lam)}\ ${u('m')}` : tex`\lambda = \frac{4L}{${MODES[p.mode].n}} = \frac{4 \times ${d.L}}{${MODES[p.mode].n}} = ${fmtA(r.lam)}\ ${u('m')}`,
        },
      ],
      markscheme: ({ r }) => [{ mark: tex`$\lambda = ${fmtA(r.lam)}\ ${u('m')}$` }],
    },
    {
      label: '(c)',
      marks: 1,
      prompt: () => 'Calculate the frequency of the sound.',
      response: { kind: 'numeric', answer: 'f', symbol: 'f', unit: 'Hz', positive: true },
      solution: ({ r }) => [{ math: tex`f = \frac{v}{\lambda} = \frac{${V}}{${fmtW(r.lam)}} = ${fmtA(r.f)}\ ${u('Hz')}` }],
      markscheme: ({ r }) => [{ mark: tex`$f = ${fmtA(r.f)}\ ${u('Hz')}$` }, { note: 'Allow ECF from (b).' }],
    },
    {
      label: '(d)',
      marks: 1,
      prompt: () => 'Which row describes the air at a closed end and at an open end of a pipe?',
      response: {
        kind: 'mcq',
        columns: ['Closed end', 'Open end'],
        options: () => [
          { cells: ['displacement node', 'displacement antinode'], correct: true },
          { cells: ['displacement antinode', 'displacement node'] },
          { cells: ['displacement node', 'displacement node'] },
          { cells: ['displacement antinode', 'displacement antinode'] },
        ],
      },
      solution: () => [{ text: 'The closed end stops the air moving along the pipe, so the displacement there is always zero. At an open end the air is free to move, so it oscillates with the greatest amplitude (in practice the antinode is slightly beyond the end: the end correction).' }],
      markscheme: () => [{ note: 'Closed: node; open: antinode.' }],
    },
  ],
});
