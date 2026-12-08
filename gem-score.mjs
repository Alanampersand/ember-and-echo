import { createGemStore, GAME_PROGRESS_KEYS, GEM_PREFIX, GEM_RECOVERY_KEY, isMilestone, MILESTONES_KEY, REWARD_LABEL_LIMIT, STARTER_GEM_KEY } from './gems.mjs?v=starter'

const store = createGemStore(() => window.localStorage)
const panel = document.querySelector('#gem-score')
const link = document.querySelector('#gem-score-link')
const total = document.querySelector('[data-gem-total]')
const storageStatus = document.querySelector('[data-gem-storage-status]')
const welcome = document.querySelector('#game-welcome')

function renderScore() {
  const count = store.total
  const score = `${count} ${count === 1 ? 'Gem' : 'Gems'}`
  if (total && total.textContent !== score) {
    total.textContent = score
    document.dispatchEvent(new Event('gem-balance-change'))
  }
  storageStatus.textContent = store.storageError ? 'This page couldn’t save your Gem progress or settings in this browser.' : ''
  if (welcome) welcome.hidden = !store.showWelcome
  if (!panel) return

  const next = store.milestones.find(({ threshold }) => threshold > count)
  const milestone = panel.querySelector('#gem-milestone')
  const status = panel.querySelector('#gem-milestone-status')
  milestone.hidden = !next
  status.hidden = Boolean(next)
  if (next) {
    milestone.querySelector('#gem-milestone-name').textContent = `Next reward · ${next.label}`
    const progress = milestone.querySelector('progress')
    progress.max = next.threshold
    progress.value = count
    milestone.querySelector('#gem-milestone-count').textContent = `${count} of ${next.threshold} Gems`
  } else {
    status.textContent = store.milestones.length ? 'You reached every milestone!' : 'No milestones set.'
  }

  const reached = panel.querySelector('#gem-milestones-reached')
  const rewards = store.milestones.filter(({ threshold }) => threshold <= count)
  reached.replaceChildren(...rewards.map(({ threshold, label }) => {
    const item = document.createElement('li')
    item.textContent = `${label} · Reached at ${threshold} ${threshold === 1 ? 'Gem' : 'Gems'}`
    return item
  }))
  reached.hidden = rewards.length === 0
}

export function awardGem(id) {
  store.award(id)
  renderScore()
}

export function getGemBalance() {
  return store.total
}

function setupEditor(dialog) {
  const form = dialog.querySelector('form')
  const entries = dialog.querySelector('#milestone-entries')
  const template = dialog.querySelector('#milestone-entry')
  const error = dialog.querySelector('#milestone-error')
  const add = dialog.querySelector('#add-milestone')
  const open = document.querySelector('#open-milestones')

  function addEntry({ threshold = '', label = '' } = {}) {
    const row = template.content.firstElementChild.cloneNode(true)
    const thresholdInput = row.querySelector('[name="threshold"]')
    const labelInput = row.querySelector('[name="label"]')
    thresholdInput.max = Number.MAX_SAFE_INTEGER
    thresholdInput.value = threshold
    labelInput.maxLength = REWARD_LABEL_LIMIT
    labelInput.value = label
    row.querySelector('button').addEventListener('click', () => {
      const next = row.nextElementSibling ?? row.previousElementSibling
      row.remove()
      error.textContent = ''
      const focus = next?.querySelector('input') ?? add
      focus.focus()
    })
    entries.append(row)
    return thresholdInput
  }

  open.addEventListener('click', () => {
    entries.replaceChildren()
    store.milestones.forEach(addEntry)
    error.textContent = ''
    dialog.showModal()
  })
  add.addEventListener('click', () => addEntry().focus())
  dialog.querySelector('#cancel-milestones').addEventListener('click', () => dialog.close())
  form.addEventListener('input', () => { error.textContent = '' })
  form.addEventListener('submit', event => {
    event.preventDefault()
    const milestones = new Map()
    for (const row of entries.children) {
      const thresholdInput = row.querySelector('[name="threshold"]')
      const labelInput = row.querySelector('[name="label"]')
      const threshold = thresholdInput.valueAsNumber
      const label = labelInput.value.trim()
      const milestone = { threshold, label }
      if (!isMilestone(milestone)) {
        error.textContent = 'Enter a reward label for each milestone.'
        labelInput.focus()
        return
      }
      if (milestones.has(threshold)) {
        error.textContent = 'Use a different Gem threshold for each milestone.'
        thresholdInput.focus()
        return
      }
      milestones.set(threshold, milestone)
    }
    store.saveMilestones(milestones.values())
    renderScore()
    dialog.close()
  })
  open.hidden = false
}

function refreshScore() {
  store.sync()
  renderScore()
  document.dispatchEvent(new Event('gem-recovery-change'))
}

// Serialize recovery and whole-game reset across tabs where Web Locks are available.
export function withGemRecoveryLock(update) {
  return navigator.locks ? navigator.locks.request(GEM_RECOVERY_KEY, update) : update()
}

export function getGemRecovery() {
  return store.recovery
}

export function dropGem() {
  return withGemRecoveryLock(() => {
    const token = Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-')
    const result = store.dropGem(token)
    renderScore()
    document.dispatchEvent(new Event('gem-recovery-change'))
    return result
  })
}

export function recoverGem(token) {
  return withGemRecoveryLock(() => {
    const result = store.recoverGem(token)
    renderScore()
    document.dispatchEvent(new Event('gem-recovery-change'))
    return result
  })
}

export function resetGemScore() {
  store.resetAwards()
  renderScore()
  document.dispatchEvent(new Event('gem-recovery-change'))
  document.dispatchEvent(new Event('game-progress-reset'))
}

window.addEventListener('storage', ({ key }) => {
  if (key === null || key === GEM_RECOVERY_KEY || key === MILESTONES_KEY || key === STARTER_GEM_KEY
    || key.startsWith(GEM_PREFIX) || GAME_PROGRESS_KEYS.includes(key)) refreshScore()
})
window.addEventListener('pageshow', refreshScore)
const editor = document.querySelector('#milestone-editor')
if (editor) setupEditor(editor)
renderScore()
if (panel) panel.hidden = false
if (link) link.hidden = false
