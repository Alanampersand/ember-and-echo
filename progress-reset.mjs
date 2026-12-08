import { GEM_PREFIX, GEM_RECOVERY_KEY } from './gems.mjs?v=lost-gem'
import { NUMBER_BONDS_KEY } from './number-bonds-questions.mjs'
import { PRACTICE_KEY } from './practice-progress.mjs'
import { PROGRESS_KEY } from './progress.mjs'

export function clearGameProgress(storage) {
  const keys = [PROGRESS_KEY, PRACTICE_KEY, NUMBER_BONDS_KEY]
  for (let index = 0; index < storage.length; index += 1) {
    const key = storage.key(index)
    if (key?.startsWith(GEM_PREFIX)) keys.push(key)
  }
  for (const key of keys) storage.removeItem(key)
  storage.removeItem(GEM_RECOVERY_KEY)
}

export function setupProgressReset(button, { title, description }, onConfirm) {
  const dialog = document.createElement('dialog')
  const titleId = `${button.id}-title`
  const descriptionId = `${button.id}-description`
  dialog.setAttribute('aria-labelledby', titleId)
  dialog.setAttribute('aria-describedby', descriptionId)
  dialog.innerHTML = `<form method="dialog">
    <h2></h2>
    <p></p>
    <div class="actions">
      <button class="secondary" value="cancel" autofocus>Keep progress</button>
      <button class="primary" value="reset"></button>
    </div>
  </form>`
  const heading = dialog.querySelector('h2')
  const details = dialog.querySelector('p')
  heading.id = titleId
  heading.textContent = title
  details.id = descriptionId
  details.textContent = description
  dialog.querySelector('[value="reset"]').textContent = button.textContent
  document.body.append(dialog)
  button.addEventListener('click', () => {
    dialog.returnValue = ''
    dialog.showModal()
  })
  dialog.addEventListener('close', () => {
    if (dialog.returnValue === 'reset') onConfirm()
  })
  button.hidden = false
}

export function watchProgressReset(key, refresh) {
  window.addEventListener('storage', event => {
    if (event.key === key && event.newValue === null && event.storageArea === localStorage) refresh()
  })

  // A page restored from browser history can still hold the old progress in memory.
  let previousSave
  window.addEventListener('pagehide', () => {
    try {
      previousSave = localStorage.getItem(key)
    } catch {
      previousSave = undefined
    }
  })
  window.addEventListener('pageshow', event => {
    if (!event.persisted || previousSave === undefined) return
    let currentSave
    try {
      currentSave = localStorage.getItem(key)
    } catch {
      return
    }
    if (currentSave !== previousSave) refresh()
  })
}
