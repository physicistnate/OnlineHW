import { defineQuestion } from '../../../engine/define';
import { fmtA, fmtW } from '../../../engine/numbers';
import { Q, tex, unitTex as u } from '../../../engine/units';

export default defineQuestion({
  id: 'ibp-a4-flywheel-spin-up',
  version: 1,
  title: 'A motor spins up a flywheel against friction',
  courses: ['ib-physics-hl'],
  level: 'HL',
  topic: 'ibp.A.4',
  standards: ['ibp.A.4.5', 'ibp.A.4.3', 'ibp.A.4.6', 'ibp.A.4.7'],
  style: 'IB',
  paper: 'Paper 2 style',
  types: ['calculation'],
  difficulty: 2,

  params: {
    I: { min: 0.4, max: 2, step: 0.1, base: 0.8, dp: 1 },
    tau: { min: 4, max: 12, step: 0.5, base: 6, dp: 1 },
    tf: { min: 0.5, max: 2, step: 0.1, base: 1.2, dp: 1 },
    t: { min: 5, max: 20, step: 1, base: 8 },
  },
  // The motor's torque is clearly larger than the friction, and the flywheel stays below 250 rad s⁻¹.
  constraint: (p) => p.tau >= 3 * p.tf && ((p.tau - p.tf) * p.t) / p.I <= 250,

  compute: (p, c) => {
    const net = p.tau - p.tf;
    const alpha = net / p.I;
    const w = c.carry(alpha, 'alpha') * p.t;
    const theta = 0.5 * c.carry(alpha, 'alpha') * p.t ** 2;
    const N = theta / (2 * Math.PI);
    // Or from the average angular speed, ½ωt.
    const N__average = (0.5 * c.carry(w, 'w') * p.t) / (2 * Math.PI);
    const L = p.I * c.carry(w, 'w');
    // Or as the angular impulse of the resultant torque.
    const L__impulse = net * p.t;
    const tStop = c.carry(L, 'L') / p.tf;
    // Or from the angular deceleration that the friction alone causes.
    const tStop__deceleration = c.carry(w, 'w') / (p.tf / p.I);
    return { net, alpha, w, theta, N, N__average, L, L__impulse, tStop, tStop__deceleration, alphaStop: p.tf / p.I };
  },

  stem: ({ d }) =>
    `A flywheel has a moment of inertia of ${Q(d.I, 'kg m2')} about its axle. It starts from rest, and an electric motor exerts a constant torque of ${Q(d.tau, 'N m')} on it. Friction in the bearings exerts a constant opposing torque of ${Q(d.tf, 'N m')}. The motor runs for ${Q(d.t, 's')}.`,

  parts: [
    {
      label: '(a)',
      marks: 2,
      prompt: () => 'Calculate the angular acceleration of the flywheel.',
      response: { kind: 'numeric', answer: 'alpha', symbol: '\\alpha', unit: 'rad s-2', positive: true },
      solution: ({ d, r }) => [
        {
          text: 'The resultant torque is the motor’s torque minus the friction torque. Apply Newton’s second law for rotation, $\\tau = I\\alpha$.',
          math: tex`\alpha = \frac{\tau - \tau_f}{I} = \frac{${d.tau} - ${d.tf}}{${d.I}} = ${fmtA(r.alpha)}\ ${u('rad s-2')}`,
        },
      ],
      markscheme: ({ r }) => [{ mark: 'Resultant torque $= \\tau - \\tau_f$' }, { mark: tex`$\alpha = ${fmtA(r.alpha)}\ ${u('rad s-2')}$` }],
    },
    {
      label: '(b)',
      marks: 1,
      prompt: ({ d }) => `Calculate the angular speed of the flywheel after ${Q(d.t, 's')}.`,
      response: { kind: 'numeric', answer: 'w', symbol: '\\omega', unit: 'rad s-1', positive: true },
      solution: ({ d, r }) => [
        {
          text: 'The angular acceleration is uniform and the flywheel starts from rest, so $\\omega = \\omega_0 + \\alpha t$ with $\\omega_0 = 0$.',
          math: tex`\omega = \alpha t = ${fmtW(r.alpha)} \times ${d.t} = ${fmtA(r.w)}\ ${u('rad s-1')}`,
        },
      ],
      markscheme: ({ r }) => [{ mark: tex`$\omega = ${fmtA(r.w)}\ ${u('rad s-1')}$` }, { note: 'Allow ECF from (a).' }],
    },
    {
      label: '(c)',
      marks: 2,
      prompt: () => 'Calculate the number of revolutions the flywheel makes while the motor runs.',
      response: { kind: 'numeric', answer: 'N', symbol: 'N', positive: true },
      solution: ({ d, r }) => [
        {
          text: 'Use $\\theta = \\omega_0 t + \\tfrac{1}{2}\\alpha t^2$ with $\\omega_0 = 0$ to find the angular displacement in radians.',
          math: tex`\theta = \tfrac{1}{2} \times ${fmtW(r.alpha)} \times ${d.t}^2 = ${fmtW(r.theta)}\ ${u('rad')}`,
        },
        {
          text: 'One revolution is $2\\pi$ radians.',
          math: tex`N = \frac{\theta}{2\pi} = \frac{${fmtW(r.theta)}}{2\pi} = ${fmtA(r.N)}`,
        },
      ],
      markscheme: ({ r }) => [{ mark: 'Use of $\\theta = \\tfrac{1}{2}\\alpha t^2$' }, { mark: tex`$N = ${fmtA(r.N)}$` }, { note: 'Allow ECF from (a) or (b).' }],
    },
    {
      label: '(d)',
      marks: 1,
      prompt: ({ d }) => `Calculate the angular momentum of the flywheel after ${Q(d.t, 's')}.`,
      response: { kind: 'numeric', answer: 'L', symbol: 'L', unit: 'kg m2 s-1', positive: true },
      solution: ({ d, r }) => [
        { math: tex`L = I\omega = ${d.I} \times ${fmtW(r.w)} = ${fmtA(r.L)}\ ${u('kg m2 s-1')}` },
        {
          text: 'Check: the angular momentum gained equals the angular impulse of the resultant torque, $\\Delta L = \\tau\\Delta t$.',
          math: tex`\Delta L = (${d.tau} - ${d.tf}) \times ${d.t} = ${fmtA(r.L__impulse)}\ ${u('kg m2 s-1')}`,
        },
      ],
      markscheme: ({ r }) => [{ mark: tex`$L = ${fmtA(r.L)}\ ${u('kg m2 s-1')}$` }, { note: 'Allow ECF from (b).' }],
    },
    {
      label: '(e)',
      marks: 2,
      prompt: () => 'The motor is then switched off. The friction torque stays the same. Calculate the time the flywheel takes to come to rest.',
      response: { kind: 'numeric', answer: 'tStop', symbol: '\\Delta t', unit: 's', positive: true },
      solution: ({ d, r }) => [
        {
          text: 'Only the friction torque now acts, and its angular impulse removes all the angular momentum of the flywheel: $\\tau_f\\Delta t = \\Delta L = L$.',
          math: tex`\Delta t = \frac{L}{\tau_f} = \frac{${fmtW(r.L)}}{${d.tf}} = ${fmtA(r.tStop)}\ ${u('s')}`,
        },
        {
          text: 'Check with the angular deceleration $\\tau_f/I$.',
          math: tex`\alpha_f = \frac{${d.tf}}{${d.I}} = ${fmtW(r.alphaStop)}\ ${u('rad s-2')}, \qquad \Delta t = \frac{\omega}{\alpha_f} = ${fmtA(r.tStop__deceleration)}\ ${u('s')}`,
        },
      ],
      markscheme: ({ r }) => [{ mark: 'Angular impulse of friction $=$ angular momentum lost' }, { mark: tex`$\Delta t = ${fmtA(r.tStop)}\ ${u('s')}$` }, { note: 'Allow ECF from (d).' }],
    },
  ],
});
