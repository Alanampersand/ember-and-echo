import { getGemBalance } from './gem-score.mjs?v=settings'
import { GEMS_PER_TEN } from './maths.mjs'
import { MATHS_DOOR_KEY } from './progress-reset.mjs?v=dragon-camp'

const stages = [
  {
    title: 'Make ten',
    prompt: 'What do you add to 7 to make 10?',
    equation: ['7 +', '= 10'],
    answer: 3,
    filled: 7,
    hint: 'The frame holds seven Gems. Count the empty spaces to find how many more make ten.',
  },
  {
    title: 'Bridge through ten',
    prompt: 'What is 8 plus 4?',
    equation: ['8 + 4 =', ''],
    answer: 12,
    filled: 8,
    loose: 4,
    hint: 'Start with eight in the frame and four loose Gems. Imagine filling the frame from the loose group, then count on from ten with what is left.',
  },
  {
    title: 'Find the missing part',
    prompt: 'There are 14 lanterns on the trail. Six are lit. How many still need to be lit?',
    equation: ['6 +', '= 14'],
    answer: 8,
    filled: 6,
    hint: 'Start with six in the frame. Count the empty spaces to reach ten, then count on to fourteen. How many did you add across both jumps?',
  },
]
// Keep the original completed save value so existing lookouts stay open.
const savedProgress = [null, 'stage-2', 'stage-3', '1']

const opener = document.querySelector('#open-maths-door')
const markerTitle = document.querySelector('#camp-door-title')
const markerDescription = document.querySelector('#camp-door-description')
const dialog = document.querySelector('#maths-door')
const heading = document.querySelector('#maths-door-title')
const locked = document.querySelector('#maths-door-locked')
const gemProgress = document.querySelector('#maths-door-gem-progress')
const puzzle = document.querySelector('#maths-door-puzzle')
const stageHeading = document.querySelector('#maths-door-stage')
const form = document.querySelector('#maths-door-form')
const answer = document.querySelector('#maths-door-answer')
const status = document.querySelector('#maths-door-status')
const hint = document.querySelector('#maths-door-hint')
const hintText = document.querySelector('#maths-door-hint-text')
const frame = hint.querySelector('.lesson-ten-frame')
const looseGems = hint.querySelector('.maths-door-loose-gems')
const equationStart = document.querySelector('#maths-door-equation-start')
const equationEnd = document.querySelector('#maths-door-equation-end')
const lookout = document.querySelector('#maths-door-lookout')
const saveStatus = document.querySelector('#maths-door-save-status')
const entryGems = Number(dialog.dataset.entryGems)
const threshold = Number.isSafeInteger(entryGems) && entryGems > 0 ? entryGems : 0

let progress = 0
let sessionProgress = 0
let view

function clearAnswerFeedback() {
  answer.removeAttribute('aria-invalid')
  status.textContent = ''
}

function resetAttempt() {
  form.reset()
  clearAnswerFeedback()
  hint.open = false
}

function renderStage(index) {
  const stage = stages[index]
  stageHeading.textContent = `Stage ${index + 1} of ${stages.length} · ${stage.title}`
  answer.labels[0].textContent = stage.prompt
  const [start, end] = stage.equation
  equationStart.textContent = start
  equationEnd.textContent = end
  equationEnd.hidden = !end
  hintText.textContent = stage.hint
  const gem = '<span class="gem"></span>'
  frame.innerHTML = Array.from({ length: GEMS_PER_TEN },
    (_, cell) => `<span>${cell < stage.filled ? gem : ''}</span>`).join('')
  looseGems.innerHTML = gem.repeat(stage.loose ?? 0)
  looseGems.hidden = !stage.loose
}

function renderDoor(focusAnswer = false) {
  const balance = getGemBalance()
  const unlocked = progress === stages.length
  const gated = !unlocked && balance < threshold
  const nextView = unlocked ? 'lookout' : gated ? 'locked' : progress
  const requirement = `${balance} of ${threshold} Gems`
  if (gated) {
    markerDescription.textContent = `${requirement} for entry`
    gemProgress.textContent = `You have ${requirement} needed to try the door.`
  }

  if (view === nextView) return
  view = nextView
  resetAttempt()
  puzzle.hidden = unlocked || gated
  locked.hidden = !gated
  lookout.hidden = !unlocked
  heading.textContent = unlocked ? 'Lantern Lookout' : 'Make-ten Door'
  markerTitle.textContent = heading.textContent
  if (!gated) {
    markerDescription.textContent = unlocked ? 'Visit the dragons at work' : 'Solve three challenges to open the tunnel'
  }
  if (!puzzle.hidden) renderStage(progress)
  if (dialog.open) (puzzle.hidden ? heading : focusAnswer ? answer : stageHeading).focus()
}

function refreshDoor() {
  try {
    const saved = savedProgress.indexOf(localStorage.getItem(MATHS_DOOR_KEY))
    progress = Math.max(sessionProgress, saved)
  } catch {
    // Keep the current progress available when browser storage is restricted.
  }
  renderDoor()
}

opener.addEventListener('click', () => {
  refreshDoor()
  dialog.showModal()
  heading.focus()
})

dialog.addEventListener('close', () => {
  if (dialog.open) return
  resetAttempt()
  opener.focus({ preventScroll: true })
})

answer.addEventListener('input', clearAnswerFeedback)

form.addEventListener('submit', event => {
  event.preventDefault()
  const attemptedStage = view
  refreshDoor()
  if (!dialog.open || view !== attemptedStage || puzzle.hidden) return

  const value = answer.value.trim()
  const wholeNumber = /^[0-9]+$/.test(value)
  if (!wholeNumber || Number(value) !== stages[progress].answer) {
    answer.setAttribute('aria-invalid', 'true')
    status.textContent = wholeNumber
      ? 'Try again. You can open the ten-frame hint if you’d like.'
      : 'Enter a whole number to try the door.'
    answer.focus()
    answer.select()
    return
  }

  progress += 1
  try {
    localStorage.setItem(MATHS_DOOR_KEY, savedProgress[progress])
    sessionProgress = 0
    saveStatus.textContent = ''
  } catch {
    sessionProgress = progress
    saveStatus.textContent = 'Your door progress is saved for this visit only.'
  }
  renderDoor(true)
})

function refreshAfterReset() {
  sessionProgress = 0
  progress = 0
  saveStatus.textContent = ''
  refreshDoor()
}

document.addEventListener('game-progress-reset', refreshAfterReset)
document.addEventListener('gem-balance-change', () => renderDoor())
window.addEventListener('pageshow', refreshDoor)
window.addEventListener('storage', event => {
  if (event.key === null || (event.key === MATHS_DOOR_KEY && event.newValue === null)) refreshAfterReset()
  else if (event.key === MATHS_DOOR_KEY) refreshDoor()
})

refreshDoor()
opener.closest('li').hidden = false
