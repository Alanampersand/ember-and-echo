import { BATCHES } from './maths.mjs'

export const PROGRESS_KEY = 'ember-and-echo:gem-forge:progress'

export function unlockedStep(batches) {
  const firstUnfinished = batches.findIndex(batch => !batch.outcome)
  return firstUnfinished === -1 ? batches.length : firstUnfinished
}

function readHintLevel(value) {
  return value === 1 || value === 2 ? value : 0
}

export function readProgress(raw) {
  let saved
  try {
    saved = JSON.parse(raw)
  } catch {
    saved = null
  }

  const savedBatches = Array.isArray(saved?.batches) ? saved.batches : []
  const batches = BATCHES.map((_, index) => {
    const batch = savedBatches[index]
    return {
      method: batch?.method === 'subtract' ? 'subtract' : 'split',
      hints: {
        split: readHintLevel(batch?.hints?.split),
        subtract: readHintLevel(batch?.hints?.subtract),
      },
      outcome: batch?.outcome === 'correct' || batch?.outcome === 'worked' ? batch.outcome : null,
    }
  })
  const unlocked = unlockedStep(batches)
  for (const batch of batches.slice(unlocked + 1)) batch.outcome = null

  const step = saved?.currentStep
  const currentStep = Number.isInteger(step) && step >= 0 ? Math.min(step, unlocked) : 0
  return { currentStep, batches }
}
