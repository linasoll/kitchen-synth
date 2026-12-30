import { Filter, Gain, LFO, Noise, Oscillator, Time, immediate } from 'tone'
import { kettlePart } from '../parts/kettlePart.js'
import { createAutoPart } from './autoPart.js'

const outputGain = (volume) => (volume / 100) * 0.15
const softnessCutoff = (softness) => 4000 * Math.pow(900 / 4000, softness / 100)
const attackTime = (softness) => 0.04 + (softness / 100) * 0.1
const vibratoRate = (heat) => 2 + (heat / 100) * 3
const vibratoDepth = (heat) => Math.pow(heat / 100, 1.25)
const steamLevel = (heat) => (heat / 100) * 0.25
const switchFade = 0.005
const harmonyNotes = { C4: 'G3', E4: 'C4', G4: 'E4', A4: 'F4' }

export function createKettleVoice([volume, heat, softness], onAutoHit) {
  const output = new Gain(outputGain(volume)).toDestination()
  const envelope = new Gain(0).connect(output)
  const level = envelope.gain
  const muffle = new Filter({
    type: 'lowpass',
    frequency: softnessCutoff(softness),
    Q: 0
  }).connect(envelope)

  const whistle = new Oscillator({ type: 'custom', partials: [1, 0.2, 0.05] }).connect(muffle)
  const harmony = new Oscillator({ type: 'sine', volume: -8 }).connect(muffle)
  const vibrato = new LFO({
    frequency: vibratoRate(heat),
    min: -20,
    max: 20,
    amplitude: vibratoDepth(heat),
    units: 'cents'
  }).connect(whistle.detune)
  vibrato.connect(harmony.detune)
  const steamGain = new Gain(steamLevel(heat)).connect(muffle)
  const steamBand = new Filter({ type: 'bandpass', frequency: 1400, Q: 0.7 }).connect(steamGain)
  const steam = new Noise('pink').connect(steamBand)

  const sourceStart = immediate()
  whistle.start(sourceStart)
  harmony.start(sourceStart)
  vibrato.start(sourceStart)
  steam.start(sourceStart)

  let attack = attackTime(softness)
  let lastStrike = -Infinity
  let lastPitchTime = -Infinity
  let noteIndex = 0

  let baseSoftness = softness
  let softnessBoost = 0

  function sound(note, duration, time, velocity, glide = false) {
    const start = Math.max(time, lastStrike + switchFade)
    const pitchChange = start + switchFade
    const length = Time(duration).toSeconds()
    const release = start + length
    const peak = pitchChange + Math.min(attack, (length - switchFade) / 2)
    const sustain = velocity * 0.75

    lastStrike = start
    level.cancelAndHoldAtTime(start)
    const lowerNote = harmonyNotes[note] ?? note
    if (glide && start - lastPitchTime < 1.1) {
      whistle.frequency.rampTo(note, 0.2, start)
      harmony.frequency.rampTo(lowerNote, 0.2, start)
    } else {
      level.linearRampToValueAtTime(0, pitchChange)
      whistle.frequency.cancelScheduledValues(pitchChange)
      whistle.frequency.setValueAtTime(note, pitchChange)
      harmony.frequency.cancelScheduledValues(pitchChange)
      harmony.frequency.setValueAtTime(lowerNote, pitchChange)
    }
    lastPitchTime = start

    level.linearRampToValueAtTime(velocity, peak)
    level.linearRampToValueAtTime(sustain, Math.min(peak + 0.3, release))
    level.setValueAtTime(sustain, release)
    level.linearRampToValueAtTime(0, release + 0.15)
  }

  const auto = createAutoPart(
    'kettle',
    (event, time) => {
      softnessBoost = event.softnessBoost ?? 0
      muffle.frequency.rampTo(softnessCutoff(Math.min(100, baseSoftness + softnessBoost)), 0.4, time)
      sound(event.note, event.duration, time, event.velocity, event.glide)
    },
    () => onAutoHit('7')
  )

  function setControls([volume, heat, softness]) {
    output.gain.rampTo(outputGain(volume), 0.05)
    baseSoftness = softness
    muffle.frequency.rampTo(softnessCutoff(Math.min(100, softness + softnessBoost)), 0.05)
    vibrato.frequency.rampTo(vibratoRate(heat), 0.05)
    vibrato.amplitude.rampTo(vibratoDepth(heat), 0.05)
    steamGain.gain.rampTo(steamLevel(heat), 0.05)
    attack = attackTime(softness)
  }

  function play() {
    sound(kettlePart[noteIndex].note, '1n', immediate() + 0.005, 0.65)
    noteIndex = (noteIndex + 1) % kettlePart.length
  }

  function stop() {
    const time = auto.stop() ?? immediate()
    lastStrike = -Infinity
    lastPitchTime = -Infinity
    softnessBoost = 0
    muffle.frequency.rampTo(softnessCutoff(baseSoftness), 0.05)
    whistle.frequency.cancelScheduledValues(time)
    harmony.frequency.cancelScheduledValues(time)
    level.cancelAndHoldAtTime(time)
    level.linearRampToValueAtTime(0, time + switchFade)
  }

  function dispose() {
    stop()
    whistle.dispose()
    harmony.dispose()
    steam.dispose()
    steamBand.dispose()
    steamGain.dispose()
    vibrato.dispose()
    muffle.dispose()
    envelope.dispose()
    output.dispose()
  }

  return { setControls, play, start: auto.start, stop, dispose }
}
