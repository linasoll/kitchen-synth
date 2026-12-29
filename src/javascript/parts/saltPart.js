export const saltHitCounts = [1, 2, 4, 8]

export const saltPart = [
  { time: '0:0:0', minHits: 1, velocity: 0.7 },
  { time: '0:0:2', minHits: 4, velocity: 0.85 },
  { time: '0:1:0', minHits: 8, velocity: 0.45 },
  { time: '0:1:2', minHits: 4, velocity: 0.75 },
  { time: '0:2:0', minHits: 2, velocity: 0.65 },
  { time: '0:2:2', minHits: 8, velocity: 0.85 },
  { time: '0:3:0', minHits: 8, velocity: 0.45 },
  { time: '0:3:2', minHits: 8, velocity: 0.75 }
]

export const saltAnswer = saltPart.map((hit, index) => {
  if (index === 0) return { ...hit, time: '0:0:1' }
  if (index === 3) return { ...hit, time: '0:2:2' }
  if (index === 5) return { ...hit, time: '0:1:2' }
  if (index === 7) return { ...hit, time: '0:3:3' }
  return hit
})

export const saltStraight = Array.from({ length: 8 }, (_, step) => ({
  time: [0, Math.floor(step / 2), (step % 2) * 2].join(':'),
  minHits: [1, 8, 4, 8, 2, 8, 4, 8][step],
  velocity: 0.7
}))
