import { FEEDBACK_KEY, feedbackSummary, hasFeedback, readFeedback } from './feedback.mjs?v=homepage-feedback'

const storageStatus = document.querySelector('#storage-status')
const report = document.querySelector('#report')
const reviewed = document.querySelector('#reviewed')
const copy = document.querySelector('#copy-report')
const copyStatus = document.querySelector('#copy-status')
const clear = document.querySelector('#clear-feedback')
const clearDialog = document.querySelector('#clear-dialog')

function loadFeedback() {
  try {
    return readFeedback(localStorage.getItem(FEEDBACK_KEY))
  } catch {
    storageStatus.textContent = 'Saved feedback is unavailable in this browser.'
    return readFeedback(null)
  }
}

let feedback = loadFeedback()

function updateFeedback() {
  const hasEntries = hasFeedback(feedback)
  report.textContent = hasEntries ? feedbackSummary(feedback) : 'No saved feedback.'
  reviewed.checked = false
  reviewed.disabled = !hasEntries
  copy.disabled = true
  copyStatus.textContent = ''
}

reviewed.addEventListener('change', () => {
  copy.disabled = !reviewed.checked
  copyStatus.textContent = ''
})
copy.addEventListener('click', async () => {
  const summary = report.textContent
  try {
    await navigator.clipboard.writeText(summary)
    if (reviewed.checked && report.textContent === summary) copyStatus.textContent = 'Summary copied.'
  } catch {
    if (!reviewed.checked || report.textContent !== summary) return
    report.focus()
    const range = document.createRange()
    range.selectNodeContents(report)
    const selection = window.getSelection()
    selection.removeAllRanges()
    selection.addRange(range)
    copyStatus.textContent = 'The summary is selected. Use your device’s Copy command.'
  }
})
clear.addEventListener('click', () => {
  clearDialog.returnValue = ''
  clearDialog.showModal()
})
clearDialog.addEventListener('close', () => {
  if (clearDialog.returnValue !== 'clear') return
  feedback = readFeedback(null)
  try {
    localStorage.removeItem(FEEDBACK_KEY)
    storageStatus.textContent = 'Saved feedback cleared.'
  } catch {
    storageStatus.textContent = 'Feedback on this page was cleared. Use your browser’s site settings to clear any saved feedback.'
  }
  updateFeedback()
})
window.addEventListener('storage', event => {
  if (event.key !== null && event.key !== FEEDBACK_KEY) return
  feedback = loadFeedback()
  updateFeedback()
})
updateFeedback()
