import { BATCHES, GEMS_PER_TRAY, checkAnswer, getStrategy } from './maths.mjs'
import { FEEDBACK_KEY, RATINGS, TOPICS, feedbackSummary, hasFeedback, readFeedback } from './feedback.mjs'
import { PROGRESS_KEY, readProgress, unlockedStep } from './progress.mjs'
import { setupSideQuest, mountTrayModel } from './side-quest.mjs'

const stage = document.querySelector('#stage')
const steps = [...document.querySelectorAll('[data-step]')]
const progressStatus = document.querySelector('#progress-status')
const progress = loadProgress()

function showProgressStorageError() {
  progressStatus.textContent = 'This browser can’t save your quest progress right now. You can keep playing on this page.'
}

function loadProgress() {
  try {
    return readProgress(localStorage.getItem(PROGRESS_KEY))
  } catch {
    showProgressStorageError()
    return readProgress(null)
  }
}

function saveProgress() {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress))
    progressStatus.textContent = ''
  } catch {
    showProgressStorageError()
  }
}

function renderGrid(trays, method) {
  const grid = document.querySelector('#gem-grid')
  const legend = document.querySelector('#grid-legend')
  const rowCount = method === 'subtract' ? 10 : trays
  grid.setAttribute('aria-label', method === 'subtract'
    ? `10 trays of 8 gems, with ${10 - trays} crossed out and ${trays} kept.`
    : method === 'split'
      ? `${trays} trays of 8 gems, split into 5 trays and ${trays - 5} trays.`
      : `${trays} trays with 8 gems on each tray.`)
  grid.innerHTML = Array.from({ length: rowCount }, (_, index) => {
    const removed = index >= trays
    const extra = method === 'split' && index >= 5
    return `<div class="tray ${removed ? 'removed' : ''} ${extra ? 'extra' : ''}" aria-hidden="true">
      <span class="tray-number">${index + 1}</span>
      ${'<span class="gem"></span>'.repeat(GEMS_PER_TRAY)}
    </div>`
  }).join('')
  legend.textContent = method === 'subtract'
    ? `${trays} trays kept · ${10 - trays} crossed out`
    : method === 'split' ? `5 trays + ${trays - 5} trays` : 'Each row shows one tray.'
}

function renderStage(focusHeading = false) {
  const { currentStep, batches } = progress
  const batch = BATCHES[currentStep]
  const unlocked = unlockedStep(batches)
  steps.forEach((button, index) => {
    button.disabled = index > unlocked
    button.removeAttribute('aria-current')
  })
  steps[currentStep].setAttribute('aria-current', 'step')

  if (!batch) {
    stage.innerHTML = `<section class="panel finale">
      <span class="gem finale-gem" aria-hidden="true"></span>
      <p class="kicker">Quest complete</p>
      <h2 id="stage-title" tabindex="-1">The forge is alight</h2>
      <p>Cinder coils up beside the warm forge. Both batches are ready thanks to facts you already knew.</p>
      <div class="comparison finale-comparison">
        ${BATCHES.map(({ trays }) => `<div><h3>${trays} × 8</h3>
          <p>${getStrategy(trays, 'split').expression} = ${getStrategy(trays, 'split').calculation}</p>
          <p>${getStrategy(trays, 'subtract').expression} = ${getStrategy(trays, 'subtract').calculation}</p></div>`).join('')}
      </div>
      <p>Which felt quicker for 9 × 8? Taking away one tray is handy when you’re close to ten. Splitting at five works well when you already know the facts for both parts.</p>
      <a class="primary" href="#feedback">Rate the topics or get help <span aria-hidden="true">↘</span></a>
    </section>`
  } else {
    const state = batches[currentStep]
    stage.innerHTML = `<div class="workbench">
      <figure class="panel grid-panel">
        <figcaption>
          <p class="kicker"><span aria-hidden="true">✦</span> Gem grid</p>
          <p class="grid-title">${batch.trays} trays · 8 gems each</p>
        </figcaption>
        <div id="gem-grid" class="gem-grid" role="img" tabindex="-1"></div>
        <p id="grid-legend" class="grid-legend"></p>
      </figure>
      <section class="panel problem" aria-labelledby="stage-title">
        <p class="kicker"><span aria-hidden="true">◇</span> ${currentStep ? 'Next batch' : 'First batch'}</p>
        <h2 id="stage-title" tabindex="-1">${batch.title}</h2>
        <p class="story">${batch.story}</p>
        <fieldset class="methods">
          <legend>${state.outcome ? 'Choose a strategy to see it in the grid' : 'Choose a strategy to try'}</legend>
          <div class="method-options">
            ${['split', 'subtract'].map(method => `<label>
              <input type="radio" name="method" value="${method}" ${state.method === method ? 'checked' : ''}>
              <span>${getStrategy(batch.trays, method).title}</span>
            </label>`).join('')}
          </div>
        </fieldset>
        <div id="hint" class="hint" aria-live="polite"></div>
        ${state.outcome ? `<div class="worked">
          <h3 id="worked-title" tabindex="-1">${state.outcome === 'correct' ? batch.success : 'Worked explanation'}</h3>
          <div class="comparison">
            ${['split', 'subtract'].map(method => {
              const { title, expression, explanation, calculation } = getStrategy(batch.trays, method)
              return `<div><h4>${title}</h4><p class="equation">${expression}</p>
                <p>${explanation}</p><p class="calculation">${calculation}</p></div>`
            }).join('')}
          </div>
          <p>${currentStep ? 'Both ways give 72. Which would you choose for 9 trays, and why?' : 'Both ways give 56. Try both strategies in the grid, then see which you’d use for the next batch.'}</p>
          <button class="primary" id="next-step" type="button">${currentStep ? 'Finish the quest' : 'Try the next batch'} <span aria-hidden="true">→</span></button>
        </div>` : `<form id="answer-form" novalidate>
          <label for="answer">How many gems?</label>
          <div class="answer-actions">
            <input id="answer" type="number" min="0" step="1" inputmode="numeric" autocomplete="off" required aria-describedby="answer-status">
            <button class="primary" type="submit">Check answer <span aria-hidden="true">→</span></button>
          </div>
          <p class="status" id="answer-status" role="status"></p>
        </form>
        <div class="actions hint-actions">
          <button class="secondary" id="next-hint" type="button" aria-controls="hint">Show a hint</button>
          <button class="text-button" id="show-worked" type="button">See worked explanation</button>
        </div>
        <details class="tray-hint">
          <summary>5 and 10 trays · Visual hint</summary>
          <div class="tray-hint-model"></div>
        </details>`}
      </section>
    </div>`
    wireBatch(batch, state)
  }
  if (focusHeading) document.querySelector('#stage-title').focus()
}

function wireBatch(batch, state) {
  const hint = document.querySelector('#hint')
  const nextHint = document.querySelector('#next-hint')

  function updateStrategy() {
    const level = state.hints[state.method]
    const { clue, expression, facts } = getStrategy(batch.trays, state.method)
    renderGrid(batch.trays, state.outcome || level ? state.method : null)
    if (state.outcome) return

    hint.innerHTML = level ? `<div class="hint-content">
      <p><a href="#gem-grid">Look at the grid.</a> ${clue}</p>
      ${level === 2 ? `<p><strong>${expression}</strong>. ${facts}</p>` : ''}
    </div>` : ''
    nextHint.disabled = level === 2
    nextHint.textContent = ['Show a hint', 'Show another hint', 'Both hints shown'][level]
  }

  stage.querySelector('.methods').addEventListener('change', event => {
    state.method = event.target.value
    saveProgress()
    updateStrategy()
  })
  updateStrategy()

  if (state.outcome) {
    document.querySelector('#next-step').addEventListener('click', () => goTo(progress.currentStep + 1))
    return
  }

  mountTrayModel(stage.querySelector('.tray-hint-model'))

  function showWorked(outcome) {
    state.outcome = outcome
    saveProgress()
    renderStage()
    document.querySelector('#worked-title').focus()
  }

  nextHint.addEventListener('click', () => {
    state.hints[state.method] += 1
    saveProgress()
    updateStrategy()
    if (nextHint.disabled) document.querySelector('#show-worked').focus()
  })
  document.querySelector('#show-worked').addEventListener('click', () => showWorked('worked'))
  const answer = document.querySelector('#answer')
  const answerStatus = document.querySelector('#answer-status')
  answer.addEventListener('input', () => { answerStatus.textContent = '' })
  document.querySelector('#answer-form').addEventListener('submit', event => {
    event.preventDefault()
    const result = checkAnswer(batch.trays, answer.valueAsNumber)
    if (result === 'correct') {
      showWorked('correct')
      return
    }
    answerStatus.textContent = result === 'invalid'
      ? 'Enter a whole number of gems.'
      : 'Have another go. You can use the grid or ask for a hint.'
    answer.focus()
  })
}

function goTo(step) {
  progress.currentStep = step
  saveProgress()
  renderStage(true)
}

steps.forEach((button, index) => button.addEventListener('click', () => goTo(index)))
renderStage()
setupSideQuest()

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
  <h3 id="${topic.id}-title">${topic.label}</h3>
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
