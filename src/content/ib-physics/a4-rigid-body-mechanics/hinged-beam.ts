import { defineQuestion } from '../../../engine/define';
import { cosD, fmtA, fmtW, sinD } from '../../../engine/numbers';
import { Q, tex, unitTex as u } from '../../../engine/units';

export default defineQuestion({
  id: 'ibp-a4-hinged-beam',
  version: 1,
  title: 'A hinged beam held up by a cable',
  courses: ['ib-physics-hl'],
  level: 'HL',
  topic: 'ibp.A.4',
  standards: ['ibp.A.4.2', 'ibp.A.4.1'],
  uses: ['ibp.A.2.2', 'ibp.A.2.3'],
  style: 'IB',
  paper: 'Paper 2 style',
  types: ['calculation'],
  difficulty: 3,

  params: {
    m: { min: 5, max: 20, step: 1, base: 12 },
    L: { min: 1.5, max: 3, step: 0.1, base: 2, dp: 1 },
    M: { min: 10, max: 40, step: 1, base: 20 },
    d: { min: 0.5, max: 2.5, step: 0.1, base: 1.5, dp: 1 },
    theta: { min: 25, max: 60, step: 1, base: 35 },
  },
  // The sign hangs well inside the beam.
  constraint: (p) => p.d >= 0.25 * p.L && p.d <= 0.85 * p.L,

  compute: (p, c) => {
    const g = c.g;
    const tauBeam = (p.m * g * p.L) / 2;
    const tauLoad = p.M * g * p.d;
    const T = (c.carry(tauBeam, 'tauBeam') + tauLoad) / (p.L * sinD(p.theta));
    const H = c.carry(T, 'T') * cosD(p.theta);
    const V = (p.m + p.M) * g - c.carry(T, 'T', 3) * sinD(p.theta);
    // Or take torques about the end of the beam, where the cable is attached.
    const V__torques = (p.m * g * (p.L / 2) + p.M * g * (p.L - p.d)) / p.L;
    return { tauBeam, tauLoad, T, H, V, V__torques };
  },

  stem: ({ d }) =>
    `A uniform horizontal beam of mass ${Q(d.m, 'kg')} and length ${Q(d.L, 'm')} is attached to a vertical wall by a hinge at one end. The other end of the beam is held up by a cable that makes an angle of ${Q(d.theta, 'deg')} with the beam and is fixed to the wall above the hinge. A sign of mass ${Q(d.M, 'kg')} hangs from the beam ${Q(d.d, 'm')} from the wall. The beam is in equilibrium.`,

  parts: [
    {
      label: '(a)',
      marks: 1,
      prompt: () => 'Calculate the torque about the hinge due to the weight of the beam.',
      response: { kind: 'numeric', answer: 'tauBeam', symbol: '\\tau', unit: 'N m', positive: true },
      solution: ({ d, r, g }) => [
        {
          text: 'The beam is uniform, so its weight acts at its centre, half its length from the hinge, perpendicular to the beam.',
          math: tex`\tau = mg \times \frac{L}{2} = ${d.m} \times ${g} \times \frac{${d.L}}{2} = ${fmtA(r.tauBeam)}\ ${u('N m')}`,
        },
      ],
      markscheme: ({ r }) => [{ mark: tex`$\tau = ${fmtA(r.tauBeam)}\ ${u('N m')}$` }],
    },
    {
      label: '(b)',
      marks: 3,
      prompt: () => 'Calculate the tension in the cable.',
      response: { kind: 'numeric', answer: 'T', symbol: 'T', unit: 'N', positive: true },
      solution: ({ d, r, g }) => [
        {
          text: 'Take torques about the hinge: the unknown force from the hinge then has no torque. The torque of the sign’s weight is',
          math: tex`\tau_{\text{sign}} = Mgd = ${d.M} \times ${g} \times ${d.d} = ${fmtW(r.tauLoad)}\ ${u('N m')}`,
        },
        {
          text: 'The cable pulls at the end of the beam, a distance $L$ from the hinge, at an angle $\\theta$ to the beam, so its torque is $TL\\sin\\theta$. In rotational equilibrium the clockwise and anticlockwise torques balance.',
          math: tex`TL\sin\theta = \tau_{\text{beam}} + \tau_{\text{sign}} \quad\Rightarrow\quad T = \frac{${fmtW(r.tauBeam)} + ${fmtW(r.tauLoad)}}{${d.L} \times \sin ${d.theta}^{\circ}} = ${fmtA(r.T)}\ ${u('N')}`,
        },
      ],
      markscheme: ({ r }) => [
        { mark: 'Torques taken about the hinge, including $Mgd$ for the sign' },
        { mark: 'Torque of the tension $= TL\\sin\\theta$' },
        { mark: tex`$T = ${fmtA(r.T)}\ ${u('N')}$` },
        { note: 'Allow ECF from (a).' },
      ],
    },
    {
      label: '(c)',
      marks: 1,
      prompt: () => 'Calculate the horizontal component of the force exerted by the hinge on the beam.',
      response: { kind: 'numeric', answer: 'H', symbol: 'F_H', unit: 'N', positive: true },
      solution: ({ d, r }) => [
        {
          text: 'The resultant force on the beam is also zero. Horizontally, only the cable and the hinge push or pull on the beam, so the hinge pushes the beam away from the wall with a force equal to the horizontal component of the tension.',
          math: tex`F_H = T\cos\theta = ${fmtW(r.T)} \times \cos ${d.theta}^{\circ} = ${fmtA(r.H)}\ ${u('N')}`,
        },
      ],
      markscheme: ({ r }) => [{ mark: tex`$F_H = ${fmtA(r.H)}\ ${u('N')}$` }, { note: 'Allow ECF from (b).' }],
    },
    {
      label: '(d)',
      marks: 2,
      prompt: () => 'Calculate the vertical component of the force exerted by the hinge on the beam.',
      response: { kind: 'numeric', answer: 'V', symbol: 'F_V', unit: 'N', positive: true },
      solution: ({ d, r, g }) => [
        {
          text: 'Vertically, the upward forces (the vertical component of the tension and the hinge force) balance the two weights.',
          math: tex`F_V = (m + M)g - T\sin\theta = (${d.m} + ${d.M}) \times ${g} - ${fmtW(r.T)} \times \sin ${d.theta}^{\circ} = ${fmtA(r.V)}\ ${u('N')}`,
        },
        {
          text: 'Check by taking torques about the end of the beam where the cable is attached: the cable then has no torque, and the hinge force acts a distance $L$ away.',
          math: tex`F_V = \frac{mg\,\tfrac{L}{2} + Mg(L - d)}{L} = ${fmtA(r.V__torques)}\ ${u('N')}`,
        },
      ],
      markscheme: ({ r }) => [{ mark: 'Vertical forces balance: $F_V + T\\sin\\theta = (m + M)g$' }, { mark: tex`$F_V = ${fmtA(r.V)}\ ${u('N')}$` }, { note: 'Allow ECF from (b).' }],
    },
  ],
});
