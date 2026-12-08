import { defineQuestion } from '../../../engine/define';
import { fmtA, fmtW } from '../../../engine/numbers';
import { tex } from '../../../engine/units';

export default defineQuestion({
  id: 'ibp-a5-velocity-addition',
  version: 1,
  title: 'A probe launched from a fast spacecraft',
  courses: ['ib-physics-hl'],
  level: 'HL',
  topic: 'ibp.A.5',
  standards: ['ibp.A.5.4', 'ibp.A.5.2', 'ibp.A.5.3'],
  style: 'IB',
  paper: 'Paper 2 style',
  types: ['calculation'],
  difficulty: 2,

  params: {
    u: { min: 0.4, max: 0.8, step: 0.05, base: 0.6, dp: 2 },
    vp: { min: 0.3, max: 0.8, step: 0.05, base: 0.5, dp: 2 },
    w: { min: 0.2, max: 0.6, step: 0.05, base: 0.3, dp: 2 },
  },
  // The Galilean answer is greater than c (not equal to it), and the relativistic speeds stay
  // at most 0.95c.
  constraint: (p) => {
    const v = (p.u + p.vp) / (1 + p.u * p.vp);
    const rel = (v + p.w) / (1 + v * p.w);
    return p.u + p.vp > 1 + 1e-9 && v <= 0.95 && rel <= 0.95;
  },

  compute: (p, c) => {
    const gal = p.u + p.vp;
    const v = (p.u + p.vp) / (1 + p.u * p.vp);
    const vc = c.carry(v, 'v', 3);
    // A probe has mass, so a speed carried from (b) must be below c: 1.10c in (b) earns
    // nothing in (c) or (d).
    c.assume(vc > 0 && vc < 1);
    const gamma = 1 / Math.sqrt(1 - vc ** 2);
    const rel = (vc + p.w) / (1 + vc * p.w);
    return { gal, v, gamma, rel, uv: p.u * p.vp };
  },

  stem: ({ d }) =>
    `A spacecraft moves away from the Earth at a speed of $${d.u}c$ relative to the Earth. It launches a probe straight ahead, at a speed of $${d.vp}c$ relative to the spacecraft.`,

  parts: [
    {
      label: '(a)',
      marks: 1,
      prompt: () => 'Calculate the speed of the probe relative to the Earth that Galilean relativity predicts.',
      response: { kind: 'numeric', answer: 'gal', symbol: 'v', unit: 'c', positive: true },
      solution: ({ d, r }) => [
        {
          text: 'In Galilean relativity, velocities simply add.',
          math: tex`v = u + v' = ${d.u}c + ${d.vp}c = ${fmtA(r.gal)}c`,
        },
        {
          // New versions always exceed c; a version saved before that rule may equal it.
          text:
            r.gal > 1 + 1e-9
              ? 'This is faster than light. No object with mass can reach the speed of light, let alone exceed it, so the Galilean transformation fails at speeds close to $c$.'
              : 'This is the speed of light itself. No object with mass can reach the speed of light, so the Galilean transformation fails at speeds close to $c$.',
        },
      ],
      markscheme: ({ r }) => [{ mark: tex`$v = ${fmtA(r.gal)}c$` }],
    },
    {
      label: '(b)',
      marks: 2,
      prompt: () => 'Calculate the speed of the probe relative to the Earth, using special relativity.',
      // A probe has mass: a speed of c or more is never accepted, directly or by follow-through.
      response: { kind: 'numeric', answer: 'v', symbol: 'v', unit: 'c', positive: true, below: 1 },
      solution: ({ d, r }) => [
        {
          text: 'Use the relativistic velocity addition formula, which follows from the Lorentz transformations. Here $u$ is the speed of the spacecraft relative to the Earth and $v\'$ is the speed of the probe relative to the spacecraft.',
          math: tex`v = \frac{u + v'}{1 + \dfrac{uv'}{c^2}} = \frac{${d.u} + ${d.vp}}{1 + ${d.u} \times ${d.vp}}\,c = ${fmtA(r.v)}c`,
        },
      ],
      markscheme: ({ r }) => [{ mark: "Use of $v = (u + v')/(1 + uv'/c^2)$" }, { mark: tex`$v = ${fmtA(r.v)}c$` }, { note: 'A speed of $c$ or more earns no marks.' }],
    },
    {
      label: '(c)',
      marks: 1,
      prompt: () => 'Calculate the Lorentz factor $\\gamma$ of the probe relative to the Earth.',
      response: { kind: 'numeric', answer: 'gamma', symbol: '\\gamma', positive: true },
      solution: ({ r }) => [{ math: tex`\gamma = \frac{1}{\sqrt{1 - ${fmtW(r.v)}^2}} = ${fmtA(r.gamma)}` }],
      markscheme: ({ r }) => [{ mark: tex`$\gamma = ${fmtA(r.gamma)}$` }, { note: 'Allow ECF from (b).' }],
    },
    {
      label: '(d)',
      marks: 2,
      prompt: ({ d }) => `A second spacecraft travels towards the Earth along the same line, approaching the probe head-on, at a speed of $${d.w}c$ relative to the Earth. Calculate the speed of the probe relative to the second spacecraft.`,
      response: { kind: 'numeric', answer: 'rel', symbol: "v'", unit: 'c', positive: true, below: 1 },
      solution: ({ d, r }) => [
        {
          text: 'In the frame of the second spacecraft, the Earth moves towards it at $' + d.w + 'c$, and the probe moves in the same direction at $' + fmtW(r.v) + 'c$ relative to the Earth. The speeds combine with the same formula.',
          math: tex`v' = \frac{${fmtW(r.v)} + ${d.w}}{1 + ${fmtW(r.v)} \times ${d.w}}\,c = ${fmtA(r.rel)}c`,
        },
        {
          text: 'Combining two speeds that are each less than $c$ always gives a speed less than $c$, however many are combined, so a massive probe can never reach $c$. A light signal from either craft would travel at exactly $c$ in every frame.',
        },
      ],
      markscheme: ({ r }) => [{ mark: 'Relativistic velocity addition with the speed from (b)' }, { mark: tex`$v' = ${fmtA(r.rel)}c$` }, { note: 'Allow ECF from a speed below $c$ in (b). A speed of $c$ or more earns no marks.' }],
    },
  ],
});
