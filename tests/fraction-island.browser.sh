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
agent-browser set viewport 1440 900 2
agent-browser wait '#fraction-island-title'
agent-browser scrollintoview '#lesson-title'
agent-browser screenshot /tmp/fraction-island-lesson-desktop.png
agent-browser set viewport 390 844
agent-browser scrollintoview '.dragon-teacher'
agent-browser screenshot /tmp/fraction-island-lesson-mobile.png
agent-browser set viewport 1440 900 2
agent-browser scrollintoview '#fraction-question-title'
agent-browser eval --stdin <<'JS'
const lesson = document.querySelector('#lesson')
const voyage = document.querySelector('#voyage')
const formatHelp = document.querySelector('#fraction-format-help')
const staticAreaModels = document.querySelectorAll('.lesson-area-model .area-model')
const dragonLesson = document.querySelector('.dragon-teacher-note')
if (!(lesson.compareDocumentPosition(voyage) & Node.DOCUMENT_POSITION_FOLLOWING)) {
  throw Error('The lesson should appear before the practice voyage')
}
const firstInitialCells = Array.from(staticAreaModels[0]?.children || []).map(cell => cell.className).join('|')
const firstFinalCells = Array.from(staticAreaModels[1]?.children || []).map(cell => cell.className).join('|')
const secondInitialCells = Array.from(staticAreaModels[2]?.children || []).map(cell => cell.className).join('|')
const secondFinalCells = Array.from(staticAreaModels[3]?.children || []).map(cell => cell.className).join('|')
if (staticAreaModels.length !== 4
  || staticAreaModels[0].querySelectorAll('span').length !== 12
  || staticAreaModels[0].querySelectorAll('.area-selected').length !== 9
  || firstInitialCells !== 'area-selected|area-selected|area-selected||area-selected|area-selected|area-selected||area-selected|area-selected|area-selected|'
  || staticAreaModels[1].querySelectorAll('span').length !== 12
  || staticAreaModels[1].querySelectorAll('.area-result').length !== 6
  || staticAreaModels[1].querySelectorAll('.area-selected').length !== 3
  || firstFinalCells !== 'area-result|area-result|area-result||area-result|area-result|area-result||area-selected|area-selected|area-selected|'
  || staticAreaModels[2].querySelectorAll('span').length !== 6
  || staticAreaModels[2].querySelectorAll('.area-selected').length !== 3
  || secondInitialCells !== 'area-selected||area-selected||area-selected|'
  || staticAreaModels[3].querySelectorAll('span').length !== 6
  || staticAreaModels[3].querySelectorAll('.area-result').length !== 2
  || staticAreaModels[3].querySelectorAll('.area-selected').length !== 1
  || secondFinalCells !== 'area-result||area-result||area-selected|'
  || !dragonLesson.textContent.includes('Ember')
  || !document.querySelector('#second-area-model-legend').textContent.includes('2 of the 6 equal parts')
  || !document.querySelector('#area-model-legend').textContent.includes('4 × 3 = 12')
  || !document.querySelector('#area-model-legend').textContent.includes('3 × 2 = 6')
  || document.querySelector('.lesson-examples').textContent.toLowerCase().includes('factor')
  || document.querySelector('.lesson-examples').textContent.toLowerCase().includes('overlap')
  || document.querySelector('#fraction-question-title').textContent !== 'Question 1 of 24'
  || !formatHelp.textContent.includes('mixed number (1 2/5)')
  || document.querySelector('#fraction-answer').value
  || !document.querySelector('#fraction-solution').hidden
  || !document.querySelector('#fraction-area-hint').hidden
  || !document.querySelector('#area-model-legend').textContent.includes('6 of the 12 equal parts')
  || document.querySelector('[data-gem-total]').textContent !== '1 Gem') {
  throw Error('The lesson, first unanswered question, and starter Gem should be visible without answer spoilers')
}
JS
agent-browser a11y --selector '#lesson'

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

agent-browser fill '#fraction-answer' '6/5'
agent-browser press Enter
agent-browser wait --text 'Question 4 of 24'
agent-browser fill '#fraction-answer' '5/4'
agent-browser press Enter
agent-browser wait --text 'Question 5 of 24'
agent-browser eval "if (document.querySelector('#fraction-area-hint').hidden) throw Error('A manageable proper-fraction product should offer the optional area-model hint')"
agent-browser fill '#fraction-answer' '3/10'
agent-browser press Enter
agent-browser wait --text 'Question 6 of 24'
agent-browser fill '#fraction-answer' '1/8'
agent-browser press Enter
agent-browser wait --text 'Question 7 of 24'
agent-browser eval "if (document.querySelector('#fraction-area-hint').hidden || !document.querySelector('#fraction-hint summary').textContent.includes('Show a hint')) throw Error('The area model should be optional and keep the existing hint available')"

agent-browser focus '#fraction-area-hint summary'
agent-browser press Enter
agent-browser eval --stdin <<'JS'
const initialAreaModel = document.querySelector('#fraction-area-model')
if (!document.querySelector('#fraction-area-hint').open
  || initialAreaModel.querySelectorAll('.area-hint-grid td.is-overlap').length
  || initialAreaModel.textContent.includes('6/15')
  || initialAreaModel.textContent.includes('2/5')) {
  throw Error('Opening the optional hint should show the partitions without exposing the overlap or result')
}
JS
agent-browser focus '#fraction-area-start-rows'
agent-browser press Enter
agent-browser focus '.area-choice-row[data-index="0"]'
agent-browser press Space
agent-browser eval "if (document.querySelector('.area-choice-row[data-index=\"0\"]').getAttribute('aria-pressed') !== 'true') throw Error('Keyboard selection should mark the row as pressed')"
agent-browser click '#fraction-area-check-rows'
agent-browser eval "if (!document.querySelector('#fraction-area-status').textContent.includes('Choose 2 rows')) throw Error('The model should ask for the required number of selected rows')"
agent-browser focus '.area-choice-row[data-index="1"]'
agent-browser press Space
agent-browser click '#fraction-area-check-rows'
agent-browser tap '.area-choice-column[data-index="0"]'
agent-browser tap '.area-choice-column[data-index="1"]'
agent-browser tap '.area-choice-column[data-index="2"]'
agent-browser eval --stdin <<'JS'
const columnsStageGrid = document.querySelector('.area-hint-grid')
if (!document.querySelector('#fraction-area-step').textContent.includes('Choose the columns')
  || columnsStageGrid.querySelectorAll('td.is-row').length !== 10
  || columnsStageGrid.querySelectorAll('td.is-column').length !== 9
  || columnsStageGrid.querySelectorAll('td.is-overlap').length) {
  throw Error('The columns stage should preserve both selection patterns without crosshatching the overlap')
}
JS
agent-browser click '#fraction-area-check-columns'
agent-browser eval --stdin <<'JS'
const beforeRevealAreaModel = document.querySelector('#fraction-area-model')
if (beforeRevealAreaModel.querySelectorAll('.area-hint-grid td.is-overlap').length
  || beforeRevealAreaModel.querySelectorAll('.area-hint-grid td.is-row').length !== 10
  || beforeRevealAreaModel.querySelectorAll('.area-hint-grid td.is-column').length !== 9
  || beforeRevealAreaModel.querySelector('#fraction-overlap-count')
  || !document.querySelector('#fraction-area-step').textContent.includes('Show where both choices meet')
  || beforeRevealAreaModel.textContent.includes('6/15')
  || !document.querySelector('#fraction-area-reveal')) {
  throw Error('The overlap should stay hidden until the learner chooses to reveal it')
}
JS
agent-browser set viewport 1440 900 2
agent-browser scrollintoview '#fraction-area-hint'
agent-browser screenshot /tmp/fraction-island-area-ready-desktop.png
agent-browser set viewport 390 844
agent-browser scrollintoview '#fraction-area-hint'
agent-browser screenshot /tmp/fraction-island-area-ready-mobile.png
agent-browser set viewport 1440 900 2
agent-browser scrollintoview '#fraction-area-hint'
agent-browser click '#fraction-area-reveal'
agent-browser eval --stdin <<'JS'
const revealedAreaModel = document.querySelector('#fraction-area-model')
if (revealedAreaModel.querySelectorAll('.area-hint-grid td.is-overlap').length !== 6
  || !revealedAreaModel.querySelector('#fraction-overlap-count')
  || revealedAreaModel.textContent.includes('6/15')) {
  throw Error('Revealing the overlap should show crosshatched parts but ask the learner to count them')
}
JS
agent-browser a11y --selector '#fraction-area-hint'
agent-browser set viewport 1440 900 2
agent-browser scrollintoview '#fraction-area-hint'
agent-browser screenshot /tmp/fraction-island-area-desktop.png
agent-browser set viewport 390 844
agent-browser scrollintoview '#fraction-area-hint'
agent-browser eval --stdin <<'JS'
if (document.documentElement.scrollWidth !== innerWidth
  || document.querySelector('#fraction-overlap-count').getBoundingClientRect().width < 180
  || document.querySelector('#fraction-area-model button[type="submit"]').getBoundingClientRect().height < 44) {
  throw Error('The interactive area model should fit a mobile viewport with touch-sized controls')
}
JS
agent-browser screenshot /tmp/fraction-island-area-mobile.png
agent-browser set viewport 1440 900 2
agent-browser scrollintoview '#fraction-answer-form'
agent-browser fill '#fraction-overlap-count' '6'
agent-browser click '#fraction-area-model button[type="submit"]'
agent-browser eval --stdin <<'JS'
const countedAreaModel = document.querySelector('#fraction-area-model')
if (!countedAreaModel.textContent.includes('6/15') || countedAreaModel.textContent.includes('2/5')) {
  throw Error('The fraction should appear after a correct overlap count, before simplification')
}
JS
agent-browser fill '#fraction-simplified-answer' '2/5'
agent-browser click '#fraction-area-model button[type="submit"]'
agent-browser wait --text '6/15 is the same amount as 2/5'
agent-browser fill '#fraction-answer' '2/5'
agent-browser press Enter
agent-browser wait --text 'Question 8 of 24'

agent-browser eval --stdin <<'JS'
const answers = ['3/10', '1/4', '3/10', '1/4', '1/6', '1/2', '1/6', '1/4', '1/10', '2/3', '3/4', '3/10', '2/7', '1/2', '1/4', '1/2', '5/6']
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
