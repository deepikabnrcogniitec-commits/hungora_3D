import * as THREE from 'three'
import { Builder, box, cyl, lathe, model } from '../core/geometry'

export const plate = model(() =>
  new Builder()
    .add('porcelain', lathe([[0, 0.004], [0.07, 0.004], [0.08, 0], [0.085, 0.004], [0.135, 0.016], [0.138, 0.019], [0.134, 0.0205], [0.092, 0.0105], [0.084, 0.0085], [0, 0.0085]], 64))
    .build(),
)

export const slatePlate = model(() =>
  new Builder()
    .add('slate', lathe([[0, 0.004], [0.075, 0.004], [0.11, 0.02], [0.118, 0.033], [0.1155, 0.035], [0.107, 0.0235], [0.078, 0.0095], [0, 0.009]], 64))
    .build(),
)

export const wineGlass = model(() =>
  new Builder()
    .add('glass', lathe([[0, 0], [0.036, 0], [0.036, 0.0015], [0.008, 0.005], [0.004, 0.012], [0.0035, 0.085], [0.01, 0.095], [0.032, 0.115], [0.041, 0.145], [0.038, 0.18], [0.033, 0.215], [0.0322, 0.215], [0.037, 0.18], [0.0398, 0.145], [0.031, 0.1168], [0, 0.099]], 40))
    .add('water', lathe([[0, 0.1], [0.03, 0.1172], [0.0388, 0.143], [0.038, 0.144], [0, 0.144]], 32))
    .build(),
)

export const tumbler = model(() =>
  new Builder()
    .add('glass', lathe([[0, 0], [0.028, 0], [0.034, 0.012], [0.036, 0.05], [0.034, 0.092], [0.0328, 0.092], [0.0346, 0.05], [0.032, 0.014], [0, 0.01]], 36))
    .add('water', lathe([[0, 0.0105], [0.031, 0.0145], [0.0342, 0.05], [0.0338, 0.06], [0, 0.06]], 28))
    .build(),
)

function blade(draw: (s: THREE.Shape) => void, thickness = 0.0018) {
  const s = new THREE.Shape()
  draw(s)
  const g = new THREE.ExtrudeGeometry(s, { depth: thickness, bevelEnabled: true, bevelSize: 0.0007, bevelThickness: 0.0006, bevelSegments: 2, curveSegments: 10 })
  g.rotateX(-Math.PI / 2)
  return g
}

const handle = (s: THREE.Shape, neck: number) => {
  s.moveTo(-0.0055, -0.1)
  s.quadraticCurveTo(0, -0.106, 0.0055, -0.1)
  s.quadraticCurveTo(0.005, -0.03, 0.0024, neck)
}

/** Fork, knife and spoon laid flat, pointing away from the guest (toward −z). */
export const cutlery = model(() => {
  const fork = blade((s) => {
    handle(s, 0.03)
    s.quadraticCurveTo(0.012, 0.042, 0.0115, 0.056)
    for (let i = 0; i < 4; i++) {
      const x = 0.0115 - i * 0.0067
      s.lineTo(x, 0.094)
      s.lineTo(x - 0.0029, 0.094)
      s.lineTo(x - 0.0029, 0.058)
      if (i < 3) s.lineTo(x - 0.0067, 0.058)
    }
    s.quadraticCurveTo(-0.012, 0.042, -0.0024, 0.03)
    s.quadraticCurveTo(-0.005, -0.03, -0.0055, -0.1)
  })
  const knife = blade((s) => {
    s.moveTo(-0.0055, -0.1)
    s.quadraticCurveTo(0, -0.106, 0.0055, -0.1)
    s.lineTo(0.0045, 0.01)
    s.quadraticCurveTo(0.011, 0.04, 0.0085, 0.09)
    s.quadraticCurveTo(0.004, 0.106, -0.003, 0.108)
    s.lineTo(-0.0045, 0.01)
    s.closePath()
  })
  const spoon = blade((s) => {
    handle(s, 0.04)
    s.bezierCurveTo(0.024, 0.055, 0.02, 0.104, 0, 0.106)
    s.bezierCurveTo(-0.02, 0.104, -0.024, 0.055, -0.0024, 0.04)
    s.quadraticCurveTo(-0.005, -0.03, -0.0055, -0.1)
  })
  return new Builder()
    .add('steel', fork, { p: [-0.175, 0, 0] })
    .add('steel', knife, { p: [0.17, 0, 0] })
    .add('steel', spoon, { p: [0.2, 0, 0] })
    .build()
})

export const napkin = model(() =>
  new Builder()
    .add('napkin', box(0.09, 0.008, 0.19, 0.0035), { p: [0, 0.004, 0] })
    .add('napkin', box(0.086, 0.006, 0.184, 0.0028), { p: [0.003, 0.0105, 0.002], r: [0, 0.03, 0] })
    .build(),
)

/** One complete place setting, origin at the plate centre, guest sitting at +z. */
export const placeSetting = model(() =>
  new Builder()
    .use(plate())
    .use(cutlery(), { p: [0, 0.001, 0.01] })
    .use(wineGlass(), { p: [0.17, 0, -0.17] })
    .use(tumbler(), { p: [0.085, 0, -0.205] })
    .use(napkin(), { p: [0, 0.009, 0.005], r: [0, 0.12, 0], s: 0.8 })
    .build(),
)

/** Cordless brass table lamp, matching the one in the Hungora rooftop film. */
export const tableLamp = model(() =>
  new Builder()
    .add('brass', lathe([[0, 0], [0.052, 0], [0.054, 0.003], [0.054, 0.02], [0.05, 0.024], [0.014, 0.026], [0.013, 0.24], [0, 0.24]], 40))
    .add('brass', lathe([[0, 0.292], [0.07, 0.29], [0.084, 0.284], [0.086, 0.276], [0.086, 0.258], [0.0835, 0.256], [0.08, 0.27], [0, 0.272]], 48))
    .add('bulb', cyl(0.074, 0.074, 0.002, 32), { p: [0, 0.266, 0] })
    .build(),
)

export const candle = model(() =>
  new Builder()
    .add('candle', lathe([[0, 0], [0.032, 0], [0.034, 0.004], [0.034, 0.078], [0.03, 0.082], [0.02, 0.078], [0, 0.076]], 24))
    .add('flame', new THREE.SphereGeometry(0.0085, 12, 12), { p: [0, 0.098, 0], s: [0.8, 2, 0.8] })
    .build(),
)

export const votive = model(() =>
  new Builder()
    .add('glass', lathe([[0, 0], [0.045, 0], [0.047, 0.004], [0.047, 0.12], [0.045, 0.12], [0.045, 0.006], [0, 0.006]], 28))
    .use(candle(), { p: [0, 0.006, 0], s: 0.85 })
    .build(),
)

/** Folded card that stands on a table. The printed face is added by the scene that uses it. */
export const tentCard = model(() =>
  new Builder()
    .add('black', box(0.1, 0.12, 0.003), { p: [0, 0.057, 0.022], r: [-0.33, 0, 0] })
    .add('black', box(0.1, 0.12, 0.003), { p: [0, 0.057, -0.022], r: [0.33, 0, 0] })
    .build(),
)
