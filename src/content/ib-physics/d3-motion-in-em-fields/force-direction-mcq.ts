import { defineQuestion } from '../../../engine/define';

type Vec = [number, number, number];
/** East, north and up as x, y and z. */
const VEC: Record<string, Vec> = { north: [0, 1, 0], east: [1, 0, 0], south: [0, -1, 0], west: [-1, 0, 0], up: [0, 0, 1], down: [0, 0, -1] };
const cross = (a: Vec, b: Vec): Vec => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const nameOf = (v: Vec) => Object.keys(VEC).find((k) => VEC[k].every((x, i) => x === v[i]))!;
const OPPOSITE: Record<string, string> = { north: 'south', south: 'north', east: 'west', west: 'east' };
const CAP = (s: string) => s[0].toUpperCase() + s.slice(1);

/** Direction of v × B, and of the force on the particle. */
function directions(v: string, B: string, particle: string) {
  const vxB = nameOf(cross(VEC[v], VEC[B]));
  return { vxB, force: particle === 'electron' ? OPPOSITE[vxB] : vxB };
}

export default defineQuestion({
  id: 'ibp-d3-force-direction-mcq',
  version: 1,
  title: 'The direction of the magnetic force on a moving charge',
  courses: ['ib-physics-sl'],
  topic: 'ibp.D.3',
  standards: ['ibp.D.3.2'],
  style: 'IB',
  paper: 'Paper 1A style (multiple choice)',
  types: ['multiple-choice'],
  difficulty: 2,

  params: {
    v: { choices: ['north', 'east', 'south', 'west'], base: 'north' },
    B: { choices: ['up', 'down'], base: 'down' },
    particle: { choices: ['proton', 'electron'], base: 'electron' },
  },

  compute: () => ({}),

  stem: ({ p }) =>
    `${p.particle === 'electron' ? 'An electron' : 'A proton'} moves horizontally due ${p.v} through a uniform magnetic field that points vertically ${p.B === 'up' ? 'upwards' : 'downwards'}. In which direction is the magnetic force on the ${p.particle}?`,

  parts: [
    {
      label: '',
      marks: 1,
      prompt: () => '',
      response: {
        kind: 'mcq',
        ordered: true,
        options: ({ p }) => {
          const { force } = directions(p.v, p.B, p.particle);
          return ['north', 'east', 'south', 'west'].map((dir) => (dir === force ? { text: `Due ${dir}`, correct: true } : { text: `Due ${dir}` }));
        },
      },
      solution: ({ p }) => {
        const { vxB, force } = directions(p.v, p.B, p.particle);
        return [
          {
            text: 'The magnetic force on a moving charge is perpendicular to both its velocity and the field: $\\vec{F} = q\\vec{v} \\times \\vec{B}$. For a positive charge, point the fingers of the right hand along the velocity and curl them towards the field: the thumb gives the direction of the force.',
          },
          {
            text: `For a positive charge moving ${p.v} in a field pointing ${p.B}, this gives a force due ${vxB}. ${
              p.particle === 'electron'
                ? `The electron is negative, so the force on it is reversed: due ${force}.`
                : `The proton is positive, so the force on it is due ${force}.`
            }`,
          },
          {
            text: `${CAP(OPPOSITE[force])} would be the direction for a particle of the opposite charge. The force cannot point ${p.v} or ${OPPOSITE[p.v]}, along the line of motion, because a magnetic force is always perpendicular to the velocity.`,
          },
        ];
      },
      markscheme: () => [{ note: 'F = qv × B; reversed for a negative charge; always perpendicular to v.' }],
    },
  ],
});
