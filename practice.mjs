import { awardGem } from './gem-score.mjs?v=settings'
import { PRACTICE_LEVELS, PRACTICE_QUESTIONS } from './practice-questions.mjs'
import { PRACTICE_KEY, readPracticeProgress } from './practice-progress.mjs'
import { NUMBER_BONDS_DESCRIPTIONS, NUMBER_BONDS_KEY, NUMBER_BONDS_QUESTIONS } from './number-bonds-questions.mjs'
import { mountTopicLesson } from './topic-lessons.mjs'
import { setupProgressReset, watchProgressReset } from './progress-reset.mjs?v=starter'

const panel = document.querySelector('#practice')
const numberBonds = panel.dataset.topic === 'number-bonds'
const bank = numberBonds ? NUMBER_BONDS_QUESTIONS : PRACTICE_QUESTIONS
const storageKey = numberBonds ? NUMBER_BONDS_KEY : PRACTICE_KEY
const stage = panel.querySelector('#practice-stage')
const storageStatus = panel.querySelector('#practice-storage-status')
const levels = panel.querySelector('#practice-level')
let progress = loadProgress()

function showStorageError() {
  storageStatus.textContent = 'This browser can only keep your practice progress while this page is open.'
}

function loadProgress() {
  try {
    return readPracticeProgress(localStorage.getItem(storageKey), bank)
  } catch {
    showStorageError()
    return readPracticeProgress(null, bank)
  }
}

function saveProgress() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(progress))
    storageStatus.textContent = ''
  } catch {
    showStorageError()
  }
}

function renderQuestion(focus = '', checkedPrevious = false) {
  const level = PRACTICE_LEVELS.find(({ id }) => id === progress.level)
  const questions = bank[level.id]
  const state = progress.levels[level.id]
  const index = questions.findIndex(({ id }) => id === state.current)
  const question = questions[index]
  const solved = state.solved.includes(question.id)
  const whole = Number.isInteger(question.answer)
  const status = solved ? 'Correct!' : checkedPrevious ? 'Previous answer was correct.' : ''

  panel.querySelector('#practice-level-description').textContent = numberBonds
    ? NUMBER_BONDS_DESCRIPTIONS[level.id]
    : level.description
  stage.innerHTML = `<div class="practice-question">
    <p class="kicker">Question ${index + 1} of ${questions.length} · ${question.skill}</p>
    <h3 id="practice-question" tabindex="-1">${question.prompt}</h3>
    <form id="practice-answer-form" novalidate>
      <label for="practice-answer">${question.unit}</label>
      <div class="answer-actions">
        <input class="number-input" id="practice-answer" type="number" min="0" step="${whole ? '1' : 'any'}"
          inputmode="${whole ? 'numeric' : 'decimal'}" autocomplete="off" required
          aria-describedby="practice-question practice-answer-status" ${solved ? `value="${question.answer}" readonly` : ''}>
        <button class="primary" type="submit" ${solved ? 'disabled' : ''}>Check answer</button>
      </div>
      <div class="actions practice-actions">
        <button class="secondary" id="practice-next" type="button">Next question <span aria-hidden="true">→</span></button>
      </div>
      <p class="status" id="practice-answer-status" role="status">${status}</p>
      <button class="secondary" id="practice-retry" type="button" ${solved ? '' : 'hidden'}>Try again</button>
    </form>
  </div>
  <div class="practice-support">
    <details id="practice-hint">
      <summary>Show a hint</summary>
      <p>${question.hint}</p>
    </details>
    <details id="practice-review">
      <summary>${solved ? 'Explore another way' : 'See worked solutions'}</summary>
      ${question.methods.map(([title, explanation]) => `<div class="practice-method">
        <h4>${title}</h4><p>${explanation}</p>
      </div>`).join('')}
      ${question.array ? '<div class="practice-array"></div>' : ''}
    </details>
  </div>`

  const form = stage.querySelector('#practice-answer-form')
  const input = stage.querySelector('#practice-answer')
  const check = form.querySelector('button')
  const feedback = stage.querySelector('#practice-answer-status')
  const retry = stage.querySelector('#practice-retry')
  const review = stage.querySelector('#practice-review')
  const reviewLabel = review.querySelector('summary')
  const next = stage.querySelector('#practice-next')

  if (question.array) mountArray(review.querySelector('.practice-array'), ...question.array)

  input.addEventListener('input', () => {
    feedback.textContent = ''
    input.removeAttribute('aria-invalid')
  })
  form.addEventListener('submit', event => {
    event.preventDefault()
    if (input.readOnly || !form.isConnected) return
    const answer = input.valueAsNumber
    retry.hidden = false
    if (!input.validity.valid) {
      feedback.textContent = whole ? 'Enter a whole number, zero or more.' : 'Enter a number, zero or more.'
      input.setAttribute('aria-invalid', 'true')
      input.focus()
    } else if (answer !== question.answer) {
      feedback.textContent = 'Have another go. There’s a hint if you need one.'
      input.setAttribute('aria-invalid', 'true')
      input.focus()
    } else {
      awardGem(`${numberBonds ? 'number-bonds' : 'practice'}:${question.id}`)
      state.solved.push(question.id)
      const unanswered = [...questions.slice(index + 1), ...questions.slice(0, index)]
        .find(({ id }) => !state.solved.includes(id))
      if (unanswered) state.current = unanswered.id
      saveProgress()
      if (unanswered) {
        renderQuestion('#practice-answer', true)
        return
      }
      feedback.textContent = 'Correct!'
      input.removeAttribute('aria-invalid')
      input.value = question.answer
      input.readOnly = true
      check.disabled = true
      reviewLabel.textContent = 'Explore another way'
      next.focus()
    }
  })
  retry.addEventListener('click', () => {
    if (input.readOnly) {
      state.solved = state.solved.filter(id => id !== question.id)
      saveProgress()
    }
    input.readOnly = false
    input.value = ''
    input.removeAttribute('aria-invalid')
    feedback.textContent = ''
    check.disabled = false
    review.open = false
    reviewLabel.textContent = 'See worked solutions'
    input.focus()
    retry.hidden = true
  })
  next.addEventListener('click', () => {
    state.current = questions[(index + 1) % questions.length].id
    saveProgress()
    renderQuestion('#practice-question')
  })
  if (focus) stage.querySelector(focus).focus()
}

function mountArray(container, rows, columns) {
  container.innerHTML = `<p id="practice-array-instructions">Select rows to split the array into two parts. Turn it to count in the other direction.</p>
    <button class="secondary" type="button">Turn the array</button>
    <div class="practice-array-rows" role="group" aria-label="Gem rows" aria-describedby="practice-array-instructions"></div>
    <p class="calculation" role="status"></p>`
  const grid = container.querySelector('.practice-array-rows')
  const turn = container.querySelector('button')
  const fact = container.querySelector('.calculation')

  function updateFact() {
    const selected = grid.querySelectorAll('[aria-pressed="true"]').length
    const remaining = rows - selected
    fact.textContent = selected && remaining
      ? `${selected} × ${columns} + ${remaining} × ${columns} = ${selected * columns} + ${remaining * columns} = ${rows * columns} gems`
      : `${rows} × ${columns} = ${rows * columns} gems`
  }

  function renderRows() {
    grid.innerHTML = Array.from({ length: rows }, (_, index) => `
      <button class="tray practice-row" type="button" style="--gems: ${columns}" aria-pressed="false"
        aria-label="Row ${index + 1}, ${columns} gems">
        <span class="tray-number" aria-hidden="true">${index + 1}</span>
        ${'<span class="gem" aria-hidden="true"></span>'.repeat(columns)}
        <span class="tray-mark" aria-hidden="true"></span>
      </button>`).join('')
    updateFact()
  }

  grid.addEventListener('click', event => {
    const row = event.target.closest('button')
    if (!row) return
    const picked = row.getAttribute('aria-pressed') === 'false'
    row.setAttribute('aria-pressed', String(picked))
    row.classList.toggle('picked', picked)
    row.lastElementChild.textContent = picked ? '✓' : ''
    updateFact()
  })
  turn.addEventListener('click', () => {
    const previousRows = rows
    rows = columns
    columns = previousRows
    renderRows()
  })
  renderRows()
}

levels.innerHTML = PRACTICE_LEVELS.map(({ id, title }) => `<option value="${id}">${title}</option>`).join('')
levels.value = progress.level
levels.addEventListener('change', () => {
  progress.level = levels.value
  saveProgress()
  renderQuestion()
})
renderQuestion()
mountTopicLesson(panel)

const topic = numberBonds ? 'Number Bonds' : 'Multiplication & Division'
setupProgressReset(panel.querySelector('#reset-practice'), {
  title: `Reset ${topic} practice?`,
  description: 'Start at the first question. This clears your place and solved answers across all levels in this practice section. Your Gems, other progress and saved feedback stay.',
}, () => {
  progress = readPracticeProgress(null, bank)
  try {
    localStorage.removeItem(storageKey)
    storageStatus.textContent = 'Practice progress was cleared.'
  } catch {
    storageStatus.textContent = 'You can start again here, but this browser couldn’t clear your saved practice progress.'
  }
  levels.value = progress.level
  renderQuestion('#practice-question')
})
watchProgressReset(storageKey, () => {
  storageStatus.textContent = ''
  progress = loadProgress()
  levels.value = progress.level
  renderQuestion()
})
