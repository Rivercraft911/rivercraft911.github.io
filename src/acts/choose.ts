// Before anything: two doors. The boring portfolio is not a signal at all: plain text over the glass, a link
// (index.html). The fun one is the scope's, and it is its own name sent by FM: the letters ride the message,
// cos θ, and the trace under them is the carrier that message bends, y = A cos(nωu + β sin θ), bunched where the
// letters stand highest, the film's own wave. Pointing at it gives it the beam: it overshoots and rings, β
// swelling to where its carrier vanishes; pointing at boring calms it. Under it, what it asks of whoever picks
// it, then the fine print, which never ends. Nothing here flashes, and nothing sounds: whoever must not see the film has to be able
// to read this. Taking boring switches the tube off (the picture falls to a line, the line to a dot) and leaves
// for the plain page; taking fun is the power switch, and the degauss that opens the film draws this picture down
// into its own spot.
import { GREEN, type Channel, type Fn } from '../beam/beam'
import { Path } from '../beam/path'
import { glyph, load, measure, text } from '../beam/font'
import { CLOSED, CYC, DEGAUSS, NC, PR, SEAT } from './hook'
import { TAU, clamp, lock, mix, smooth, view, type Frame } from './scene'

const face = await load('tech')
const FUN = 'fun portfolio'
const WARN = ['flashing lights', 'loud sound', 'needs WebGPU and a strong graphics card'].map((s) => s.split(' '))
// The fine print, which does not stop. Each line of it is true of the film, or is a joke; none is about River.
const PRINT = ('headphones recommended. a laptop on battery may struggle. about a minute of film before the first project; there is a skip button. ' +
  'side effects may include: vertigo, going over a waterfall, going down a whirlpool, falling through four fractals, crossing an event horizon, ' +
  'a tone that seems to fall forever, loud fans, a warm lap, seeing Bessel functions where there were none, an urge to buy an oscilloscope, ' +
  'plugging it into the headphone jack to check (it draws the opening), opinions about phosphor, counting primes, humming an open fifth in A, ' +
  'a sunrise, a heart 47 km tall, a small planet, wondering how a $5 Wi-Fi chip is sending DVB-S2, lasers, a rocket, a CubeSat, ' +
  'clicking on circuit boards until they come apart, and lost time. do not operate heavy machinery while falling into a black hole. ' +
  'if the film lasts longer than one minute, press Esc. the fun portfolio is not for everyone. ask your graphics card if the fun portfolio ' +
  'is right for you. the boring portfolio is available without a prescription.').split(' ')
// A hazard sign a unit tall, its foot at the origin, and what each one warns of: a flash, a speaker, a chip.
const SIGN = [-0.58, 0, 0.58, 0, 0, 1, -0.58, 0]
const WHAT = [
  [[0.07, 0.7, -0.11, 0.37, 0.08, 0.37, -0.07, 0.1]],
  [[-0.26, 0.2, -0.14, 0.2, -0.02, 0.1, -0.02, 0.46, -0.14, 0.36, -0.26, 0.36, -0.26, 0.2], [0.08, 0.19, 0.13, 0.28, 0.08, 0.37], [0.17, 0.12, 0.25, 0.28, 0.17, 0.44]],
  [[-0.14, 0.11, 0.14, 0.11, 0.14, 0.39, -0.14, 0.39, -0.14, 0.11], [-0.24, 0.18, -0.14, 0.18], [-0.24, 0.32, -0.14, 0.32], [0.14, 0.18, 0.24, 0.18], [0.14, 0.32, 0.24, 0.32], [-0.06, 0.39, -0.06, 0.49], [0.06, 0.39, 0.06, 0.49]],
]
const WIDE = measure(FUN, 1, face), WORDS = WARN.map((w) => measure(w.join(' '), 1, face)), WORD = PRINT.map((w) => measure(w, 1, face))

export const door = { over: 0, took: 0, at: 0 } // the door pointed at (−1 boring, 1 fun), the one taken, and when
const YF = -0.1 // the trace's axis
const OFF = 0.7 // the tube's switch-off
const WOKE = [[0, 0], [0.5, 1]] as const // the trace starts flat; then it wakes
const PEN = 24, FROM = 2, HOLD = 40 // the print's pen, characters a second, when it sets off, and its breath (in characters) before it starts over
const still = matchMedia('(prefers-reduced-motion: reduce)').matches

const loud = new Path(), fine = new Path()
const pen = { x: 0, y: 0 }
const M = [1, 0, 0, 1, 0] // the way out: the whole picture through a 2×2 about (0, M[4])
let now = 0, sel = 0, vel = 0, away = ''
let T = 0, DT = 0, A = 1, R = 0, B = 0, PH = 0 // this frame's sweep: its clock, half-width, height, β and the message's phase

// The fun trace, swept forth and back as the film sweeps its own.
const wave: Fn = (_, s, q) => {
  const P = PR * (T + q * DT), p = Math.floor(P), u = p & 1 ? 1 - (P - p) : P - p
  const x = A * (2 * u - 1), y = YF + R * Math.cos(TAU * NC * u + B * Math.sin(TAU * (CYC * u - PH))) - M[4]
  ;(s.x = M[0] * x + M[1] * y), (s.y = M[4] + M[2] * x + M[3] * y)
}
const SHARE = [0.3, 0.9, 1]
const ch: Channel[] = [{ w: 0, path: loud }, { w: 0, path: fine }, { w: 0, fn: wave }]

// Words set on from the pen, wrapping back to x0 at x1.
function flow(words: readonly string[], x0: number, x1: number, size: number, lead: number) {
  for (const w of words) {
    const m = measure(w, size, face)
    if (pen.x > x0 && pen.x + m > x1) (pen.x = x0), (pen.y -= lead)
    text(fine, w, pen.x, pen.y, size, 0, face)
    pen.x += m + 0.6 * size
  }
}

// The print broken into rows for a window `width` sizes wide: each row's first word, and the characters before it.
const rows: number[] = [], seen: number[] = []
let wrapped = 0
function wrap(width: number) {
  let x = 0, c = 0
  rows.length = seen.length = 0
  PRINT.forEach((w, i) => {
    if (!i || x + WORD[i] > width) rows.push(i), seen.push(c), (x = 0)
    ;(x += WORD[i] + 0.6), (c += w.length + 1)
  })
  rows.push(PRINT.length), seen.push(c + HOLD)
  wrapped = width
}

// Draws the doors, a frame of dt on; false once one has been gone through.
export function choose(dt: number, f: Frame) {
  now += dt
  const t = still ? 60 : now, out = door.took ? now - (door.at ||= now) : 0
  ;(vel += (144 * (door.over - sel) - 12 * vel) * dt), (sel += vel * dt) // a loop of its own, ωn = 12 and ζ = 0.5: it rings
  const e = clamp(sel, -1, 1), L = -0.9 * view.a, W = Math.min(-2 * L, 2.6), size = Math.min(0.115, W / WIDE)
  ;(T = t - dt), (DT = dt), (A = -L), (PH = 0.4 * t)
  ;(R = 0.565 * size * lock(WOKE, t, 9, 0.4) * (1 + 0.45 * sel)), (B = CLOSED * clamp(0.55 + 0.45 * sel, 0, 1.2))

  loud.clear().color(GREEN[0], GREEN[1], GREEN[2], 1)
  for (let i = 0, x = L; i < FUN.length; i++) x += glyph(loud, FUN[i], x, YF + 1.87 * size + 0.45 * R * Math.cos(TAU * ((CYC * (x - L)) / (2 * A) - PH)), size, face)
  loud.reveal(t / 0.6)

  // what it costs, signs first, each kept whole on a line that can hold it
  const ws = 0.36 * size, x1 = L + W
  fine.clear().color(1, 0.6, 0.12, 1)
  ;(pen.x = L), (pen.y = YF - 2.6 * size)
  for (let k = 0; k < WARN.length; k++) {
    if (pen.x > L && pen.x + (2.9 + WORDS[k]) * ws > x1) (pen.x = L), (pen.y -= 2.9 * ws)
    fine.poly(SIGN, false, pen.x + 1.1 * ws, pen.y - 0.5 * ws, 1.9 * ws)
    for (const st of WHAT[k]) fine.poly(st, false, pen.x + 1.1 * ws, pen.y - 0.5 * ws, 1.9 * ws)
    pen.x += 2.9 * ws
    flow(WARN[k], pen.x, x1, ws, 1.6 * ws)
    pen.x += 2 * ws
  }
  if (t < FROM) fine.reveal(((t - 0.9) * 6) / fine.len)

  // then the fine print, as fine print runs: a few rows the pen keeps writing, the newest at the foot and brightest,
  // each new one pushing the rest up and the oldest out, round and round
  const fs = 0.72 * ws, lead = 1.4 * ws, y0 = pen.y - 3.4 * ws, N = clamp(Math.floor((y0 + 0.93) / lead) + 1, 2, 5)
  if (Math.min(W, 2.3) / fs !== wrapped) wrap(Math.min(W, 2.3) / fs)
  const n = rows.length - 1, c = still ? seen[Math.min(N, n)] - 1 : Math.max(0, (t - FROM) * PEN), lap = Math.floor(c / seen[n]), at = c - lap * seen[n]
  let r = 0
  while (r + 1 < n && at >= seen[r + 1]) r++
  const G = lap * n + r, up = G < N ? 0 : 1 - smooth(0, 0.4, (at - seen[r]) / PEN)
  fine.color(GREEN[0], GREEN[1], GREEN[2])
  for (let g = Math.max(0, G - N); g <= G; g++) {
    const slot = G < N ? g : g - (G - N + 1) + up, row = g % n
    fine.intensity(0.42 * clamp(slot + 1) * mix(0.45, 1, clamp(slot / (N - 1))))
    ;(pen.x = L), (pen.y = y0 - slot * lead)
    for (let i = rows[row], left = g < G ? 1e9 : at - seen[row]; i < rows[row + 1] && left > 0; i++, left--, pen.x += 0.6 * fs)
      for (let j = 0, w = PRINT[i]; j < w.length && left > 0; j++, left--) {
        const l0 = fine.len
        pen.x += glyph(fine, w[j], pen.x, pen.y, fs, face)
        if (left < 1) fine.reveal((l0 + left * (fine.len - l0)) / fine.len) // the pen is partway through this one
      }
  }

  // The way out. Fun: the degauss's own envelope shrinks the picture into the spot it leaves, turning as the coil's
  // phasor turns. Boring: the deflection dies, the vertical first, and the beam is left burning one dot.
  if (door.took > 0) {
    const k = Math.exp(-out / 0.16) * smooth(DEGAUSS, DEGAUSS - 0.15, out), w = 0.3 * TAU * (1 - k)
    ;(M[0] = M[3] = k * Math.cos(w)), (M[2] = k * Math.sin(w)), (M[1] = -M[2]), (M[4] = SEAT.cy)
  } else if (door.took) (M[0] = Math.max(1e-3, 1 - smooth(0.14, 0.42, out))), (M[3] = Math.max(2e-3, 1 - smooth(0, 0.18, out)))
  if (door.took) loud.warp(M[0], M[1], M[2], M[3], M[4]), fine.warp(M[0], M[1], M[2], M[3], M[4])
  if (door.took < 0) loud.intensity(1 - smooth(0.45, OFF, out)).dot(0, 0, 0.5 * smooth(0.25, 0.42, out))

  const k = door.took > 0 ? Math.hypot(M[0], M[2]) : 1 // leaving for the film, the beam goes with it
  for (let i = 0; i < 3; i++) ch[i].w = SHARE[i] * k
  ;(ch[0].gain = 0.6 + 0.45 * e), (ch[1].gain = 0.55 + 0.35 * e), (ch[2].gain = 0.5 * (0.6 + 0.45 * e) * smooth(0, 0.3, t))
  f.ch.push(ch[0], ch[1], ch[2])
  if (door.took < 0 && out >= OFF) return location.assign(away), false
  return !(door.took > 0 && out >= DEGAUSS)
}

// The doors themselves: the plain link, and a real button laid over the trace, so the pointer, the keyboard and a
// screen reader each have both, and the beam shows which one is held. `fun` is the power switch.
export function doors(fun: () => void) {
  const nav = document.querySelector<HTMLElement>('#doors')!, [boring, wild] = nav.children as unknown as HTMLAnchorElement[]
  ;[boring, wild].forEach((el, i) => {
    el.onpointerenter = el.onfocus = () => door.took || (door.over = 2 * i - 1)
    el.onpointerleave = el.onblur = () => door.took || door.over !== 2 * i - 1 || (door.over = 0)
  })
  ;(wild.style.top = `${50 * (0.6 - YF)}%`), (wild.style.height = '27%')
  const take = (k: number) => ((door.took = door.over = k), (nav.hidden = true))
  away = boring.href
  boring.onclick = (e) => {
    if (still || e.metaKey || e.ctrlKey || e.shiftKey) return // no motion wanted, or a tab of its own: the link as it is
    e.preventDefault(), take(-1)
  }
  wild.onclick = () => (take(1), fun())
  addEventListener('keydown', (e) => door.took || (e.key === 'ArrowUp' ? boring : e.key === 'ArrowDown' ? wild : null)?.focus())
  addEventListener('pageshow', (e) => e.persisted && location.reload()) // back from the plain page, to a tube switched off
  nav.hidden = false
}
