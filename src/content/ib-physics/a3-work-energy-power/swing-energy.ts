import { defineQuestion } from '../../../engine/define';
import { cosD, fmtA, fmtW } from '../../../engine/numbers';
import { Q, tex, unitTex as u } from '../../../engine/units';

export default defineQuestion({
  id: 'ibp-a3-swing-energy',
  version: 1,
  title: 'Energy on a playground swing',
  courses: ['ib-physics-sl'],
  topic: 'ibp.A.3',
  standards: ['ibp.A.3.4', 'ibp.A.3.3', 'ibp.A.3.1'],
  uses: ['ibp.A.2.9'],
  style: 'IB',
  paper: 'Paper 2 style',
  types: ['calculation'],
  difficulty: 2,

  params: {
    m: { min: 20, max: 40, step: 1, base: 28 },
    L: { min: 1.8, max: 3, step: 0.1, base: 2.4, dp: 1 },
    theta: { min: 30, max: 50, step: 1, base: 40 },
    vm: { min: 1.5, max: 4.5, step: 0.1, base: 2.9, dp: 1 },
  },
  // The later speed is 70% to 92% of the speed without energy losses.
  constraint: (p) => {
    const ratio = p.vm / Math.sqrt(2 * 9.8 * p.L * (1 - cosD(p.theta)));
    return ratio >= 0.7 && ratio <= 0.92;
  },

  compute: (p, c) => {
    const g = c.g;
    const h = c.carry(p.L * (1 - cosD(p.theta)), undefined, 3);
    const Ep = p.m * g * h;
    const v = Math.sqrt((2 * c.carry(Ep, 'Ep')) / p.m);
    // Or straight from the height: the mass cancels.
    const v__height = Math.sqrt(2 * g * h);
    const T = p.m * g + (p.m * c.carry(v, 'v') ** 2) / p.L;
    const Ek = 0.5 * p.m * p.vm ** 2;
    // Two similar energies are subtracted, so students keep at least 3 s.f. of each.
    const Ediss = c.carry(Ep, 'Ep', 3) - c.carry(Ek, undefined, 4);
    c.assume(Ediss > 0);
    return { h, Ep, v, v__height, T, Ek, Ediss };
  },

  stem: ({ d }) =>
    `A child sits on a playground swing. The seat hangs from two chains, and the child and seat can be treated as a point mass of ${Q(d.m, 'kg')} at a distance of ${Q(d.L, 'm')} below the pivot. The swing is pulled back until the chains make an angle of ${Q(d.theta, 'deg')} with the vertical, and is then released from rest.`,

  parts: [
    {
      label: '(a)',
      marks: 2,
      prompt: () => 'Calculate the decrease in gravitational potential energy of the child and seat between the release and the lowest point of the swing.',
      response: { kind: 'numeric', answer: 'Ep', symbol: '|\\Delta E_p|', unit: 'J', positive: true },
      solution: ({ d, r, g }) => [
        {
          text: 'At the lowest point the seat is a distance $L$ below the pivot. At the release point it is $L\\cos\\theta$ below the pivot, so it falls through',
          math: tex`h = L - L\cos\theta = ${d.L} \times (1 - \cos ${d.theta}^{\circ}) = ${fmtW(r.h)}\ ${u('m')}`,
        },
        {
          math: tex`|\Delta E_p| = mgh = ${d.m} \times ${g} \times ${fmtW(r.h)} = ${fmtA(r.Ep)}\ ${u('J')}`,
        },
      ],
      markscheme: ({ r }) => [{ mark: tex`$h = L(1 - \cos\theta) = ${fmtW(r.h)}\ ${u('m')}$` }, { mark: tex`$|\Delta E_p| = ${fmtA(r.Ep)}\ ${u('J')}$` }],
    },
    {
      label: '(b)',
      marks: 2,
      prompt: () => 'Assume that no energy is dissipated. Calculate the speed of the seat at the lowest point.',
      response: { kind: 'numeric', answer: 'v', symbol: 'v', unit: 'm s-1', positive: true },
      solution: ({ d, r, g }) => [
        {
          text: 'With no energy dissipated, all the gravitational potential energy lost becomes kinetic energy.',
          math: tex`\tfrac{1}{2}mv^2 = |\Delta E_p| \quad\Rightarrow\quad v = \sqrt{\frac{2|\Delta E_p|}{m}} = \sqrt{\frac{2 \times ${fmtW(r.Ep)}}{${d.m}}} = ${fmtA(r.v)}\ ${u('m s-1')}`,
        },
        {
          text: 'Check: the mass cancels, so $v = \\sqrt{2gh}$.',
          math: tex`v = \sqrt{2 \times ${g} \times ${fmtW(r.h)}} = ${fmtA(r.v__height)}\ ${u('m s-1')}`,
        },
      ],
      markscheme: ({ r }) => [{ mark: '$\\tfrac{1}{2}mv^2 = |\\Delta E_p|$' }, { mark: tex`$v = ${fmtA(r.v)}\ ${u('m s-1')}$` }, { note: 'Allow ECF from (a).' }],
    },
    {
      label: '(c)',
      marks: 2,
      prompt: () => 'Calculate the total tension in the two chains as the seat passes through the lowest point.',
      response: { kind: 'numeric', answer: 'T', symbol: 'T', unit: 'N', positive: true },
      solution: ({ d, r, g }) => [
        {
          text: 'At the lowest point the seat moves in a circle of radius $L$ about the pivot, so the resultant force on it is the centripetal force, directed up towards the pivot. The tension must balance the weight and also provide this centripetal force.',
          math: tex`T - mg = \frac{mv^2}{L} \quad\Rightarrow\quad T = mg + \frac{mv^2}{L}`,
        },
        {
          math: tex`T = ${d.m} \times ${g} + \frac{${d.m} \times ${fmtW(r.v)}^2}{${d.L}} = ${fmtA(r.T)}\ ${u('N')}`,
        },
      ],
      markscheme: ({ r }) => [{ mark: 'Use of $T - mg = mv^2/L$' }, { mark: tex`$T = ${fmtA(r.T)}\ ${u('N')}$` }, { note: 'Allow ECF from (b).' }],
    },
    {
      label: '(d)',
      marks: 2,
      prompt: ({ d }) => `Nobody pushes the swing, and it gradually slows down. Some time later, the speed of the seat as it passes through the lowest point is ${Q(d.vm, 'm s-1')}. Calculate the total energy dissipated since the release.`,
      response: { kind: 'numeric', answer: 'Ediss', symbol: 'E', unit: 'J', positive: true },
      solution: ({ d, r }) => [
        {
          text: 'The kinetic energy at the lowest point is now',
          math: tex`E_k = \tfrac{1}{2}mv^2 = \tfrac{1}{2} \times ${d.m} \times ${d.vm}^2 = ${fmtW(r.Ek)}\ ${u('J')}`,
        },
        {
          text: 'At the release the swing had only the gravitational potential energy $|\\Delta E_p|$ above the lowest point. The difference has been dissipated, mainly by air resistance and friction at the pivots, as internal energy of the air and the swing.',
          math: tex`E = |\Delta E_p| - E_k = ${fmtW(r.Ep)} - ${fmtW(r.Ek)} = ${fmtA(r.Ediss)}\ ${u('J')}`,
        },
      ],
      markscheme: ({ r }) => [{ mark: tex`$E_k = ${fmtW(r.Ek)}\ ${u('J')}$` }, { mark: tex`$E = ${fmtA(r.Ediss)}\ ${u('J')}$` }, { note: 'Allow ECF from (a).' }],
    },
  ],
});
