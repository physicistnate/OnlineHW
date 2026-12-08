import { defineQuestion } from '../../../engine/define';
import { fmtA, fmtW } from '../../../engine/numbers';
import { Q, tex, unitTex as u } from '../../../engine/units';

export default defineQuestion({
  id: 'ibp-a4-rolling-ball',
  version: 1,
  title: 'A ball rolls down a slope without slipping',
  courses: ['ib-physics-hl'],
  level: 'HL',
  topic: 'ibp.A.4',
  standards: ['ibp.A.4.8', 'ibp.A.4.4', 'ibp.A.4.3'],
  uses: ['ibp.A.3.3', 'ibp.A.3.4'],
  style: 'IB',
  paper: 'Paper 2 style',
  types: ['calculation'],
  difficulty: 2,

  params: {
    m: { min: 0.5, max: 6, step: 0.1, base: 4, dp: 1 },
    r: { min: 0.05, max: 0.12, step: 0.01, base: 0.1, dp: 2 },
    h: { min: 0.4, max: 2, step: 0.1, base: 1.2, dp: 1 },
  },

  compute: (p, c) => {
    const g = c.g;
    const Ep = p.m * g * p.h;
    // mgh = ½mv² + ½(⅖mr²)(v/r)² = (7/10)mv²
    const v = Math.sqrt((10 * c.carry(Ep, 'Ep')) / (7 * p.m));
    const v__direct = Math.sqrt((10 * g * p.h) / 7);
    const w = c.carry(v, 'v') / p.r;
    const Erot = 0.5 * 0.4 * p.m * p.r ** 2 * c.carry(w, 'w') ** 2;
    // Or: a solid ball always has 2/7 of its kinetic energy as rotational energy.
    const Erot__share = (2 / 7) * c.carry(Ep, 'Ep');
    return { Ep, v, v__direct, w, Erot, Erot__share, vSlide: Math.sqrt(2 * g * p.h) };
  },

  stem: ({ d }) =>
    `A solid ball of mass ${Q(d.m, 'kg')} and radius ${Q(d.r, 'm')} is released from rest on a slope and rolls down it without slipping. Its centre falls through a vertical height of ${Q(d.h, 'm')}. The moment of inertia of a solid ball about an axis through its centre is $\\tfrac{2}{5}mr^2$. Air resistance is negligible.`,

  parts: [
    {
      label: '(a)',
      marks: 1,
      prompt: () => 'Calculate the decrease in gravitational potential energy of the ball.',
      response: { kind: 'numeric', answer: 'Ep', symbol: '|\\Delta E_p|', unit: 'J', positive: true },
      solution: ({ d, r, g }) => [{ math: tex`|\Delta E_p| = mgh = ${d.m} \times ${g} \times ${d.h} = ${fmtA(r.Ep)}\ ${u('J')}` }],
      markscheme: ({ r }) => [{ mark: tex`$|\Delta E_p| = ${fmtA(r.Ep)}\ ${u('J')}$` }],
    },
    {
      label: '(b)',
      marks: 3,
      prompt: () => 'Calculate the speed of the ball when its centre has fallen through this height.',
      response: { kind: 'numeric', answer: 'v', symbol: 'v', unit: 'm s-1', positive: true },
      solution: ({ d, r, g }) => [
        {
          text: 'The ball rolls without slipping, so friction does no work on it and mechanical energy is conserved. The gravitational potential energy lost becomes translational and rotational kinetic energy.',
          math: tex`|\Delta E_p| = \tfrac{1}{2}mv^2 + \tfrac{1}{2}I\omega^2`,
        },
        {
          text: 'Rolling without slipping means $v = \\omega r$, so the rotational term is $\\tfrac{1}{2}\\left(\\tfrac{2}{5}mr^2\\right)\\left(\\tfrac{v}{r}\\right)^2 = \\tfrac{1}{5}mv^2$.',
          math: tex`|\Delta E_p| = \tfrac{1}{2}mv^2 + \tfrac{1}{5}mv^2 = \tfrac{7}{10}mv^2 \quad\Rightarrow\quad v = \sqrt{\frac{10\,|\Delta E_p|}{7m}} = \sqrt{\frac{10 \times ${fmtW(r.Ep)}}{7 \times ${d.m}}} = ${fmtA(r.v)}\ ${u('m s-1')}`,
        },
        {
          text: `The mass and radius cancel: $v = \\sqrt{10gh/7}$. A block sliding down a frictionless slope from the same height would reach $\\sqrt{2gh} = ${fmtA(r.vSlide)}\\ ${u('m s-1')}$, faster, because none of its energy goes into rotation.`,
          math: tex`v = \sqrt{\frac{10 \times ${g} \times ${d.h}}{7}} = ${fmtA(r.v__direct)}\ ${u('m s-1')}`,
        },
      ],
      markscheme: ({ r }) => [
        { mark: 'Energy: $|\\Delta E_p| = \\tfrac{1}{2}mv^2 + \\tfrac{1}{2}I\\omega^2$' },
        { mark: 'Use of $\\omega = v/r$ with $I = \\tfrac{2}{5}mr^2$' },
        { mark: tex`$v = ${fmtA(r.v)}\ ${u('m s-1')}$` },
        { note: 'Allow ECF from (a).' },
      ],
    },
    {
      label: '(c)',
      marks: 1,
      prompt: () => 'Calculate the angular speed of the ball at this point.',
      response: { kind: 'numeric', answer: 'w', symbol: '\\omega', unit: 'rad s-1', positive: true },
      solution: ({ d, r }) => [{ math: tex`\omega = \frac{v}{r} = \frac{${fmtW(r.v)}}{${d.r}} = ${fmtA(r.w)}\ ${u('rad s-1')}` }],
      markscheme: ({ r }) => [{ mark: tex`$\omega = ${fmtA(r.w)}\ ${u('rad s-1')}$` }, { note: 'Allow ECF from (b).' }],
    },
    {
      label: '(d)',
      marks: 2,
      prompt: () => 'Calculate the rotational kinetic energy of the ball at this point.',
      response: { kind: 'numeric', answer: 'Erot', symbol: 'E_{\\text{rot}}', unit: 'J', positive: true },
      solution: ({ d, r }) => [
        {
          math: tex`E_{\text{rot}} = \tfrac{1}{2}I\omega^2 = \tfrac{1}{2} \times \tfrac{2}{5} \times ${d.m} \times ${d.r}^2 \times ${fmtW(r.w)}^2 = ${fmtA(r.Erot)}\ ${u('J')}`,
        },
        {
          text: 'Check: the rotational energy is $\\tfrac{1}{5}mv^2$ out of a total of $\\tfrac{7}{10}mv^2$, so it is always $\\tfrac{2}{7}$ of the energy lost.',
          math: tex`E_{\text{rot}} = \tfrac{2}{7} \times ${fmtW(r.Ep)} = ${fmtA(r.Erot__share)}\ ${u('J')}`,
        },
      ],
      markscheme: ({ r }) => [{ mark: 'Use of $E_{\\text{rot}} = \\tfrac{1}{2}I\\omega^2$ with $I = \\tfrac{2}{5}mr^2$' }, { mark: tex`$E_{\text{rot}} = ${fmtA(r.Erot)}\ ${u('J')}$` }, { note: 'Allow ECF from (a) or (c).' }],
    },
  ],
});
