import { PRACTICE_LEVELS, PRACTICE_QUESTIONS } from './practice-questions.mjs'

export const PRACTICE_KEY = 'ember-and-echo:multiplication-division:progress'

export function readPracticeProgress(raw, bank = PRACTICE_QUESTIONS) {
  let saved
  try {
    saved = JSON.parse(raw)
  } catch {
    saved = null
  }

  const level = PRACTICE_LEVELS.some(({ id }) => id === saved?.level) ? saved.level : PRACTICE_LEVELS[0].id
  const levels = Object.fromEntries(PRACTICE_LEVELS.map(({ id }) => {
    const questions = bank[id]
    const previous = saved?.levels?.[id]
    const current = questions.find(question => question.id === previous?.current)?.id ?? questions[0].id
    const solved = questions.filter(question => Array.isArray(previous?.solved) && previous.solved.includes(question.id))
      .map(question => question.id)
    return [id, { current, solved }]
  }))
  return { level, levels }
}
