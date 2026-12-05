import { Beam } from './beam/beam'
import { Audio } from './audio/audio'
import { LOOK, Phosphor } from './gpu/phosphor'
import { Timeline } from './acts/timeline'
import { input, space, view, type Frame } from './acts/scene'
import { choose, doors } from './acts/choose'
import { specimen } from './acts/specimen'
import { hook } from './acts/hook'
import { meander } from './acts/meander'
import { valley } from './acts/valley'
import { wrap } from './acts/wrap'
import { ascii, CHARS } from './acts/ascii'
import { dive } from './acts/dive'
import { arrive } from './acts/arrive'
import { load } from './beam/font'
import { edit } from './acts/edit'
import { ARRIVE, ASCII, DIVE, VALLEY, WRAP } from './acts/clock'
import { r01 } from './world/r01'
import { attach, loadModels, planet } from './world/planet'
import { deep } from './world/pages'

// A page a cache kept from an older build (GitHub Pages lets a page live 10 minutes): load the newest instead, at a
// URL no cache has seen.
if (import.meta.env.PROD)
  fetch(`${import.meta.env.BASE_URL}version.json`, { cache: 'no-store' })
    .then((r) => r.json())
    .then(({ id }: { id: string }) => {
      const u = new URL(location.href)
      if (id !== __BUILD__ && u.searchParams.get('v') !== id) u.searchParams.set('v', id), location.replace(u)
    })
    .catch(() => {})

const canvas = document.querySelector('canvas')!
const q = new URLSearchParams(location.search)
const beam = new Beam()
const audio = new Audio()
// The transmission: the scope's opening, the valley and its falls, the whirlpool and its text, the dive down its drain
// through the worlds into a black hole, the arrival out of the hole's dark into the planet's own air, and the planet,
// which is the portfolio. ?fall plays it from the lip of the falls on (the pool needs their history); ?dive from the
// drain's throat; ?arrive from the arrival. A deep link to a place (/<project>) skips it all and lands there.
const FILM = [hook, meander, valley, wrap, ascii, dive, arrive, planet]
// ?short: the transmission in about half the time, each scene cut to its best stretch and played a little faster
const SHORT = [
  edit(hook, [[0.45, 3.6, 1.6]]),
  edit(meander, [[0, 4.2, 2]]),
  edit(valley, [[0, 7, 2], [7, VALLEY, 1.3]]), // the valley quickly, the falls nearly as they are
  edit(wrap, [[0, WRAP, 1.3]]),
  edit(ascii, [[0, ASCII, 1.6]]),
  edit(dive, [[0, DIVE, 1.25]]),
  edit(arrive, [[0, ARRIVE, 1.2]]),
  planet,
]
const from = (s: typeof hook) => FILM.slice(FILM.indexOf(s))
const scenes = q.has('specimen')
  ? [specimen]
  : q.get('world') === 'r01'
    ? [r01]
    : q.get('world') === 'planet' || deep() >= 0 // a deep link to a place: the world, there
      ? [planet]
      : q.has('fall')
        ? from(valley)
        : q.has('dive')
          ? from(dive)
          : q.has('arrive')
            ? from(arrive)
            : q.has('short')
              ? SHORT
              : FILM
const timeline = new Timeline(scenes)
const frame: Frame = { ch: [] }
const look = { ...LOOK }

const gpu = await Phosphor.create(canvas, beam.max).catch(() => {
  document.body.classList.add('no-gpu')
  throw new Error('WebGPU unavailable')
})

load('tech').then((face) => gpu.glyphs(face, CHARS)) // the raster's character generator
attach(gpu.device)
// A GPU taken away under the page (a driver restarting, a laptop waking, its process dying) takes every texture with
// it: the page starts over, once. A machine that loses it again cannot hold it, and gets the short version.
gpu.device.lost.then((e) => {
  if (e.reason === 'destroyed') return
  if (sessionStorage.lost) return document.body.classList.add('no-gpu')
  sessionStorage.lost = 1
  location.reload()
})

let on = q.has('auto') || q.has('world') || deep() >= 0
let t = Number(q.get('t') ?? (q.has('fall') ? 7.5 : 0))
let speed = q.has('pause') ? 0 : 1
let last = performance.now()
let heard = q.has('auto') || q.has('rec') // the speakers wait for a gesture

function power() {
  if (heard) return
  on = heard = true
  audio.start().catch(() => {})
}

addEventListener('pointerdown', () => on && power())
addEventListener('keyup', () => on && power()) // a key is a gesture too, and the world keeps its own from the handler below
// Before the film, the two doors: only the fun one is the power switch.
let gone = on
if (!on) doors(power)

// The way out, for whoever has somewhere to be: straight to the planet, past everything before it.
const out = scenes.length > 1 && scenes.at(-1) === planet ? timeline.starts[scenes.length - 1] : 0
const skip = document.querySelector<HTMLElement>('#skip')!, leave = skip.querySelector('button')!
leave.textContent = Math.random() < 0.5 ? 'I hate fun (skip)' : 'I have important things to do (skip)'
leave.onclick = () => (t = Math.max(t, out))

// ?rec=<seconds>: record what the canvas shows and the speakers play; scripts/clip.mjs collects it.
if (q.has('rec')) {
  const w = window as unknown as { __chunk(b64: string): void; __done(): void }
  await audio.start()
  const tracks = [...canvas.captureStream(60).getVideoTracks(), ...audio.tap().getAudioTracks()]
  const rec = new MediaRecorder(new MediaStream(tracks), { mimeType: 'video/webm;codecs=vp9,opus', videoBitsPerSecond: 16e6 })
  rec.ondataavailable = (e) => {
    const r = new FileReader()
    r.onload = () => w.__chunk((r.result as string).split(';base64,')[1])
    r.readAsDataURL(e.data)
  }
  rec.onstop = () => setTimeout(() => w.__done(), 500)
  rec.start(1000)
  on = true
  setTimeout(() => rec.stop(), Number(q.get('rec')) * 1000)
}
addEventListener('pointermove', (e) => ((input.x = (2 * e.clientX) / innerWidth - 1), (input.y = 1 - (2 * e.clientY) / innerHeight)))
addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return // the browser's own
  if (!on) return
  const k = e.key
  if (k === ' ' && (e.target as Element).closest?.('a, button')) return // space on a link or a button presses it
  if (k === ' ') speed = speed ? 0 : 1
  else if (k === 'ArrowRight') t += 5
  else if (k === 'ArrowLeft') t = Math.max(0, t - 5)
  else if (k === 'm') audio.mute()
  else if (k === 'Escape') t = Math.max(t, out)
  else if (k >= '1' && k <= '9') t = timeline.starts[+k - 1] ?? t
})

// Quality governor. The display's own interval is the fastest recent frame (and no display is slower
// than 50 Hz, so a page that is slow from its first frame still knows it); when frames run long against
// it for half a second, shed load a tier, or up to three when they take that many times too long: cap the
// beam, coarsen the glare, then render fewer pixels. Fewer pixels show, so those tiers (SOFT on) are for a
// machine under 50 frames a second, whatever its display could do; the last two are for a laptop's
// integrated GPU. Eight seconds of clean frames earn a tier back; falling straight back out of a tier
// doubles that wait. ?q=<tier> pins.
const TIERS = [
  { rate: Infinity, lo: 0, scale: 1, field: 0.5 },
  { rate: 2.4e6, lo: 0, scale: 1, field: 0.5 },
  { rate: 2.4e6, lo: 1, scale: 1, field: 0.375 },
  { rate: 2.4e6, lo: 1, scale: 0.75, field: 0.375 },
  { rate: 1.2e6, lo: 1, scale: 0.6, field: 0.3 },
  { rate: 1.2e6, lo: 1, scale: 0.5, field: 0.25 },
]
const SOFT = 3
const hz = 1 / (Number(q.get('hz')) || Infinity) // ?hz=N steps the clock 1/N per frame, whatever the display does
const pin = q.get('q')
let tier = Math.min(TIERS.length - 1, Number(pin) || 0)
let interval = 1 / 50, ema = interval, strain = 0, patience = 2, climbed = false, warm = 1, hard = 0
document.addEventListener('visibilitychange', () => (warm = 0.3)) // the frame that spans a hidden tab is not load
// A machine too slow even at the last tier is told so once, quietly, at the top of the screen; a click puts it away.
function slow() {
  const n = Object.assign(document.createElement('p'), { className: 'slow', textContent: 'Running slowly: this site needs WebGPU and a reasonably modern desktop GPU. ×' })
  n.addEventListener('click', () => n.remove())
  document.body.append(n)
}
const probe = globalThis as { __tier?: number; __busy?: number; __device?: GPUDevice } // for scripts/fps.mjs
const tell = () => (probe.__tier = tier)
probe.__device = gpu.device
tell()
// How long the GPU takes over a frame, from being handed it to having done it. A frame can come late with the GPU
// idle (a display held to 30 a second to spare the battery, the valley's line work on a slow CPU), and fewer pixels
// would not bring it back; and a browser can go on handing over frames on time that the GPU is far behind with. So
// the GPU's own time is what sheds, once it is `sure`: once it has been seen idle, which says this browser's answer
// is worth having. Until then, as before, the frames' own.
let busy = 0, asked = 0, sure = false
const answer = () => ((probe.__busy = busy = (performance.now() - asked) / 1000), (sure ||= busy < 0.008), (asked = 0))
const timed = () => asked || ((asked = performance.now()), gpu.device.queue.onSubmittedWorkDone().then(answer))

function govern(dt: number) {
  dt = Math.min(dt, 0.25) // (a frame a quarter second long is load like any other: a machine at 3 a second sheds too)
  if (!(dt > 0) || (warm -= dt) > 0) return // the first second, and a tab coming back, are not load
  interval = Math.min(1 / 50, Math.max(dt, 0.97 * interval), interval + (dt - interval) * 0.002) // (one early frame is not a faster display)
  gpu.raster.cosmos.late = dt > 1.6 * interval || (sure && busy > interval) // the sky's bake gives way when it has cost a frame, or is about to
  if (pin) return
  ema += (Math.min(dt, 4 * interval) - ema) * 0.1 // (nor one hitch a slow machine)
  const goal = Math.max(interval, tier + 1 < SOFT ? 0 : 1 / 60), last = TIERS.length - 1
  const work = !sure ? ema : asked ? Math.max(busy, (performance.now() - asked) / 1000) : busy // (one still out has taken that long already)
  const load = Math.max(ema, work), late = load > goal * 1.2 && work > goal * 0.8
  strain = Math.max(-patience, strain + (late ? dt : -dt / 4))
  if (tier === last && late && load > goal * 1.5 && (hard += dt) > 4 && hard - dt <= 4) slow() // four seconds struggling at the last tier
  if (strain > 0.5 && tier < last) (tier = Math.min(last, tier + (climbed ? 1 : Math.min(3, Math.floor(load / goal))), load > 1.2 / 60 ? last : SOFT - 1)), (patience *= climbed ? 2 : 1), (climbed = false)
  else if (strain <= -patience && tier > 0) tier--, (climbed = true)
  else return
  strain = 0, (ema = interval), tell() // judge the new tier on its own frames
}

function tick(now: number) {
  requestAnimationFrame(tick) // first: a frame that throws is one frame lost, not the page
  govern((now - last) / 1000)
  const dt = hz || Math.min(0.1, Math.max(1e-3, (now - last) / 1000))
  last = now
  if (on) t += dt * speed
  const away = on && t < out
  if (skip.hidden === away) skip.hidden = !away

  const Q = TIERS[tier], lim = gpu.device.limits.maxTextureDimension2D // (a window wider than the GPU's largest texture)
  const dpr = Math.min(2, devicePixelRatio, lim / innerWidth, lim / innerHeight) * Q.scale
  const w = Math.max(1, Math.round(innerWidth * dpr)), h = Math.max(1, Math.round(innerHeight * dpr))
  if (canvas.width !== w || canvas.height !== h) (canvas.width = w), (canvas.height = h)
  gpu.resize(w, h, Q.lo)
  gpu.raster.scale = Q.field
  view.a = canvas.width / canvas.height

  frame.ch.length = 0
  const voice = on ? timeline.build(t, frame) : undefined
  if (!gone) gone = !choose(dt, frame) // over the film's first frames too: its degauss takes the picture in
  if (on) loadModels() // after the scene has asked for its hardware, including on a project's first frame
  beam.rate = Math.min(Q.rate, frame.rate ?? 1.2e6)
  Object.assign(look, LOOK, frame.look)
  beam.frame(frame.ch, t - dt, dt)
  gpu.draw(beam, view.a, dt, look, frame.field, dpr, frame.drops, tier)
  timed()

  if (on) for (let i = 0; i < space.length; i += 3) audio.place(i / 3, space[i], space[i + 1], space[i + 2])
  if (on) audio.feed(t, voice) // the voice is a function of time: it plays this frame's scene ahead
}

requestAnimationFrame(tick)
