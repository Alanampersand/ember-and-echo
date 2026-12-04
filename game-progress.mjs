import { clearGameProgress, setupProgressReset } from './progress-reset.mjs'

const restart = document.querySelector('#restart-game')
const status = document.querySelector('#game-progress-status')

setupProgressReset(restart, {
  title: 'Restart the whole game?',
  description: 'This clears all saved progress for The Gem Forge, Multiplication & Division practice, and Number Bonds in this browser. Saved feedback and any reward settings stay.',
}, () => {
  try {
    clearGameProgress(localStorage)
    status.textContent = 'All game progress was cleared. Choose an activity to start again.'
  } catch {
    status.textContent = 'This browser couldn’t clear all saved game progress. Try again.'
  }
})

restart.closest('section').hidden = false
