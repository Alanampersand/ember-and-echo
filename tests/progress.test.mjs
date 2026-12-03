import test from 'node:test'
import assert from 'node:assert/strict'
import { readProgress, unlockedStep } from '../progress.mjs'

test('missing or unreadable progress opens the first batch', () => {
  for (const raw of [null, 'null', 'broken', '{}', '{"batches":"invalid"}']) {
    const progress = readProgress(raw)
    assert.equal(progress.currentStep, 0)
    assert.equal(unlockedStep(progress.batches), 0)
    assert.deepEqual(progress.batches[0], {
      method: 'split',
      hints: { split: 0, subtract: 0 },
      outcome: null,
    })
  }
})

test('the transfer batch restores its strategy and revealed hints', () => {
  const progress = readProgress(JSON.stringify({
    currentStep: 1,
    batches: [
      { outcome: 'worked' },
      { method: 'subtract', hints: { subtract: 2 } },
    ],
  }))
  assert.equal(progress.currentStep, 1)
  assert.equal(unlockedStep(progress.batches), 1)
  assert.equal(progress.batches[0].outcome, 'worked')
  assert.deepEqual(progress.batches[1], {
    method: 'subtract',
    hints: { split: 0, subtract: 2 },
    outcome: null,
  })
  assert.deepEqual(readProgress(JSON.stringify(progress)), progress)
})

test('completion survives reload and revisiting an earlier batch', () => {
  const batches = [{ outcome: 'correct' }, { outcome: 'worked' }]
  for (const currentStep of [2, 0]) {
    const progress = readProgress(JSON.stringify({ currentStep, batches }))
    assert.equal(progress.currentStep, currentStep)
    assert.equal(unlockedStep(progress.batches), 2)
    assert.deepEqual(progress.batches.map(batch => batch.outcome), ['correct', 'worked'])
  }
})

test('invalid saved fields cannot unlock a later step or restore unsupported values', () => {
  const progress = readProgress(JSON.stringify({
    currentStep: 20,
    batches: [
      { method: 'other', hints: { split: 3, subtract: '2' }, outcome: true },
      { outcome: 'correct' },
    ],
  }))
  assert.deepEqual(progress, readProgress(null))
  assert.equal(readProgress('{"currentStep":1.5}').currentStep, 0)
})
