import { awardGem, getGemBalance } from './gem-score.mjs?v=starter'
import { watchProgressReset } from './progress-reset.mjs?v=starter'
import { checkFractionResponse, FRACTION_QUESTIONS } from './fraction-island-questions.mjs'
import { getFractionAreaModel, mountFractionAreaModel } from './fraction-area-model.mjs'
import { FRACTION_ISLAND_KEY, readFractionIslandProgress } from './fraction-island-progress.mjs'

const questionPanel = document.querySelector('#fraction-question-panel')
const completion = document.querySelector('#fraction-completion')
const completionTitle = document.querySelector('#fraction-completion-title')
const progressLabel = document.querySelector('#fraction-progress-label')
const progressBar = document.querySelector('#fraction-progress')
const chapter = document.querySelector('#fraction-chapter')
const questionTitle = document.querySelector('#fraction-question-title')
const prompt = document.querySelector('#fraction-prompt')
const equation = document.querySelector('#fraction-equation')
const unit = document.querySelector('#fraction-unit')
const form = document.querySelector('#fraction-answer-form')
const answer = document.querySelector('#fraction-answer')
const answerStatus = document.querySelector('#fraction-answer-status')
const hint = document.querySelector('#fraction-hint')
const hintText = document.querySelector('#fraction-hint-text')
const areaHint = document.querySelector('#fraction-area-hint')
const areaModelGuide = document.querySelector('#fraction-area-model')
const solution = document.querySelector('#fraction-solution')
const solutionText = document.querySelector('#fraction-solution-text')
const storageStatus = document.querySelector('[data-gem-storage-status]')
const replay = document.querySelector('#fraction-replay')

function readSavedProgress() {
  try {
    return readFractionIslandProgress(localStorage.getItem(FRACTION_ISLAND_KEY))
  } catch {
    return readFractionIslandProgress(null)
  }
}

let progress = readSavedProgress()

function saveProgress() {
  try {
    localStorage.setItem(FRACTION_ISLAND_KEY, JSON.stringify(progress))
    return true
  } catch {
    storageStatus.textContent = 'Your Fraction Island progress can only be kept while this page stays open.'
    return false
  }
}

function updateProgress() {
  progressLabel.textContent = `${progress.solved.length} of ${FRACTION_QUESTIONS.length} solved`
  progressBar.max = FRACTION_QUESTIONS.length
  progressBar.value = progress.solved.length
}

function showCompletion() {
  questionPanel.hidden = true
  completion.hidden = false
  updateProgress()
}

function renderQuestion(message = '', moveFocus = false) {
  const current = FRACTION_QUESTIONS.find(question => question.id === progress.currentId)
  if (!current) {
    showCompletion()
    return
  }

  completion.hidden = true
  questionPanel.hidden = false
  chapter.textContent = current.chapter
  questionTitle.textContent = `Question ${FRACTION_QUESTIONS.indexOf(current) + 1} of ${FRACTION_QUESTIONS.length}`
  prompt.textContent = current.prompt
  equation.textContent = current.equation
  unit.textContent = current.unit
  answer.value = ''
  answer.removeAttribute('aria-invalid')
  answerStatus.textContent = message
  hint.open = false
  hintText.textContent = current.hint
  const areaModel = getFractionAreaModel(current)
  areaHint.hidden = !areaModel
  areaHint.open = false
  if (areaModel) mountFractionAreaModel(areaModelGuide, current, areaModel)
  else areaModelGuide.replaceChildren()
  updateProgress()
  if (moveFocus) answer.focus()
}

function refreshProgress() {
  progress = readSavedProgress()
  solution.hidden = true
  solutionText.textContent = ''
  renderQuestion()
}

form.addEventListener('submit', event => {
  event.preventDefault()
  const current = FRACTION_QUESTIONS.find(question => question.id === progress.currentId)
  if (!current) return

  const result = checkFractionResponse(answer.value, current.answer)
  if (result === 'invalid') {
    answerStatus.textContent = 'Use a whole number, a fraction like 7/11, or a mixed number like 1 2/5. The denominator must be greater than zero.'
    answer.setAttribute('aria-invalid', 'true')
    answer.focus()
    return
  }
  if (result === 'simplify') {
    answerStatus.textContent = 'That value is right. Write it in simplest form.'
    answer.setAttribute('aria-invalid', 'true')
    answer.focus()
    return
  }
  if (result === 'incorrect') {
    answerStatus.textContent = 'Not quite. Try again, or open the hint. There is no timer.'
    answer.setAttribute('aria-invalid', 'true')
    answer.focus()
    return
  }

  const alreadySolved = progress.solved.includes(current.id)
  progress.solved = [...new Set([...progress.solved, current.id])]
  const currentIndex = FRACTION_QUESTIONS.indexOf(current)
  const remaining = [...FRACTION_QUESTIONS.slice(currentIndex + 1), ...FRACTION_QUESTIONS.slice(0, currentIndex)]
  const next = remaining.find(question => !progress.solved.includes(question.id))
  progress.currentId = next?.id ?? null
  saveProgress()

  const balanceBefore = getGemBalance()
  awardGem(`fraction-island:${current.id}`)
  const earnedNow = getGemBalance() > balanceBefore
  solutionText.textContent = current.solution
  solution.hidden = false

  if (next) {
    const message = earnedNow ? 'Correct. You earned 1 Gem.' : 'Correct. This answer was already rewarded, so no extra Gem was added.'
    renderQuestion(message, true)
  } else {
    showCompletion()
    completionTitle.focus()
  }
})

answer.addEventListener('input', () => {
  answer.removeAttribute('aria-invalid')
  answerStatus.textContent = ''
})
replay.addEventListener('click', () => {
  progress = readFractionIslandProgress(null)
  saveProgress()
  solution.hidden = true
  solutionText.textContent = ''
  renderQuestion()
  answer.focus()
})

document.addEventListener('game-progress-reset', refreshProgress)
watchProgressReset(FRACTION_ISLAND_KEY, refreshProgress)

if (progress.currentId === null) showCompletion()
else renderQuestion()
