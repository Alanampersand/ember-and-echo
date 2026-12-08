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
window.welcome = document.querySelector('#game-welcome')
window.recoverySave = () => localStorage.getItem('ember-and-echo:gems:recovery')
window.landing = document.querySelector('#lost-gem-landing')
window.clue = document.querySelector('#lost-gem-clue')
window.maze = document.querySelector('#gem-maze')
window.board = document.querySelector('#gem-maze-board')
window.cell = () => [...board.children].findIndex(cell => cell.querySelector('img[src$="forge-ember.webp"]'))
window.effects = []
window.reactions = []
const start = AudioBufferSourceNode.prototype.start
AudioBufferSourceNode.prototype.start = function () {
  effects.push(this.buffer.duration)
  return start.call(this)
}
const animate = Element.prototype.animate
Element.prototype.animate = function (frames, options) {
  if (this.matches('.forge-sprite')) reactions.push({ sprite: this.classList[1], frames })
  return animate.call(this, frames, options)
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

press_bowl() {
  if [[ "$1" == 'keyboard' ]]; then
    agent-browser press Space
  else
    agent-browser click "$bowl"
  fi
}

agent-browser open "$base_url/"
agent-browser set viewport 1440 900
helpers
agent-browser eval "assert(score() === '1 Gem' && !welcome.hidden && welcome.textContent.includes('You start with 1 Gem'), 'The fresh game should show the welcome and one starter Gem')"
agent-browser click '#game-welcome a[href="#feedback"]'
agent-browser eval "assert(location.hash === '#feedback', 'The welcome should link to the existing feedback section')"
agent-browser click '.home-overview a[href="number-bonds.html"]'
agent-browser wait '#practice-answer'
agent-browser eval "if (document.querySelector('[data-gem-total]').textContent !== '1 Gem') throw Error('The starter Gem must carry into the chosen activity')"
agent-browser open "$base_url/"
helpers
agent-browser focus '[data-forge-action="ember"]'
agent-browser press Enter
agent-browser press Tab
agent-browser press Space
agent-browser press Tab
agent-browser press Enter
agent-browser eval "assert(reactions.map(({ sprite }) => sprite).join() === 'ember-sprite,echo-sprite,gem-sprite' && effects.join() === '1.08,0.56,0.16', 'Keyboard activation should move each sprite and play its own sound')"
agent-browser click '[data-audio-setting="effects"]'
agent-browser eval 'effects.length = 0; reactions.length = 0'
for action in ember echo gem; do agent-browser click "[data-forge-action=$action]"; done
agent-browser eval "assert(reactions.map(({ sprite }) => sprite).join() === 'ember-sprite,echo-sprite,gem-sprite' && !effects.length, 'Turning effects off should mute all three sounds and keep the motion')"
agent-browser click '[data-audio-setting="effects"]'
agent-browser eval 'window.scrollTo({ top: 0, behavior: "instant" })'
agent-browser reload
helpers
agent-browser eval "assert(score() === '1 Gem', 'Reload must not grant an extra starter Gem')"
for _ in {1..4}; do
  agent-browser click "$bowl"
  agent-browser eval "assert(score() === '1 Gem' && landing.hidden, 'A Gem fell before press five'); assert(document.querySelector('.gem-sprite').getAnimations().length === 1, 'The bowl Gem did not bounce')"
done
agent-browser eval "assert(new Set(reactions.map(({ frames }) => frames[1].transform)).size === 4 && new Set(reactions.map(({ frames }) => frames[3].transform)).size === 4, 'The first four Gem bounces should vary their launch and landing')"
agent-browser click "$bowl"
agent-browser wait --text 'One Gem fell out'
agent-browser eval "assert(welcome.hidden && JSON.parse(recoverySave()).deducted === true, 'The starter Gem should be reserved on the first drop')"
agent-browser eval "assert(score() === '0 Gems' && scrollY === 0, 'Drop should deduct one Gem without scrolling'); assert(document.querySelector('.gem-drop-flight'), 'The Gem did not roll'); assert([...document.querySelectorAll('.ember-sprite, .echo-sprite, .home-overview .subject-card')].every(element => element.getAnimations().length), 'Missing dragon or card reaction'); assert(effects.join() === '0.16,0.16,0.16,0.16,0.64', 'The fifth press should play the distressed sound after four clinks')"
agent-browser eval "const startled = reactions.slice(-2); assert(startled.map(({ sprite }) => sprite).join() === 'ember-sprite,echo-sprite' && startled.every(({ frames }) => frames.some(frame => frame['--startled'] === '1') && frames.at(-1)['--startled'] === '0'), 'Both dragons should show their startled pose and then settle')"
agent-browser click "$bowl"
agent-browser wait --fn "!document.querySelector('.gem-drop-flight')"
agent-browser eval "assert(score() === '0 Gems' && effects.length === 5 && landing.getBoundingClientRect().top > innerHeight, 'Repeat tap changed the drop or the target is already visible')"

for activity in number-bonds multiplication-division; do
  agent-browser open "$base_url/$activity.html"
  agent-browser eval "if (document.querySelector('[data-gem-total]').textContent !== '0 Gems') throw Error('Activity score lost the deduction')"
done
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
agent-browser wait --text '4 bonus Gems added!'
agent-browser eval "assert(score() === '5 Gems' && document.querySelector('#gem-maze-restored').textContent.includes('1 Gem restored'), 'Recovery and treasure must update the score and appear separately')"
agent-browser click '#gem-maze form button'
agent-browser reload
helpers
agent-browser eval "assert(score() === '5 Gems' && landing.textContent.includes('Replay'), 'Completed recovery or bonus was lost on reload')"
agent-browser eval 'window.savedRecovery = recoverySave()'
agent-browser click "$target"
for key in Right Right Down Down Right Right Up Up Right Right; do agent-browser press "Arrow$key"; done
agent-browser wait --text 'Maze complete!'
agent-browser eval "assert(score() === '5 Gems' && !document.querySelector('#gem-maze-bonus').textContent, 'Replay must not add Gems')"
agent-browser press Escape
for motion in no-preference reduced-motion; do
  agent-browser set media dark "$motion"
  for input in pointer keyboard; do
    agent-browser focus "$bowl"
    agent-browser eval 'effects.length = 0; reactions.length = 0; window.tumbleScroll = scrollY'
    for _ in {1..4}; do
      press_bowl "$input"
      agent-browser eval "assert(!maze.open && !document.querySelector('.gem-drop-flight'), 'Replay tumbled before press five')"
    done
    agent-browser eval "assert(effects.join() === '0.16,0.16,0.16,0.16', 'Replay should keep the four clinks')"
    if [[ "$motion" == 'no-preference' ]]; then
      agent-browser eval "assert(new Set(reactions.map(({ frames }) => frames[1].transform)).size === 4 && new Set(reactions.map(({ frames }) => frames[3].transform)).size === 4, 'Replay should keep the four varied bounces')"
    else
      agent-browser eval "assert(reactions.length === 4 && reactions.every(({ frames }) => frames.every(frame => frame.filter && !frame.transform)), 'Reduced-motion replay should keep the four stationary flashes')"
    fi
    press_bowl "$input"
    agent-browser eval "assert(!maze.open && getComputedStyle(landing).visibility === 'visible' && effects.at(-1) === 0.64, 'Press five should leave the maze entrance available')"
    if [[ "$motion" == 'no-preference' ]]; then
      agent-browser eval "assert(document.querySelector('.gem-drop-flight'), 'Press five should tumble')"
      agent-browser wait --fn "!document.querySelector('.gem-drop-flight')"
    else
      agent-browser eval "assert(!document.querySelector('.gem-drop-flight'), 'Reduced motion should keep the Gem stationary')"
    fi
    agent-browser eval "assert(!maze.open && scrollY === tumbleScroll && document.activeElement.matches('$bowl') && score() === '5 Gems' && recoverySave() === savedRecovery, 'The tumble should leave the player on the homepage with focus, score, and recovery intact')"
    if [[ "$input" == 'keyboard' ]]; then
      agent-browser focus "$target"
      agent-browser press Enter
    else
      agent-browser click "$target img"
    fi
    agent-browser eval "assert(maze.open && cell() === 0 && maze.querySelector('h2').textContent === 'Replay the Gem maze', 'Activating the fallen Gem should open replay')"
    if [[ "$input" == 'keyboard' ]]; then
      for key in Right Right Down Down Right Right Up Up Right Right; do agent-browser press "Arrow$key"; done
      agent-browser wait --text 'Maze complete!'
      agent-browser eval "assert(!document.querySelector('#gem-maze-restored').textContent && !document.querySelector('#gem-maze-bonus').textContent, 'Replay must not award recovery or treasure')"
    fi
    agent-browser press Escape
    agent-browser eval "assert(document.activeElement.id === 'open-gem-maze' && score() === '5 Gems' && recoverySave() === savedRecovery, 'Closing a replay should restore focus and leave the recovery save intact')"
  done
done

agent-browser click '#restart-game'
agent-browser click 'dialog[open] [value="reset"]'
agent-browser wait --text 'All game progress was cleared'
agent-browser eval "assert(score() === '1 Gem' && !welcome.hidden && landing.hidden && recoverySave() === null, 'Restart should clear the completed maze and start a fresh game with one Gem')"
agent-browser reload
helpers
agent-browser eval "assert(score() === '1 Gem' && !welcome.hidden, 'Reload after restart must not grant another Gem')"

export AGENT_BROWSER_SESSION="lost-gem-mobile-$$"
agent-browser open "$base_url/assets/forge-gem.webp"
agent-browser eval "localStorage.setItem('ember-and-echo:number-bonds:progress', '{}')"
agent-browser open "$base_url/"
agent-browser set device 'iPhone 12'
agent-browser reload
helpers
agent-browser eval "assert(score() === '0 Gems' && welcome.hidden, 'Returning players at zero should not receive a starter Gem or welcome')"
for action in ember echo gem; do agent-browser tap "[data-forge-action=$action]"; done
agent-browser eval "assert(reactions.map(({ sprite }) => sprite).join() === 'ember-sprite,echo-sprite,gem-sprite' && reactions.every(({ frames }) => frames.some(frame => frame.transform !== 'none')) && effects.join() === '1.08,0.56,0.16', 'Touch should move all three sprites and play their sounds')"

agent-browser eval "localStorage.setItem('ember-and-echo:audio:effects', 'off')"
agent-browser set media dark reduced-motion
agent-browser reload
helpers
for action in ember echo; do agent-browser tap "[data-forge-action=$action]"; done
agent-browser tap "$bowl"
agent-browser eval "assert(reactions.map(({ sprite }) => sprite).join() === 'ember-sprite,echo-sprite,gem-sprite' && reactions.every(({ frames }) => frames.every(frame => frame.filter && !frame.transform)) && !effects.length, 'Reduced-motion touch should give all three controls quiet, stationary feedback')"
for _ in {2..5}; do agent-browser tap "$bowl"; done
agent-browser wait --text 'One Gem fell out'
agent-browser eval "assert(score() === '0 Gems' && scrollY === 0 && !landing.hidden && !document.querySelector('.gem-drop-flight') && !effects.length, 'Reduced-motion touch drop should leave a stationary target and respect muted effects')"
agent-browser eval "const startled = reactions.slice(-2); assert(startled.map(({ sprite }) => sprite).join() === 'ember-sprite,echo-sprite' && startled.every(({ frames }) => frames.every(frame => frame.filter && !frame.transform && !frame['--startled'])), 'Both dragons should react without changing pose in reduced motion')"
agent-browser reload
helpers
agent-browser eval "assert(score() === '0 Gems' && !landing.hidden && JSON.parse(recoverySave()).deducted === false, 'Reload should preserve the decorative drop')"
agent-browser tap "$target"
agent-browser tap '#gem-maze form button'
agent-browser eval "assert(!maze.open && score() === '0 Gems', 'Back to game should leave the mobile recovery pending')"
agent-browser tap "$target"
for key in Right Right Down Down Right Right Up Up Right Right; do agent-browser tap "[data-direction=\"$key\"]"; done
agent-browser wait --text '4 bonus Gems added!'
agent-browser eval "assert(score() === '4 Gems' && !document.querySelector('#gem-maze-restored').textContent && maze.getBoundingClientRect().width <= innerWidth, 'Touch completion or dialog sizing failed')"
agent-browser tap '#gem-maze form button'
agent-browser reload
helpers
agent-browser eval 'window.savedRecovery = recoverySave()'
for motion in reduced-motion no-preference; do
  agent-browser set media dark "$motion"
  agent-browser eval 'window.scrollTo({ top: 0, behavior: "instant" })'
  for _ in {1..4}; do
    agent-browser tap "$bowl"
    agent-browser eval "assert(!maze.open && !document.querySelector('.gem-drop-flight'), 'Touch replay tumbled before press five')"
  done
  agent-browser tap "$bowl"
  if [[ "$motion" == 'no-preference' ]]; then
    agent-browser eval "assert(!maze.open && document.querySelector('.gem-drop-flight'), 'The fifth tap should tumble on the homepage')"
    agent-browser wait --fn "!document.querySelector('.gem-drop-flight')"
  else
    agent-browser eval "assert(!document.querySelector('.gem-drop-flight'), 'Reduced-motion touch should keep the Gem stationary')"
  fi
  agent-browser eval "assert(!maze.open && scrollY === 0 && score() === '4 Gems' && recoverySave() === savedRecovery && !effects.length, 'A fifth tap should stay on the homepage with score, recovery, and muted effects intact')"
  agent-browser tap "$target img"
  agent-browser eval "assert(maze.open && cell() === 0 && maze.querySelector('h2').textContent === 'Replay the Gem maze', 'Tapping the fallen Gem should open replay')"
  agent-browser tap '#gem-maze form button'
done

echo 'Lost Gem desktop pointer, keyboard replay, mobile touch, reduced motion, audio and score checks passed'
