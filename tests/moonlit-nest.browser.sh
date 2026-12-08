#!/usr/bin/env bash
set -euo pipefail

base_url=${1:-http://localhost:8000}
export AGENT_BROWSER_SESSION="moonlit-nest-$$"
trap 'agent-browser close >/dev/null' EXIT

track_audio() {
  agent-browser eval --stdin <<'JS'
window.playingTracks = new Map()
window.overlaps = []
const play = HTMLMediaElement.prototype.play
HTMLMediaElement.prototype.play = function () {
  const track = new URL(this.src).pathname.split('/').at(-1)
  if ([...playingTracks.values()].some(audio => audio !== this && !audio.paused)) {
    overlaps.push(track)
  }
  playingTracks.set(track, this)
  return play.call(this)
}
window.gameTrack = () => playingTracks.get('lantern-reach.mp3')
window.nestTrack = () => playingTracks.get('moonlit-nest.mp3')
window.nestDialog = document.querySelector('.moonlit-nest')
window.moon = document.querySelector('[data-open-nest]')
window.assert = (condition, message) => {
  if (!condition) throw new Error(message)
}
JS
}

track_swats() {
  agent-browser eval --stdin <<'JS'
window.nestScene = nestDialog.querySelector('.nest-scene')
window.swatTimers = new Map()
const schedule = window.setTimeout
const cancel = window.clearTimeout
window.setTimeout = (callback, delay, ...args) => {
  if (delay !== 60_000) return schedule(callback, delay, ...args)
  const id = schedule(callback, delay, ...args)
  swatTimers.set(id, () => callback(...args))
  return id
}
window.clearTimeout = id => {
  swatTimers.delete(id)
  cancel(id)
}
window.advanceNestMinute = () => {
  assert(swatTimers.size === 1, 'The open nest should schedule one minute timer')
  const [id, run] = swatTimers.entries().next().value
  clearTimeout(id)
  run()
}
window.nestAnimations = () => nestScene.getAnimations({ subtree: true })
window.hasAmbientMotion = () => {
  const names = nestAnimations().map(animation => animation.animationName).sort()
  return names.join() === [
    'nest-breath', 'nest-breath', 'nest-clouds', 'nest-grass', 'nest-grass',
    'nest-twinkle', 'nest-twinkle', 'nest-twinkle', 'nest-waves',
  ].join()
}
JS
}

# A saved preference enables the nest on its first gesture, even before gameplay music starts.
agent-browser open "$base_url/"
agent-browser eval "localStorage.setItem('ember-and-echo:audio:music', 'on')"
agent-browser reload
track_audio
agent-browser focus '[data-open-nest]'
agent-browser press Enter
agent-browser eval "assert(document.querySelectorAll('.moonlit-nest').length === 1, 'The homepage should load one instance of the nest and soundtrack')"
agent-browser wait --fn "nestTrack()?.currentTime > 0"
agent-browser eval "assert(nestDialog.open && document.activeElement.id === 'moonlit-nest-title', 'Nest heading should receive focus'); assert(!gameTrack(), 'Opening the nest started the game soundtrack')"
agent-browser press Escape
agent-browser wait --fn "!nestDialog.open && document.activeElement === moon"
agent-browser eval "assert(nestTrack().paused && !gameTrack(), 'Escape should restore silence when gameplay music has not started')"

# When music was already playing, return to the same track at its previous position.
agent-browser click '#title'
agent-browser wait --fn "gameTrack()?.currentTime > 0.3"
agent-browser click '[data-open-nest]'
agent-browser wait --fn "nestTrack() && !nestTrack().paused"
agent-browser eval "assert(gameTrack().paused && !overlaps.length, 'Both soundtracks played'); window.gameTime = gameTrack().currentTime"
agent-browser click '[data-nest-music]'
agent-browser eval "assert(nestTrack().paused && gameTrack().paused, 'Pausing the nest resumed the game soundtrack')"
agent-browser click '[data-nest-music]'
agent-browser wait --fn "!nestTrack().paused"
agent-browser click '[data-back-to-game]'
agent-browser wait --fn "gameTrack().currentTime > gameTime"
agent-browser eval "assert(nestTrack().paused && !overlaps.length, 'Returning overlapped the soundtracks'); assert(localStorage.getItem('ember-and-echo:audio:music') === 'on', 'Nest controls changed the saved preference')"

# Advance the nest's one-minute timers while real browser animations remain active.
track_swats
agent-browser click '[data-open-nest]'
agent-browser eval "assert(hasAmbientMotion(), 'The clouds, waves, dragons, grass and stars should animate'); advanceNestMinute(); assert(nestScene.dataset.swat === 'ember', 'Ember should swat first'); const fly = nestAnimations().filter(animation => animation.animationName === 'nest-fly'); assert(fly.length === 1, 'Only Ember should have a fly'); fly[0].finish()"
agent-browser wait --fn "!nestScene.dataset.swat"
agent-browser eval "advanceNestMinute(); assert(nestScene.dataset.swat === 'echo', 'Echo should swat second'); assert(nestAnimations().some(animation => animation.animationName === 'nest-tail' && animation.effect.target.matches('.nest-echo-tail')), 'Echo should animate his tail')"
agent-browser press Escape
agent-browser wait --fn "!nestDialog.open"
agent-browser eval "assert(!swatTimers.size && !nestScene.dataset.swat && !nestAnimations().length, 'Leaving during a swat should clear the scene and its timer')"
agent-browser click '[data-open-nest]'
agent-browser eval "assert(!nestScene.dataset.swat, 'Reopening should wait a full minute'); advanceNestMinute(); assert(nestScene.dataset.swat === 'ember', 'The next visit should continue alternating')"
agent-browser set media dark reduced-motion
agent-browser wait --fn "!nestAnimations().length && !swatTimers.size && !nestScene.dataset.swat"
agent-browser set media dark
agent-browser wait --fn "hasAmbientMotion() && swatTimers.size === 1"
agent-browser click '[data-back-to-game]'
agent-browser eval "assert(!nestAnimations().length && !swatTimers.size, 'Back to game should stop the scene and timer')"

# The nest starts its loop with the default music setting. Touch and reduced motion preserve an in-progress answer.
agent-browser eval "localStorage.removeItem('ember-and-echo:audio:music')"
agent-browser set device 'iPhone 12'
agent-browser set media dark reduced-motion
agent-browser open "$base_url/number-bonds.html"
track_audio
track_swats
agent-browser fill '#practice-answer' '12'
agent-browser eval "window.beforeBreak = JSON.stringify(localStorage); window.question = document.querySelector('#practice-answer')"
agent-browser tap '[data-open-nest]'
agent-browser wait --fn "nestTrack()?.currentTime > 0"
agent-browser eval "assert(nestDialog.open && matchMedia('(prefers-reduced-motion: reduce)').matches, 'Touch should open the nest with reduced motion'); assert(!gameTrack() && nestTrack().loop, 'Only the nest loop should play by default'); assert(document.querySelector('[data-nest-music]').textContent === 'Pause nest music', 'Nest should offer pause on entry'); assert(nestDialog.getAnimations({ subtree: true }).length === 0, 'Nest animates with reduced motion enabled')"
agent-browser eval "assert(!swatTimers.size, 'Reduced motion should not start a swat timer'); assert(nestDialog.scrollWidth === nestDialog.clientWidth && nestScene.getBoundingClientRect().width < innerWidth, 'The nest should fit the mobile viewport')"
agent-browser tap '[data-nest-music]'
agent-browser eval "assert(nestTrack().paused && !gameTrack(), 'Pausing the nest should leave both tracks silent')"
agent-browser tap '[data-back-to-game]'
agent-browser eval "assert(!nestDialog.open && nestTrack().paused && !gameTrack(), 'Returning should restore silence'); assert(document.querySelector('#practice-answer') === question && question.value === '12', 'Break lost the in-progress answer'); assert(JSON.stringify(localStorage) === beforeBreak, 'Break changed saved progress, Gems or preferences')"
agent-browser tap '[data-open-nest]'
agent-browser wait --fn "!nestTrack().paused"
agent-browser eval "assert(!gameTrack() && !overlaps.length, 'Reopening should only start the nest track')"
agent-browser set media dark
agent-browser wait --fn "hasAmbientMotion() && swatTimers.size === 1"
agent-browser eval "advanceNestMinute(); assert(nestAnimations().some(animation => animation.animationName === 'nest-tail'), 'The swat should animate at the mobile viewport')"
agent-browser tap '[data-back-to-game]'
agent-browser eval "assert(!swatTimers.size && !nestAnimations().length, 'Touch exit should clear all motion and timers')"

# Explicitly turning background music off is preserved across a nest visit.
agent-browser eval "localStorage.setItem('ember-and-echo:audio:music', 'off')"
agent-browser open "$base_url/tips-and-tricks.html"
track_audio
agent-browser tap '[data-open-nest]'
agent-browser wait --fn "nestTrack()?.currentTime > 0"
agent-browser tap '[data-back-to-game]'
agent-browser eval "assert(nestTrack().paused && !gameTrack(), 'Saved off setting should restore silence'); assert(localStorage.getItem('ember-and-echo:audio:music') === 'off', 'Nest visit changed the saved off setting')"

echo 'Nest animation, lifecycle, keyboard, touch, reduced motion, game state and soundtrack checks passed'
