const keyPrefix = 'ember-and-echo:audio:'
const preferences = { music: false, effects: false }
const controls = new Map()
const tracks = new Map()
let activeEffect
let musicStarted = false

for (const setting of Object.keys(preferences)) {
  try {
    preferences[setting] = localStorage.getItem(keyPrefix + setting) === 'on'
  } catch {
    // Audio can still be enabled for this page when storage is unavailable.
  }
}

function getTrack(name) {
  if (!tracks.has(name)) {
    const track = new Audio(`assets/audio/${name}.mp3`)
    track.loop = name === 'lantern-reach'
    tracks.set(name, track)
  }
  return tracks.get(name)
}

function playMusic() {
  if (!preferences.music || document.hidden) return
  const track = getTrack('lantern-reach')
  if (!track.paused) return
  track.play().then(() => { musicStarted = true }).catch(() => {
    // The browser may require another gesture before allowing playback.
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
    tracks.get('lantern-reach')?.pause()
  }
  if (!enabled && setting === 'effects') activeEffect?.pause()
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
    activeEffect?.pause()
    activeEffect = getTrack(button.dataset.sound)
    activeEffect.currentTime = 0
    activeEffect.play().catch(() => {
      // Playback may be blocked by a browser audio setting.
    })
  })
}

document.addEventListener('click', event => {
  if (event.isTrusted) playMusic()
})
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    tracks.get('lantern-reach')?.pause()
    activeEffect?.pause()
  } else if (musicStarted) {
    playMusic()
  }
})
window.addEventListener('storage', event => {
  for (const setting of Object.keys(preferences)) {
    if (event.key === null || event.key === keyPrefix + setting) {
      setPreference(setting, event.newValue === 'on')
    }
  }
})
