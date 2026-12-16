import { BATCHES } from './maths.mjs'
import { NUMBER_BONDS_KEY, NUMBER_BONDS_QUESTIONS } from './number-bonds-questions.mjs'
import { FRACTION_ISLAND_KEY, readFractionIslandProgress } from './fraction-island-progress.mjs'
import { PROGRESS_KEY, readProgress } from './progress.mjs'
import { PRACTICE_KEY, readPracticeProgress } from './practice-progress.mjs'

export const GEM_PREFIX = 'ember-and-echo:gems:earned:'
export const STARTER_GEM_KEY = 'ember-and-echo:gems:starter'
export const GEM_RECOVERY_KEY = 'ember-and-echo:gems:recovery'
export const GAME_PROGRESS_KEYS = [PROGRESS_KEY, PRACTICE_KEY, NUMBER_BONDS_KEY, FRACTION_ISLAND_KEY]
export const TREASURE_GEMS = 4
export const MILESTONES_KEY = 'ember-and-echo:gems:milestones'
export const REWARD_LABEL_LIMIT = 60

const DEFAULT_MILESTONES = [{ threshold: 5, label: 'Forge Spark' }]
const LEGACY_TREASURE_GEMS = 5
const STARTER_GEM_ID = 'starter'

export function isMilestone({ threshold, label }) {
  return Number.isSafeInteger(threshold) && threshold > 0
    && typeof label === 'string' && label.trim().length > 0 && label.trim().length <= REWARD_LABEL_LIMIT
}

function readMilestones(raw) {
  if (raw === null) return DEFAULT_MILESTONES
  try {
    const saved = JSON.parse(raw)
    if (Array.isArray(saved)) {
      const milestones = new Map()
      for (const milestone of saved) {
        if (!milestone || !isMilestone(milestone)) continue
        milestones.set(milestone.threshold, { threshold: milestone.threshold, label: milestone.label.trim() })
      }
      return [...milestones.values()].sort((a, b) => a.threshold - b.threshold)
    }
  } catch {
    // Use the default milestone if the saved settings cannot be read.
  }
  return DEFAULT_MILESTONES
}

function readRecovery(raw, earned) {
  try {
    const drop = JSON.parse(raw)
    // Older drops always reserved an earned Gem and awarded five on completion.
    const deducted = drop?.deducted === undefined ? true : drop.deducted
    const valid = deducted === true ? earned.has(drop?.id) : deducted === false && drop.id === undefined
    if (valid) {
      if (drop.recovered === true) {
        const bonus = drop.deducted === undefined ? LEGACY_TREASURE_GEMS : drop.bonus
        if (Number.isSafeInteger(bonus) && bonus > 0) return { state: 'recovered', bonus }
      } else if (typeof drop.token === 'string') {
        return { state: 'pending', token: drop.token, id: drop.id, deducted }
      }
    }
  } catch {
    // An incomplete or invalid record doesn't affect the score.
  }
  return { state: 'ready' }
}

export function createGemStore(getStorage) {
  const unsaved = new Set()
  let earned = new Set()
  let milestones = DEFAULT_MILESTONES
  let unsavedMilestones = false
  let readFailed = false
  let recovery = { state: 'ready' }
  let freshGame = false

  function award(id) {
    earned.add(id)
    unsaved.add(id)
    // Separate keys make duplicate awards idempotent and keep tabs from overwriting other solves.
    try {
      const storage = getStorage()
      for (const questionId of unsaved) {
        storage.setItem(GEM_PREFIX + questionId, '1')
        unsaved.delete(questionId)
      }
    } catch {
      // Keep the Gem in the current session if browser storage is unavailable.
    }
  }

  function sync() {
    try {
      const storage = getStorage()
      const saved = new Set(unsaved)
      const starter = storage.getItem(STARTER_GEM_KEY)
      for (let index = 0; index < storage.length; index += 1) {
        const key = storage.key(index)
        if (key?.startsWith(GEM_PREFIX)) saved.add(key.slice(GEM_PREFIX.length))
      }
      const recoverySave = storage.getItem(GEM_RECOVERY_KEY)
      const hasProgress = saved.size > 0 || recoverySave !== null
        || GAME_PROGRESS_KEYS.some(key => storage.getItem(key) !== null)
      if (starter === '1') saved.add(STARTER_GEM_ID)
      recovery = readRecovery(recoverySave, saved)
      earned = saved
      if (!unsavedMilestones) milestones = readMilestones(storage.getItem(MILESTONES_KEY))
      freshGame = !hasProgress && starter === '1'
      if (starter === null) {
        // A single key records the game's start and is also the starter Gem's award.
        storage.setItem(STARTER_GEM_KEY, hasProgress ? '0' : '1')
        if (!hasProgress) {
          saved.add(STARTER_GEM_ID)
          freshGame = true
        }
      }
      readFailed = false
    } catch {
      readFailed = true
    }
  }

  function dropGem(token) {
    sync()
    if (readFailed) return 'unavailable'
    if (recovery.state !== 'ready') return recovery.state
    try {
      const storage = getStorage()
      const deducted = earned.size > 0
      const id = [...earned].find(id => {
        const key = id === STARTER_GEM_ID ? STARTER_GEM_KEY : GEM_PREFIX + id
        return storage.getItem(key) !== null
      })
      if (deducted && id === undefined) return 'unavailable'
      // Keep the earned answer intact. The pending record temporarily reserves its Gem.
      storage.setItem(GEM_RECOVERY_KEY, JSON.stringify({ token, id, deducted }))
      recovery = { state: 'pending', token, id, deducted }
      return 'dropped'
    } catch {
      return 'unavailable'
    }
  }

  function recoverGem(token) {
    sync()
    if (readFailed) return 'unavailable'
    if (recovery.state !== 'pending' || recovery.token !== token) return 'stale'
    try {
      const { id, deducted } = recovery
      const bonus = TREASURE_GEMS
      getStorage().setItem(GEM_RECOVERY_KEY, JSON.stringify({ id, deducted, recovered: true, bonus }))
      recovery = { state: 'recovered', bonus }
      return 'recovered'
    } catch {
      return 'unavailable'
    }
  }

  function importCorrectAnswers() {
    try {
      const storage = getStorage()
      const quest = readProgress(storage.getItem(PROGRESS_KEY))
      const practice = readPracticeProgress(storage.getItem(PRACTICE_KEY))
      const numberBonds = readPracticeProgress(storage.getItem(NUMBER_BONDS_KEY), NUMBER_BONDS_QUESTIONS)
      const fractionIsland = readFractionIslandProgress(storage.getItem(FRACTION_ISLAND_KEY))
      const ids = [
        ...BATCHES.filter((_, index) => quest.batches[index].outcome === 'correct').map(batch => batch.id),
        ...Object.values(practice.levels).flatMap(level => level.solved.map(id => 'practice:' + id)),
        ...Object.values(numberBonds.levels).flatMap(level => level.solved.map(id => 'number-bonds:' + id)),
        ...fractionIsland.solved.map(id => 'fraction-island:' + id),
      ]
      for (const id of ids) {
        if (!earned.has(id)) award(id)
      }
    } catch {
      readFailed = true
    }
  }

  function saveMilestones(entries) {
    milestones = [...entries].sort((a, b) => a.threshold - b.threshold)
    try {
      getStorage().setItem(MILESTONES_KEY, JSON.stringify(milestones))
      unsavedMilestones = false
    } catch {
      unsavedMilestones = true
    }
  }

  sync()
  importCorrectAnswers()

  return {
    award,
    sync,
    dropGem,
    recoverGem,
    resetAwards() {
      unsaved.clear()
      earned.clear()
      recovery = { state: 'ready' }
      sync()
    },
    saveMilestones,
    get total() {
      if (recovery.state === 'pending' && recovery.deducted) return earned.size - 1
      if (recovery.state === 'recovered') return earned.size + recovery.bonus
      return earned.size
    },
    get recovery() { return recovery },
    get showWelcome() { return freshGame && earned.size === 1 && recovery.state === 'ready' },
    get milestones() { return milestones },
    get storageError() { return readFailed || unsaved.size > 0 || unsavedMilestones },
  }
}
