import { FEEDBACK_KEY, RATINGS, TOPICS, feedbackSummary, hasFeedback, readFeedback } from './feedback.mjs'

const topics = document.querySelector('#topics')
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
    storageStatus.textContent = 'This browser can only keep your feedback while this page is open.'
    return readFeedback(null)
  }
}

let feedback = loadFeedback()
topics.innerHTML = TOPICS.map(topic => `<section class="topic" id="${topic.id}" aria-labelledby="${topic.id}-title">
  <h4 id="${topic.id}-title">${topic.label}</h4>
  <fieldset class="ratings">
    <legend class="sr-only">How did ${topic.label.toLowerCase()} feel?</legend>
    ${RATINGS.map(rating => `<label>
      <input type="radio" name="${topic.id}" value="${rating}">
      <span>${rating}</span>
    </label>`).join('')}
  </fieldset>
  <button class="text-button help-button" type="button" aria-expanded="false" aria-controls="${topic.id}-help">Help with this topic</button>
  <div class="topic-help" id="${topic.id}-help" hidden>
    <p>${topic.hint}</p>
    <details><summary>See an example</summary><p>${topic.example}</p></details>
  </div>
</section>`).join('')

function updateFeedback() {
  topics.querySelectorAll('input').forEach(input => {
    input.checked = feedback[input.name].rating === input.value
  })
  const hasEntries = hasFeedback(feedback)
  report.textContent = hasEntries ? feedbackSummary(feedback) : 'No ratings or help requests yet.'
  reviewed.checked = false
  reviewed.disabled = !hasEntries
  copy.disabled = true
  copyStatus.textContent = ''
}

function saveFeedback() {
  try {
    localStorage.setItem(FEEDBACK_KEY, JSON.stringify(feedback))
    storageStatus.textContent = ''
  } catch {
    storageStatus.textContent = 'This browser can only keep your feedback while this page is open.'
  }
  updateFeedback()
}

topics.addEventListener('change', event => {
  const { name, value } = event.target
  feedback[name].rating = value
  saveFeedback()
})

for (const button of topics.querySelectorAll('.help-button')) {
  const help = document.getElementById(button.getAttribute('aria-controls'))
  button.addEventListener('click', () => {
    const opening = help.hidden
    help.hidden = !opening
    button.setAttribute('aria-expanded', String(opening))
    const topic = button.closest('.topic').id
    if (opening && !feedback[topic].help) {
      feedback[topic].help = true
      saveFeedback()
    }
  })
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
  for (const button of topics.querySelectorAll('.help-button')) {
    button.setAttribute('aria-expanded', 'false')
    const help = document.getElementById(button.getAttribute('aria-controls'))
    help.hidden = true
    help.querySelector('details').open = false
  }
  updateFeedback()
})
window.addEventListener('storage', event => {
  if (event.key !== null && event.key !== FEEDBACK_KEY) return
  feedback = loadFeedback()
  updateFeedback()
})
updateFeedback()
