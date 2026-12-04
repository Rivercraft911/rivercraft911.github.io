// What the world's pages say: projects.ts, the source of truth, plus the work since. Facts come from River's repos
// and READMEs; anything unsure is listed in a `todo`, which is River's to settle and is never shown.
import { LIVE, PROJECTS, type Project } from '../band/projects'

export type Work = Pick<Project, 'slug' | 'title' | 'remarkable' | 'years' | 'numbers' | 'body' | 'media' | 'proof' | 'boards' | 'sections' | 'links' | 'todo'>

const GH = 'https://github.com/Rivercraft911/'
const RAW = 'https://raw.githubusercontent.com/Rivercraft911/'
const SSI = 'https://raw.githubusercontent.com/stanford-ssi/'

// River's boards, each with both faces rendered from KiCad (bake-boards.mjs: media/boards/<id>.webp from above,
// <id>-back.webp from below) and every sheet of its schematic (bake-schematics.mjs: media/schematics/<id>.pdf). `as`: the
// other names a place may call it by (its model's, bake-models.mjs).
export type Board = { name: string; mm: [w: number, h: number]; layers: number; as?: string[] }
export const BOARDS: Record<string, Board> = {
  'pigeon-carrier': { name: 'Pigeon Vision carrier', mm: [144.78, 143.37], layers: 6 },
  'yapogee-s3': { name: 'Yapogee S3', mm: [55, 43.18], layers: 4 },
  gnss: { name: 'Ephemeris 1', mm: [45, 34], layers: 4, as: ['ephemeris'] },
  laserbrain: { name: 'LaserBrain', mm: [100, 100], layers: 4 },
  laserdriver: { name: 'LaserDriverRGB', mm: [50, 50], layers: 4 },
  peep: { name: 'PEEP', mm: [12.06, 8], layers: 4 },
  strobe: { name: 'Strobe Glasses MK1', mm: [41.2, 15.25], layers: 2, as: ['strobe-board'] },
  heart: { name: 'Rava Heart', mm: [94, 88.3], layers: 4 },
  'coil-xy': { name: 'XY coil panel', mm: [81.5, 215.5], layers: 6 },
  coil: { name: 'Z coil panel', mm: [96.97, 97.33], layers: 6, as: ['coil-z'] },
  picohat: { name: 'Radio test bench', mm: [69.03, 54.7], layers: 4 },
  finertia: { name: 'Finertia', mm: [26, 26], layers: 6 },
  yapling: { name: 'Yapling, the TT&C board', mm: [80, 80], layers: 4 },
  'payload-carrier': { name: 'Payload board', mm: [80, 80], layers: 2 },
}
// The board a name means (an id here, one of its other names, or its picture's file), if it is one of River's.
export const board = (name = '') => {
  const s = name.replace(/^.*\//, '').replace(/(-back)?\.webp$/, '')
  return s in BOARDS ? s : Object.keys(BOARDS).find((id) => BOARDS[id].as?.includes(s))
}

// Who, and how to reach them. An empty slot renders nothing.
export const CONTACT = {
  name: 'River Dowdy',
  what: 'RF · DSP · embedded · PCB design · space hardware',
  github: 'https://github.com/Rivercraft911',
  email: 'riverdowdy@gmail.com',
  school: 'rivdowdy@stanford.edu',
  linkedin: 'https://www.linkedin.com/in/river-dowdy-5b597124a',
  resume: '', // TODO(River): a PDF under public/ (e.g. `${import.meta.env.BASE_URL}river-dowdy.pdf`) or a URL
}

// Each place's single best proof, for the index: the 30-second version, one line a place (PLACES ids; `bleps` and
// `glasses` are for places not built yet).
export const BEST: Record<string, string> = {
  valley: 'DVB-S2 at 69.8 Mb/s out of a $5 Wi-Fi chip',
  launch: 'live rocket video from a hacked $5 ESP32; 5 725 408 frames with 0 errors',
  lighthouse: 'RGB laser raster off a 27 000 RPM polygon',
  bench: '12.06 × 8 mm USB keyboard triggered by three 38 kHz infrared bursts',
  glasses: 'open-source LCD strobe glasses for reaction training, 2 – 20 frames/s',
  hearts: '144 LEDs; twin hearts beat in sync over ESP-NOW',
  receiver: 'a $33 GPS front end and RP2350 receiver; cold fixes on recorded rooftop sky',
  station: 'SAMWISE CubeSat: 6-layer magnetorquer coils and radio test bench',
  bleps: 'a 1U CubeSat with four cameras, targeting 2027',
  core: 'hunting a 100-million-digit prime on a home machine',
}

// What River is up to, for whoever has 30 seconds: one line, then every project in the order to show them, the work
// of now first (`now`). `status` is where it stands (empty: not shown), `proof` its single strongest number. `see` is
// for whoever builds its place, never shown: what someone should see there, and why it is true.
export const NOW = 'Abusing cheap silicon to do RF it wasn’t meant for, and flying hardware on rockets and CubeSats. Currently building the radios, payload board, and star tracker for Stanford SSI’s next 1U satellite.'
export type Entry = { slug: string; now?: true; status: string; proof: string; see: string }
export const ORDER: Entry[] = [
  {
    slug: 'bleps', now: true, status: 'in design; flight target 2027', proof: 'four cameras in a 10 cm cube',
    see: 'A 10 cm cube in orbit, four lenses on it, slewing to look at a place below. As the body turns one way its reaction wheel spins up the other, 1 047 rpm for every 1°/s: both carry 86.6 µN·m·s on the 0.00496 kg·m² axis (Finertia’s own numbers). Two 190° fisheye views back to back close into one sphere around it, with a 10° overlap at each seam.',
  },
  {
    slug: 'pigeon-vision', now: true, status: 'carrier built and running both cameras; Yapogee S3 routed, pick and place next; flies at IREC', proof: '2.4 h of live video, 5 725 408 frames, 0 errors',
    see: 'The rocket goes up inside its own sphere of sight, two fisheye cones back to back, and its video comes down to the pad as a 9.6 MHz-wide hump at 1.28 GHz (8 Msym/s × (1 + 0.20)). On the board, the S3’s 2.42 GHz meets the 3.70 GHz LO and leaves at the difference, 1.28 GHz, mirrored, which is why the I/Q go out conjugated.',
  },
  {
    slug: 'esp-dvbs2', status: 'open source, Apache-2.0', proof: '69.8 Mb/s out of one $5 ESP32-S3',
    see: 'One cheap Wi-Fi chip and, out of it, a flat-topped 36 MHz hump (26.67 Msym/s × 1.35). The pulse shaper is a table: 15 740 new samples every 196.75 µs, 47 220 cycles at 240 MHz, three cycles a sample, each one a copied row.',
  },
  {
    slug: 'rp2350-dvbs2', status: 'benchmarked on a Pico Plus 2', proof: '8PSK 5/6 at 38.76 Mb/s from an RP2350B, no FPGA',
    see: 'A microcontroller doing an FPGA’s job: samples stream out over the AFE7071’s parallel bus while the RP2350B’s core sits near 3 % (it was 72 % before PIO and DMA took the shaping). 16 Msym/s QPSK fills 19.2 MHz.',
  },
  {
    slug: 'yapogee', status: 'routed; pick and place next', proof: 'an ESP32-S3’s DVB-S2, mixed down from 2.42 to 1.28 GHz',
    see: 'One small board under a shield can: an ESP32-S3 module, a 25 mm coax jumper from its U.FL socket, and a mixer. The S3’s 2.42 GHz meets a 3.70 GHz LO and leaves at the difference, 1.28 GHz, mirrored, which is why the I/Q go out conjugated; then a low-pass, a driver and the SMA.',
  },
  {
    slug: 'ephemeris', status: 'first boards in assembly', proof: 'a $33 front end; a cold fix in 55 s, 2.56 m from GNSS-SDR',
    see: 'Satellites rising over the board, each with its Doppler, −ṙ/c × 1575.42 MHz, within about ±5 kHz for a receiver on the ground; from cold, six of them lock one by one and the fix lands 55 s in.',
  },
  {
    slug: 'r-01', status: 'not fully working; designing R-02', proof: 'a 1.83 MHz pixel clock off a 27 000 RPM polygon',
    see: 'Real light: 1800 lines a second off four facets, the galvo stepping odd lines down and even lines back up, each laser at 16 levels.',
  },
  {
    slug: 'peep', status: 'released', proof: '12.06 × 8 mm',
    see: 'A fingertip of a board in a USB-A port; three 38 kHz IR bursts arrive from across the room and it types.',
  },
  {
    slug: 'strobeglasses', status: 'MK1 released', proof: '2 – 20 frames/s, 20 – 80 % dark, from one ATtiny402',
    see: 'Two lenses blinking. At Balanced, 5 frames/s and 50 % dark, each lens is dark 100 ms of every 200, and inside every dark window the drive flips ±3.3 V every 5 ms (balanced AC near 100 Hz), so a scope across a valve shows a burst of square wave, then flat. A double tap and the right eye runs half a frame behind the left. Anything turning seen through them strobes: at 20 frames/s and 80 % dark each valve is clear 10 ms in 50.',
  },
  {
    slug: 'rava-heart', status: 'built', proof: '144 LEDs; two hearts beat as one over ESP-NOW',
    see: 'Two hearts on the planet, one at the antipode, beating together; the follower a light-time late.',
  },
  {
    slug: 'samwise', status: '', proof: 'its magnetorquers: coils etched in 6-layer boards, trace width tuned for moment', // TODO(River): its status
    see: 'A 2U detumbling in the planet’s field by B-dot, a time-lapse in real units.',
  },
  {
    slug: 'cubesat-imaging-sim', status: 'live in the browser', proof: '44 m a pixel from 550 km; its Sun within 0.01° of JPL Horizons',
    see: 'The main camera’s footprint on the ground, a 155.7 km square (550 km × 7.07 mm / 25 mm) at 44 m a pixel (550 km × 2 µm / 25 mm), sliding at about 7.0 km/s ground speed; beside it the fisheye pair’s two 190° circles meeting in a 360° sphere.',
  },
  {
    slug: 'yapling-observatory', status: 'runs locally', proof: 'five coupled models, 495 tests',
    see: 'An orbit plane turning once a year under J2 (a sun-synchronous plane precesses 360° in 365.24 days, 0.9856° a day), so the ground track walks; the battery and panel temperatures breathing with each orbit’s eclipse, about 36 min at 550 km.',
  },
  {
    slug: 'primesf', status: 'searching', proof: 'one record-band test: 8.49 days on one M4 Pro',
    see: 'Trial factoring of 2ᵖ − 1 as PrimesF does it: q = 2kp + 1, q ≡ ±1 mod 8. Past the record, near p = 149 500 003, one full test is 149 500 003 squarings at 4.907 ms each: 8.49 days.',
  },
  {
    slug: 'driftwood', status: 'works', proof: 'no app on the phone, nothing in the cloud: USB only',
    see: 'A blue dot walking a drawn route at 1.4 m/s while nothing in the sky moved: driftwood never transmits; the phone simply believes it.',
  },
  {
    slug: 'infiniterecon', status: 'v2 board in KiCad', proof: '16 kHz PCM to offline speech-to-text',
    see: 'The speech band, 120 Hz to 8 kHz, walled off at 8 kHz by 16 kHz sampling.',
  },
  {
    slug: 'autoprime', status: 'work in progress', proof: '60 s a run; every prime it claims is checked',
    see: 'An Ulam spiral filling with only verified primes while a 60 s clock runs down.',
  },
]

// New since projects.ts was written, and rewrites of what has moved on (a slug here replaces its old entry).
const NEW: Work[] = [
  {
    // PEEP, its trigger as River's own (PEEP's software/firmware/esp32-trigger)
    slug: 'peep',
    title: 'PEEP',
    remarkable: 'A 12.06 × 8 mm USB keyboard triggered by three bursts of 38 kHz infrared',
    years: '2026',
    numbers: [
      ['board', '12.06 × 8 mm, 4 layers, 0.8 mm'],
      ['MCU', 'STM32F042G6, crystal-less USB'],
      ['receiver', 'VSOP38338, 38 kHz'],
      ['trigger', 'XIAO ESP32-C6 and an Adafruit 5639 IR emitter: three 9 ms bursts of 38 kHz, 30 ms apart'],
      ['re-arm', '250 ms of IR silence'],
    ],
    body: [
      'A fingertip-sized USB keyboard that plugs straight into a USB-A port on its own board edge. Three bursts of 38 kHz infrared from across the room trigger its stored macro, typing it as normal keystrokes before waiting 250 ms to re-arm.',
      'The trigger is a XIAO ESP32-C6 driving an Adafruit high-power IR emitter, with a single "fire" button served over Wi-Fi.',
    ],
    proof: [{ src: `${RAW}PEEP/main/docs/media/peep-on-fingertip.jpg`, alt: 'An assembled PEEP board on a fingertip' }],
    boards: ['peep'],
    media: [
      { src: `${RAW}PEEP/main/docs/media/peep-in-usb-a.jpg`, alt: 'PEEP inside a USB-A port' },
      { src: `${RAW}PEEP/main/docs/media/peep-usb-contacts.jpg`, alt: 'The USB contacts on PEEP’s board edge' },
      { src: `${RAW}PEEP/main/docs/media/pcb-panel.jpg`, alt: 'A panel of PEEP boards' },
    ],
    links: [['source', `${GH}PEEP`]],
    todo: ['a demo video'],
  },
  {
    slug: 'bleps',
    title: 'BLEPS',
    remarkable: 'Stanford SSI’s next satellite: a 1U CubeSat, 10 cm a side, with four cameras',
    years: '2026 –',
    numbers: [
      ['spacecraft', '1U, 10 × 10 × 11.35 cm, about 2 kg; planned for a 550 km circular orbit'],
      ['cameras', 'four, on my payload board around a Jetson Orin'],
      ['my part', 'the TT&C radio board (S-band + UHF), the Jetson Orin payload board, the reaction-wheel FOC controller, and the star tracker'],
      ['S-band', 'esp-dvbs2 again: DVB-S2 from an ESP32-S3 at 2.4 GHz, through a GRF5526 PA'],
      ['UHF', 'LoRa at 433 MHz, SX1262'],
      ['pointing', 'reaction wheels on Finertia, FOC from an RP2350A: 26 × 26 mm, 6 layers, a Faulhaber 2610'],
      ['status', 'in design for a 2027 flight; radio in layout, Finertia routed'],
    ],
    body: [
      'A 1U CubeSat built around its cameras. Two back-to-back 190° fisheyes capture the full sphere around the satellite while a main camera points at Earth, downlinking video the same way Pigeon Vision does: esp-dvbs2, an ESP32-S3 generating DVB-S2 out of its own Wi-Fi radio.',
      'I co-lead the satellite team. Most of my time goes into Yapling, the TT&C board handling all of the spacecraft’s RF: an ESP32-S3 S-band downlink and a 433 MHz LoRa UHF beacon, orchestrated by an RP2350B booting from MRAM. I’m also designing the Jetson Orin payload board for the cameras, Finertia (an FOC controller for each reaction wheel’s Faulhaber 2610), and the star tracker.',
      'I built two simulators to size the optics and links: Field of View flies the cameras over Stanford at 550 km, and Yapling Observatory couples orbit, RF link, attitude, power, and thermal models.',
    ],
    media: [
      { src: `${RAW}cubesat-imaging-sim/main/docs/media/space-over-the-bay.webp`, alt: 'A 1U above San Francisco Bay in the optical simulator, its 433 MHz tape antennas out and a lens’s field of view beyond the bus' },
      { src: `${SSI}Satellite-Avionics/feature/bleps-rotor-controller/project-janus/ADCS/rotor-controller/review/Reaction-Wheel-Controller-assembly.png`, alt: 'Finertia, the reaction wheel controller, on its Faulhaber 2610 motor, rendered from KiCad' },
    ],
    boards: ['finertia', 'yapling', 'payload-carrier'],
    links: [
      ['Finertia', 'https://github.com/stanford-ssi/Satellite-Avionics/tree/feature/bleps-rotor-controller/project-janus/ADCS/rotor-controller'],
      ['optical simulator', 'https://rivercraft911.github.io/cubesat-imaging-sim/'],
      ['mission simulator', `${GH}yapling-observatory`],
    ],
    todo: [
      'is BLEPS public yet, and what of it may be shown? (Finertia is on a public stanford-ssi branch; the rest is from your SSI folders and repos)',
      'BLEPS or Hyperion? The payload fit study says “Project Hyperion/Bleps” and Field of View calls itself the optical simulator for Hyperion',
      'the four cameras: which lenses, and where? (the payload card has upper cameras A and B through the backplane and a lower “360 camera” and “second camera” direct; Field of View flies two 190° fisheyes and one main camera)',
      'may the 2027 flight target and the 550 km orbit be shown?',
      'the name: after Anableps, the four-eyed fish, as Finertia’s rear art suggests? And may that art (Anableps-Waterline-Eclipse) be shown?',
    ],
  },
  {
    slug: 'pigeon-vision',
    title: 'Pigeon Vision',
    remarkable: 'A hacked $5 ESP32-S3 rides an IREC rocket and streams live video from two 360° cameras',
    years: '2026',
    numbers: [
      ['what flies', 'esp-dvbs2: an ESP32-S3 making DVB-S2 out of its own Wi-Fi radio'],
      ['downlink', 'QPSK 2/3 at 8 Msym/s, α 0.20, pilots: 9.6 MHz wide at 1.28 GHz'],
      ['to 1.28 GHz', 'the S3 at 2.42 GHz into an RFFC5072A, 3.70 GHz LO, I/Q conjugated'],
      ['PA', 'GRF5613 on its own board, planned for 1 W'],
      ['cameras', '2 × IMX900 under fisheyes, back to back, 30 frames/s, one 9 Mb/s transport stream'],
      ['2.4 h test', 'S3 to S3, 8PSK 3/4: 2.4 h on air, 5 725 408 frames, 0 errors'],
      ['boards', 'CM5 carrier (6 layers, 144.78 mm diameter, Rev 1.1); Yapogee S3 (4 layers, 55 × 43 mm)'],
    ],
    body: [
      'esp-dvbs2, in flight. A $5 ESP32-S3 rides Stanford SSI’s IREC rocket and downlinks live video straight out of its Wi-Fi radio. Two back-to-back fisheye cameras feed a CM5, which encodes both into one transport stream and clocks it into the S3; on the ground, the two views stitch into a full 360° sphere.',
      'End-to-end S3-to-S3 links through coax and 30 dB of attenuation have run 2.4 hours continuously—5 725 408 frames with zero errors at 30 fps from both cameras. I designed both boards: the carrier is built and running both cameras on the bench, and Yapogee S3, the transmitter, is routed and only needs pick and place.',
    ],
    proof: [LIVE],
    media: [
      { src: `${import.meta.env.BASE_URL}media/pigeon-vision/tube.mp4`, poster: `${import.meta.env.BASE_URL}media/pigeon-vision/tube.jpg`, video: true, size: [960, 540], alt: 'The 360° view in the PigeonVision viewer on a laptop, then the carrier and both cameras running in the tube beside it' },
      { src: `${import.meta.env.BASE_URL}media/pigeon-vision/frame.jpg`, alt: 'What the two cameras see from the bench: each fisheye above, and both stitched into one 360° view below', size: [1548, 1356] },
      { src: `${RAW}esp-dvbs2/main/examples/live-video/bench.jpg`, alt: 'The live-video bench: the transmitting S3 by the cameras, coax and attenuator, the receiving S3 and its W5500' },
    ],
    sections: [
      {
        title: 'Carrier',
        body: ['The 6-layer, 144.78 mm board everything mounts to: it holds the CM5, both cameras, power, and sensors. Rev 1.1 is built and running both cameras on the bench.'],
        boards: ['pigeon-carrier'],
        media: [
          { src: `${import.meta.env.BASE_URL}media/pigeon-vision/carrier-on.jpg`, alt: 'The carrier, Rev 1.1, powered up on the bench on top of its tube, the CM5 under its fan', size: [1600, 1200] },
          { src: `${import.meta.env.BASE_URL}media/pigeon-vision/in-tube.jpg`, alt: 'Inside the tube: the two cameras on opposite walls, looking outward, their ribbon cables running to the carrier', size: [1200, 1600] },
        ],
      },
    ],
    links: [
      ['source', 'https://github.com/stanford-ssi/PigeonVision'],
      ['flight demo', 'https://stanford-ssi.github.io/PigeonVision/'],
      ['live video on esp-dvbs2', `${GH}esp-dvbs2#live-video-one-s3-to-another`],
      ['the 2.4 hour run', `${GH}esp-dvbs2/blob/main/results/2026-10-23-live-demo/README.md`],
    ],
    todo: [
      'your role in your words (81 of the repo’s 84 commits are yours: the carrier, Yapogee S3, the flight and ground software)',
      'the flight: which IREC, and when (the page says only that it flies at IREC)',
      'the PA: 1 W at its output is hardware/rf-frontend’s planning target, and clean modulated 1 W is not yet qualified. Show it?',
      'photos of the real Yapogee S3 (the page shows its KiCad render, both faces); flight footage when there is some',
    ],
  },
  {
    slug: 'yapogee',
    title: 'Yapogee S3',
    remarkable: 'Pigeon Vision’s transmitter: an ESP32-S3 making DVB-S2 out of its own Wi-Fi radio, mixed down from 2.42 to 1.28 GHz',
    years: '2026',
    boards: ['yapogee-s3'],
    numbers: [
      ['radio', 'ESP32-S3-WROOM-1U running esp-dvbs2: no SDR, DAC, or FPGA'],
      ['from the CM5', 'the transport stream over SPI, on 16 castellated pads'],
      ['mixer', 'RFFC5072A, its own 3.70 GHz LO locked to a 40 MHz TCXO'],
      ['after the mixer', 'LFCN-1450+ low-pass, SPF5043Z driver, SMA out to the PA board'],
      ['supplies', '3.3 V buck; a quiet 3.0 V LDO for the mixer and its reference'],
    ],
    body: [
      'The S3 is an ESP32-S3. The carrier clocks video into the module over SPI, and esp-dvbs2 turns it into DVB-S2 by loading samples into a test engine hidden in the S3’s Wi-Fi radio, which plays them straight out of its own I/Q DAC at 2.42 GHz. A 25 mm coax jumper takes that from the module’s U.FL socket to an RFFC5072A, which mixes it down to 1.28 GHz.',
      'The 3.70 GHz LO sits above the signal, so the spectrum comes out mirrored; conjugating the I/Q in firmware puts it right. The module and the RF chain sit under one shield can, and the board solders flat onto the carrier by its castellated edges. Rev 1.0 is routed: all that is left is to pick and place it.',
    ],
    media: [
      { src: `${SSI}PigeonVision/main/hardware/yapogee-s3/block-diagram.svg`, alt: 'Yapogee S3’s RF signal path, from the ESP32-S3 module through the mixer, filter and driver to the SMA' },
    ],
    links: [
      ['board files', 'https://github.com/stanford-ssi/PigeonVision/tree/main/hardware/yapogee-s3'],
      ['esp-dvbs2, its firmware', `${GH}esp-dvbs2`],
    ],
    todo: ['photos of the real board once it is assembled'],
  },
  {
    slug: 'rava-heart',
    title: 'Rava Heart',
    remarkable: 'A 144-LED heart that beats in sync with its twin over ESP-NOW',
    years: '2026',
    numbers: [
      ['LEDs', '144 WS2812B-MINI in two chains of 72, refreshed at 60 Hz'],
      ['board', '4 layers, 94 × 88 mm, USB-C behind an eFuse'],
      ['sensing', 'ESP32-C3, LSM6DSOX accelerometer and gyro, LIS3MDL magnetometer'],
      ['link', 'ESP-NOW: two hearts near each other lock to one beat'],
    ],
    body: [
      'A 144-LED heart with a resting lub-dub pulse and an extra beat when you shake it. Bring two within range and they lock beats over ESP-NOW. Tilt one and red liquid sloshes around inside; hold the button and both play I ♥ U.',
      'I wrote scripts to generate the outline, place the LEDs, and route power, plus a browser simulator that runs the same animations without hardware.',
    ],
    boards: ['heart'],
    media: [],
    proof: [{ src: `${import.meta.env.BASE_URL}media/rava-heart/demo.mp4`, poster: `${import.meta.env.BASE_URL}media/rava-heart/demo.jpg`, video: true, size: [360, 398], alt: 'Two hearts in my hands, beating in sync' }],
    links: [['source', `${GH}rava-heart`], ['simulator', `${GH}rava-heart/tree/main/firmware/simulator`]],
  },
  {
    slug: 'ephemeris',
    title: 'Ephemeris 1',
    remarkable: 'A $33 GPS L1 front end for raw I/Q, paired with custom RP2350 receiver firmware',
    years: '2026',
    numbers: [
      ['parts', '$32.96 a board, 37 parts (a flight GPS receiver kit lists from $11 485)'],
      ['front end', 'MAX2769B, 16.368 MHz TCXO, raw I/Q on a 4-bit bus'],
      ['receiver', 'RP2350 at 150 MHz: acquisition, tracking, LNAV and navigation, fixes at 5 Hz'],
      ['real sky', 'cold fix in 55.24 s from rooftop IQ data, 2.56 m median from GNSS-SDR'],
      ['550 km orbit', '1.30 m p95 3D error, replayed into the RP2350'],
    ],
    body: [
      'Spacecraft GPS receivers usually cost thousands of dollars. Ephemeris 1 is my own front end for about $33 in parts: a MAX2769B downconverts GPS L1 to raw 4-bit I/Q, and firmware I wrote for an RP2350 handles acquisition, tracking, and navigation.',
      'On a recorded rooftop capture, it acquired six satellites from cold and got a fix in 55 s—within 2.56 m (median) of GNSS-SDR on the same data. On a simulated 550 km orbit replayed into the RP2350, it holds 1.30 m (p95) 3D error at 5 Hz. The first boards are in assembly.',
    ],
    boards: ['gnss'],
    media: [
      { src: `${RAW}Ephemeris-1/main/docs/software/measurements/cttc/separation.png`, alt: 'Horizontal, vertical and 3D separation between the Pico’s fixes and GNSS-SDR’s on the same rooftop recording' },
    ],
    links: [['source', `${GH}Ephemeris-1`], ['assembly BOM', 'https://rivercraft911.github.io/Ephemeris-1/assembly/ibom.html']],
  },
  {
    slug: 'strobeglasses',
    title: 'Strobe Glasses',
    remarkable: 'Open-source strobe glasses: LCD shutters at 2 to 20 frames/s, from one ATtiny402',
    years: '2025 – 2026',
    numbers: [
      ['rate', '2, 4, 5, 6, 8, 10, 15 or 20 frames/s'],
      ['dark', '20 to 80 % of each frame, in steps of 10'],
      ['presets', 'Light 6 frames/s at 40 %, Balanced 5 at 50 %, Heavy 4 at 60 %, and a Custom one'],
      ['eyes', 'together, or alternating half a frame apart'],
      ['drive', '±3.3 V flipped every 5 ms through each dark window: never DC on the liquid crystal'],
      ['lenses', 'Adafruit 3627 LCD light valves, top-loaded into a printed frame'],
      ['board', '41.2 × 15.25 mm, 2 layers: ATtiny402 at 5 MHz, USB-C charging, a 40 mAh LiPo'],
      ['released', 'MK1, 19 Nov 2026: KiCad, firmware, STEP and STLs, MIT'],
    ],
    body: [
      'Have you been seeing too much? Disappointed by the lack of stuttering in your reality? Open-source strobe glasses for visual reaction training—an open alternative to $400+ commercial shutters. An LCD light valve in each rim switches between clear and dark at 2 to 20 frames a second; one button cycles the presets, edits a custom rate, or alternates the eyes half a frame apart.',
      'Liquid crystal degrades under DC bias, so the ATtiny402 chops every dark window into balanced ±3.3 V pairs near 100 Hz and always completes the cycle. MK1 is released with KiCad files, firmware, and a 3D-printable frame.',
    ],
    proof: [{ src: `${import.meta.env.BASE_URL}media/strobeglasses/demo.mp4`, poster: `${import.meta.env.BASE_URL}media/strobeglasses/demo.jpg`, video: true, size: [768, 432], alt: 'The assembled MK1 glasses, both lenses switching between clear and dark' }],
    media: [
      { src: `${import.meta.env.BASE_URL}media/strobeglasses/mk1-clear.jpg`, alt: 'The assembled MK1, looking through its clear lens', size: [1200, 760] },
      { src: `${import.meta.env.BASE_URL}media/strobeglasses/mk1-dark.jpg`, alt: 'The same lens dark, its wires running along the frame to the board on the temple', size: [1200, 760] },
      { src: `${RAW}strobeGlasses/main/assets/strobe-glasses.gif`, alt: 'MK1, rendered, both lenses switching between dark and clear' },
      { src: `${RAW}strobeGlasses/main/mechanical/top-load-brow.png`, alt: 'The swept brow: a recessed screw, and the four lens wires through the shoulder guide' },
      { src: `${RAW}strobeGlasses/main/assets/lcd-5v-psu-off.png`, alt: 'Voltage across one LCD valve after the 5 V supply turns off: 477 ms from 90 % to 10 %' },
    ],
    boards: ['strobe'],
    links: [
      ['source', `${GH}strobeGlasses`],
      ['firmware and controls', `${GH}strobeGlasses/tree/main/firmware/strobe_glasses`],
      ['print and assemble', `${GH}strobeGlasses/blob/main/mechanical/TOP_LOAD.md`],
    ],
    todo: [
      'optical numbers: how dark is dark, and how fast a driven valve clears (only the 477 ms floating decay is measured)',
    ],
  },
  {
    slug: 'cubesat-imaging-sim',
    title: 'Field of View',
    remarkable: 'A CubeSat camera and downlink simulator in the browser: fly a 1U over Stanford at 550 km',
    years: '2026',
    numbers: [
      ['orbit', '550 km sun-synchronous pass under J2; its Sun within 0.01° of JPL Horizons'],
      ['cameras', '3 × IMX676 at 3536 × 3536: a 190° fisheye pair stitched to 360°, and a main lens'],
      ['main camera', 'about 44 m a pixel, a 155.7 km footprint at 25 mm'],
      ['downlink', 'real browser encoding, queued against a DVB-S2 payload rate'],
      ['GPU', 'WebGPU; a 1080 × 1080 frame reaches the encoder in 0.2 ms'],
    ],
    body: [
      'Fly a 1U CubeSat over Stanford at 550 km, swap lenses, aim the fisheye pair, and compare the full-resolution sensor frame directly against the video that survives the downlink. I built it for Stanford SSI to choose BLEPS’s cameras.',
      'Frames render at the sensor’s native resolution from real satellite imagery—blurred by optics, pointing jitter, and exposure smear—then encode live in the browser and stream through the link’s payload budget so dropped packets and late keyframes show up as they would on the ground.',
    ],
    media: [
      { src: `${RAW}cubesat-imaging-sim/main/docs/media/stanford-daylight-pass.webp`, alt: 'A daylight pass: the stitched panorama, and the 50 mm camera looking straight down' },
    ],
    links: [['open the simulator', 'https://rivercraft911.github.io/cubesat-imaging-sim/'], ['source', `${GH}cubesat-imaging-sim`]],
    todo: ['its page calls it the “Optical Simulator for Hyperion”: may it be named as BLEPS’s?'],
  },
  {
    slug: 'primesf',
    title: 'Primorial',
    remarkable: 'Hunting a 100-million-digit prime on a home machine',
    years: '2026',
    numbers: [
      ['goal', 'a new prime of at least 10⁸ decimal digits, independently verified'],
      ['target', '100× the verified discoveries per device-hour of a matched GIMPS search'],
      ['first region', 'Mersenne exponents near 149.5 million, past the record; 3 250 untested on 21 Nov 2026'],
      ['one test there', '149 500 003 squarings at 4.907 ms each: 8.49 days on one M4 Pro'],
      ['proofs', 'PRP proofs made and independently checked on M1279 and M1283'],
    ],
    body: [
      'A search and benchmark suite aimed at finding and proving a 100-million-digit prime on desktop hardware. Every experiment stores its code, measurements, and PRP proofs together, including the dead ends and what would make them viable again.',
      'The baseline is a standard Mersenne search just past the current record—exponents near 149.5 million, where one test takes 149 500 003 squarings at 4.907 ms each (8.49 days on one M4 Pro). Any candidate family or sieving strategy has to beat that total time per verified prime, sieving and proofs included.',
    ],
    media: [],
    links: [],
    todo: ['PrimesF is private: link it once it is public', 'its name on the page: Primorial (the README’s) or PrimesF?'],
  },
]

export const WORKS: Record<string, Work> = Object.fromEntries([...PROJECTS, ...NEW].map((w) => [w.slug, w]))
