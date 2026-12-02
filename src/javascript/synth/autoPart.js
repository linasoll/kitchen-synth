import { Part, getDraw, getTransport, immediate, now } from 'tone'

export const kitchenBpm = 120
const activeParts = new Set()

export function createAutoPart(events, loopEnd, playNote, showNote) {
  let part = null

  function start() {
    if (part) return

    const transport = getTransport()
    const firstPart = activeParts.size === 0

    const ticksPerBar = 4 * transport.PPQ
    const nextBar = Math.floor(transport.getTicksAtTime(now()) / ticksPerBar) + 1
    const startTime = firstPart ? 0 : nextBar * ticksPerBar + 'i'

    const current = new Part((time, event) => {
      if (part !== current || playNote(event, time) === false) return
      getDraw().schedule(() => {
        if (part === current) showNote(event.note)
      }, time)
    }, events)
    current.loopEnd = loopEnd
    current.loop = true
    current.start(startTime)
    part = current
    activeParts.add(current)

    if (firstPart) {
      transport.bpm.value = kitchenBpm
      transport.start(undefined, 0)
    }
  }

  function stop() {
    if (!part) return

    const current = part
    part = null
    activeParts.delete(current)
    current.dispose()
    const time = immediate()
    if (activeParts.size === 0) getTransport().stop(time)
    return time
  }

  return { start, stop }
}
