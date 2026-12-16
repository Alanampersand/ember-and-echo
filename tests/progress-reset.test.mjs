import { test } from 'node:test'
import assert from 'node:assert/strict'
import { FEEDBACK_KEY } from '../feedback.mjs'
import { createGemStore, MILESTONES_KEY, STARTER_GEM_KEY } from '../gems.mjs'
import { NUMBER_BONDS_KEY } from '../number-bonds-questions.mjs'
import { FRACTION_ISLAND_KEY } from '../fraction-island-progress.mjs'
import { PRACTICE_KEY } from '../practice-progress.mjs'
import { PROGRESS_KEY } from '../progress.mjs'
import { MATHS_DOOR_KEY, restartGameProgress } from '../progress-reset.mjs'

test('restarting clears activity saves and earned Gems but keeps milestones and feedback', () => {
  const milestones = [{ threshold: 2, label: 'First spark' }]
  const otherData = [
    [FEEDBACK_KEY, 'feedback'],
    [MILESTONES_KEY, JSON.stringify(milestones)],
    ['another-app:progress', 'progress'],
  ]
  const data = new Map([
    [PROGRESS_KEY, 'quest'],
    [PRACTICE_KEY, 'multiplication'],
    [NUMBER_BONDS_KEY, 'number bonds'],
    [FRACTION_ISLAND_KEY, 'fraction island'],
    [MATHS_DOOR_KEY, '1'],
    ...otherData,
  ])
  const storage = {
    get length() { return data.size },
    key: index => [...data.keys()][index] ?? null,
    getItem: key => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, value),
    removeItem: key => data.delete(key),
  }
  const store = createGemStore(() => storage)
  store.award('forge:first-batch')
  store.award('side-quest:five-trays')
  assert.equal(store.dropGem('before-restart'), 'dropped')

  restartGameProgress(storage)
  restartGameProgress(storage)

  assert.deepEqual([...data], [...otherData, [STARTER_GEM_KEY, '1']])
  store.resetAwards()
  assert.equal(store.total, 1)
  assert.equal(store.showWelcome, true)
  assert.equal(createGemStore(() => storage).total, 1)
  assert.deepEqual(store.milestones, milestones)
  store.award('forge:first-batch')
  assert.equal(createGemStore(() => storage).total, 2)
  assert.equal(store.dropGem('after-restart'), 'dropped')
  assert.equal(store.recoverGem('before-restart'), 'stale')
  assert.equal(store.recoverGem('after-restart'), 'recovered')
  restartGameProgress(storage)
  store.resetAwards()
  assert.equal(store.total, 1)
  assert.equal(store.recovery.state, 'ready')
  assert.deepEqual([...data], [...otherData, [STARTER_GEM_KEY, '1']])
})
