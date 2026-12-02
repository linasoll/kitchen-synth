import { FMSynth, FeedbackDelay, Gain, PolySynth } from 'tone'
import { glassNotes, glassesLoopEnd, glassesPart } from '../parts/glassesPart.js'
import { createAutoPart, kitchenBpm } from './autoPart.js'

const keyForNote = Object.fromEntries(
  Object.entries(glassNotes).map(([key, note]) => [note, key])
)

const outputGain = (volume) => (volume / 100) * 0.28
const echoMix = (echo) => (echo / 100) * 0.6

export function createGlassesVoice([volume, , echo], onAutoHit) {
  const output = new Gain(outputGain(volume)).toDestination()
  const delay = new FeedbackDelay({
    delayTime: 30 / kitchenBpm,
    feedback: 0.3,
    wet: echoMix(echo)
  }).connect(output)

  const synth = new PolySynth({
    voice: FMSynth,
    maxPolyphony: 12,
    options: {
      harmonicity: 2,
      modulationIndex: 1.8,
      oscillator: { type: 'sine' },
      modulation: { type: 'sine' },
      envelope: { attack: 0.002, decay: 0.25, sustain: 0.05, release: 0.2, releaseCurve: 'linear' },
      modulationEnvelope: { attack: 0.001, decay: 0.05, sustain: 0.02, release: 0.07 }
    }
  }).connect(delay)

  const auto = createAutoPart(
    glassesPart,
    glassesLoopEnd,
    ({ note, duration, velocity }, time) => synth.triggerAttackRelease(note, duration, time, velocity),
    (note) => onAutoHit(keyForNote[note])
  )

  function setControls([volume, decay, echo]) {
    output.gain.rampTo(outputGain(volume), 0.05)
    delay.wet.rampTo(echoMix(echo), 0.05)
    synth.set({
      envelope: { decay: 0.05 + (decay / 100) * 0.75, release: 0.05 + (decay / 100) * 0.6 }
    })
  }

  function play(key) {
    synth.triggerAttackRelease(glassNotes[key], '16n', undefined, 0.75)
  }

  function stop() {
    const time = auto.stop()
    if (time !== undefined) synth.releaseAll(time)
  }

  function dispose() {
    stop()
    synth.dispose()
    delay.dispose()
    output.dispose()
  }

  return { setControls, play, start: auto.start, stop, dispose }
}
