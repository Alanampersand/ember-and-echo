import { MATHS_DOOR_KEY } from './progress-reset.mjs?v=dragon-camp'

const opener = document.querySelector('#open-maths-door')
const markerTitle = document.querySelector('#camp-door-title')
const markerDescription = document.querySelector('#camp-door-description')
const dialog = document.querySelector('#maths-door')
const heading = document.querySelector('#maths-door-title')
const puzzle = document.querySelector('#maths-door-puzzle')
const form = document.querySelector('#maths-door-form')
const answer = document.querySelector('#maths-door-answer')
const status = document.querySelector('#maths-door-status')
const hint = document.querySelector('#maths-door-hint')
const lookout = document.querySelector('#maths-door-lookout')
const saveStatus = document.querySelector('#maths-door-save-status')
let unlocked = false
let sessionOnly = false

function renderDoor() {
  if (puzzle.hidden === unlocked) return
  const focus = document.activeElement
  puzzle.hidden = unlocked
  lookout.hidden = !unlocked
  heading.textContent = unlocked ? 'Lantern Lookout' : 'Make-ten Door'
  markerTitle.textContent = unlocked ? 'Lantern Lookout' : 'Make-ten Door'
  markerDescription.textContent = unlocked ? 'Visit the dragons at work' : 'Solve a puzzle to open the tunnel'
  if (dialog.open && (puzzle.contains(focus) || lookout.contains(focus))) heading.focus()
}

function refreshDoor() {
  try {
    unlocked = sessionOnly || localStorage.getItem(MATHS_DOOR_KEY) === '1'
  } catch {
    // Keep the current unlock available when browser storage is restricted.
  }
  renderDoor()
}

function clearAnswerFeedback() {
  answer.removeAttribute('aria-invalid')
  status.textContent = ''
}

opener.addEventListener('click', () => {
  refreshDoor()
  dialog.showModal()
  heading.focus()
})

dialog.addEventListener('close', () => {
  form.reset()
  clearAnswerFeedback()
  hint.open = false
  if (!dialog.open) opener.focus({ preventScroll: true })
})

answer.addEventListener('input', clearAnswerFeedback)

form.addEventListener('submit', event => {
  event.preventDefault()
  const value = answer.value.trim()
  const wholeNumber = /^[0-9]+$/.test(value)
  if (!wholeNumber || Number(value) !== 3) {
    answer.setAttribute('aria-invalid', 'true')
    status.textContent = wholeNumber
      ? 'Try again. Count up from 7 until you reach 10.'
      : 'Enter a whole number to try the door.'
    answer.focus()
    answer.select()
    return
  }

  unlocked = true
  try {
    localStorage.setItem(MATHS_DOOR_KEY, '1')
    sessionOnly = false
    saveStatus.textContent = ''
  } catch {
    sessionOnly = true
    saveStatus.textContent = 'The trail is open for this visit. This browser couldn’t save it.'
  }
  renderDoor()
  heading.focus()
})

function refreshAfterReset() {
  sessionOnly = false
  unlocked = false
  saveStatus.textContent = ''
  refreshDoor()
}

document.addEventListener('game-progress-reset', refreshAfterReset)
window.addEventListener('pageshow', refreshDoor)
window.addEventListener('storage', event => {
  if (event.key === null || (event.key === MATHS_DOOR_KEY && event.newValue === null)) refreshAfterReset()
  else if (event.key === MATHS_DOOR_KEY) refreshDoor()
})

refreshDoor()
opener.closest('li').hidden = false
