#!/usr/bin/env bash
set -euo pipefail

base_url=${1:-http://127.0.0.1:8000}
base_url=${base_url%/}
export AGENT_BROWSER_SESSION="maths-door-gate-$$"
trap 'agent-browser close >/dev/null' EXIT

agent-browser open "$base_url/#camp-map"
agent-browser wait '#open-maths-door'
agent-browser focus '#open-maths-door'
agent-browser press Enter
agent-browser wait --text 'You have 1 of 3 Gems'
agent-browser eval "if (!document.querySelector('#maths-door-puzzle').hidden) throw Error('The puzzle should be unavailable below the threshold')"

agent-browser click '#maths-door-locked a[href*="jump-to-10"]'
agent-browser wait --text 'Jump to 10'
agent-browser open "$base_url/#camp-map"
agent-browser set device 'iPhone 14'
agent-browser tap '#open-maths-door'
agent-browser tap '#maths-door-locked a[href*="number-bonds"]'
agent-browser wait '#practice-answer'
agent-browser scroll up 500
agent-browser tap '[data-open-lesson]'
agent-browser wait --text 'Find the missing part of 8'
agent-browser tap '.topic-lesson [type="submit"]'

agent-browser fill '#practice-answer' 4
agent-browser tap '#practice-answer-form [type="submit"]'
agent-browser wait --text 'Previous answer was correct.'
agent-browser eval "if (document.activeElement.id !== 'practice-answer' || document.activeElement.value) throw Error('A correct answer should focus the blank next answer')"

agent-browser open "$base_url/#camp-map"
agent-browser tap '#open-maths-door'
agent-browser wait --text 'You have 2 of 3 Gems'
agent-browser eval "if (!document.querySelector('#maths-door-puzzle').hidden) throw Error('One earned Gem and the starter Gem should leave the door locked')"
agent-browser tap '#maths-door-locked a[href*="number-bonds"]'
agent-browser wait '#practice-answer'
agent-browser fill '#practice-answer' 8
agent-browser tap '#practice-answer-form [type="submit"]'
agent-browser wait --text 'Previous answer was correct.'

agent-browser open "$base_url/#camp-map"
agent-browser tap '#open-maths-door'
agent-browser wait --text 'Stage 1 of 3'
agent-browser eval "if (document.querySelector('[data-gem-total]').textContent !== '3 Gems') throw Error('Two correct answers plus the starter Gem should meet the threshold with all 3 Gems still in the balance')"
agent-browser fill '#maths-door-answer' 3
agent-browser tap '#maths-door-form [type="submit"]'
agent-browser wait --text 'Stage 2 of 3'
agent-browser eval "if (document.activeElement.id !== 'maths-door-answer' || document.activeElement.value) throw Error('The next stage should focus its blank answer')"

# A pending recovery temporarily reserves a Gem in the displayed economy.
agent-browser eval --stdin <<'JS'
(async () => {
  const { dropGem, getGemRecovery, recoverGem } = await import(new URL('./gem-score.mjs?v=settings', location.href))
  if (await dropGem() !== 'dropped') throw Error('Could not reserve a Gem')
  if (!document.querySelector('#maths-door-puzzle').hidden
    || document.querySelector('[data-gem-total]').textContent !== '2 Gems') {
    throw Error('Entry should reflect the current balance while a Gem is reserved')
  }
  if (await recoverGem(getGemRecovery().token) !== 'recovered') throw Error('Could not recover the Gem')
  if (document.querySelector('#maths-door-puzzle').hidden
    || !document.querySelector('#maths-door-stage').textContent.startsWith('Stage 2 of 3')
    || document.activeElement.id !== 'maths-door-stage') {
    throw Error('Meeting the threshold again should restore the saved stage')
  }
})()
JS

# A completed save from the original single-puzzle door bypasses the threshold.
agent-browser eval --stdin <<'JS'
localStorage.clear()
localStorage.setItem('ember-and-echo:gems:starter', '0')
localStorage.setItem('ember-and-echo:maths-door', '1')
JS
agent-browser reload
agent-browser tap '#open-maths-door'
agent-browser wait --text 'Dragons at work'
agent-browser eval "if (document.querySelector('[data-gem-total]').textContent !== '0 Gems') throw Error('Lookout should open at zero Gems for an existing unlock')"

echo "Make-ten Door gate, open lessons, relevant awards, recovery balance and legacy unlock checks passed"
