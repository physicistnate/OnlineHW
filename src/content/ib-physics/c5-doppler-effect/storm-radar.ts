import { defineQuestion } from '../../../engine/define';
import { fmt, fmtA, fmtW } from '../../../engine/numbers';
import { Q, tex, unitTex as u } from '../../../engine/units';
import { IB } from '../constants';

interface P {
  w: number;
  s: number;
}

const F = 2.8; // GHz

/** Measured changes in frequency, Hz, as given (3 s.f.): side X approaches at s + w, side Y recedes at w − s. */
const shifts = (p: P) => ({
  dX: Number(fmt((2 * F * 1e9 * (p.s + p.w)) / IB.c, 3)),
  dY: Number(fmt((2 * F * 1e9 * (p.w - p.s)) / IB.c, 3)),
});

export default defineQuestion({
  id: 'ibp-c5-storm-radar',
  version: 1,
  title: 'Doppler weather radar: a rotating storm',
  courses: ['ib-physics-sl'],
  topic: 'ibp.C.5',
  standards: ['ibp.C.5.2', 'ibp.C.5.1'],
  style: 'IB',
  paper: 'Paper 2 style',
  types: ['calculation', 'multiple-choice'],
  difficulty: 3,

  params: {
    w: { choices: [20, 25, 30, 35], base: 25 },
    s: { choices: [5, 8, 10, 12], base: 10 },
  },

  compute: (p, c) => {
    const { dX, dY } = shifts(p);
    const vX = (IB.c * dX) / (2 * F * 1e9);
    const vY = (IB.c * dY) / (2 * F * 1e9);
    const x = c.carry(vX, 'vX', 3);
    const y = c.carry(vY, 'vY', 3);
    return { vX, vY, rot: (x + y) / 2, move: (x - y) / 2 };
  },

  stem: ({ p }) =>
    `A weather radar sends out microwaves of frequency ${Q(F, 'GHz')} and detects the waves reflected by raindrops. Waves reflected by a raindrop moving along the beam at speed $v$ are shifted twice, so the change in frequency is $$\\Delta f = \\frac{2v}{c}f$$ The beam crosses a thunderstorm in which the rain circles round the centre of the storm, while the whole storm moves straight towards the radar. On one side of the storm, X, the reflected frequency is ${Q(shifts(p).dX, 'Hz')} higher than the emitted frequency; on the opposite side, Y, it is ${Q(shifts(p).dY, 'Hz')} lower.`,

  parts: [
    {
      label: '(a)',
      marks: 2,
      prompt: () => 'Calculate the speed of the rain on side X along the beam.',
      response: { kind: 'numeric', answer: 'vX', symbol: 'v_X', unit: 'm s-1', positive: true },
      solution: ({ p, r }) => [{ math: tex`v_X = \frac{c\,\Delta f}{2f} = \frac{3.00 \times 10^{8} \times ${shifts(p).dX}}{2 \times ${F} \times 10^{9}} = ${fmtA(r.vX)}\ ${u('m s-1')}` }, { text: 'The frequency increases, so the rain on side X is moving towards the radar.' }],
      markscheme: ({ r }) => [{ mark: '$v = c\\,\\Delta f/2f$ with $f$ in Hz' }, { mark: tex`$v_X = ${fmtA(r.vX)}\ ${u('m s-1')}$` }],
    },
    {
      label: '(b)',
      marks: 1,
      prompt: () => 'Calculate the speed of the rain on side Y along the beam.',
      response: { kind: 'numeric', answer: 'vY', symbol: 'v_Y', unit: 'm s-1', positive: true },
      solution: ({ p, r }) => [{ math: tex`v_Y = \frac{3.00 \times 10^{8} \times ${shifts(p).dY}}{2 \times ${F} \times 10^{9}} = ${fmtA(r.vY)}\ ${u('m s-1')}` }, { text: 'The frequency decreases, so this rain is moving away from the radar.' }],
      markscheme: ({ r }) => [{ mark: tex`$v_Y = ${fmtA(r.vY)}\ ${u('m s-1')}$` }],
    },
    {
      label: '(c)',
      marks: 2,
      prompt: () => 'The rain on side X moves towards the radar at the speed of the storm plus the speed of the rain round the centre; the rain on side Y moves away at the speed round the centre minus the speed of the storm. Determine the speed of the rain round the centre of the storm.',
      response: { kind: 'numeric', answer: 'rot', symbol: 'v_\\mathrm{rot}', unit: 'm s-1', positive: true },
      solution: ({ r }) => [
        { math: tex`v_X = v_\mathrm{storm} + v_\mathrm{rot}, \qquad v_Y = v_\mathrm{rot} - v_\mathrm{storm}` },
        { text: 'Adding the two equations:', math: tex`v_\mathrm{rot} = \frac{v_X + v_Y}{2} = \frac{${fmtW(r.vX)} + ${fmtW(r.vY)}}{2} = ${fmtA(r.rot)}\ ${u('m s-1')}` },
      ],
      markscheme: ({ r }) => [{ mark: 'Both equations, added' }, { mark: tex`$v_\mathrm{rot} = ${fmtA(r.rot)}\ ${u('m s-1')}$` }, { note: 'Allow ECF from (a) and (b).' }],
    },
    {
      label: '(d)',
      marks: 1,
      prompt: () => 'Determine the speed at which the storm is moving towards the radar.',
      response: { kind: 'numeric', answer: 'move', symbol: 'v_\\mathrm{storm}', unit: 'm s-1', positive: true },
      solution: ({ r }) => [{ text: 'Subtracting the two equations:', math: tex`v_\mathrm{storm} = \frac{v_X - v_Y}{2} = \frac{${fmtW(r.vX)} - ${fmtW(r.vY)}}{2} = ${fmtA(r.move)}\ ${u('m s-1')}` }, { text: 'Forecasters look for this pattern, strong motion towards and away from the radar side by side, as a warning that a storm may produce a tornado.' }],
      markscheme: ({ r }) => [{ mark: tex`$v_\mathrm{storm} = ${fmtA(r.move)}\ ${u('m s-1')}$` }, { note: 'Allow ECF from (a) and (b).' }],
    },
    {
      label: '(e)',
      marks: 1,
      prompt: () => 'A second radar observes the same storm using microwaves of twice the frequency. What does it measure?',
      response: {
        kind: 'mcq',
        columns: ['Changes in frequency', 'Calculated speeds'],
        options: () => [
          { cells: ['twice as large', 'the same'], correct: true },
          { cells: ['the same', 'the same'] },
          { cells: ['twice as large', 'twice as large'] },
          { cells: ['half as large', 'the same'] },
        ],
      },
      solution: () => [{ text: 'The change in frequency is proportional to the emitted frequency, $\\Delta f = 2vf/c$, so it doubles. Dividing by the doubled $f$ gives the same speeds: the speeds belong to the rain, not to the radar.' }],
      markscheme: () => [{ note: 'Changes doubled; speeds the same.' }],
    },
  ],
});
