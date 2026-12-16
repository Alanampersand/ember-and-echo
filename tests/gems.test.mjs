import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createGemStore, GEM_PREFIX, GEM_RECOVERY_KEY, isMilestone, MILESTONES_KEY, STARTER_GEM_KEY, TREASURE_GEMS } from '../gems.mjs'
import { NUMBER_BONDS_KEY, NUMBER_BONDS_QUESTIONS } from '../number-bonds-questions.mjs'
import { FRACTION_ISLAND_KEY } from '../fraction-island-progress.mjs'
import { FRACTION_QUESTIONS } from '../fraction-island-questions.mjs'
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
  assert.equal(first.total, 4)
  assert.equal(second.total, 4)
  assert.equal(createGemStore(() => storage).total, 4)
})

test('a fresh game shows the welcome and keeps a single starter Gem through reload and recovery', () => {
  const storage = makeStorage()
  const first = createGemStore(() => storage)
  assert.equal(first.showWelcome, true)
  assert.equal(first.total, 1)
  const reloaded = createGemStore(() => storage)
  assert.equal(reloaded.showWelcome, true)
  assert.equal(reloaded.total, 1)
  assert.equal(reloaded.dropGem('starter-drop'), 'dropped')
  assert.equal(reloaded.showWelcome, false)
  assert.equal(reloaded.total, 0)
  first.sync()
  assert.equal(first.total, 0)
  assert.equal(first.recovery.deducted, true)
  assert.equal(first.recoverGem('starter-drop'), 'recovered')
  assert.equal(first.total, 5)
  assert.equal(reloaded.recoverGem('starter-drop'), 'stale')
  assert.equal(createGemStore(() => storage).total, 5)
})

test('existing zero-Gem activity saves stay at zero even after an individual activity reset', () => {
  for (const key of [PROGRESS_KEY, PRACTICE_KEY, NUMBER_BONDS_KEY, FRACTION_ISLAND_KEY]) {
    const storage = makeStorage([[key, '{}']])
    const store = createGemStore(() => storage)
    assert.equal(store.total, 0)
    assert.equal(store.showWelcome, false)
    storage.removeItem(key)
    assert.equal(createGemStore(() => storage).total, 0)
  }
})

test('legacy correct answers are credited once and their saves stay intact', () => {
  const id = PRACTICE_QUESTIONS.idea[0].id
  const bondId = NUMBER_BONDS_QUESTIONS.idea[0].id
  const fractionId = FRACTION_QUESTIONS[0].id
  const quest = JSON.stringify({ currentStep: 1, batches: [
    { outcome: 'correct', hints: { known: 2 } },
    { outcome: 'worked' },
  ] })
  const practice = JSON.stringify({ levels: { idea: { current: id, solved: [id, id, 'unknown'] } } })
  const bonds = JSON.stringify({ levels: { idea: { current: bondId, solved: [bondId] } } })
  const island = JSON.stringify({ currentId: FRACTION_QUESTIONS[1].id, solved: [fractionId, fractionId, 'unknown'] })
  const storage = makeStorage([[PROGRESS_KEY, quest], [PRACTICE_KEY, practice], [NUMBER_BONDS_KEY, bonds], [FRACTION_ISLAND_KEY, island]])
  const store = createGemStore(() => storage)
  assert.equal(store.total, 4)
  assert.equal(storage.getItem(PROGRESS_KEY), quest)
  assert.equal(storage.getItem(PRACTICE_KEY), practice)
  assert.equal(storage.getItem(NUMBER_BONDS_KEY), bonds)
  assert.equal(storage.getItem(FRACTION_ISLAND_KEY), island)

  storage.removeItem(PRACTICE_KEY)
  storage.removeItem(NUMBER_BONDS_KEY)
  const reloaded = createGemStore(() => storage)
  reloaded.award('fraction-island:' + fractionId)
  reloaded.award('practice:' + id)
  reloaded.award('number-bonds:' + bondId)
  assert.equal(reloaded.total, 4)
})

test('edited milestones reload in threshold order without affecting Gems', () => {
  const storage = makeStorage()
  const store = createGemStore(() => storage)
  const milestones = [{ threshold: 1, label: 'First spark' }, { threshold: 8, label: 'Forge banner' }]
  store.award('forge:first-batch')
  store.saveMilestones([...milestones].reverse())
  const reloaded = createGemStore(() => storage)
  assert.equal(reloaded.total, 2)
  assert.deepEqual(reloaded.milestones, milestones)
  reloaded.saveMilestones([])
  store.sync()
  assert.deepEqual(store.milestones, [])
  assert.equal(store.total, 2)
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

test('a decorative drop at zero survives reload and awards only the treasure once', () => {
  const storage = makeStorage([[STARTER_GEM_KEY, '0']])
  const store = createGemStore(() => storage)
  assert.equal(store.dropGem('first'), 'dropped')
  assert.equal(store.total, 0)
  assert.equal(storage.length, 2)
  assert.equal(storage.getItem(STARTER_GEM_KEY), '0')
  const reloaded = createGemStore(() => storage)
  assert.equal(reloaded.recovery.deducted, false)
  assert.equal(reloaded.dropGem('second'), 'pending')
  assert.equal(reloaded.recoverGem('first'), 'recovered')
  assert.equal(reloaded.total, 4)
  assert.equal(store.recoverGem('first'), 'stale')
  assert.equal(createGemStore(() => storage).total, 4)
})

test('Gems earned during a decorative drop stay available before and after recovery', () => {
  const storage = makeStorage([[STARTER_GEM_KEY, '0']])
  const store = createGemStore(() => storage)
  store.dropGem('first')
  store.award('forge:first-batch')
  const reloaded = createGemStore(() => storage)
  assert.equal(reloaded.total, 1)
  assert.equal(reloaded.recoverGem('first'), 'recovered')
  assert.equal(reloaded.total, 5)
})

test('legacy pending drops still reserve a Gem and previously completed drops keep their bonus', () => {
  const id = 'forge:first-batch'
  const storage = makeStorage([[GEM_PREFIX + id, '1']])
  storage.setItem(GEM_RECOVERY_KEY, JSON.stringify({ id, token: 'legacy' }))
  const pending = createGemStore(() => storage)
  assert.equal(pending.recovery.deducted, true)
  assert.equal(pending.total, 0)
  assert.equal(pending.recoverGem('legacy'), 'recovered')
  assert.equal(createGemStore(() => storage).total, 5)

  const completed = JSON.stringify({ id, recovered: true })
  storage.setItem(GEM_RECOVERY_KEY, completed)
  const reloaded = createGemStore(() => storage)
  assert.equal(reloaded.total, 6)
  assert.equal(reloaded.dropGem('second'), 'recovered')
  assert.equal(reloaded.recoverGem('legacy'), 'stale')
  assert.equal(storage.getItem(GEM_RECOVERY_KEY), completed)
})

test('a recovery record without its original earned Gem cannot change the score', () => {
  const storage = makeStorage()
  for (const record of [{ id: 'missing', token: 'old' }, { id: 'missing', recovered: true }]) {
    storage.setItem(GEM_RECOVERY_KEY, JSON.stringify(record))
    const store = createGemStore(() => storage)
    assert.equal(store.total, 0)
    assert.equal(store.recovery.state, 'ready')
  }
})

test('the last earned Gem stays reserved across tabs and reload until one recovery awards the treasure', () => {
  const storage = makeStorage([[GEM_PREFIX + 'forge:first-batch', '1']])
  const first = createGemStore(() => storage)
  assert.equal(first.dropGem('first'), 'dropped')
  assert.equal(first.total, 0)

  const reloaded = createGemStore(() => storage)
  assert.equal(reloaded.total, 0)
  assert.equal(reloaded.recovery.deducted, true)
  assert.equal(reloaded.dropGem('second'), 'pending')
  assert.equal(reloaded.recoverGem('wrong token'), 'stale')
  reloaded.award('forge:first-batch')
  assert.equal(reloaded.total, 0)
  reloaded.award('side-quest:five-trays')
  assert.equal(reloaded.total, 1)
  assert.equal(reloaded.recoverGem('first'), 'recovered')
  assert.equal(reloaded.total, 2 + TREASURE_GEMS)
  assert.equal(first.recoverGem('first'), 'stale')
  assert.equal(first.dropGem('second'), 'recovered')
  assert.equal(createGemStore(() => storage).total, 2 + TREASURE_GEMS)
})

test('a failed write leaves the score and recovery in their previous state and can be retried', () => {
  const storage = makeStorage()
  const setItem = storage.setItem
  let blockWrites = true
  storage.setItem = (key, value) => {
    if (key === GEM_RECOVERY_KEY && blockWrites) throw new Error('Storage full')
    setItem(key, value)
  }
  const store = createGemStore(() => storage)
  assert.equal(store.dropGem('first'), 'unavailable')
  assert.equal(store.total, 1)
  blockWrites = false
  assert.equal(store.dropGem('first'), 'dropped')
  blockWrites = true
  assert.equal(store.recoverGem('first'), 'unavailable')
  assert.equal(store.total, 0)
  assert.equal(store.recovery.state, 'pending')
  blockWrites = false
  assert.equal(store.recoverGem('first'), 'recovered')
  assert.equal(store.total, 5)
})
