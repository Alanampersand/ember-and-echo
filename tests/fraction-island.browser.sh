#!/usr/bin/env bash
set -euo pipefail

base_url=${1:-http://127.0.0.1:8000}
export AGENT_BROWSER_SESSION="fraction-island-$$"
trap 'agent-browser close >/dev/null' EXIT

agent-browser open "$base_url/"
agent-browser eval --stdin <<'JS'
for (const key of Object.keys(localStorage)) {
  if (key.startsWith('ember-and-echo:gems:earned:') || key === 'ember-and-echo:fraction-island:progress'
    || key === 'ember-and-echo:gems:recovery') localStorage.removeItem(key)
}
localStorage.setItem('ember-and-echo:gems:starter', '1')
JS
agent-browser open "$base_url/fraction-island.html"
agent-browser set viewport 1440 900
agent-browser wait '#fraction-island-title'
agent-browser eval --stdin <<'JS'
const lesson = document.querySelector('#lesson')
const voyage = document.querySelector('#voyage')
const formatHelp = document.querySelector('#fraction-format-help')
if (!(lesson.compareDocumentPosition(voyage) & Node.DOCUMENT_POSITION_FOLLOWING)) {
  throw Error('The lesson should appear before the practice voyage')
}
if (document.querySelectorAll('.area-model span').length !== 12
  || document.querySelector('#fraction-question-title').textContent !== 'Question 1 of 24'
  || !formatHelp.textContent.includes('mixed number (1 2/5)')
  || document.querySelector('#fraction-answer').value
  || !document.querySelector('#fraction-solution').hidden
  || document.querySelector('[data-gem-total]').textContent !== '1 Gem') {
  throw Error('The lesson, first unanswered question, and starter Gem should be visible without answer spoilers')
}
JS

agent-browser fill '#fraction-answer' '1/2'
agent-browser press Enter
agent-browser wait --text 'Not quite.'
agent-browser eval --stdin <<'JS'
if (document.activeElement.id !== 'fraction-answer' || localStorage.getItem('ember-and-echo:fraction-island:progress')
  || document.querySelector('[data-gem-total]').textContent !== '1 Gem') {
  throw Error('A wrong answer should retry in place without progress or Gems')
}
JS
agent-browser fill '#fraction-answer' '1/0'
agent-browser press Enter
agent-browser wait --text 'denominator must be greater than zero'
agent-browser fill '#fraction-answer' '6/16'
agent-browser eval "if (document.querySelector('#fraction-answer-status').textContent) throw Error('Editing the answer should clear old validation feedback')"
agent-browser press Enter
agent-browser wait --text 'Write it in simplest form.'
agent-browser eval "if (document.querySelector('[data-gem-total]').textContent !== '1 Gem') throw Error('An unsimplified answer should not earn a Gem')"

agent-browser fill '#fraction-answer' '3/8'
agent-browser press Enter
agent-browser wait --text 'Question 2 of 24'
agent-browser eval --stdin <<'JS'
const saved = JSON.parse(localStorage.getItem('ember-and-echo:fraction-island:progress'))
if (document.activeElement.id !== 'fraction-answer' || document.activeElement.value
  || saved.solved.length !== 1 || saved.currentId !== 'harbour-02'
  || document.querySelector('[data-gem-total]').textContent !== '2 Gems'
  || document.querySelector('#fraction-solution').hidden) {
  throw Error('A correct answer should save progress, show its solution, award one Gem and focus the next answer')
}
JS
agent-browser tap '#fraction-hint summary'
agent-browser eval "if (!document.querySelector('#fraction-hint').open || !document.querySelector('#fraction-hint-text').textContent) throw Error('The current question should have an optional hint')"
agent-browser reload
agent-browser wait --text 'Question 2 of 24'
agent-browser fill '#fraction-answer' '8/7'
agent-browser press Enter
agent-browser wait --text 'Question 3 of 24'
agent-browser eval "if (document.querySelector('[data-gem-total]').textContent !== '3 Gems') throw Error('The improper fraction answer should be accepted and rewarded')"

agent-browser eval --stdin <<'JS'
const answers = ['1 1/5', '5/4', '3/10', '1/8', '2/5', '3/10', '1/4', '3/10', '1/4', '1/6', '1/2', '1/6', '1/4', '1/10', '2/3', '3/4', '3/10', '2/7', '1/2', '1/4', '1/2', '5/6']
const input = document.querySelector('#fraction-answer')
const form = document.querySelector('#fraction-answer-form')
for (const answer of answers) {
  input.value = answer
  form.requestSubmit()
}
if (document.querySelector('#fraction-completion').hidden
  || document.querySelector('#fraction-progress-label').textContent !== '24 of 24 solved'
  || document.querySelector('[data-gem-total]').textContent !== '25 Gems'
  || !document.querySelector('#fraction-solution-text').textContent.includes('5/6')) {
  throw Error('All 24 answers should finish the voyage and award no more than 24 Gems')
}
JS
agent-browser tap '#fraction-replay'
agent-browser wait --text 'Question 1 of 24'
agent-browser fill '#fraction-answer' '3/8'
agent-browser press Enter
agent-browser wait --text 'Question 2 of 24'
agent-browser eval "if (document.querySelector('[data-gem-total]').textContent !== '25 Gems' || !document.querySelector('#fraction-answer-status').textContent.includes('already rewarded')) throw Error('Replay should not award Gems again')"

agent-browser set viewport 320 800
agent-browser eval --stdin <<'JS'
if (document.documentElement.scrollWidth !== innerWidth
  || document.querySelector('#fraction-answer').getBoundingClientRect().width < 200
  || document.querySelector('#fraction-answer-form button').getBoundingClientRect().height < 44) {
  throw Error('The lesson and answer controls should fit a narrow phone without horizontal scrolling')
}
JS

echo "Fraction Island lesson, 24 answers, retries, resume, Gem idempotency and narrow-phone checks passed"
