import { defineQuestion } from '../../../engine/define';
import { cosD, fmtA, fmtW, sinD } from '../../../engine/numbers';
import { Q, knowns, tex, unitTex as u } from '../../../engine/units';

export default defineQuestion({
  id: 'ibp-a1-shot-put',
  version: 1,
  title: 'A shot put released above the ground',
  courses: ['ib-physics-sl'],
  topic: 'ibp.A.1',
  standards: ['ibp.A.1.6'],
  style: 'IB',
  paper: 'Paper 2 style',
  types: ['calculation'],
  difficulty: 3,

  params: {
    h: { min: 1.8, max: 2.4, step: 0.1, base: 2.1, dp: 1 },
    v: { min: 9, max: 14, step: 0.5, base: 12, dp: 1 },
    theta: { min: 30, max: 50, step: 1, base: 38 },
  },

  compute: (p, c) => {
    const g = c.g;
    const vx = p.v * cosD(p.theta);
    const vy = p.v * sinD(p.theta);
    const vyC = c.carry(vy, 'vy');
    const rise = c.carry(vyC ** 2 / (2 * g));
    const H = p.h + rise;
    // Time of flight: s = ut + ½at² with s = −h (upwards positive), solved for the positive root.
    const vyT = c.carry(vy, 'vy');
    const t = (vyT + Math.sqrt(vyT ** 2 + 2 * g * p.h)) / g;
    const R = c.carry(vx, 'vx') * c.carry(t, 't');
    return { vx, vy, rise, H, t, R };
  },

  stem: ({ d }) =>
    `An athlete puts a shot, releasing it at a height of ${Q(d.h, 'm')} above the ground with a speed of ${Q(d.v, 'm s-1')} at an angle of ${Q(d.theta, 'deg')} above the horizontal. The ground is level and air resistance is negligible.`,

  parts: [
    {
      label: '(a)(i)',
      marks: 1,
      prompt: () => 'Calculate the horizontal component of the initial velocity of the shot.',
      response: { kind: 'numeric', answer: 'vx', symbol: 'v_x', unit: 'm s-1', positive: true },
      solution: ({ d, r }) => [
        {
          text: 'Resolve the initial velocity. The horizontal component is adjacent to the angle.',
          math: tex`v_x = v\cos\theta = ${d.v}\cos ${d.theta}^{\circ} = ${fmtW(r.vx)} \approx ${fmtA(r.vx)}\ ${u('m s-1')}`,
        },
      ],
      markscheme: ({ r }) => [{ mark: tex`$v_x = ${fmtA(r.vx)}\ ${u('m s-1')}$` }],
    },
    {
      label: '(a)(ii)',
      marks: 1,
      prompt: () => 'Calculate the vertical component of the initial velocity of the shot.',
      response: { kind: 'numeric', answer: 'vy', symbol: 'v_y', unit: 'm s-1', positive: true },
      solution: ({ d, r }) => [
        {
          text: 'The vertical component is opposite the angle.',
          math: tex`v_y = v\sin\theta = ${d.v}\sin ${d.theta}^{\circ} = ${fmtW(r.vy)} \approx ${fmtA(r.vy)}\ ${u('m s-1')}`,
        },
      ],
      markscheme: ({ r }) => [{ mark: tex`$v_y = ${fmtA(r.vy)}\ ${u('m s-1')}$` }],
    },
    {
      label: '(b)',
      marks: 2,
      prompt: () => 'Calculate the maximum height of the shot above the ground.',
      response: { kind: 'numeric', answer: 'H', symbol: 'H', unit: 'm', positive: true },
      solution: ({ d, r, g }) => [
        {
          text: 'Take upwards as positive. At the highest point the vertical component of velocity is zero; the horizontal component does not affect the height. Use $v^2 = u^2 + 2as$ vertically.',
          math: tex`s = \frac{v_y^{\,2}}{2g} = \frac{${fmtW(r.vy)}^2}{2 \times ${g}} = ${fmtW(r.rise)}\ ${u('m')}`,
        },
        {
          text: 'This is the height risen above the point of release. Add the release height.',
          math: tex`H = ${d.h} + ${fmtW(r.rise)} = ${fmtA(r.H)}\ ${u('m')}`,
        },
      ],
      markscheme: ({ r }) => [
        { mark: 'Height risen $= v_y^{\\,2}/2g$' },
        { mark: tex`$H = ${fmtA(r.H)}\ ${u('m')}$` },
        { note: 'Allow ECF from (a)(ii).' },
      ],
    },
    {
      label: '(c)',
      marks: 2,
      prompt: () => 'Calculate the time from the release of the shot until it lands.',
      response: { kind: 'numeric', answer: 't', symbol: 't', unit: 's', positive: true },
      solution: ({ d, r, g }) => [
        {
          text: 'Consider the vertical motion only, with upwards positive. The shot lands below its point of release, so its vertical displacement is negative.',
          math: knowns([['s', `-${d.h}`, 'm'], ['u', fmtW(r.vy), 'm s-1'], ['a', `-${g}`, 'm s-2'], ['t', '?']]),
        },
        {
          text: 'Use $s = ut + \\tfrac{1}{2}at^2$, which gives a quadratic equation in $t$.',
          math: tex`-${d.h} = ${fmtW(r.vy)}\,t - \tfrac{1}{2} \times ${g}\,t^2`,
        },
        {
          text: 'Take the positive root of the quadratic.',
          math: tex`t = \frac{v_y + \sqrt{v_y^{\,2} + 2gh}}{g} = \frac{${fmtW(r.vy)} + \sqrt{${fmtW(r.vy)}^2 + 2 \times ${g} \times ${d.h}}}{${g}} = ${fmtA(r.t)}\ ${u('s')}`,
        },
      ],
      markscheme: ({ r }) => [
        { mark: 'Use of $s = ut + \\tfrac{1}{2}at^2$ vertically with $s = -h$, **or** time to the top plus time to fall from $H$' },
        { mark: tex`$t = ${fmtA(r.t)}\ ${u('s')}$` },
        { note: 'Allow ECF from (a)(ii).' },
      ],
    },
    {
      label: '(d)',
      marks: 1,
      prompt: () => 'Calculate the horizontal distance travelled by the shot from its point of release until it lands.',
      response: { kind: 'numeric', answer: 'R', symbol: 'd', unit: 'm', positive: true },
      solution: ({ r }) => [
        {
          text: 'With no air resistance the horizontal component of velocity is constant for the whole flight.',
          math: tex`d = v_x\,t = ${fmtW(r.vx)} \times ${fmtW(r.t)} = ${fmtA(r.R)}\ ${u('m')}`,
        },
      ],
      markscheme: ({ r }) => [{ mark: tex`$d = ${fmtA(r.R)}\ ${u('m')}$` }, { note: 'Allow ECF from (a)(i) and (c).' }],
    },
  ],
});
