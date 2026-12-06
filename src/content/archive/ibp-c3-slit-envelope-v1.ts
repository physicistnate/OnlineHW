/**
 * Archived revision 1 of ibp-c3-slit-envelope, as published before review 11. Assignments made
 * with this revision keep showing it. Do not edit.
 */
import { defineQuestion } from '../../engine/define';
import { fmtA, fmtW } from '../../engine/numbers';
import { Q, tex, unitTex as u } from '../../engine/units';
import type { GraphSpec } from '../../engine/types';

interface P {
  lam: number;
  D: number;
  s: number;
  k: number;
}

/** Double-slit fringes (separation s) inside a single-slit envelope whose first zeros are at ±ks. */
const intensity = (p: P, y: number) => {
  const a = (Math.PI * y) / (p.k * p.s);
  const envelope = Math.abs(a) < 1e-12 ? 1 : (Math.sin(a) / a) ** 2;
  return Math.cos((Math.PI * y) / p.s) ** 2 * envelope;
};

const figure = (p: P): GraphSpec => {
  const span = (p.k + 1) * p.s;
  const n = 40 * 2 * (p.k + 1); // 40 samples per fringe
  return {
    x: { label: 'y / mm', min: -span, max: span, major: p.s, minor: p.s / 2 },
    y: { label: 'relative intensity', min: 0, max: 1, major: 0.2, minor: 0.1 },
    series: [{ points: Array.from({ length: n + 1 }, (_, i) => {
      const y = -span + (2 * span * i) / n;
      return [Number(y.toFixed(4)), Number(intensity(p, y).toFixed(4))] as [number, number];
    }) }],
  };
};

export default defineQuestion({
  id: 'ibp-c3-slit-envelope',
  version: 1,
  title: 'A double-slit pattern inside a single-slit envelope',
  courses: ['ib-physics-hl'],
  level: 'HL',
  topic: 'ibp.C.3',
  standards: ['ibp.C.3.7', 'ibp.C.3.6'],
  style: 'IB',
  paper: 'Paper 2 style',
  types: ['graph-reading', 'calculation', 'multiple-choice'],
  difficulty: 3,

  params: {
    lam: { choices: [450, 532, 633], base: 633 },
    D: { choices: [1.5, 2, 2.5], base: 2, dp: 1 },
    s: { choices: [2, 3, 4], base: 3 },
    k: { choices: [3, 4, 5], base: 4 },
  },

  compute: (p, c) => {
    const y1 = p.k * p.s;
    const d = ((p.lam * 1e-9 * p.D) / (c.carry(p.s, 's', 3) * 1e-3)) * 1000; // mm
    const b = ((p.lam * 1e-9 * p.D) / (c.carry(y1, 'y1', 3) * 1e-3)) * 1000; // mm
    const bright = 2 * p.k - 1;
    return { s: p.s, d, y1, b, bright };
  },

  stem: ({ d }) =>
    `Laser light of wavelength ${Q(d.lam, 'nm')} passes through two identical narrow slits and falls on a screen ${Q(d.D, 'm')} away. The graph shows how the intensity of the light on the screen varies with the distance $y$ from the centre of the pattern.`,
  figure: ({ p }) => figure(p),

  parts: [
    {
      label: '(a)',
      marks: 1,
      prompt: () => 'State the separation of the bright fringes, in mm.',
      response: { kind: 'numeric', answer: 's', symbol: 's', unit: 'mm', positive: true },
      solution: ({ d }) => [{ text: `Neighbouring bright fringes are ${d.s} mm apart (read between the peaks near the centre).` }],
      markscheme: ({ d }) => [{ mark: `$s = ${d.s}$ mm` }],
    },
    {
      label: '(b)',
      marks: 2,
      prompt: () => 'Calculate the separation of the two slits, in mm.',
      response: { kind: 'numeric', answer: 'd', symbol: 'd', unit: 'mm', positive: true },
      solution: ({ d, r }) => [{ math: tex`d = \frac{\lambda D}{s} = \frac{${d.lam} \times 10^{-9} \times ${d.D}}{${d.s} \times 10^{-3}} = ${fmtW(r.d / 1000)}\ \mathrm{m} = ${fmtA(r.d)}\ ${u('mm')}` }],
      markscheme: ({ r }) => [{ mark: '$s = \\lambda D/d$ rearranged' }, { mark: tex`$d = ${fmtA(r.d)}\ ${u('mm')}$` }, { note: 'Allow ECF from (a).' }],
    },
    {
      label: '(c)',
      marks: 1,
      prompt: () => 'The fringes lie inside an envelope produced by diffraction at each slit. State the distance from the centre of the pattern to the first minimum of this envelope, in mm.',
      response: { kind: 'numeric', answer: 'y1', symbol: 'y', unit: 'mm', positive: true },
      solution: ({ r }) => [{ text: `The intensity of the fringes falls to zero at $y = \\pm${r.y1}$ mm. A bright fringe should appear there, but it is missing because the single-slit envelope is zero.` }],
      markscheme: ({ r }) => [{ mark: `$y = ${r.y1}$ mm` }],
    },
    {
      label: '(d)',
      marks: 2,
      prompt: () => 'Calculate the width of each slit, in mm.',
      response: { kind: 'numeric', answer: 'b', symbol: 'b', unit: 'mm', positive: true },
      solution: ({ d, r }) => [
        { text: 'The first minimum of single-slit diffraction is at $\\theta = \\lambda/b$, and for small angles $\\theta = y/D$:', math: tex`b = \frac{\lambda D}{y} = \frac{${d.lam} \times 10^{-9} \times ${d.D}}{${r.y1} \times 10^{-3}} = ${fmtW(r.b / 1000)}\ \mathrm{m} = ${fmtA(r.b)}\ ${u('mm')}` },
      ],
      markscheme: ({ r }) => [{ mark: '$\\theta = \\lambda/b$ with $\\theta = y/D$' }, { mark: tex`$b = ${fmtA(r.b)}\ ${u('mm')}$` }, { note: 'Allow ECF from (c).' }],
    },
    {
      label: '(e)',
      marks: 1,
      prompt: () => 'How many bright fringes are there inside the central maximum of the envelope?',
      response: { kind: 'numeric', answer: 'bright', symbol: 'N', unit: '', positive: true },
      solution: ({ p, r }) => [{ text: `Fringes appear at $y = 0, \\pm${p.s}, \\pm${2 * p.s}, \\ldots$ mm. The ones at $\\pm${r.y1}$ mm are missing, so inside the envelope there are the central fringe and ${p.k - 1} on each side: ${r.bright} fringes. (Equivalently, $d/b = ${p.k}$, so every ${p.k}th fringe is missing.)` }],
      markscheme: ({ r }) => [{ mark: `${r.bright}` }],
    },
    {
      label: '(f)',
      marks: 1,
      prompt: () => 'The slits are replaced by narrower slits with the same separation. What happens to the pattern?',
      response: {
        kind: 'mcq',
        options: () => [
          { text: 'The fringe separation stays the same, but the envelope becomes wider, so more fringes fit inside its central maximum.', correct: true },
          { text: 'The fringe separation increases, and the envelope stays the same width.' },
          { text: 'Both the fringe separation and the width of the envelope decrease.' },
          { text: 'Nothing changes: only the separation of the slits affects the pattern.' },
        ],
      },
      solution: () => [{ text: 'The fringe separation $s = \\lambda D/d$ depends on the slit separation, which is unchanged. The envelope’s first minimum is at $\\theta = \\lambda/b$, so a smaller $b$ makes it wider. (The pattern also becomes dimmer, as less light passes through.)' }],
      markscheme: () => [{ note: 'Same fringe spacing; wider envelope.' }],
    },
  ],
});
