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
agent-browser screenshot '#lesson' /tmp/fraction-island-lesson-desktop.png
agent-browser set viewport 390 844
agent-browser scrollintoview '.dragon-teacher'
agent-browser screenshot '#lesson' /tmp/fraction-island-lesson-mobile.png
agent-browser set viewport 1440 900 2
agent-browser scrollintoview '#fraction-question-title'
agent-browser eval --stdin <<'JS'
const lesson = document.querySelector('#lesson')
const voyage = document.querySelector('#voyage')
const formatHelp = document.querySelector('#fraction-format-help')
const staticAreaModels = document.querySelectorAll('.lesson-area-model .area-model')
const dragonLesson = document.querySelector('.dragon-teacher-note')
const lessonDetails = Array.from(lesson.querySelectorAll('.lesson-detail'))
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
  || !dragonLesson.textContent.includes('I found a map')
  || !dragonLesson.textContent.includes('2 of the 3 slices for 2/3 in each shaded quarter')
  || document.querySelector('.lesson-example')
  || lesson.textContent.toLowerCase().includes('one eighth of a minute')
  || lessonDetails.length !== 3
  || lessonDetails.some(detail => detail.open)
  || !lessonDetails[0].textContent.includes('4 × 3 = 12')
  || !lessonDetails[0].textContent.includes('3 × 2 = 6')
  || !lessonDetails[1].textContent.includes('3/10 × 5/9')
  || !lessonDetails[1].textContent.includes('pair a top number with a bottom number in the other fraction')
  || !lessonDetails[1].textContent.includes('divide 3 and 9 by 3')
  || !lessonDetails[1].textContent.includes('divide 5 and 10 by 5')
  || !lessonDetails[1].textContent.includes('You don\'t need both cross-pairs to share a factor')
  || !lessonDetails[1].textContent.includes('2 and 8 share a factor of 2')
  || !lessonDetails[1].textContent.includes('Dividing the top and bottom by 2 also gives 5/12')
  || !lessonDetails[1].textContent.includes('already in simplest form')
  || !lessonDetails[2].querySelector('#second-area-model-legend')
  || !document.querySelector('#second-area-model-legend').textContent.includes('2 of the 6 equal parts')
  || !document.querySelector('#area-model-legend').textContent.includes('4 × 3 = 12')
  || !document.querySelector('#area-model-legend').textContent.includes('3 × 2 = 6')
  || !lessonDetails[1].textContent.includes('divide the top and bottom by 6')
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
agent-browser eval --stdin <<'JS'
for (const detail of document.querySelectorAll('#lesson .lesson-detail')) detail.open = true
JS
agent-browser a11y --selector '#lesson'
agent-browser eval --stdin <<'JS'
for (const detail of document.querySelectorAll('#lesson .lesson-detail')) detail.open = false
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

agent-browser fill '#fraction-answer' '6/5'
agent-browser press Enter
agent-browser wait --text 'Question 4 of 24'
agent-browser fill '#fraction-answer' '5/4'
agent-browser press Enter
agent-browser wait --text 'Question 5 of 24'
agent-browser eval "if (document.querySelector('#fraction-area-hint').hidden) throw Error('A manageable proper-fraction product should offer the optional area-model hint')"
agent-browser focus '#fraction-area-hint summary'
agent-browser press Enter
agent-browser focus '#fraction-area-start-columns'
agent-browser press Enter
agent-browser tap '.area-choice-column[data-index="0"]'
agent-browser tap '.area-choice-column[data-index="1"]'
agent-browser tap '.area-choice-column[data-index="2"]'
agent-browser click '#fraction-area-check-start'
agent-browser eval --stdin <<'JS'
const questionFiveBaseGrid = document.querySelector('.area-hint-grid')
const questionFiveBaseCells = Array.from(questionFiveBaseGrid.querySelectorAll('td')).map(cell => cell.className).join('|')
if (!document.querySelector('#fraction-area-step').textContent.includes('Take a share of it')
  || !document.querySelector('#fraction-area-instruction').textContent.includes('one half')
  || questionFiveBaseGrid.querySelectorAll('td.is-base').length !== 6
  || questionFiveBaseGrid.querySelectorAll('td.is-take').length
  || questionFiveBaseGrid.querySelectorAll('td.is-overlap').length
  || questionFiveBaseCells !== 'is-base|is-base|is-base|||is-base|is-base|is-base||') {
  throw Error('The hint should shade three fifths before choosing one half within it')
}
JS
agent-browser focus '.area-choice-row[data-index="0"]'
agent-browser press Space
agent-browser set viewport 1440 900 2
agent-browser scrollintoview '#fraction-area-hint'
agent-browser screenshot '#fraction-area-hint' /tmp/fraction-island-area-columns-first-desktop.png
agent-browser set viewport 390 844
agent-browser scrollintoview '#fraction-area-hint'
agent-browser screenshot '#fraction-area-hint' /tmp/fraction-island-area-columns-first-mobile.png
agent-browser set viewport 1440 900 2
agent-browser scrollintoview '#fraction-area-hint'
agent-browser click '#fraction-area-check-take'
agent-browser click '#fraction-area-reveal'
agent-browser eval --stdin <<'JS'
const questionFiveRevealed = document.querySelector('#fraction-area-model')
if (questionFiveRevealed.querySelectorAll('.area-hint-grid td.is-overlap').length !== 3
  || questionFiveRevealed.querySelectorAll('.area-hint-grid td.is-base').length !== 3
  || questionFiveRevealed.querySelectorAll('.area-hint-grid td.is-take').length) {
  throw Error('One half of three fifths should reveal three chosen cells and three remaining cells in the starting share')
}
JS
agent-browser a11y --selector '#fraction-area-hint'
agent-browser scrollintoview '#fraction-answer-form'
agent-browser fill '#fraction-overlap-count' '3'
agent-browser click '#fraction-area-model button[type="submit"]'
agent-browser eval --stdin <<'JS'
if (!document.querySelector('#fraction-area-status').textContent.includes('3/10')
  || !document.querySelector('#fraction-area-status').textContent.includes('already in simplest form')
  || document.querySelector('#fraction-simplified-answer')) {
  throw Error('A product that is already simplest should explain its counts without asking for needless simplification')
}
JS
agent-browser focus '#fraction-area-hint summary'
agent-browser press Enter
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
agent-browser eval "if (document.querySelector('.area-choice-row[data-index=\"0\"]').getAttribute('aria-pressed') !== 'true') throw Error('Keyboard selection should mark the starting-share row as pressed')"
agent-browser click '#fraction-area-check-start'
agent-browser eval "if (!document.querySelector('#fraction-area-status').textContent.includes('Choose 3 of 5 rows')) throw Error('The model should ask for the required starting-share rows')"
agent-browser focus '.area-choice-row[data-index="1"]'
agent-browser press Space
agent-browser tap '.area-choice-row[data-index="2"]'
agent-browser click '#fraction-area-check-start'
agent-browser eval --stdin <<'JS'
const startingShareGrid = document.querySelector('.area-hint-grid')
if (!document.querySelector('#fraction-area-step').textContent.includes('Take a share of it')
  || startingShareGrid.querySelectorAll('tbody tr').length !== 5
  || startingShareGrid.querySelector('tbody tr').cells.length !== 3
  || startingShareGrid.querySelectorAll('td.is-base').length !== 9
  || startingShareGrid.querySelectorAll('td.is-take').length
  || startingShareGrid.querySelectorAll('td.is-overlap').length) {
  throw Error('The rows-first 3/5 starting share should be highlighted before taking 2/3 of it')
}
JS
agent-browser focus '.area-choice-column[data-index="0"]'
agent-browser press Space
agent-browser eval "if (document.querySelector('.area-choice-column[data-index=\"0\"]').getAttribute('aria-pressed') !== 'true') throw Error('Keyboard selection should mark the next-share column as pressed')"
agent-browser click '#fraction-area-check-take'
agent-browser eval "if (!document.querySelector('#fraction-area-status').textContent.includes('Choose 2 of 3 columns')) throw Error('The model should ask for two columns within the starting share')"
agent-browser focus '.area-choice-column[data-index="1"]'
agent-browser press Space
agent-browser eval --stdin <<'JS'
const selectedShareGrid = document.querySelector('.area-hint-grid')
const selectedShareCells = Array.from(selectedShareGrid.querySelectorAll('td')).map(cell => cell.className).join('|')
if (!document.querySelector('#fraction-area-step').textContent.includes('Take a share of it')
  || selectedShareGrid.querySelectorAll('td.is-take').length !== 6
  || selectedShareGrid.querySelectorAll('td.is-base').length !== 3
  || selectedShareGrid.querySelectorAll('td.is-overlap').length
  || selectedShareCells !== 'is-take|is-take|is-base|is-take|is-take|is-base|is-take|is-take|is-base||||||'
  || selectedShareGrid.querySelector('#fraction-overlap-count')
  || selectedShareGrid.textContent.includes('6/15')
  || selectedShareGrid.textContent.includes('2/5')) {
  throw Error('The columns-first fraction should be selected only inside the rows-first 3/5 starting share')
}
JS
agent-browser set viewport 1440 900 2
agent-browser scrollintoview '#fraction-area-hint'
agent-browser screenshot '#fraction-area-hint' /tmp/fraction-island-area-rows-first-desktop.png
agent-browser set viewport 390 844
agent-browser scrollintoview '#fraction-area-hint'
agent-browser screenshot '#fraction-area-hint' /tmp/fraction-island-area-rows-first-mobile.png
agent-browser set viewport 1440 900 2
agent-browser scrollintoview '#fraction-area-hint'
agent-browser a11y --selector '#fraction-area-hint'
agent-browser click '#fraction-area-check-take'
agent-browser eval --stdin <<'JS'
const beforeRevealAreaModel = document.querySelector('#fraction-area-model')
if (beforeRevealAreaModel.querySelectorAll('.area-hint-grid td.is-overlap').length
  || beforeRevealAreaModel.querySelectorAll('.area-hint-grid td.is-take').length !== 6
  || beforeRevealAreaModel.querySelectorAll('.area-hint-grid td.is-base').length !== 3
  || beforeRevealAreaModel.querySelector('#fraction-overlap-count')
  || !document.querySelector('#fraction-area-step').textContent.includes('Show where both choices meet')
  || beforeRevealAreaModel.textContent.includes('6/15')
  || !document.querySelector('#fraction-area-reveal')) {
  throw Error('The selected share should remain visible without showing the crosshatched result until reveal')
}
JS
agent-browser set viewport 1440 900 2
agent-browser scrollintoview '#fraction-area-hint'
agent-browser click '#fraction-area-reveal'
agent-browser eval --stdin <<'JS'
const revealedAreaModel = document.querySelector('#fraction-area-model')
if (revealedAreaModel.querySelectorAll('.area-hint-grid td.is-overlap').length !== 6
  || revealedAreaModel.querySelectorAll('.area-hint-grid td.is-base').length !== 3
  || revealedAreaModel.querySelectorAll('.area-hint-grid td.is-take').length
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
if (!countedAreaModel.textContent.includes('6/15')
  || countedAreaModel.textContent.includes('2/5')
  || !countedAreaModel.textContent.includes('3 × 2 = 6')
  || !countedAreaModel.textContent.includes('5 × 3 = 15')
  || !countedAreaModel.textContent.includes('Divide the top and bottom by 3')) {
  throw Error('The hint should explain the chosen-part product, total-part product, and reduction before accepting the simpler answer')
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
