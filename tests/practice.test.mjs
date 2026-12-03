import test from 'node:test'
import assert from 'node:assert/strict'
import { readPracticeProgress } from '../practice-progress.mjs'
import { PRACTICE_LEVELS, PRACTICE_QUESTIONS } from '../practice-questions.mjs'

test('each level has a substantial bank with distinct questions and two worked methods each', () => {
  const questions = PRACTICE_LEVELS.flatMap(({ id }) => {
    const bank = PRACTICE_QUESTIONS[id]
    assert.ok(bank.length >= 18)
    assert.ok(new Set(bank.map(question => question.skill)).size >= 6)
    return bank
  })
  assert.equal(new Set(questions.map(question => question.id)).size, questions.length)
  assert.equal(new Set(questions.map(question => question.prompt)).size, questions.length)
  for (const { methods, hint, answer, array } of questions) {
    assert.ok(hint)
    assert.ok(Number.isFinite(answer) && answer >= 0)
    assert.equal(methods.length, 2)
    assert.notEqual(methods[0][1], methods[1][1])
    if (array) assert.ok(array.every(size => Number.isInteger(size) && size > 0 && size <= 10))
  }
})

test('practice resumes each level by question id and keeps solved questions across reload', () => {
  const progress = readPracticeProgress(JSON.stringify({
    level: 'connections',
    levels: {
      idea: { current: 'share-15', solved: ['four-trays'] },
      connections: { current: 'missing-six', solved: ['missing-six'] },
      sixth: { current: 'decimal-share', solved: ['carry-95', 'full-packs'] },
    },
  }))
  assert.equal(progress.level, 'connections')
  assert.deepEqual(progress.levels.idea, { current: 'share-15', solved: ['four-trays'] })
  assert.deepEqual(progress.levels.connections, { current: 'missing-six', solved: ['missing-six'] })
  assert.deepEqual(progress.levels.sixth, { current: 'decimal-share', solved: ['carry-95', 'full-packs'] })
  assert.deepEqual(readPracticeProgress(JSON.stringify(progress)), progress)
})

test('unrecognised or invalid saved practice data leaves valid progress playable', () => {
  const initial = readPracticeProgress(null)
  assert.deepEqual(readPracticeProgress('broken'), initial)
  assert.deepEqual(readPracticeProgress(JSON.stringify({
    level: 'unknown',
    levels: {
      idea: { current: 'carry-95', solved: ['missing-six', 'four-trays', 'four-trays', null] },
      connections: { current: null, solved: 'missing-six' },
    },
  })), { ...initial, levels: { ...initial.levels, idea: { current: 'four-trays', solved: ['four-trays'] } } })
})
