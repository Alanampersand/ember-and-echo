import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createGemStore, isMilestone, MILESTONES_KEY } from '../gems.mjs'
import { NUMBER_BONDS_KEY, NUMBER_BONDS_QUESTIONS } from '../number-bonds-questions.mjs'
import { PROGRESS_KEY } from '../progress.mjs'
import { PRACTICE_KEY } from '../practice-progress.mjs'
import { PRACTICE_QUESTIONS } from '../practice-questions.mjs'

function makeStorage(entries = []) {
  const data = new Map(entries)
  return {
    get length() { return data.size },
    key: index => [...data.keys()][index] ?? null,
    getItem: key => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, value),
    removeItem: key => data.delete(key),
  }
}

test('repeat solves and independent tabs keep one Gem per question after reload', () => {
  const storage = makeStorage()
  const first = createGemStore(() => storage)
  const second = createGemStore(() => storage)
  first.award('forge:first-batch')
  second.award('side-quest:five-trays')
  second.award('forge:first-batch')
  first.award('practice:' + PRACTICE_QUESTIONS.idea[0].id)
  first.sync()
  second.sync()
  assert.equal(first.total, 3)
  assert.equal(second.total, 3)
  assert.equal(createGemStore(() => storage).total, 3)
})

test('legacy correct answers are credited once and their saves stay intact', () => {
  const id = PRACTICE_QUESTIONS.idea[0].id
  const bondId = NUMBER_BONDS_QUESTIONS.idea[0].id
  const quest = JSON.stringify({ currentStep: 1, batches: [
    { outcome: 'correct', hints: { known: 2 } },
    { outcome: 'worked' },
  ] })
  const practice = JSON.stringify({ levels: { idea: { current: id, solved: [id, id, 'unknown'] } } })
  const bonds = JSON.stringify({ levels: { idea: { current: bondId, solved: [bondId] } } })
  const storage = makeStorage([[PROGRESS_KEY, quest], [PRACTICE_KEY, practice], [NUMBER_BONDS_KEY, bonds]])
  const store = createGemStore(() => storage)
  assert.equal(store.total, 3)
  assert.equal(storage.getItem(PROGRESS_KEY), quest)
  assert.equal(storage.getItem(PRACTICE_KEY), practice)
  assert.equal(storage.getItem(NUMBER_BONDS_KEY), bonds)

  storage.removeItem(PRACTICE_KEY)
  storage.removeItem(NUMBER_BONDS_KEY)
  const reloaded = createGemStore(() => storage)
  reloaded.award('practice:' + id)
  reloaded.award('number-bonds:' + bondId)
  assert.equal(reloaded.total, 3)
})

test('edited milestones reload in threshold order without affecting Gems', () => {
  const storage = makeStorage()
  const store = createGemStore(() => storage)
  const milestones = [{ threshold: 1, label: 'First spark' }, { threshold: 8, label: 'Forge banner' }]
  store.award('forge:first-batch')
  store.saveMilestones([...milestones].reverse())
  const reloaded = createGemStore(() => storage)
  assert.equal(reloaded.total, 1)
  assert.deepEqual(reloaded.milestones, milestones)
  reloaded.saveMilestones([])
  store.sync()
  assert.deepEqual(store.milestones, [])
  assert.equal(store.total, 1)
})

test('invalid thresholds and blank labels are ignored when loading settings', () => {
  const milestones = [
    { threshold: 0, label: 'Zero' },
    { threshold: 1.5, label: 'Fraction' },
    { threshold: 2, label: ' ' },
    { threshold: 3, label: ' Banner ' },
  ]
  const storage = makeStorage([[MILESTONES_KEY, JSON.stringify(milestones)]])
  assert.deepEqual(milestones.map(isMilestone), [false, false, false, true])
  assert.deepEqual(createGemStore(() => storage).milestones, [{ threshold: 3, label: 'Banner' }])
})

test('unavailable storage still counts unique solves and accepts settings on the open page', () => {
  const store = createGemStore(() => { throw new Error('Storage unavailable') })
  store.award('forge:first-batch')
  store.award('forge:first-batch')
  store.saveMilestones([{ threshold: 1, label: 'First spark' }])
  store.sync()
  assert.equal(store.total, 1)
  assert.equal(store.milestones[0].label, 'First spark')
  assert.equal(store.storageError, true)
})
