import test from 'node:test'
import assert from 'node:assert/strict'
import { readProgress, unlockedStep } from '../progress.mjs'

test('missing or unreadable progress opens the first batch', () => {
  for (const raw of [null, 'null', 'broken', '{}', '{"batches":"invalid"}']) {
    const progress = readProgress(raw)
    assert.equal(progress.currentStep, 0)
    assert.equal(unlockedStep(progress.batches), 0)
    assert.deepEqual(progress.batches[0], {
      method: 'known',
      hints: { known: 0, steps: 0, gap: 0, tens: 0 },
      work: { known: { selected: [], subtotal: null }, steps: { groups: [], pending: [] }, gap: 0, gapSubtotal: null, tens: 0 },
      outcome: null,
    })
  }
})

test('legacy progress restores the transfer batch and migrates revealed hints', () => {
  const progress = readProgress(JSON.stringify({
    currentStep: 1,
    batches: [
      { method: 'split', hints: { split: 1 }, outcome: 'worked' },
      { method: 'subtract', hints: { subtract: 2 } },
    ],
  }))
  assert.equal(progress.currentStep, 1)
  assert.equal(unlockedStep(progress.batches), 1)
  assert.equal(progress.batches[0].outcome, 'worked')
  assert.equal(progress.batches[0].method, 'known')
  assert.equal(progress.batches[0].hints.known, 1)
  assert.equal(progress.batches[1].method, 'gap')
  assert.deepEqual(progress.batches[1].hints, { known: 0, steps: 0, gap: 2, tens: 0 })
  assert.equal(progress.batches[1].outcome, null)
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

test('independent work and hints for each method survive reload', () => {
  const batch = {
    method: 'steps',
    hints: { known: 1, steps: 2, gap: 0, tens: 1 },
    work: {
      known: { selected: [2, 4, 5, 7], subtotal: 32 },
      steps: { groups: [[1, 2], [5, 6]], pending: [4] },
      gap: 6,
      gapSubtotal: null,
      tens: 3,
    },
    outcome: null,
  }
  const progress = readProgress(JSON.stringify({ currentStep: 0, batches: [batch] }))
  assert.deepEqual(progress.batches[0], batch)
  assert.deepEqual(readProgress(JSON.stringify(progress)), progress)
})

test('saved trays must be within the batch and can belong to only one group', () => {
  const { batches: [batch] } = readProgress(JSON.stringify({ batches: [{
    method: 'toString',
    work: {
      known: { selected: [2, '3', 2, 9], subtotal: -1 },
      steps: { groups: [[1, 2], [2, 3, 0], [1], null], pending: [1, 4, 7, 8] },
      gap: 7,
      tens: 6,
    },
  }] }))
  assert.equal(batch.method, 'known')
  assert.deepEqual(batch.work, {
    known: { selected: [2], subtotal: null },
    steps: { groups: [[1, 2], [3]], pending: [4, 7] },
    gap: 0,
    gapSubtotal: null,
    tens: 0,
  })
})

test('gap restores a legacy selection and only accepts a checked subtotal for that selection', () => {
  for (const [gap, gapSubtotal, expected] of [
    [5, undefined, null],
    [5, 40, 40],
    [6, 40, null],
    [0, 0, null],
    [7, 56, null],
  ]) {
    const raw = JSON.stringify({ batches: [{ method: 'gap', work: { gap, gapSubtotal } }] })
    const progress = readProgress(raw)
    assert.equal(progress.batches[0].work.gap, gap < 7 ? gap : 0)
    assert.equal(progress.batches[0].work.gapSubtotal, expected)
    assert.deepEqual(readProgress(JSON.stringify(progress)), progress)
  }
})

test('tens progress restores the chosen method and respects each batch size', () => {
  const progress = readProgress(JSON.stringify({
    currentStep: 1,
    batches: [
      { method: 'tens', work: { tens: 5 }, outcome: 'correct' },
      { method: 'tens', work: { tens: 7 }, hints: { tens: 2 } },
    ],
  }))
  assert.equal(progress.currentStep, 1)
  assert.deepEqual(progress.batches.map(batch => batch.method), ['tens', 'tens'])
  assert.deepEqual(progress.batches.map(batch => batch.work.tens), [5, 7])
  assert.equal(progress.batches[1].hints.tens, 2)
})
