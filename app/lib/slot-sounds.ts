/**
 * The slot machine's sounds, made on the spot with the Web Audio API (no
 * sound files to download or license): the lever's ratchet, the reels ticking
 * past and slowing down, a thunk as each reel lands, a little fanfare for the
 * win and a sad trombone for the loss. The audio starts on the first pull
 * (browsers only allow sound after a click or a key), and the mute choice is
 * remembered on this device.
 */

const MUTE_KEY = "slots-muted"

let audio: AudioContext | null = null
let noise: AudioBuffer | null = null

export const isMuted = () => {
  try {
    return localStorage.getItem(MUTE_KEY) === "1"
  } catch {
    return false
  }
}

export const setMuted = (muted: boolean) => {
  try {
    localStorage.setItem(MUTE_KEY, muted ? "1" : "0")
  } catch {
    // Private mode or storage off: the choice lasts until the page closes.
  }
}

/** The audio context, made (or woken) on a user's click or key. */
function ctx() {
  if (isMuted() || typeof AudioContext === "undefined") return null
  audio ??= new AudioContext()
  if (audio.state === "suspended") void audio.resume()
  if (!noise) {
    noise = audio.createBuffer(1, audio.sampleRate / 2, audio.sampleRate)
    const data = noise.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  }
  return audio
}

/** A short burst of filtered noise: a click, a tick, the body of a thunk. */
function burst(
  ac: AudioContext,
  at: number,
  {
    freq,
    q = 1,
    gain,
    decay,
  }: { freq: number; q?: number; gain: number; decay: number }
) {
  const src = ac.createBufferSource()
  src.buffer = noise
  const filter = ac.createBiquadFilter()
  filter.type = "bandpass"
  filter.frequency.value = freq
  filter.Q.value = q
  const env = ac.createGain()
  env.gain.setValueAtTime(gain, at)
  env.gain.exponentialRampToValueAtTime(0.0001, at + decay)
  src.connect(filter).connect(env).connect(ac.destination)
  src.start(at)
  src.stop(at + decay + 0.02)
}

/** A plain tone with a quick attack and an exponential fade. */
function tone(
  ac: AudioContext,
  at: number,
  {
    freq,
    to,
    type = "sine",
    gain,
    decay,
  }: {
    freq: number
    to?: number
    type?: OscillatorType
    gain: number
    decay: number
  }
) {
  const osc = ac.createOscillator()
  osc.type = type
  osc.frequency.setValueAtTime(freq, at)
  if (to) osc.frequency.exponentialRampToValueAtTime(to, at + decay)
  const env = ac.createGain()
  env.gain.setValueAtTime(0.0001, at)
  env.gain.exponentialRampToValueAtTime(gain, at + 0.008)
  env.gain.exponentialRampToValueAtTime(0.0001, at + decay)
  osc.connect(env).connect(ac.destination)
  osc.start(at)
  osc.stop(at + decay + 0.02)
}

/** The lever going down: a run of ratchet clicks, then the catch. */
export function playPull() {
  const ac = ctx()
  if (!ac) return
  const now = ac.currentTime
  for (let i = 0; i < 5; i++)
    burst(ac, now + i * 0.032, {
      freq: 2600 + i * 180,
      q: 6,
      gain: 0.35,
      decay: 0.025,
    })
  burst(ac, now + 0.18, { freq: 900, q: 2, gain: 0.5, decay: 0.06 })
}

/**
 * The reels ticking past for `ms`: quick at first, spacing out as they slow,
 * with a softer tail until the last reel stops.
 */
export function playSpin(ms: number) {
  const ac = ctx()
  if (!ac) return
  const now = ac.currentTime + 0.05
  const end = ms / 1000
  let t = 0
  while (t < end) {
    const p = t / end
    burst(ac, now + t, {
      freq: 3200 - p * 900,
      q: 8,
      gain: 0.12 * (1 - p * 0.5),
      decay: 0.018,
    })
    // From 28ms between ticks to about 170ms as the reels come to rest.
    t += 0.028 + p * p * 0.15
  }
}

/** A reel landing: a low thunk with a click on top. */
export function playStop(reel: number) {
  const ac = ctx()
  if (!ac) return
  const now = ac.currentTime
  tone(ac, now, { freq: 150 - reel * 12, to: 60, gain: 0.5, decay: 0.16 })
  burst(ac, now, { freq: 1400, q: 1.5, gain: 0.3, decay: 0.05 })
}

/** The win: a rising arpeggio, a held chord and a sprinkle of chimes. */
export function playWin() {
  const ac = ctx()
  if (!ac) return
  const now = ac.currentTime
  const notes = [523.25, 659.25, 783.99, 1046.5] // C5 E5 G5 C6
  notes.forEach((freq, i) =>
    tone(ac, now + i * 0.09, { freq, type: "square", gain: 0.07, decay: 0.22 })
  )
  for (const freq of [523.25, 659.25, 783.99, 1046.5])
    tone(ac, now + 0.38, { freq, type: "triangle", gain: 0.09, decay: 1.1 })
  for (let i = 0; i < 8; i++)
    tone(ac, now + 0.45 + i * 0.07 + Math.random() * 0.03, {
      freq: 1800 + Math.random() * 1600,
      gain: 0.04,
      decay: 0.25,
    })
}

/**
 * The loss: a sad trombone. Four brassy notes stepping down, the last one
 * held and wobbling.
 */
export function playLose() {
  const ac = ctx()
  if (!ac) return
  const now = ac.currentTime + 0.05
  const notes = [293.66, 277.18, 261.63, 246.94] // D4 C#4 C4 B3
  const lengths = [0.36, 0.36, 0.36, 1.3]
  let at = now
  notes.forEach((freq, i) => {
    const osc = ac.createOscillator()
    osc.type = "sawtooth"
    osc.frequency.setValueAtTime(freq * 1.02, at)
    osc.frequency.exponentialRampToValueAtTime(freq, at + 0.08)
    // A soft, muted brass: a lowpass that opens a little on each note.
    const filter = ac.createBiquadFilter()
    filter.type = "lowpass"
    filter.frequency.setValueAtTime(600, at)
    filter.frequency.linearRampToValueAtTime(1400, at + 0.1)
    filter.frequency.linearRampToValueAtTime(800, at + lengths[i])
    const env = ac.createGain()
    env.gain.setValueAtTime(0.0001, at)
    env.gain.exponentialRampToValueAtTime(0.16, at + 0.04)
    env.gain.setValueAtTime(0.16, at + lengths[i] - 0.08)
    env.gain.exponentialRampToValueAtTime(0.0001, at + lengths[i])
    // The last note wobbles, and sags a little at the end.
    if (i === notes.length - 1) {
      const lfo = ac.createOscillator()
      const depth = ac.createGain()
      lfo.frequency.value = 6
      depth.gain.setValueAtTime(0, at)
      depth.gain.linearRampToValueAtTime(7, at + 0.3)
      lfo.connect(depth).connect(osc.frequency)
      lfo.start(at)
      lfo.stop(at + lengths[i])
      osc.frequency.setValueAtTime(freq, at + lengths[i] - 0.4)
      osc.frequency.exponentialRampToValueAtTime(freq * 0.94, at + lengths[i])
    }
    osc.connect(filter).connect(env).connect(ac.destination)
    osc.start(at)
    osc.stop(at + lengths[i] + 0.02)
    at += lengths[i] + 0.04
  })
}

/**
 * The jackpot: a rising shimmer, a big major fanfare, then coins pouring out
 * for a couple of seconds.
 */
export function playJackpot() {
  const ac = ctx()
  if (!ac) return
  const now = ac.currentTime
  // The shimmer: a quick glissando up two octaves.
  for (let i = 0; i < 16; i++)
    tone(ac, now + i * 0.03, {
      freq: 392 * 2 ** (i / 8),
      type: "triangle",
      gain: 0.05,
      decay: 0.12,
    })
  // The fanfare: G, C, E, G, then a held C major chord.
  const fanfare = [783.99, 1046.5, 1318.51, 1567.98]
  fanfare.forEach((freq, i) =>
    tone(ac, now + 0.5 + i * 0.11, {
      freq,
      type: "square",
      gain: 0.06,
      decay: 0.2,
    })
  )
  for (const freq of [523.25, 659.25, 783.99, 1046.5, 1318.51])
    tone(ac, now + 0.95, { freq, type: "triangle", gain: 0.08, decay: 1.8 })
  // The coins: bright pings, thick at first, thinning out.
  for (let i = 0; i < 40; i++) {
    const at = now + 0.9 + (i / 40) ** 1.6 * 2.4 + Math.random() * 0.03
    tone(ac, at, {
      freq: 2400 + Math.random() * 2200,
      gain: 0.035,
      decay: 0.18,
    })
    burst(ac, at, { freq: 5000, q: 4, gain: 0.05, decay: 0.03 })
  }
}
