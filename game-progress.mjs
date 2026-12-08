import { resetGemScore, withGemRecoveryLock } from './gem-score.mjs?v=starter'
import { restartGameProgress, setupProgressReset } from './progress-reset.mjs?v=dragon-camp'

const restart = document.querySelector('#restart-game')
const status = document.querySelector('#game-progress-status')

setupProgressReset(restart, {
  title: 'Restart the whole game?',
  description: 'This clears your Gems and activity progress in this browser and starts a new game with 1 Gem. Saved feedback and reward settings stay.',
}, async () => {
  try {
    await withGemRecoveryLock(() => {
      restartGameProgress(localStorage)
      resetGemScore()
    })
    status.textContent = 'All game progress was cleared. Your new game starts with 1 Gem.'
  } catch {
    status.textContent = 'This browser couldn’t clear all saved game progress. Try again.'
  }
})

restart.closest('section').hidden = false
