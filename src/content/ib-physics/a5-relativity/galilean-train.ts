import { defineQuestion } from '../../../engine/define';
import { fmtA, fmtW } from '../../../engine/numbers';
import { Q, tex, unitTex as u } from '../../../engine/units';

export default defineQuestion({
  id: 'ibp-a5-galilean-train',
  version: 1,
  title: 'Galilean relativity on a moving train',
  courses: ['ib-physics-hl'],
  level: 'HL',
  topic: 'ibp.A.5',
  standards: ['ibp.A.5.2', 'ibp.A.5.1'],
  uses: ['ibp.A.1.6'],
  style: 'IB',
  paper: 'Paper 2 style',
  types: ['calculation'],
  difficulty: 1,

  params: {
    V: { min: 15, max: 35, step: 1, base: 25 },
    up: { min: 0.8, max: 2, step: 0.1, base: 1.5, dp: 1 },
    t: { min: 5, max: 20, step: 1, base: 8 },
    xp: { min: 10, max: 150, step: 5, base: 60 },
    w: { min: 10, max: 30, step: 1, base: 20 },
    h: { min: 0.8, max: 1.6, step: 0.1, base: 1.2, dp: 1 },
  },

  compute: (p, c) => {
    const tFall = c.carry(Math.sqrt((2 * p.h) / c.g), undefined, 3);
    return {
      u: p.up + p.V,
      x: p.xp + p.V * p.t,
      Vt: p.V * p.t,
      rel: p.w + p.V,
      tFall,
      s: p.V * tFall,
    };
  },

  stem: ({ d }) =>
    `A train travels along a straight, level track at a constant speed of ${Q(d.V, 'm s-1')} relative to the ground. Frame S is fixed to the ground, with its origin at a signal post. Frame S′ is fixed to the train, with its origin at the back of the train. The origins coincide at $t = t' = 0$, and both frames measure $x$ in the direction in which the train moves.`,

  parts: [
    {
      label: '(a)',
      marks: 1,
      prompt: ({ d }) => `A passenger walks towards the front of the train at ${Q(d.up, 'm s-1')} relative to the train. Calculate the velocity of the passenger relative to the ground.`,
      response: { kind: 'numeric', answer: 'u', symbol: 'u', unit: 'm s-1', positive: true },
      solution: ({ d, r }) => [
        {
          text: "In Galilean relativity, the velocity in S is the velocity in S′ plus the velocity of S′ relative to S: $u = u' + v$.",
          math: tex`u = ${d.up} + ${d.V} = ${fmtA(r.u)}\ ${u('m s-1')}`,
        },
      ],
      markscheme: ({ r }) => [{ mark: tex`$u = ${fmtA(r.u)}\ ${u('m s-1')}$` }],
    },
    {
      label: '(b)',
      marks: 1,
      prompt: ({ d }) => `At $t = ${d.t}\\ \\mathrm{s}$, the passenger is at $x' = ${d.xp}\\ \\mathrm{m}$. Calculate the $x$ coordinate of the passenger in frame S at this time.`,
      response: { kind: 'numeric', answer: 'x', symbol: 'x', unit: 'm', positive: true },
      solution: ({ d, r }) => [
        {
          text: "The Galilean transformation is $x' = x - vt$ (and $t' = t$), so $x = x' + vt$: in time $t$ the back of the train has moved $vt$ from the signal post.",
          math: tex`x = ${d.xp} + ${d.V} \times ${d.t} = ${fmtA(r.x)}\ ${u('m')}`,
        },
      ],
      markscheme: ({ r }) => [{ mark: tex`$x = x' + vt = ${fmtA(r.x)}\ ${u('m')}$` }],
    },
    {
      label: '(c)',
      marks: 1,
      prompt: ({ d }) => `A car travels along a road beside the track in the opposite direction, at ${Q(d.w, 'm s-1')} relative to the ground. Calculate the speed of the car relative to the train.`,
      response: { kind: 'numeric', answer: 'rel', symbol: "|u'|", unit: 'm s-1', positive: true },
      solution: ({ d, r }) => [
        {
          text: `The velocity of the car in S is $-${d.w}\\ \\mathrm{m\\,s^{-1}}$. Use $u' = u - v$.`,
          math: tex`u' = -${d.w} - ${d.V} = -${fmtA(r.rel)}\ ${u('m s-1')}`,
        },
        {
          text: 'The negative sign means that, relative to the train, the car moves towards the back of the train. Its speed is the magnitude of this velocity.',
          math: tex`|u'| = ${fmtA(r.rel)}\ ${u('m s-1')}`,
        },
      ],
      markscheme: ({ r }) => [{ mark: tex`$|u'| = ${fmtA(r.rel)}\ ${u('m s-1')}$` }],
    },
    {
      label: '(d)',
      marks: 2,
      prompt: ({ d }) => `A passenger releases a ball from rest, relative to the train, ${Q(d.h, 'm')} above the floor of the train. Air resistance is negligible. Calculate the horizontal distance the ball moves relative to the ground while it falls to the floor.`,
      response: { kind: 'numeric', answer: 's', symbol: 's', unit: 'm', positive: true },
      solution: ({ d, r, g }) => [
        {
          text: 'Newton’s laws are the same in both inertial frames, and so is the acceleration of the ball. In the train’s frame it falls straight down; in the ground’s frame it is a projectile with a horizontal velocity equal to the speed of the train. Galilean time is the same in both frames, so the time of fall is',
          math: tex`t = \sqrt{\frac{2h}{g}} = \sqrt{\frac{2 \times ${d.h}}{${g}}} = ${fmtW(r.tFall)}\ ${u('s')}`,
        },
        {
          text: 'The horizontal velocity relative to the ground stays constant during the fall.',
          math: tex`s = vt = ${d.V} \times ${fmtW(r.tFall)} = ${fmtA(r.s)}\ ${u('m')}`,
        },
        {
          text: 'Both observers agree on where the ball lands relative to the train: directly below the point where it was released.',
        },
      ],
      markscheme: ({ r }) => [{ mark: tex`Time of fall $= ${fmtW(r.tFall)}\ ${u('s')}$, the same in both frames` }, { mark: tex`$s = ${fmtA(r.s)}\ ${u('m')}$` }],
    },
  ],
});
