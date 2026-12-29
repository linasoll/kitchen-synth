import { Gain, Sampler, ToneAudioBuffer, immediate } from 'tone'
import sampleUrl from '../../assets/samples/closed-hi-hat.wav'
import { saltHitCounts } from '../parts/saltPart.js'
import { createAutoPart } from './autoPart.js'

let samplePromise

export function loadSaltSample() {
  samplePromise ??= ToneAudioBuffer.load(sampleUrl).catch((error) => {
    samplePromise = undefined
    throw error
  })
  return samplePromise
}

const outputGain = (volume) => (volume / 100) * 0.24

export function createSaltVoice([volume, frequency], onAutoHit, sample) {
  const output = new Gain(outputGain(volume)).toDestination()
  const hat = new Sampler({ urls: { C4: sample }, release: 0.03 }).connect(output)
  let hitsPerBar = saltHitCounts[frequency]

  function hit(time, velocity = 0.85) {
    hat.triggerAttack('C4', time, velocity)
  }

  const auto = createAutoPart(
    'salt',
    ({ minHits, hits, quiet, velocity }, time) => {
      if ((hits ?? hitsPerBar) < minHits) return false
      hit(time, quiet ? 0.4 : velocity)
    },
    () => onAutoHit('8')
  )

  function setControls([volume, frequency]) {
    output.gain.rampTo(outputGain(volume), 0.05)
    hitsPerBar = saltHitCounts[frequency]
  }

  function play() {
    hit(immediate() + 0.005)
  }

  function stop() {
    hat.releaseAll(auto.stop() ?? immediate())
  }

  function dispose() {
    stop()
    hat.dispose()
    output.dispose()
  }

  return { setControls, play, start: auto.start, stop, dispose }
}
