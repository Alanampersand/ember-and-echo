import { resetGemScore, withGemRecoveryLock } from './gem-score.mjs?v=settings'
import { restartGameProgress, setupProgressReset } from './progress-reset.mjs?v=dragon-camp'

const restart = document.querySelector('#restart-game')
const status = document.querySelector('#game-progress-status')

setupProgressReset(restart, {
  title: 'Restart the whole game?',
  description: 'You’ll lose your earned Gems, quest and practice progress, Make-ten Door unlock and Lost Gem progress in this browser. A new game starts with 1 Gem. Your saved feedback, audio choices and Gem milestone settings stay.',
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
