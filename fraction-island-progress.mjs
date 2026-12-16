import { FRACTION_QUESTIONS } from './fraction-island-questions.mjs'

export const FRACTION_ISLAND_KEY = 'ember-and-echo:fraction-island:progress'
const questionIds = new Set(FRACTION_QUESTIONS.map(question => question.id))

export function readFractionIslandProgress(raw) {
  let saved = {}
  try {
    const parsed = JSON.parse(raw)
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) saved = parsed
  } catch {
    // Missing or malformed progress starts at the first question.
  }

  const solved = Array.isArray(saved.solved)
    ? [...new Set(saved.solved.filter(id => typeof id === 'string' && questionIds.has(id)))]
    : []
  const firstUnsolved = FRACTION_QUESTIONS.find(question => !solved.includes(question.id))
  const currentId = typeof saved.currentId === 'string' && questionIds.has(saved.currentId)
    && !solved.includes(saved.currentId)
    ? saved.currentId
    : firstUnsolved?.id ?? null

  return { currentId, solved }
}
