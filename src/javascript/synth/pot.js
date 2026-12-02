import { Gain, Sampler, ToneAudioBuffer, immediate } from 'tone'
import crashUrl from '../../assets/samples/pot-crash.wav'
import lightUrl from '../../assets/samples/pot-light.wav'
import { potKeys, potLoopEnd, potPart } from '../parts/potPart.js'
import { createAutoPart } from './autoPart.js'

const strokes = {
  crash: { sampleKey: 'C4', velocity: 0.9 },
  light: { sampleKey: 'D4', velocity: 0.6 }
}
let samplePromise

export function loadPotSamples() {
  samplePromise ??= Promise.all([
    ToneAudioBuffer.load(crashUrl),
    ToneAudioBuffer.load(lightUrl)
  ]).catch((error) => {
    samplePromise = undefined
    throw error
  })
  return samplePromise
}

const outputGain = (volume) => (volume / 100) * 0.25

export function createPotVoice([volume], onAutoHit, [crash, light]) {
  const output = new Gain(outputGain(volume)).toDestination()
  const cymbals = new Sampler({
    urls: { [strokes.crash.sampleKey]: crash, [strokes.light.sampleKey]: light },
    release: 0.04
  }).connect(output)
  let nextStroke = 'crash'

  function hit(stroke, time) {
    const { sampleKey, velocity } = strokes[stroke]
    cymbals.triggerAttack(sampleKey, time, velocity)
  }

  const auto = createAutoPart(
    potPart,
    potLoopEnd,
    ({ stroke }, time) => hit(stroke, time),
    () => onAutoHit(potKeys.crash)
  )

  function setControls([volume]) {
    output.gain.rampTo(outputGain(volume), 0.05)
  }

  function play(shortcut) {
    const time = immediate() + 0.005
    if (shortcut) {
      hit(shortcut === potKeys.light ? 'light' : 'crash', time)
      return
    }

    hit(nextStroke, time)
    nextStroke = nextStroke === 'crash' ? 'light' : 'crash'
  }

  function stop() {
    nextStroke = 'crash'
    cymbals.releaseAll(auto.stop() ?? immediate())
  }

  function dispose() {
    stop()
    cymbals.dispose()
    output.dispose()
  }

  return { setControls, play, start: auto.start, stop, dispose }
}
