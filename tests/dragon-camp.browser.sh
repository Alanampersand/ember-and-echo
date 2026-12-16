#!/usr/bin/env bash
set -euo pipefail

base_url=${1:-http://127.0.0.1:8000}
export AGENT_BROWSER_SESSION="dragon-camp-$$"
trap 'agent-browser close >/dev/null' EXIT

agent-browser open "$base_url/"
agent-browser set viewport 1440 900
agent-browser eval --stdin <<'JS'
localStorage.setItem('ember-and-echo:gems:earned:number-bonds:missing-10-6', '1')
localStorage.setItem('ember-and-echo:gems:earned:number-bonds:missing-10-2', '1')
JS
agent-browser reload
agent-browser wait '#open-maths-door'

agent-browser eval --stdin <<'JS'
const expected = ['Multiplication & Division', 'Number Bonds', 'Tips & Tricks', 'The Gem Forge', 'Make-ten Door']
const stops = [...document.querySelectorAll('.camp-marker')]
window.checkStopSigns = () => {
  for (const stop of stops) {
    const art = stop.querySelector('.camp-art')
    const sign = stop.querySelector('.camp-sign')
    const signBounds = sign.getBoundingClientRect()
    const title = document.getElementById(stop.getAttribute('aria-labelledby'))
    const text = document.createRange()
    text.selectNodeContents(title)
    if (signBounds.top < art.getBoundingClientRect().bottom || [...text.getClientRects()].some(line =>
      line.left < signBounds.left || line.right > signBounds.right || line.bottom > signBounds.bottom)) {
      throw Error('Each stop should have an unclipped sign beneath its art')
    }
    for (const part of [art, sign]) {
      part.scrollIntoView({ block: 'center', behavior: 'instant' })
      const { x, y, width, height } = part.getBoundingClientRect()
      if (document.elementFromPoint(x + width / 2, y + height / 2)?.closest('.camp-marker') !== stop) {
        throw Error('The artwork and sign should activate the same stop')
      }
    }
  }
}
if (stops.map(stop => document.getElementById(stop.getAttribute('aria-labelledby')).textContent).join() !== expected.join()) {
  throw Error('The camp should list only playable stops, in learning-to-exploration order')
}
const [hall, bonds, tips, forge, door] = stops.map(stop => stop.getBoundingClientRect())
if (!(hall.x < bonds.x && bonds.x < tips.x && tips.x === forge.x && forge.x > door.x
  && hall.top < bonds.top && tips.top < forge.top)) {
  throw Error('The desktop trail should wind across the top row and back along the lower row')
}
checkStopSigns()
const launch = document.querySelector('#fraction-island-launch')
const beach = document.querySelector('.camp-village')
const shoreDepth = Number.parseFloat(getComputedStyle(beach).getPropertyValue('--camp-shore-depth'))
if (!launch || launch.closest('.camp-stops') || !launch.href.endsWith('/fraction-island.html')
  || launch.getAttribute('aria-label') !== 'Sail to Fraction Island'
  || !launch.querySelector('.camp-beach-sign')
  || launch.querySelector('img').getAttribute('src') !== 'assets/camp/fraction-boat.svg') {
  throw Error('Fraction Island should launch from the shoreline without changing the learning trail')
}
const launchBounds = launch.getBoundingClientRect()
if (launchBounds.top < beach.getBoundingClientRect().top
  || launchBounds.bottom > beach.getBoundingClientRect().top + shoreDepth + 24) {
  throw Error('Fraction Island should launch from the shoreline without changing the learning trail')
}
if (document.querySelectorAll('.camp-shore-approach').length !== 2) {
  throw Error('The beach boat should connect to both desktop and mobile trails')
}
if (document.querySelectorAll('[data-open-nest]').length !== 1 || !document.querySelector('.forge-moon[data-open-nest]')) {
  throw Error('The hero moon should be the only entrance to the nest')
}
if (document.querySelector('[data-gem-total]').textContent !== '3 Gems') throw Error('Expected a visit with 3 Gems')
JS

agent-browser focus '#camp-map'
agent-browser press Tab
agent-browser eval "if (document.activeElement.id !== 'fraction-island-launch') throw Error('The beach launch should be first in the camp map tab order')"
for id in multiplication-division-title camp-bonds-title tips-title forge-title camp-door-title; do
  agent-browser press Tab
  agent-browser eval "if (document.activeElement.getAttribute('aria-labelledby') !== '$id') throw Error('Unexpected keyboard stop')"
done
agent-browser press Enter
agent-browser eval "if (document.activeElement.id !== 'maths-door-title') throw Error('The door heading should receive focus')"
agent-browser click '#maths-door-hint summary'
agent-browser eval "if (document.querySelectorAll('#maths-door-hint .gem').length !== 7 || !document.querySelector('#maths-door-hint').open) throw Error('Expected seven filled spaces in the hint')"

agent-browser fill '#maths-door-answer' 4
agent-browser press Enter
agent-browser wait --text 'Try again.'
agent-browser eval --stdin <<'JS'
if (document.activeElement.id !== 'maths-door-answer' || localStorage.getItem('ember-and-echo:maths-door')
  || !document.querySelector('#maths-door-stage').textContent.startsWith('Stage 1 of 3')
  || document.querySelector('[data-gem-total]').textContent !== '3 Gems') {
  throw Error('A retry should return to the answer without changing progress or Gems')
}
JS
agent-browser press Escape
agent-browser eval "if (document.activeElement.id !== 'open-maths-door') throw Error('Escape should return to the camp stop')"
agent-browser press Enter
agent-browser press Tab
agent-browser press Tab
agent-browser eval "if (document.activeElement.id !== 'maths-door-answer') throw Error('Tab should reach the answer')"
agent-browser press 3
agent-browser press Enter
agent-browser eval --stdin <<'JS'
if (document.activeElement.id !== 'maths-door-answer'
  || !document.querySelector('#maths-door-stage').textContent.startsWith('Stage 2 of 3')
  || document.activeElement.value
  || document.querySelector('#maths-door-hint').open) {
  throw Error('Advancing should focus the next answer and clear the attempt')
}
JS
agent-browser press Escape

agent-browser set viewport 320 800
agent-browser set media dark reduced-motion
agent-browser eval --stdin <<'JS'
const mobileStops = [...document.querySelectorAll('.camp-marker')].map(stop => stop.getBoundingClientRect())
const mobileLaunch = document.querySelector('#fraction-island-launch').getBoundingClientRect()
const mobileMap = document.querySelector('.camp-village').getBoundingClientRect()
const mobileShoreDepth = Number.parseFloat(getComputedStyle(document.querySelector('.camp-village')).getPropertyValue('--camp-shore-depth'))
if (!matchMedia('(prefers-reduced-motion: reduce)').matches
  || document.documentElement.scrollWidth !== innerWidth
  || mobileLaunch.height < 44 || mobileLaunch.bottom > mobileMap.top + mobileShoreDepth + 24
  || mobileStops[0].x >= mobileStops[1].x
  || mobileStops.some((stop, index) => stop.x !== mobileStops[index % 2].x)
  || mobileStops.some((stop, index) => stop.width < 44 || stop.height < 44 || (index && stop.top < mobileStops[index - 1].bottom))) {
  throw Error('Mobile stops should zigzag down one touch-sized path without horizontal scrolling')
}
checkStopSigns()
JS

agent-browser set device 'iPhone 14'
agent-browser eval "document.querySelector('#open-maths-door').addEventListener('pointerdown', event => { window.doorPointer = event.pointerType }, { once: true })"
agent-browser tap '#open-maths-door'
agent-browser eval "if (window.doorPointer !== 'touch') throw Error('Expected tap to activate the door with touch input')"
agent-browser wait --text 'Stage 2 of 3'
agent-browser tap '#maths-door-hint summary'
agent-browser eval --stdin <<'JS'
const dialog = document.querySelector('#maths-door')
if (dialog.scrollWidth > dialog.clientWidth
  || document.querySelectorAll('#maths-door-hint .lesson-ten-frame .gem').length !== 8
  || document.querySelectorAll('.maths-door-loose-gems .gem').length !== 4) {
  throw Error('The transfer hint should fit on mobile and show the two starting groups')
}
JS
agent-browser fill '#maths-door-answer' 12
agent-browser tap '#maths-door-form .primary'
agent-browser wait --text 'Stage 3 of 3'
agent-browser reload
agent-browser tap '#open-maths-door'
agent-browser wait --text 'Stage 3 of 3'
agent-browser fill '#maths-door-answer' 7
agent-browser tap '#maths-door-form .primary'
agent-browser wait --text 'Try again.'
agent-browser fill '#maths-door-answer' 8
agent-browser tap '#maths-door-form .primary'
agent-browser wait --text 'Dragons at work'
agent-browser eval --stdin <<'JS'
const dialog = document.querySelector('#maths-door')
if (document.activeElement.textContent !== 'Lantern Lookout' || dialog.scrollWidth > dialog.clientWidth
  || dialog.getAnimations({ subtree: true }).length || document.querySelector('[data-gem-total]').textContent !== '3 Gems') {
  throw Error('The lookout should open without overflow, motion or a Gem charge')
}
JS
agent-browser tap '#maths-door .secondary'
agent-browser reload
agent-browser tap '#open-maths-door'
agent-browser wait --text 'Dragons at work'
agent-browser tap '#maths-door .secondary'
agent-browser tap '.site-menu summary'
agent-browser tap '.site-menu a'
agent-browser scrollintoview '#restart-game'
agent-browser tap '#restart-game'
agent-browser tap '[value="reset"]'
agent-browser wait --text 'Your new game starts with 1 Gem.'
agent-browser tap '.back-link'
agent-browser wait '#open-maths-door'
agent-browser scrollintoview '#open-maths-door'
agent-browser tap '#open-maths-door'
agent-browser wait --text 'You have 1 of 3 Gems'
agent-browser tap '#maths-door .secondary'

agent-browser open "$base_url/#camp-map"
agent-browser tap '#fraction-island-launch'
agent-browser wait '#fraction-island-title'
agent-browser eval "if (!location.pathname.endsWith('/fraction-island.html')) throw Error('The beach launch should open Fraction Island')"

agent-browser open "$base_url/"
agent-browser eval "localStorage.setItem('ember-and-echo:gems:starter', '0')"
agent-browser reload
agent-browser scrollintoview '.camp-multiplication a'
agent-browser tap '.camp-multiplication a'
agent-browser wait '[data-open-lesson]:not([hidden])'
agent-browser tap '[data-open-lesson]'
agent-browser wait --text 'Read equal groups both ways'
agent-browser open "$base_url/#camp-map"
agent-browser tap '.camp-bonds a'
agent-browser wait '[data-open-lesson]:not([hidden])'
agent-browser tap '[data-open-lesson]'
agent-browser wait --text 'Find the missing part of 8'
agent-browser open "$base_url/#camp-map"
agent-browser tap '.camp-tips a'
agent-browser wait --text 'Jump to 10'
agent-browser tap 'a[href="#working-with-5s-and-10s"]'
agent-browser wait '.tip-module[data-module="working-with-5s-and-10s"]:not([hidden])'
agent-browser open "$base_url/#camp-map"
agent-browser scrollintoview '.camp-forge a'
agent-browser tap '.camp-forge a'
agent-browser wait '#quest-title'
agent-browser open "$base_url/#camp-map"
agent-browser tap '#camp-moon'
agent-browser wait 'dialog.moonlit-nest[open]'
agent-browser tap '[data-back-to-game]'
agent-browser eval "if (document.activeElement.id !== 'camp-moon') throw Error('The nest should return to the moon')"

echo "Camp map, free learning, touch, reduced motion, retry and lookout progress checks passed"
