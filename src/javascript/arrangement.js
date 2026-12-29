import { pansPart, pansClimaxPart } from './parts/pansPart.js'
import {
  glassesIntroPart,
  glassesPart,
  glassesBreakPart,
  glassesClimaxPart,
  glassesOutroPart,
  glassesReturnPart
} from './parts/glassesPart.js'
import { kettlePart, kettleLeadPart, kettleBreakPart, kettleClimaxPart, kettleOutroPart } from './parts/kettlePart.js'
import { saltPart, saltAnswer, saltStraight } from './parts/saltPart.js'
import { platesPart, platesAnswer } from './parts/platesPart.js'
import { potPart, potBreakPart } from './parts/potPart.js'

const barsPerSection = 4
const arrangement = {
  pans:    [null, 'lead', 'lead', null, 'climax', 'climax', 'outro', null],
  glasses: [glassesIntroPart, glassesPart, glassesPart, glassesBreakPart, glassesClimaxPart, glassesClimaxPart, glassesOutroPart, glassesReturnPart],
  kettle:  [kettlePart, kettleLeadPart, kettleLeadPart, kettleBreakPart, kettleClimaxPart, kettleClimaxPart, kettleOutroPart, kettlePart],
  salt:    [0, 4, 4, 0, 8, 8, 4, 0],
  plates:  [0, 2, 2, 0, 4, 4, 2, 0],
  pot:     [null, null, 'both', 'break', 'both', 'both', null, null]
}

export const totalBars = arrangement.pans.length * barsPerSection
export const totalSteps = totalBars * 16

export function hitsAt(track, bar) {
  if (track === 'salt') {
    const counts = { 4: 2, 15: 4, 16: 8, 29: 2 }
    if (counts[bar]) return counts[bar]
  }
  if (track === 'plates' && bar >= 27) return 0
  return arrangement[track][Math.floor((bar - 1) / barsPerSection)]
}

function eventsAt(track, bar) {
  const variant = arrangement[track][Math.floor((bar - 1) / barsPerSection)]
  const localBar = (bar - 1) % barsPerSection
  const inBar = (event) => Number(event.time.split(':')[0]) === localBar

  switch (track) {
    case 'pans': {
      if (!variant) return []
      const climax = variant === 'climax'
      const part = climax ? pansClimaxPart : pansPart
      const firstBar = { lead: 5, climax: 17, outro: 25 }
      const partBar = bar - firstBar[variant]
      return part
        .filter((event) => Number(event.time.split(':')[0]) === partBar)
        .map((event) => ({ ...event, bright: climax }))
    }
    case 'glasses': {
      const partBar = bar - arrangement.glasses.indexOf(variant) * barsPerSection - 1
      return variant.filter((event) => Number(event.time.split(':')[0]) === partBar)
    }
    case 'kettle': {
      const partBar = variant === kettlePart ? localBar : bar - 1 - arrangement.kettle.indexOf(variant) * barsPerSection
      return variant
        .filter((event) => Number(event.time.split(':')[0]) === partBar)
        .map((event) => ({
          ...event,
          softnessBoost: bar > 28 ? (localBar + 1) * 5 : bar <= 4 ? (4 - localBar) * 5 : 0,
          glide: bar === 1 || (bar === 32 && event.note === 'E4')
        }))
    }
    case 'salt':
    case 'plates': {
      const hits = hitsAt(track, bar)
      if (!hits) return []
      const answer = bar % 2 === 0 && bar !== 4 && bar !== 16
      const straight = (bar >= 5 && bar <= 8) || (bar >= 17 && bar <= 20)
      const salt = straight ? saltStraight : answer ? saltAnswer : saltPart
      const plates = bar % 4 === 0 && bar !== 24 ? platesAnswer : platesPart
      const rhythm = track === 'salt' ? salt : plates
      return rhythm.map((event) => ({ ...event, hits, quiet: hits === 2 }))
    }
    case 'pot':
      if (variant === 'break') return potBreakPart.filter(inBar)
      if (bar === 24) return [potPart[0], ...potBreakPart]
      return variant ? potPart : []
  }
}

export function createScore(track) {
  const score = new Map()
  for (let bar = 1; bar <= totalBars; bar++) {
    for (const event of eventsAt(track, bar)) {
      const [, beat, sixteenth] = event.time.split(':').map(Number)
      if (bar === 16 && beat === 3 && track !== 'pot') continue
      score.set((bar - 1) * 16 + beat * 4 + sixteenth, event)
    }
  }
  return score
}
