import { resetGemScore, withGemRecoveryLock } from './gem-score.mjs?v=zero-gem'
import { clearGameProgress, setupProgressReset } from './progress-reset.mjs?v=lost-gem'

const restart = document.querySelector('#restart-game')
const status = document.querySelector('#game-progress-status')

setupProgressReset(restart, {
  title: 'Restart the whole game?',
  description: 'This clears your Gems and all activity progress in this browser. Saved feedback and reward settings stay.',
}, async () => {
  try {
    await withGemRecoveryLock(() => {
      clearGameProgress(localStorage)
      resetGemScore()
    })
    status.textContent = 'All game progress was cleared. Choose an activity to start again.'
  } catch {
    status.textContent = 'This browser couldn’t clear all saved game progress. Try again.'
  }
})

restart.closest('section').hidden = false
