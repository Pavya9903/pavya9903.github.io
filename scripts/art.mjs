import { createCanvas } from '@napi-rs/canvas'
import { writeFileSync } from 'node:fs'

const { cos, sin, PI, hypot } = Math
const tau = PI * 2
let seed = 123
function rand() {
  seed = (16807 * seed) % 2147483647
  return seed / 2147483647
}
function normal() {
  return rand() + rand() + rand() + rand() - 2
}
const times = 3
const surface = createCanvas(700 * times, 650 * times)
const ctx = surface.getContext('2d')
ctx.scale(times, times)

// Project a trefoil curve and its twisting tube of light into the hero.
const a = -0.24,
  b = 0.7,
  tilt = 0.15,
  radius = 0.76,
  twist = 1,
  sc = 73
function center(t) {
  const x = sin(t) + 2 * sin(2 * t),
    y = cos(t) - 2 * cos(2 * t),
    z = -1.45 * sin(3 * t)
  const u = x * cos(a) - z * sin(a),
    v = x * sin(a) + z * cos(a)
  const w = y * cos(b) - v * sin(b)
  return [u * cos(tilt) - w * sin(tilt), u * sin(tilt) + w * cos(tilt), y * sin(b) + v * cos(b)]
}
const point = (t, f, r = 1) => {
  const [x, y, z] = center(t)
  const [x1, y1, z1] = center(t + 0.00001)
  const dx = x1 - x,
    dy = y1 - y,
    dz = z1 - z
  const d = hypot(dx, dy),
    l = hypot(dx, dy, dz)
  const phi = f + t * twist + 0.7 * sin(3 * t)
  const rad = radius * r * (1 + 0.15 * cos(3 * t + 1.2) + 0.08 * sin(3 * f + t))
  const h = rad * cos(phi),
    k = rad * sin(phi)
  return [
    (x + (h * dy + (k * dx * dz) / l) / d) * sc,
    (y + (-h * dx + (k * dy * dz) / l) / d) * sc,
    z + (k * d) / l,
  ]
}
const W = surface.width,
  H = surface.height
const flux = new Float32Array(W * H)
const depth = new Float32Array(W * H).fill(-10)
function plot(p, r, power) {
  const x = (341 - p[0]) * times,
    y = (339 + p[1]) * times,
    z = p[2]
  const radius = r * times,
    rr = radius * radius
  for (let j = Math.max(0, Math.ceil(y - radius)); j <= y + radius && j < H; j++) {
    for (let i = Math.max(0, Math.ceil(x - radius)); i <= x + radius && i < W; i++) {
      let l = 1 - ((x - i) ** 2 + (y - j) ** 2) / rr
      if (l > 0) {
        const idx = i + j * W
        if (power === 0) depth[idx] = Math.max(z, depth[idx])
        else flux[idx] += power * (l * l) * Math.exp(Math.min(0, z - depth[idx]) * 1.8)
      }
    }
  }
}
// First pass builds the depth buffer to dim occluded filaments.
for (let i = 0; i < 180; i++) {
  for (let j = 0; j < 1100; j++) plot(point((tau * j) / 1100, (tau * i) / 180), 2, 0)
}
for (let i = 0; i < 300; i++) {
  const f = (tau * i) / 300
  let r = 1 + normal() * 0.02
  let power = rand() ** 2 * 1.35 + 0.05
  if (i % 7 === 0) {
    r += normal() * 0.28
    power *= 0.35
  }
  const dots = rand() < 0.36
  const k = dots ? 700 : 4500
  for (let j = 0; j < k; j++) {
    const t = (tau * j) / k
    const p = point(t, f, r)
    const light = (0.8 + 0.42 * cos(t * 5 + f * 2) + 0.2 * sin(t * 8 + f * 3)) * Math.exp(p[2] * 0.39)
    plot(p, dots ? 1.08 : 0.65, power * light * (dots ? rand() * 2 : 0.26))
  }
}
for (let i = 0; i < 42000; i++) {
  let p = point(rand() * tau, rand() * tau, 1 + normal() * (i % 3 ? 0.16 : 0.72))
  plot(p, rand() ** 5 * 1.6 + 0.42, rand() ** 3 * 2.5 * Math.exp(p[2] * 0.31))
}
function blur(data, radius) {
  const copy = new Float32Array(data.length)
  const out = new Float32Array(data.length)
  for (let j = 0; j < H; j++) {
    let sum = 0
    for (let i = -radius; i < W; i++) {
      sum +=
        (i + radius < W ? data[j * W + i + radius] : 0) - (i > radius ? data[j * W + i - radius - 1] : 0)
      if (i >= 0) copy[j * W + i] = sum / (radius * 2 + 1)
    }
  }
  for (let i = 0; i < W; i++) {
    let sum = 0
    for (let j = -radius; j < H; j++) {
      sum +=
        (j + radius < H ? copy[(j + radius) * W + i] : 0) -
        (j > radius ? copy[(j - radius - 1) * W + i] : 0)
      if (j >= 0) out[j * W + i] = sum / (radius * 2 + 1)
    }
  }
  return out
}
const bloom = blur(blur(flux, 6), 7),
  glow = blur(blur(flux, 46), 50)
for (const dark of [true, false]) {
  const img = ctx.createImageData(W, H)
  for (let i = 0; i < flux.length; i++) {
    const light = flux[i] + bloom[i] * 0.24 + glow[i] * 0.1
    if (dark) {
      img.data[4 * i] = 9 + 246 * (1 - Math.exp(-light * 2.6))
      img.data[4 * i + 1] = 9 + 246 * (1 - Math.exp(-light * 0.39))
      img.data[4 * i + 2] = 9 + 246 * (1 - Math.exp(-light * 0.095))
    } else {
      img.data[4 * i] = 255 - 77 * (1 - Math.exp(-light * 0.67))
      img.data[4 * i + 1] = 255 - 195 * (1 - Math.exp(-light * 2.7))
      img.data[4 * i + 2] = 255 - 250 * (1 - Math.exp(-light * 6))
    }
    img.data[4 * i + 3] = 255
  }
  ctx.putImageData(img, 0, 0)
  const screen = createCanvas(1540, 1430)
  const out = screen.getContext('2d')
  out.imageSmoothingQuality = 'high'
  out.drawImage(surface, 0, 0, screen.width, screen.height)
  writeFileSync(
    'public/trefoil-' + (dark ? 'dark' : 'light') + '.webp',
    screen.toBuffer('image/webp', 92),
  )
}
