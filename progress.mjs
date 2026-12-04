import { BATCHES, GEMS_PER_TEN, GEMS_PER_TRAY, METHODS } from './maths.mjs'

export const PROGRESS_KEY = 'ember-and-echo:gem-forge:progress'

export function unlockedStep(batches) {
  const firstUnfinished = batches.findIndex(batch => !batch.outcome)
  return firstUnfinished === -1 ? batches.length : firstUnfinished
}

function readHintLevel(value) {
  return value === 1 || value === 2 ? value : 0
}

function readTrays(value, trays, used = new Set()) {
  if (!Array.isArray(value)) return []
  return value.filter(tray => {
    if (!Number.isInteger(tray) || tray < 1 || tray > trays || used.has(tray)) return false
    used.add(tray)
    return true
  })
}

function readWork(work, trays) {
  const selected = readTrays(work?.known?.selected, trays)
  const subtotal = work?.known?.subtotal
  const used = new Set()
  const groups = Array.isArray(work?.steps?.groups)
    ? work.steps.groups.map(group => readTrays(group, trays, used)).filter(group => group.length)
    : []
  const savedGap = work?.gap
  const gap = Number.isInteger(savedGap) && savedGap > 0 && savedGap < trays ? savedGap : 0
  const gapSubtotal = work?.gapSubtotal
  const tens = work?.tens

  return {
    known: {
      selected,
      subtotal: selected.length && Number.isSafeInteger(subtotal) && subtotal >= 0 ? subtotal : null,
    },
    steps: { groups, pending: readTrays(work?.steps?.pending, trays, used) },
    gap,
    gapSubtotal: gap && gapSubtotal === gap * GEMS_PER_TRAY ? gapSubtotal : null,
    tens: Number.isInteger(tens) && tens > 0 && tens <= Math.floor(trays * GEMS_PER_TRAY / GEMS_PER_TEN) ? tens : 0,
  }
}

export function readProgress(raw) {
  let saved
  try {
    saved = JSON.parse(raw)
  } catch {
    saved = null
  }

  const savedBatches = Array.isArray(saved?.batches) ? saved.batches : []
  const batches = BATCHES.map(({ trays }, index) => {
    const batch = savedBatches[index]
    return {
      method: typeof batch?.method === 'string' && Object.hasOwn(METHODS, batch.method)
        ? batch.method
        : batch?.method === 'subtract' ? 'gap' : 'known',
      hints: {
        known: readHintLevel(batch?.hints?.known ?? batch?.hints?.split),
        steps: readHintLevel(batch?.hints?.steps),
        gap: readHintLevel(batch?.hints?.gap ?? batch?.hints?.subtract),
        tens: readHintLevel(batch?.hints?.tens),
      },
      work: readWork(batch?.work, trays),
      outcome: batch?.outcome === 'correct' || batch?.outcome === 'worked' ? batch.outcome : null,
    }
  })
  const unlocked = unlockedStep(batches)
  for (const batch of batches.slice(unlocked + 1)) batch.outcome = null

  const step = saved?.currentStep
  const currentStep = Number.isInteger(step) && step >= 0 ? Math.min(step, unlocked) : 0
  return { currentStep, batches }
}
