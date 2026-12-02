export const saltHitCounts = [1, 2, 4, 8]
export const saltLoopEnd = '1m'

export const saltPart = Array.from({ length: 8 }, (_, step) => ({
  time: '0:' + Math.floor(step / 2) + ':' + (step % 2) * 2,
  step
}))
