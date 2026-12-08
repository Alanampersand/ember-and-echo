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

# A saved preference enables the nest on its first gesture, even before gameplay music starts.
agent-browser open "$base_url/"
agent-browser eval "localStorage.setItem('ember-and-echo:audio:music', 'on')"
agent-browser reload
track_audio
agent-browser focus '[data-open-nest]'
agent-browser press Enter
agent-browser wait --fn "nestTrack()?.currentTime > 0"
agent-browser eval "assert(nestDialog.open && document.activeElement.id === 'moonlit-nest-title', 'Nest heading should receive focus'); assert(!gameTrack(), 'Opening the nest started the game soundtrack')"
agent-browser press Escape
agent-browser eval "assert(!nestDialog.open && document.activeElement === moon, 'Escape should return focus to the moon'); assert(nestTrack().paused && !gameTrack(), 'Escape should restore silence when gameplay music has not started')"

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

# A fresh preference leaves both tracks silent. Touch and reduced motion preserve an in-progress answer.
agent-browser eval "localStorage.removeItem('ember-and-echo:audio:music')"
agent-browser set device 'iPhone 12'
agent-browser set media dark reduced-motion
agent-browser open "$base_url/number-bonds.html"
track_audio
agent-browser fill '#practice-answer' '12'
agent-browser eval "window.beforeBreak = JSON.stringify(localStorage); window.question = document.querySelector('#practice-answer')"
agent-browser tap '[data-open-nest]'
agent-browser eval "assert(nestDialog.open && matchMedia('(prefers-reduced-motion: reduce)').matches, 'Touch should open the nest with reduced motion'); assert(!playingTracks.size, 'Music should be off by default'); assert(nestDialog.getAnimations({ subtree: true }).length === 0, 'Nest animates with reduced motion enabled')"
agent-browser tap '[data-nest-music]'
agent-browser wait --fn "nestTrack()?.currentTime > 0"
agent-browser tap '[data-back-to-game]'
agent-browser eval "assert(!nestDialog.open && nestTrack().paused && !gameTrack(), 'Returning should restore silence'); assert(document.querySelector('#practice-answer') === question && question.value === '12', 'Break lost the in-progress answer'); assert(JSON.stringify(localStorage) === beforeBreak, 'Break changed saved progress, Gems or preferences')"
agent-browser tap '[data-open-nest]'
agent-browser eval "assert(nestTrack().paused, 'One-off playback carried into another break')"

echo 'Nest keyboard, touch, reduced motion, game state and soundtrack checks passed'
