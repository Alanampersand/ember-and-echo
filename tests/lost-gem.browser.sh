#!/usr/bin/env bash
set -euo pipefail

base_url=${1:-http://127.0.0.1:8000}
export AGENT_BROWSER_SESSION="lost-gem-$$"
trap 'agent-browser --session "lost-gem-$$" close >/dev/null; agent-browser --session "lost-gem-mobile-$$" close >/dev/null 2>&1 || true' EXIT

bowl='[data-forge-action="gem"]'
target='#open-gem-maze'

helpers() {
  agent-browser eval --stdin <<'JS'
window.assert = (condition, message) => {
  if (!condition) throw new Error(message)
}
window.score = () => document.querySelector('[data-gem-total]').textContent
window.landing = document.querySelector('#lost-gem-landing')
window.clue = document.querySelector('#lost-gem-clue')
window.maze = document.querySelector('#gem-maze')
window.board = document.querySelector('#gem-maze-board')
window.cell = () => [...board.children].findIndex(cell => cell.querySelector('img[src$="forge-ember.webp"]'))
window.effects = []
const start = AudioBufferSourceNode.prototype.start
AudioBufferSourceNode.prototype.start = function () {
  effects.push(this.buffer.duration)
  return start.call(this)
}
JS
}

guide() {
  local x y
  read -r x y <<<"$(agent-browser eval "(() => {
    const rect = board.children[$1].getBoundingClientRect()
    return Math.round(rect.x + rect.width / 2) + ' ' + Math.round(rect.y + rect.height / 2)
  })()" | tr -d '"')"
  agent-browser mouse move "$x" "$y"
}

agent-browser open "$base_url/"
agent-browser set viewport 1440 900
helpers
for _ in {1..5}; do agent-browser click "$bowl"; done
agent-browser wait --text 'The bowl is empty'
agent-browser eval "assert(score() === '0 Gems' && landing.hidden && !effects.length, 'An empty bowl started a quest')"

agent-browser eval "localStorage.setItem('ember-and-echo:gems:earned:test-earned', '1')"
agent-browser reload
helpers
for _ in {1..4}; do
  agent-browser click "$bowl"
  agent-browser eval "assert(score() === '1 Gem' && landing.hidden, 'A Gem fell before press five'); assert(document.querySelector('.gem-sprite').getAnimations().length === 1, 'The bowl Gem did not bounce')"
done
agent-browser click "$bowl"
agent-browser wait --text 'One Gem fell out'
agent-browser eval "assert(score() === '0 Gems' && scrollY === 0, 'Drop should deduct one Gem without scrolling'); assert(document.querySelector('.gem-drop-flight'), 'The Gem did not roll'); assert([...document.querySelectorAll('.ember-sprite, .echo-sprite, .home-overview .subject-card')].every(element => element.getAnimations().length), 'Missing dragon or card reaction'); assert(effects.length === 1 && Math.abs(effects[0] - 0.64) < 0.01, 'The drop should play one soft distressed sound')"
agent-browser click "$bowl"
agent-browser wait --fn "!document.querySelector('.gem-drop-flight')"
agent-browser eval "assert(score() === '0 Gems' && effects.length === 1 && landing.getBoundingClientRect().top > innerHeight, 'Repeat tap changed the drop or the target is already visible')"

agent-browser open "$base_url/number-bonds.html"
agent-browser eval "if (document.querySelector('[data-gem-total]').textContent !== '0 Gems') throw Error('Activity score lost the deduction')"
agent-browser open "$base_url/"
helpers
agent-browser eval "assert(score() === '0 Gems' && !landing.hidden && scrollY === 0 && !document.querySelector('.gem-drop-flight'), 'Reload did not keep the Gem waiting below the viewport')"
agent-browser scroll down 2200
agent-browser click "$target"
agent-browser press Escape
agent-browser eval "assert(!maze.open && document.activeElement.id === 'open-gem-maze' && score() === '0 Gems', 'Escape did not leave the recovery pending and return focus')"
agent-browser click "$target"
guide 0
guide 14
agent-browser eval "assert(cell() === 0, 'Pointer crossed a wall')"
for index in 2 16 18 4 6; do guide "$index"; done
agent-browser wait --text '5 bonus Gems added!'
agent-browser eval "assert(score() === '6 Gems' && document.querySelector('#gem-maze-restored').textContent.includes('1 Gem restored'), 'Recovery and treasure must update the score and appear separately')"
agent-browser click '#gem-maze form button'
agent-browser reload
helpers
agent-browser eval "assert(score() === '6 Gems' && landing.textContent.includes('Replay'), 'Completed recovery or bonus was lost on reload')"
agent-browser click "$target"
for key in Right Right Down Down Right Right Up Up Right Right; do agent-browser press "Arrow$key"; done
agent-browser wait --text 'Maze complete!'
agent-browser eval "assert(score() === '6 Gems' && !document.querySelector('#gem-maze-bonus').textContent, 'Replay must not add Gems')"
agent-browser press Escape

agent-browser click '#restart-game'
agent-browser click 'dialog[open] [value="reset"]'
agent-browser wait --text 'All game progress was cleared'
agent-browser eval "assert(score() === '0 Gems' && landing.hidden, 'Restart should clear the treasure and completed maze')"
export AGENT_BROWSER_SESSION="lost-gem-mobile-$$"
agent-browser open "$base_url/"
agent-browser eval "localStorage.setItem('ember-and-echo:gems:earned:test-earned', '1'); localStorage.setItem('ember-and-echo:audio:effects', 'off')"
agent-browser set device 'iPhone 12'
agent-browser set media dark reduced-motion
agent-browser reload
helpers
for _ in {1..5}; do agent-browser tap "$bowl"; done
agent-browser wait --text 'One Gem fell out'
agent-browser eval "assert(score() === '0 Gems' && scrollY === 0 && !landing.hidden && !document.querySelector('.gem-drop-flight') && !effects.length, 'Reduced-motion touch drop should leave a stationary target and respect muted effects')"
agent-browser tap "$target"
agent-browser tap '#gem-maze form button'
agent-browser eval "assert(!maze.open && score() === '0 Gems', 'Back to game should leave the mobile recovery pending')"
agent-browser tap "$target"
for key in Right Right Down Down Right Right Up Up Right Right; do agent-browser tap "[data-direction=\"$key\"]"; done
agent-browser wait --text '5 bonus Gems added!'
agent-browser eval "assert(score() === '6 Gems' && maze.getBoundingClientRect().width <= innerWidth, 'Touch completion or dialog sizing failed')"

echo 'Lost Gem desktop pointer, keyboard replay, mobile touch, reduced motion, audio and score checks passed'
