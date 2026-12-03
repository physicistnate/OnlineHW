import { defineQuestion } from '../../../engine/define';
import { fmtA, fmtW } from '../../../engine/numbers';
import { Q, tex, unitTex as u } from '../../../engine/units';
import { IB } from '../constants';

const DEG = Math.PI / 180;

interface P {
  n1: number;
  n2: number;
  th: number;
}

const critical = (p: P) => Math.asin(p.n2 / p.n1) / DEG;
const refracted = (p: P) => Math.asin(Math.sin(p.th * DEG) / p.n1) / DEG;
/** Angle of incidence at the core–cladding boundary. */
const incidence = (p: P) => 90 - refracted(p);
const guided = (p: P) => incidence(p) > critical(p);

export default defineQuestion({
  id: 'ibp-c3-optical-fibre',
  version: 1,
  title: 'Light in an optical fibre: refraction, critical angle and total internal reflection',
  courses: ['ib-physics-sl'],
  topic: 'ibp.C.3',
  standards: ['ibp.C.3.2', 'ibp.C.3.3', 'ibp.C.3.1'],
  style: 'IB',
  paper: 'Paper 2 style',
  types: ['calculation', 'multiple-choice'],
  difficulty: 2,

  params: {
    n1: { choices: [1.48, 1.5], base: 1.48, dp: 2 },
    n2: { choices: [1.44, 1.46], base: 1.46, dp: 2 },
    th: { choices: [8, 12, 16, 24], base: 16 },
  },
  // Keep clear of the borderline case, where rounding could decide the answer to (e).
  constraint: (p) => Math.abs(incidence(p) - critical(p)) >= 1,

  compute: (p, c) => {
    const v = IB.c / p.n1;
    const thc = critical(p);
    const thr = refracted(p);
    const inc = 90 - c.carry(thr, 'thr', 3);
    return { v, thc, thr, inc };
  },

  stem: ({ d }) =>
    `Internet data travels as pulses of infrared light along optical fibres. A fibre has a glass core of refractive index ${d.n1} surrounded by a cladding of refractive index ${d.n2}. A ray of light enters the flat end of the core from air at an angle of incidence of ${Q(d.th, 'deg')}, in the plane of the fibre's axis. Take the refractive index of air as 1.00.`,

  parts: [
    {
      label: '(a)',
      marks: 1,
      prompt: () => 'Calculate the speed of light in the core.',
      response: { kind: 'numeric', answer: 'v', symbol: 'v', unit: 'm s-1', positive: true },
      solution: ({ d, r }) => [{ math: tex`n = \frac{c}{v} \;\Rightarrow\; v = \frac{c}{n} = \frac{3.00 \times 10^{8}}{${d.n1}} = ${fmtA(r.v)}\ ${u('m s-1')}` }],
      markscheme: ({ r }) => [{ mark: tex`$v = ${fmtA(r.v)}\ ${u('m s-1')}$` }],
    },
    {
      label: '(b)',
      marks: 2,
      prompt: () => 'Calculate the critical angle at the boundary between the core and the cladding.',
      response: { kind: 'numeric', answer: 'thc', symbol: '\\theta_\\mathrm{c}', unit: 'deg', positive: true },
      solution: ({ d, r }) => [
        { text: 'At the critical angle the refracted ray would travel along the boundary (angle of refraction 90°):', math: tex`n_1\sin\theta_\mathrm{c} = n_2\sin 90^{\circ} \;\Rightarrow\; \sin\theta_\mathrm{c} = \frac{n_2}{n_1} = \frac{${d.n2}}{${d.n1}}` },
        { math: tex`\theta_\mathrm{c} = ${fmtA(r.thc)}^{\circ}` },
      ],
      markscheme: ({ r }) => [{ mark: '$\\sin\\theta_\\mathrm{c} = n_2/n_1$' }, { mark: tex`$\theta_\mathrm{c} = ${fmtA(r.thc)}^{\circ}$` }],
    },
    {
      label: '(c)',
      marks: 2,
      prompt: () => 'Calculate the angle of refraction of the ray as it enters the core.',
      response: { kind: 'numeric', answer: 'thr', symbol: '\\theta', unit: 'deg', positive: true },
      solution: ({ d, r }) => [{ math: tex`1.00\sin ${d.th}^{\circ} = ${d.n1}\sin\theta \;\Rightarrow\; \sin\theta = \frac{\sin ${d.th}^{\circ}}{${d.n1}} \;\Rightarrow\; \theta = ${fmtA(r.thr)}^{\circ}` }],
      markscheme: ({ r }) => [{ mark: 'Snell’s law at the end face' }, { mark: tex`$\theta = ${fmtA(r.thr)}^{\circ}$` }],
    },
    {
      label: '(d)',
      marks: 1,
      prompt: () => 'The end face is perpendicular to the core–cladding boundary. Calculate the angle of incidence of the ray when it reaches the core–cladding boundary.',
      response: { kind: 'numeric', answer: 'inc', symbol: 'i', unit: 'deg', positive: true },
      solution: ({ r }) => [{ text: 'The normal to the boundary is perpendicular to the normal to the end face, so the two angles add up to 90°:', math: tex`i = 90^{\circ} - ${fmtW(r.thr)}^{\circ} = ${fmtA(r.inc)}^{\circ}` }],
      markscheme: ({ r }) => [{ mark: tex`$i = ${fmtA(r.inc)}^{\circ}$` }, { note: 'Allow ECF from (c).' }],
    },
    {
      label: '(e)',
      marks: 1,
      prompt: () => 'What happens to the ray at the core–cladding boundary?',
      response: {
        kind: 'mcq',
        ordered: true,
        options: ({ p }) => [
          { text: 'It is totally internally reflected, because its angle of incidence is greater than the critical angle.', correct: guided(p) },
          { text: 'It is totally internally reflected, because the cladding has a lower refractive index than the core, whatever the angle.' },
          { text: 'It is partly refracted into the cladding, because its angle of incidence is less than the critical angle.', correct: !guided(p) },
          { text: 'It passes straight into the cladding without changing direction.' },
        ],
      },
      solution: ({ p }) => [
        {
          text: guided(p)
            ? 'The angle of incidence in (d) is greater than the critical angle in (b), so all the light is reflected back into the core and the ray is guided along the fibre.'
            : 'The angle of incidence in (d) is less than the critical angle in (b), so some light is refracted out into the cladding at every reflection and the signal is lost. Only rays entering closer to the axis of the fibre are guided along it.',
        },
      ],
      markscheme: ({ p }) => [{ note: guided(p) ? 'Total internal reflection: i > θc.' : 'Partial refraction: i < θc.' }],
    },
  ],
});
