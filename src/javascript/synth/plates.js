import { FMSynth, Filter, Gain, PolySynth, immediate } from 'tone'
import { platesHitCounts, platesLoopEnd, platesPart } from '../parts/platesPart.js'
import { createAutoPart } from './autoPart.js'

const outputGain = (volume) => (volume / 100) * 0.28
const cutoff = (brightness) => 700 * Math.pow(5500 / 700, brightness / 100)
const ring = (brightness) => 1.2 + (brightness / 100) * 4.5

export function createPlatesVoice([volume, brightness, frequency], onAutoHit) {
  const output = new Gain(outputGain(volume)).toDestination()
  const tone = new Filter({ type: 'lowpass', frequency: cutoff(brightness), Q: 0.4 }).connect(output)
  const drum = new PolySynth({
    voice: FMSynth,
    maxPolyphony: 6,
    options: {
      harmonicity: 3.4,
      modulationIndex: ring(brightness),
      oscillator: { type: 'sine' },
      modulation: { type: 'sine' },
      envelope: { attack: 0.001, decay: 0.1, sustain: 0.02, release: 0.05 },
      modulationEnvelope: { attack: 0.001, decay: 0.08, sustain: 0.1, release: 0.03 }
    }
  }).connect(tone)

  let hitsPerBar = platesHitCounts[frequency]

  function hit(time, velocity) {
    drum.triggerAttackRelease('C4', 0.06, time, velocity)
  }

  const auto = createAutoPart(
    platesPart,
    platesLoopEnd,
    ({ minHits, velocity }, time) => {
      if (hitsPerBar < minHits) return false
      hit(time, velocity)
    },
    () => onAutoHit('9')
  )

  function setControls([volume, brightness, frequency]) {
    output.gain.rampTo(outputGain(volume), 0.05)
    tone.frequency.rampTo(cutoff(brightness), 0.05)
    drum.set({ modulationIndex: ring(brightness) })
    hitsPerBar = platesHitCounts[frequency]
  }

  function play() {
    hit(immediate() + 0.005, 0.85)
  }

  function stop() {
    drum.releaseAll(auto.stop() ?? immediate())
  }

  function dispose() {
    stop()
    drum.dispose()
    tone.dispose()
    output.dispose()
  }

  return { setControls, play, start: auto.start, stop, dispose }
}
