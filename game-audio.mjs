import { createDragonRoar } from './dragon-roar.mjs?v=startled-dragons'
import { createGemClink } from './gem-clink.mjs'
import { createMoonlitNest } from './moonlit-nest.mjs?v=nest-flick'

const keyPrefix = 'ember-and-echo:audio:'
const defaults = { music: false, effects: true }
const preferences = { ...defaults }
const controls = new Map()
const effects = new Map()
let effectContext
let activeEffect
let gameMusic
let gameMusicStarted = false
let nestActive = false
let resumeGameMusic = false
let nestMusic
let nestMusicRequested = false

function isEnabled(setting, saved) {
  return saved === null ? defaults[setting] : saved === 'on'
}

function syncPreferences() {
  for (const setting of Object.keys(preferences)) {
    try {
      setPreference(setting, isEnabled(setting, localStorage.getItem(keyPrefix + setting)))
    } catch {
      // Keep this page's current choices when storage is unavailable.
    }
  }
}

function playGameMusic() {
  if (nestActive || !preferences.music || document.hidden) return
  if (!gameMusic) {
    gameMusic = new Audio('assets/audio/lantern-reach.mp3')
    gameMusic.loop = true
  }
  if (!gameMusic.paused) return
  gameMusic.play().then(() => { gameMusicStarted = true }).catch(() => {
    // The browser may require another gesture before allowing playback.
  })
}

function stopEffect() {
  activeEffect?.stop()
  activeEffect = undefined
}

function playNestMusic() {
  if (document.hidden) return
  if (!nestMusic) {
    nestMusic = new Audio('assets/audio/moonlit-nest.mp3')
    nestMusic.loop = true
  }
  nest.setMusicStatus('')
  nest.setMusicPlaying(true)
  nestMusic.play().catch(error => {
    if (!nestActive || !nestMusicRequested || error.name === 'AbortError') return
    pauseNestMusic()
    nest.setMusicStatus('Nest music could not play. You can try again.')
  })
}

function pauseNestMusic() {
  nestMusicRequested = false
  nestMusic?.pause()
  nest?.setMusicPlaying(false)
}

const nest = createMoonlitNest({
  open() {
    resumeGameMusic = Boolean(gameMusic && !gameMusic.paused)
    nestActive = true
    gameMusic?.pause()
    stopEffect()
    nestMusicRequested = true
    playNestMusic()
  },
  close() {
    if (!nestActive) return
    pauseNestMusic()
    nestActive = false
    if (resumeGameMusic) playGameMusic()
  },
  toggleMusic() {
    if (nestMusicRequested) {
      pauseNestMusic()
    } else {
      nestMusicRequested = true
      playNestMusic()
    }
  }
})

function playEffect(name) {
  const AudioContext = window.AudioContext || window.webkitAudioContext
  if (!AudioContext) return

  stopEffect()
  effectContext ??= new AudioContext()
  // Start resuming inside the trusted button click, including after an interruption.
  const resume = effectContext.state !== 'running' ? effectContext.resume() : undefined

  if (!effects.has(name)) {
    const buffer = name === 'gem' ? createGemClink(effectContext) : createDragonRoar(effectContext, name)
    effects.set(name, buffer)
  }
  const source = effectContext.createBufferSource()
  source.buffer = effects.get(name)
  source.connect(effectContext.destination)
  source.onended = () => {
    source.disconnect()
    if (activeEffect === source) activeEffect = undefined
  }
  source.start()
  activeEffect = source
  resume?.catch(() => {
    if (activeEffect === source) stopEffect()
  })
}

function setPreference(setting, enabled) {
  preferences[setting] = enabled
  const button = controls.get(setting)
  if (button) {
    button.setAttribute('aria-pressed', String(enabled))
    button.querySelector('span').textContent = enabled ? 'On' : 'Off'
  }
  if (!enabled && setting === 'music') {
    gameMusicStarted = false
    gameMusic?.pause()
  }
  if (!enabled && setting === 'effects') stopEffect()
}

const status = document.querySelector('[data-audio-status]')
for (const button of document.querySelectorAll('[data-audio-setting]')) {
  const setting = button.dataset.audioSetting
  controls.set(setting, button)
  setPreference(setting, preferences[setting])
  button.addEventListener('click', event => {
    if (!event.isTrusted) return
    const enabled = !preferences[setting]
    setPreference(setting, enabled)
    try {
      localStorage.setItem(keyPrefix + setting, enabled ? 'on' : 'off')
      status.textContent = ''
    } catch {
      status.textContent = 'Your audio choices could only be applied to this page.'
    }
  })
  button.hidden = false
}
syncPreferences()
const audioSettings = document.querySelector('.audio-settings')
if (audioSettings) audioSettings.hidden = false

export function playDragonEffect(event, name) {
  playEnabledEffect(event, name)
}

export function playGemClink(event) {
  playEnabledEffect(event, 'gem')
}

function playEnabledEffect(event, name) {
  if (!event.isTrusted || nestActive || !preferences.effects || document.hidden) return
  playEffect(name)
}

for (const button of document.querySelectorAll('[data-sound]')) {
  button.addEventListener('click', event => playDragonEffect(event, button.dataset.sound))
}

document.addEventListener('click', event => {
  if (event.isTrusted && !event.target.closest?.('[data-open-nest], .moonlit-nest')) playGameMusic()
})
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    gameMusic?.pause()
    nestMusic?.pause()
    stopEffect()
  } else if (nestActive) {
    if (nestMusicRequested) playNestMusic()
  } else if (gameMusicStarted) {
    playGameMusic()
  }
})
window.addEventListener('storage', event => {
  for (const setting of Object.keys(preferences)) {
    if (event.key === null || event.key === keyPrefix + setting) {
      setPreference(setting, isEnabled(setting, event.newValue))
    }
  }
})
window.addEventListener('pageshow', event => {
  if (event.persisted) syncPreferences()
})
