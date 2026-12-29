import { Time, getDraw, getTransport, immediate } from 'tone'
import { createScore, totalSteps } from '../arrangement.js'

export const kitchenBpm = 120

const tracks = new Map()
let clock = null
let nextStep = 0
let positionVersion = 0
let lastStepTime = null

export function seekComposition(step) {
  positionVersion++
  lastStepTime = null
  nextStep = step
}

export function startComposition(onStep, overrides, startStep) {
  seekComposition(startStep)
  const transport = getTransport()
  transport.bpm.value = kitchenBpm
  clock = transport.scheduleRepeat((time) => {
    lastStepTime = time
    const step = nextStep
    const version = positionVersion
    nextStep = (step + 1) % totalSteps
    getDraw().schedule(() => {
      if (version === positionVersion) onStep(step)
    }, time)
    tracks.forEach((play, id) => play(step, time, overrides.get(id)))
  }, '16n')
  transport.start(undefined, 0)
}

export function stopComposition() {
  if (clock === null) return
  const transport = getTransport()
  positionVersion++
  transport.clear(clock)
  clock = null
  lastStepTime = null
  tracks.clear()
  transport.stop(immediate())
}

export function createAutoPart(id, playNote, showNote) {
  const score = createScore(id)

  function trigger(event, time, hits) {
    const selected = hits === undefined ? event : { ...event, hits }
    if (playNote(selected, time) === false) return
    getDraw().schedule(() => {
      if (tracks.get(id) === playStep) showNote(event.note)
    }, time)
  }

  function playStep(step, time, hits) {
    const event = score.get(step)
    if (event) trigger(event, time, hits)
  }

  function start() {
    if (clock === null || tracks.has(id)) return
    tracks.set(id, playStep)
    if (lastStepTime === null) return

    const time = immediate() + 0.005
    const stepLength = Time('16n').toSeconds()
    for (let step = nextStep - 1; step >= 0; step--) {
      const event = score.get(step)
      if (!event) continue
      const onset = lastStepTime - (nextStep - 1 - step) * stepLength
      if (onset >= time) {
        trigger(event, onset)
        continue
      }
      if (id === 'kettle') {
        const remaining = onset + Time(event.duration).toSeconds() - time
        if (remaining > 0.05) trigger({ ...event, duration: remaining, glide: false }, time)
      }
      break
    }
  }

  function stop() {
    if (tracks.delete(id)) return immediate()
  }

  return { start, stop }
}
