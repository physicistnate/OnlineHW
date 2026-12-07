import { defineQuestion } from '../../../engine/define';
import { fmtA, fmtW } from '../../../engine/numbers';
import { Q, tex, unitTex as u } from '../../../engine/units';

export default defineQuestion({
  id: 'ibp-a2-bullet-block',
  version: 1,
  title: 'A bullet embeds itself in a block on a rough floor',
  courses: ['ib-physics-sl'],
  topic: 'ibp.A.2',
  standards: ['ibp.A.2.8', 'ibp.A.2.6', 'ibp.A.2.3', 'ibp.A.2.7'],
  uses: ['ibp.A.1.4'],
  style: 'IB',
  paper: 'Paper 2 style',
  types: ['calculation'],
  difficulty: 2,

  params: {
    mb: { min: 5, max: 20, step: 1, base: 10 },
    vb: { min: 250, max: 500, step: 10, base: 350 },
    M: { min: 1, max: 3, step: 0.1, base: 2, dp: 1 },
    mu: { min: 0.2, max: 0.6, step: 0.02, base: 0.4, dp: 2 },
    dt: { min: 1, max: 4, step: 0.5, base: 2, dp: 1 },
  },

  compute: (p, c) => {
    const g = c.g;
    const m = p.mb / 1000;
    const V = (m * p.vb) / (m + p.M);
    const a = p.mu * g;
    const s = c.carry(V, 'V', 3) ** 2 / (2 * c.carry(a, 'a'));
    // Average force on the block: its change of momentum ÷ time, or the bullet's (Newton's third law).
    const F = (p.M * c.carry(V, 'V')) / (p.dt / 1000);
    const F__bullet = (m * (p.vb - c.carry(V, 'V'))) / (p.dt / 1000);
    return { m, V, a, s, F, F__bullet };
  },

  stem: ({ d }) =>
    `A bullet of mass ${Q(d.mb, 'g')}, travelling horizontally at ${Q(d.vb, 'm s-1')}, hits a wooden block of mass ${Q(d.M, 'kg')} that is at rest on a rough horizontal floor. The bullet embeds itself in the block, and the block and bullet slide along the floor before coming to rest. The coefficient of dynamic friction between the block and the floor is ${d.mu}.`,

  parts: [
    {
      label: '(a)',
      marks: 2,
      prompt: () => 'Calculate the speed of the block and bullet immediately after the impact.',
      response: { kind: 'numeric', answer: 'V', symbol: 'V', unit: 'm s-1', positive: true },
      solution: ({ d, r }) => [
        {
          text: 'The impact is very short, so friction has no time to change the momentum noticeably: the total momentum just before equals the total momentum just after. The bullet and block then move together. Convert the bullet’s mass to kilograms.',
          math: tex`m v_b = (m + M)V \quad\Rightarrow\quad V = \frac{m v_b}{m + M} = \frac{${fmtW(r.m)} \times ${d.vb}}{${fmtW(r.m)} + ${d.M}} = ${fmtA(r.V)}\ ${u('m s-1')}`,
        },
      ],
      markscheme: ({ r }) => [{ mark: 'Conservation of momentum: $m v_b = (m + M)V$' }, { mark: tex`$V = ${fmtA(r.V)}\ ${u('m s-1')}$` }],
    },
    {
      label: '(b)',
      marks: 2,
      prompt: () => 'Calculate the magnitude of the deceleration of the block and bullet as they slide.',
      response: { kind: 'numeric', answer: 'a', symbol: 'a', unit: 'm s-2', positive: true },
      solution: ({ d, r, g }) => [
        {
          text: 'The only horizontal force is dynamic friction, $\\mu_d F_N$, and on a horizontal floor $F_N$ equals the weight $(m + M)g$. By Newton’s second law the mass cancels.',
          math: tex`a = \frac{\mu_d (m + M) g}{m + M} = \mu_d g = ${d.mu} \times ${g} = ${fmtA(r.a)}\ ${u('m s-2')}`,
        },
      ],
      markscheme: ({ r }) => [{ mark: 'Friction $= \\mu_d (m + M)g$ is the resultant force' }, { mark: tex`$a = ${fmtA(r.a)}\ ${u('m s-2')}$` }],
    },
    {
      label: '(c)',
      marks: 2,
      prompt: () => 'Calculate the distance the block slides before it stops.',
      response: { kind: 'numeric', answer: 's', symbol: 's', unit: 'm', positive: true },
      solution: ({ r }) => [
        {
          text: 'The deceleration is uniform. Use $v^2 = u^2 + 2as$ with final speed $v = 0$, initial speed $V$ and acceleration $-a$.',
          math: tex`s = \frac{V^2}{2a} = \frac{${fmtW(r.V)}^2}{2 \times ${fmtW(r.a)}} = ${fmtA(r.s)}\ ${u('m')}`,
        },
      ],
      markscheme: ({ r }) => [{ mark: 'Use of $v^2 = u^2 + 2as$ with $v = 0$' }, { mark: tex`$s = ${fmtA(r.s)}\ ${u('m')}$` }, { note: 'Allow ECF from (a) and (b).' }],
    },
    {
      label: '(d)',
      marks: 2,
      prompt: ({ d }) => `The bullet comes to rest relative to the block in ${Q(d.dt, 'ms')}. Calculate the average force exerted by the bullet on the block during this time.`,
      response: { kind: 'numeric', answer: 'F', symbol: 'F', unit: 'N', positive: true },
      solution: ({ d, r }) => [
        {
          text: 'The average force on the block is its change of momentum divided by the time taken. Convert the time to seconds.',
          math: tex`F = \frac{\Delta p}{\Delta t} = \frac{${d.M} \times ${fmtW(r.V)}}{${d.dt} \times 10^{-3}} = ${fmtA(r.F)}\ ${u('N')}`,
        },
        {
          text: 'Check with the bullet: by Newton’s third law the block exerts an equal and opposite force on it, so the bullet loses the same momentum in the same time.',
          math: tex`F = \frac{m(v_b - V)}{\Delta t} = \frac{${fmtW(r.m)} \times (${d.vb} - ${fmtW(r.V)})}{${d.dt} \times 10^{-3}} = ${fmtA(r.F__bullet)}\ ${u('N')}`,
        },
      ],
      markscheme: ({ r }) => [{ mark: 'Use of $F = \\Delta p / \\Delta t$' }, { mark: tex`$F = ${fmtA(r.F)}\ ${u('N')}$` }, { note: 'Allow ECF from (a).' }],
    },
  ],
});
