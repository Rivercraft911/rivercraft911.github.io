// The boring page's boxes: River's hardware through the planet's own renderer (gpu/mesh.ts), on a page with no film.
// One device and one Mesh serve the page; a box is a canvas they draw to in turn, and only while it is on screen and
// something in it moves. A box holds parts: models at their places in an assembly (metres; a model's own x and z laid
// along `x` and `z`), each with how far it goes when the box is clicked apart (`out`). It turns by itself, slowly;
// a drag turns it, a click takes it apart or puts it back, and the camera stands back as far as what it holds needs.
import { Mesh, model, type Model, type Placed, type Solids } from '../gpu/mesh'

type V = number[]
type Part = { id: string; at: V; x: V; y: V; z: V; out: V }
const part = (id: string, at: V = [0, 0, 0], x: V = [1, 0, 0], z: V = [0, 0, 1], out: V = [0, 0, 0]): Part => ({ id, at, x, y: [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]], z, out })
// Pigeon Vision's camera section as it is built (world/sites/launch.ts says where each number comes from): the carrier
// at its KiCad origin, the CM5 on MP1, Yapogee S3 on its landing J13, the cameras 34 mm over the board, lenses outward.
const SCENES: Record<string, Part[]> = {
  pigeon: [
    part('pigeon-carrier'),
    part('pigeon-cm5', [0.01325, 0.0035, -0.021875], [0, 0, -1], [1, 0, 0], [0, 0.03, 0]),
    part('yapogee-s3', [-0.001115, 0.0016, 0.03405], [-1, 0, 0], [0, 0, -1], [0, 0.06, 0]),
    part('pigeon-camera', [0, 0.034, 0.05846], [0, 0, 1], [-1, 0, 0], [0, 0.01, 0.03]),
    part('pigeon-camera', [0, 0.034, -0.05846], [0, 0, -1], [1, 0, 0], [0, 0.01, -0.03]),
  ],
}

const LENS = 3.6 // 1/tan of half the field of view: a long lens, so a board's far edge is nearly as big as its near one
const TIGHT = 0.86 // of the distance that shows the whole sphere: a sphere of spheres is generous, and the thing should fill its box
const SPIN = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 0.22 // rad/s, left alone
const SUN = [-0.42, 0.74, 0.52] // toward the lamp, which stands still while the camera goes round

type Box = {
  el: HTMLElement
  cv: HTMLCanvasElement
  ctx: GPUCanvasContext
  parts: Part[]
  models: (Model | undefined)[]
  items: Placed[]
  fit: number[][] // what it holds, together and apart: centre and radius
  yaw: number
  pitch: number
  vel: number // of its yaw
  open: number[] // how far apart, through two lags
  to: number
  held: boolean
  seen: boolean
  dirty: boolean
  live: boolean // drawn once, so its still picture can go
}

const blitWGSL = /* wgsl */ `
@group(0) @binding(0) var src: texture_2d<f32>;
@vertex fn vs(@builtin(vertex_index) i: u32) -> @builtin(position) vec4f {
  return vec4f(f32((i << 1u) & 2u) * 2.0 - 1.0, f32(i & 2u) * 2.0 - 1.0, 0.0, 1.0);
}
// The mesh's light onto the page: its luminance shouldered into white with the hue held (post.wgsl's, for a peak of
// 1), sRGB's curve, and as much of the pixel as the thing covers, so the page shows round it.
@fragment fn fs(@builtin(position) p: vec4f) -> @location(0) vec4f {
  let s = textureLoad(src, vec2i(p.xy), 0);
  let a = clamp(s.a, 0.0, 1.0);
  let e = max(s.rgb, vec3f(0.0)) / max(a, 1e-4);
  let l = dot(e, vec3f(0.2126, 0.7152, 0.0722));
  let x = max(l - 0.5, 0.0);
  let f = min(l, 0.5 + x / (1.0 + 2.0 * x));
  let w = clamp(2.0 * f - 1.0, 0.0, 1.0);
  var c = mix(e * (f / max(l, 1e-9)), vec3f(f), w * w);
  let m = max(c.r, max(c.g, c.b));
  if (m > 1.0) { c = f + (c - f) * ((1.0 - f) / (m - f)); }
  c = select(12.92 * c, 1.055 * pow(max(c, vec3f(0.0)), vec3f(1.0 / 2.4)) - 0.055, c > vec3f(0.0031308));
  return vec4f(c * a, a);
}`

const cam = new Float32Array(16), eye = [0, 0, 0]
const solids: Solids = {
  cam,
  near: 1e-3,
  items: [],
  sun: [...SUN, 22],
  sunc: [1, 0.97, 0.93, 0.13],
  sky: [1.5, 1.6, 1.8, 0.55, 0.58, 0.64, 0.14, 0.14, 0.15], // a studio's: a bright ceiling, a dim wall, a dark floor
  up: [0, 1, 0],
  shadow: [0, 0, 0, 1],
}

// Every box on the page, once the page can draw them at all; a box that cannot be drawn keeps its still picture.
export async function boxes(els: Iterable<HTMLElement>) {
  const adapter = await navigator.gpu?.requestAdapter()
  if (!adapter) return
  const device = await adapter.requestDevice()
  const mesh = new Mesh(device, false), format = navigator.gpu.getPreferredCanvasFormat()
  await mesh.compile()
  const module = device.createShaderModule({ code: blitWGSL })
  const blit = device.createRenderPipeline({ layout: 'auto', vertex: { module, entryPoint: 'vs' }, fragment: { module, entryPoint: 'fs', targets: [{ format }] } })
  // nothing behind the solids: the field's ray lengths, all of them far
  const far = device.createTexture({ size: [1, 1], format: 'r32float', usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST })
  device.queue.writeTexture({ texture: far }, new Float32Array([1e30]), {}, [1, 1])
  const farView = far.createView()
  let shown: GPUTextureView | undefined, group: GPUBindGroup

  const all: Box[] = []
  let raf = 0, then = 0, dense = Math.min(devicePixelRatio, 2), late = 0
  const wake = () => (raf ||= requestAnimationFrame(frame))

  function draw(b: Box, dt: number) {
    const f = 1 - Math.exp(-6 * dt), o = b.open
    o[0] += (b.to - o[0]) * f, o[1] += (o[0] - o[1]) * f
    if (!b.held) (b.vel += (SPIN - b.vel) * (1 - Math.exp(-dt / 0.9))), (b.yaw += b.vel * dt)
    const still = !b.held && Math.abs(b.vel - SPIN) < 1e-3 && Math.abs(b.to - o[1]) < 1e-3
    if (still && !SPIN && !b.dirty) return false
    b.dirty = false
    const w = Math.round(b.cv.clientWidth * dense), h = Math.round(b.cv.clientHeight * dense)
    if (!w || !h) return !still
    if (b.cv.width !== w || b.cv.height !== h) (b.cv.width = w), (b.cv.height = h)

    // the camera: round the middle of what the box holds, as far back as its whole sphere needs
    const s = o[1], A = b.fit[0], B = b.fit[1], r = A[3] + (B[3] - A[3]) * s, d = r * Math.hypot(LENS, 1) * TIGHT * Math.max(1, h / w)
    const cp = Math.cos(b.pitch), sp = Math.sin(b.pitch), cy = Math.cos(b.yaw), sy = Math.sin(b.yaw)
    ;(eye[0] = cp * sy * d), (eye[1] = sp * d), (eye[2] = cp * cy * d) // from the middle
    ;(cam[3] = LENS), (cam[4] = cy), (cam[6] = -sy) // its right; its up; the way it looks
    ;(cam[8] = -sp * sy), (cam[9] = cp), (cam[10] = -sp * cy)
    ;(cam[12] = -cp * sy), (cam[13] = -sp), (cam[14] = -cp * cy)
    solids.near = Math.max(d - 1.6 * r, d * 0.02)
    const sh = solids.shadow as number[]
    ;(sh[0] = -eye[0]), (sh[1] = -eye[1]), (sh[2] = -eye[2]), (sh[3] = r * 1.02)
    for (let i = 0; i < b.parts.length; i++) {
      const p = b.parts[i], m = b.items[i].m as number[]
      for (let q = 0; q < 3; q++) (m[q * 4] = p.x[q]), (m[q * 4 + 1] = p.y[q]), (m[q * 4 + 2] = p.z[q]), (m[q * 4 + 3] = p.at[q] + p.out[q] * s - (A[q] + (B[q] - A[q]) * s) - eye[q])
    }
    solids.items = b.items
    const enc = device.createCommandEncoder()
    mesh.render(enc, solids, w, h, farView)
    if (!mesh.view) return true
    if (shown !== mesh.view) (shown = mesh.view), (group = device.createBindGroup({ layout: blit.getBindGroupLayout(0), entries: [{ binding: 0, resource: shown }] }))
    const pass = enc.beginRenderPass({ colorAttachments: [{ view: b.ctx.getCurrentTexture().createView(), loadOp: 'clear', storeOp: 'store', clearValue: [0, 0, 0, 0] }] })
    pass.setPipeline(blit), pass.setBindGroup(0, group), pass.draw(3), pass.end()
    device.queue.submit([enc.finish()])
    // a GPU that takes longer than a frame over one, thirty frames running, draws one pixel to the CSS pixel from then on
    const t0 = performance.now()
    if (dense > 1) device.queue.onSubmittedWorkDone().then(() => (late = performance.now() - t0 > 20 ? late + 1 : 0) > 30 && (dense = 1))
    if (!b.live) (b.live = true), b.el.classList.add('live')
    return !still || SPIN > 0
  }

  function frame(now: number) {
    raf = 0
    const dt = Math.min((now - then) / 1000 || 0, 0.05)
    then = now
    let more = false
    for (const b of all) if (b.seen && b.models.every(Boolean) && draw(b, dt)) more = true
    if (more) wake()
  }

  const load = (b: Box) =>
    b.parts.forEach((p, i) => {
      if (b.items[i]) return
      b.items[i] = { model: undefined as unknown as Model, m: new Array(12).fill(0) }
      model(device, `${import.meta.env.BASE_URL}media/models/${__MODEL_FILES__[p.id]}`, false).then((m) => {
        ;(b.models[i] = b.items[i].model = m)
        if (b.models.every(Boolean)) fit(b), (b.dirty = true), wake()
      }, () => {})
    })

  // Where its parts reach, together (0) and apart (1), each part a sphere: the middle of them, and the sphere round all.
  function fit(b: Box) {
    b.fit = [0, 1].map((s) => {
      const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity]
      const cs = b.parts.map((p, i) => {
        const m = b.models[i]!, v = [0, 1, 2].map((q) => (m.lo[q] + m.hi[q]) / 2)
        return [0, 1, 2].map((q) => {
          const w = p.x[q] * v[0] + p.y[q] * v[1] + p.z[q] * v[2] + p.at[q] + p.out[q] * s
          lo[q] = Math.min(lo[q], w - m.r), (hi[q] = Math.max(hi[q], w + m.r))
          return w
        })
      })
      const c = [0, 1, 2].map((q) => (lo[q] + hi[q]) / 2)
      return [...c, Math.max(...cs.map((w, i) => Math.hypot(w[0] - c[0], w[1] - c[1], w[2] - c[2]) + b.models[i]!.r))]
    })
  }

  const near = new IntersectionObserver((es) => {
    for (const e of es) {
      const b = all.find((b) => b.el === e.target)!
      if ((b.seen = e.isIntersecting)) load(b), (b.dirty = true), wake()
    }
  }, { rootMargin: '30%' })

  for (const el of els) {
    const cv = el.querySelector('canvas') ?? el.insertBefore(document.createElement('canvas'), el.firstChild)
    const ctx = cv.getContext('webgpu')
    if (!ctx) continue
    ctx.configure({ device, format, alphaMode: 'premultiplied' })
    const id = el.dataset.box!, parts = SCENES[id] ?? [part(id)]
    if (parts.some((p) => !__MODEL_FILES__[p.id])) continue
    const b: Box = { el, cv, ctx, parts, models: parts.map(() => undefined), items: [], fit: [], yaw: +(el.dataset.yaw ?? 0.6), pitch: +(el.dataset.pitch ?? 0.62), vel: SPIN, open: [0, 0], to: 0, held: false, seen: false, dirty: true, live: false }
    all.push(b)
    near.observe(el)

    const apart = parts.some((p) => p.out.some(Boolean))
    const toggle = () => apart && ((b.to = 1 - b.to), el.classList.toggle('apart', b.to > 0), wake())
    let px = 0, py = 0, moved = 0, last = 0
    cv.tabIndex = 0
    cv.addEventListener('pointerdown', (e) => {
      cv.setPointerCapture(e.pointerId)
      ;(b.held = true), (px = e.clientX), (py = e.clientY), (moved = 0), (last = e.timeStamp), (b.vel = 0)
    })
    cv.addEventListener('pointermove', (e) => {
      if (!b.held) return
      const dx = e.clientX - px, dy = e.clientY - py, dt = Math.max(e.timeStamp - last, 1) / 1000, k = 3.2 / cv.clientWidth
      ;(px = e.clientX), (py = e.clientY), (last = e.timeStamp), (moved += Math.abs(dx) + Math.abs(dy))
      b.yaw -= dx * k
      b.pitch = Math.min(1.5, Math.max(-1.5, b.pitch + dy * k))
      b.vel += (Math.max(-6, Math.min(6, (-dx * k) / dt)) - b.vel) * 0.4 // the flick it is let go with
      ;(b.dirty = true), wake()
    })
    const drop = (e: PointerEvent) => {
      if (!b.held) return
      b.held = false
      if (e.type === 'pointerup' && moved < 5) (b.vel = SPIN), toggle()
      wake()
    }
    cv.addEventListener('pointerup', drop)
    cv.addEventListener('pointercancel', drop)
    cv.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') (b.vel += e.key === 'ArrowLeft' ? 1.6 : -1.6), wake()
      else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') (b.pitch = Math.min(1.5, Math.max(-1.5, b.pitch + (e.key === 'ArrowUp' ? 0.15 : -0.15)))), (b.dirty = true), wake()
      else if (e.key === 'Enter' || e.key === ' ') toggle()
      else return
      e.preventDefault()
    })
  }
  addEventListener('resize', () => (all.forEach((b) => (b.dirty = true)), wake()))
}
