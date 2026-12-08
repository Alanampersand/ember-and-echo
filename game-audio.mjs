import { createDragonRoar } from './dragon-roar.mjs'

const keyPrefix = 'ember-and-echo:audio:'
const defaults = { music: false, effects: true }
const preferences = { ...defaults }
const controls = new Map()
const effects = new Map()
let effectContext
let activeEffect
let music
let musicStarted = false

function isEnabled(setting, saved) {
  return saved === null ? defaults[setting] : saved === 'on'
}

for (const setting of Object.keys(preferences)) {
  try {
    preferences[setting] = isEnabled(setting, localStorage.getItem(keyPrefix + setting))
  } catch {
    // Use the defaults for this page when storage is unavailable.
  }
}

function playMusic() {
  if (!preferences.music || document.hidden) return
  if (!music) {
    music = new Audio('assets/audio/lantern-reach.mp3')
    music.loop = true
  }
  if (!music.paused) return
  music.play().then(() => { musicStarted = true }).catch(() => {
    // The browser may require another gesture before allowing playback.
  })
}

function stopEffect() {
  activeEffect?.stop()
  activeEffect = undefined
}

function playEffect(name) {
  const AudioContext = window.AudioContext || window.webkitAudioContext
  if (!AudioContext) return

  stopEffect()
  effectContext ??= new AudioContext()
  // Start resuming inside the trusted button click, including after an interruption.
  const resume = effectContext.state !== 'running' ? effectContext.resume() : undefined

  if (!effects.has(name)) effects.set(name, createDragonRoar(effectContext, name))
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
    musicStarted = false
    music?.pause()
  }
  if (!enabled && setting === 'effects') stopEffect()
}

for (const button of document.querySelectorAll('[data-audio-setting]')) {
  const setting = button.dataset.audioSetting
  const status = document.querySelector('#audio-status')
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
}
const audioSettings = document.querySelector('.audio-settings')
if (audioSettings) audioSettings.hidden = false

for (const button of document.querySelectorAll('[data-sound]')) {
  button.addEventListener('click', event => {
    if (!event.isTrusted || !preferences.effects || document.hidden) return
    playEffect(button.dataset.sound)
  })
}

document.addEventListener('click', event => {
  if (event.isTrusted) playMusic()
})
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    music?.pause()
    stopEffect()
  } else if (musicStarted) {
    playMusic()
  }
})
window.addEventListener('storage', event => {
  for (const setting of Object.keys(preferences)) {
    if (event.key === null || event.key === keyPrefix + setting) {
      setPreference(setting, isEnabled(setting, event.newValue))
    }
  }
})
