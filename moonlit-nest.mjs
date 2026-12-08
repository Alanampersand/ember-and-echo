export function createMoonlitNest({ open, close, toggleMusic }) {
  const triggers = document.querySelectorAll('[data-open-nest]')
  if (!triggers.length) return

  const dialog = document.createElement('dialog')
  dialog.className = 'moonlit-nest'
  dialog.setAttribute('aria-labelledby', 'moonlit-nest-title')
  dialog.innerHTML = `
    <header class="nest-heading">
      <h2 id="moonlit-nest-title" tabindex="-1" autofocus>Moonlit Dragon Nest</h2>
      <button class="secondary" type="button" data-back-to-game><span aria-hidden="true">←</span> Back to game</button>
    </header>
    <img class="nest-illustration" src="assets/moonlit-nest.webp" loading="lazy" width="1200" height="640"
      alt="Ember and Echo, the smaller dragon, sleep curled up on a mossy ledge above a moonlit lake.">
    <div class="nest-controls">
      <p>Take a quiet break with Ember and Echo, the younger dragon.</p>
      <button class="secondary" type="button" data-nest-music>Play nest music</button>
    </div>
    <p class="status" role="status"></p>
  `
  document.body.append(dialog)

  const musicButton = dialog.querySelector('[data-nest-music]')
  const status = dialog.querySelector('[role="status"]')
  let opener

  for (const trigger of triggers) {
    trigger.hidden = false
    trigger.addEventListener('click', () => {
      if (dialog.open) return
      opener = trigger
      dialog.showModal()
      status.textContent = ''
      open()
    })
  }

  function returnToGame() {
    if (dialog.open || !opener) return
    close()
    opener.focus({ preventScroll: true })
    opener = undefined
  }

  function backToGame() {
    dialog.close()
    returnToGame()
  }

  dialog.querySelector('[data-back-to-game]').addEventListener('click', backToGame)
  dialog.addEventListener('cancel', event => {
    event.preventDefault()
    backToGame()
  })
  dialog.addEventListener('close', returnToGame)
  musicButton.addEventListener('click', toggleMusic)
  return {
    setMusicPlaying(playing) {
      musicButton.textContent = playing ? 'Pause nest music' : 'Play nest music'
    },
    setMusicStatus(message) {
      status.textContent = message
    }
  }
}
