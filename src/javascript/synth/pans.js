import { FMSynth, Filter, Gain, MetalSynth, PolySynth, now } from 'tone'
import { panNotes, pansLoopEnd, pansPart } from '../parts/pansPart.js'
import { createAutoPart } from './autoPart.js'

const panForNote = Object.fromEntries(
  Object.entries(panNotes).flatMap(([key, notes]) => notes.map((note) => [note, key]))
)

const panGain = (volume) => (volume / 100) * 0.35
const ringCutoff = (ring) => 1500 * Math.pow(12000 / 1500, ring / 100)
const clangLevel = (ring) => 0.2 * Math.pow(ring / 100, 1.4)

export function createPansVoice(values, onAutoHit) {
  const [volume, ring] = values
  const gain = new Gain(panGain(volume)).toDestination()
  const brightness = new Filter({ type: 'lowpass', frequency: ringCutoff(ring), Q: 0 }).connect(gain)
  const clangMix = new Gain(clangLevel(ring)).connect(gain)

  const synth = new PolySynth({
    voice: FMSynth,
    maxPolyphony: 8,
    options: {
      harmonicity: 3.4,
      oscillator: { type: 'sine' },
      modulation: { type: 'sine' },
      envelope: { attack: 0.002, decay: 0.4, sustain: 0.05, release: 0.25, releaseCurve: 'linear' },
      modulationEnvelope: { attack: 0.001, decay: 0.2, sustain: 0.1, release: 0.15 }
    }
  }).connect(brightness)

  const clang = new PolySynth({
    voice: MetalSynth,
    maxPolyphony: 4,
    options: {
      harmonicity: 4.4,
      modulationIndex: 11,
      resonance: 3500,
      octaves: 1.2,
      envelope: { attack: 0.001, decay: 0.1, release: 0.05 }
    }
  }).connect(clangMix)

  function hit(note, duration, time = now(), velocity = 0.8) {
    synth.triggerAttackRelease(note, duration, time, velocity)
    clang.triggerAttackRelease(note, 0.05, time, velocity)
  }

  const auto = createAutoPart(
    pansPart,
    pansLoopEnd,
    ({ note, duration, velocity }, time) => hit(note, duration, time, velocity),
    (note) => onAutoHit(panForNote[note])
  )

  function setControls([volume, ring, decay]) {
    gain.gain.rampTo(panGain(volume), 0.05)
    brightness.frequency.rampTo(ringCutoff(ring), 0.05)
    clangMix.gain.rampTo(clangLevel(ring), 0.05)
    synth.set({
      envelope: { decay: 0.1 + (decay / 100) * 1.1, release: 0.05 + (decay / 100) * 0.9 },
      modulationIndex: 2 + (ring / 100) * 5.5
    })
  }

  function play(key) {
    const notes = panNotes[key]
    const note = notes[Math.floor(Math.random() * notes.length)]
    hit(note, '8n')
  }

  function stop() {
    const time = auto.stop()
    if (time === undefined) return
    synth.releaseAll(time)
    clang.releaseAll(time)
  }

  function dispose() {
    stop()
    synth.dispose()
    clang.dispose()
    brightness.dispose()
    clangMix.dispose()
    gain.dispose()
  }

  return { setControls, play, start: auto.start, stop, dispose }
}
