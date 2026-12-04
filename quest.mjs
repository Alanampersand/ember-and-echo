import { awardGem } from './gem-score.mjs'
import { BATCHES, GEMS_PER_TEN, GEMS_PER_TRAY, METHODS, checkAnswer, getExample, getRegrouping, trayCount } from './maths.mjs'
import { FEEDBACK_KEY, RATINGS, TOPICS, feedbackSummary, hasFeedback, readFeedback } from './feedback.mjs'
import { setupProgressReset, watchProgressReset } from './progress-reset.mjs'
import { PROGRESS_KEY, readProgress, unlockedStep } from './progress.mjs'
import { setupSideQuest } from './side-quest.mjs'
import { mountTrayHint, trayHintControls, trayHintHeading, trayMarkup } from './tray-hint.mjs'

const stage = document.querySelector('#stage')
const steps = [...document.querySelectorAll('[data-step]')]
const progressStatus = document.querySelector('#progress-status')
let progress = loadProgress()

function showProgressStorageError() {
  progressStatus.textContent = 'This browser can’t save your quest progress right now. You can keep playing on this page.'
}

function loadProgress() {
  try {
    return readProgress(localStorage.getItem(PROGRESS_KEY))
  } catch {
    showProgressStorageError()
    return readProgress(null)
  }
}

function saveProgress() {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress))
    progressStatus.textContent = ''
  } catch {
    showProgressStorageError()
  }
}

function renderStage(focusHeading = false) {
  const { currentStep, batches } = progress
  const batch = BATCHES[currentStep]
  const unlocked = unlockedStep(batches)
  steps.forEach((button, index) => {
    button.disabled = index > unlocked
    button.removeAttribute('aria-current')
  })
  steps[currentStep].setAttribute('aria-current', 'step')

  if (!batch) {
    stage.innerHTML = `<section class="panel finale">
      <span class="gem finale-gem" aria-hidden="true"></span>
      <p class="kicker">Quest complete</p>
      <h2 id="stage-title" tabindex="-1">A light through the fog</h2>
      <p>Cinder lifts the new lens from the forge. Tern fits it to the beacon, and a ribbon of light guides the boats home.</p>
      <div class="comparison finale-comparison">
        ${BATCHES.map(({ trays }) => `<div><h3>${trays} × ${GEMS_PER_TRAY}</h3>
          <p class="calculation">${trays * GEMS_PER_TRAY} gems</p></div>`).join('')}
      </div>
      <p>Which groups were easiest for you to count? What would you try first with a new batch?</p>
      <a class="primary" href="#feedback">Rate the topics or get help <span aria-hidden="true">↘</span></a>
    </section>`
  } else {
    const state = batches[currentStep]
    stage.innerHTML = `<div class="workbench">
      <figure class="panel grid-panel">
        <figcaption>
          <div id="grid-heading">
            <p class="kicker"><span aria-hidden="true">✦</span> Gem grid</p>
            <p class="grid-title">${batch.trays} trays · ${GEMS_PER_TRAY} gems each</p>
          </div>
          ${state.outcome ? '' : trayHintHeading(currentStep === 0)}
        </figcaption>
        <p id="grid-instruction" class="grid-instruction"></p>
        <div id="gem-grid" class="gem-grid" role="group" aria-label="Gem trays" aria-describedby="grid-instruction" tabindex="-1">
          ${Array.from({ length: batch.trays }, (_, index) => trayMarkup(index + 1)).join('')}
        </div>
        <p id="grid-legend" class="grid-legend"></p>
        <div id="gap-grid-actions" class="actions" hidden>
          <button class="secondary" id="gap-visual" type="button" aria-controls="gem-grid" aria-pressed="false">Show gems in chosen trays</button>
          <a class="text-button" id="go-to-subtotal" href="#gap-subtotal">Go to subtotal</a>
        </div>
        ${state.outcome ? '' : trayHintControls()}
        <div id="regrouping-grid" hidden tabindex="-1">
          <button type="button" class="secondary" id="fill-ten"></button>
          <p id="regrouping-status" role="status"></p>
          <div class="regrouping-groups">
            <div>
              <h3>Rows of 10</h3>
              <div id="tens-rows"></div>
            </div>
            <div>
              <h3>Gems still in trays</h3>
              <div id="remaining-trays"></div>
            </div>
          </div>
        </div>
      </figure>
      <section class="panel problem" aria-labelledby="stage-title">
        <p class="kicker"><span aria-hidden="true">◇</span> ${currentStep ? 'Next batch' : 'First batch'}</p>
        <h2 id="stage-title" tabindex="-1">${batch.title}</h2>
        <p class="story">${batch.story}</p>
        <div class="method-panel">
          <h3 id="method-title"></h3>
          <p id="method-facts" role="status"></p>
          <div id="subtotal-field" hidden>
            <label for="subtotal">Gems in your selected trays (optional)</label>
            <input id="subtotal" class="number-input" type="number" min="0" step="1" inputmode="numeric" autocomplete="off" aria-describedby="subtotal-status">
            <p id="subtotal-status" class="status" role="status"></p>
          </div>
          <form id="gap-form" novalidate hidden>
            <div class="actions">
              <div class="gap-equation">
                <label for="gap-subtotal"></label>
                <input id="gap-subtotal" class="number-input" type="number" min="0" step="1" inputmode="numeric" autocomplete="off" required aria-describedby="gap-subtotal-status">
              </div>
              <button class="secondary" type="submit">Check subtotal</button>
            </div>
            <p id="gap-subtotal-status" class="status" role="status"></p>
          </form>
          <a class="text-button" id="go-to-gap-grid" href="#gem-grid" hidden></a>
          <div id="group-actions" class="actions" hidden>
            <button type="button" id="add-group" class="secondary">Add group</button>
            <button type="button" id="undo-group" class="text-button">Undo last group</button>
          </div>
        </div>
        <div class="method-picker">
          <label for="method">Try another way</label>
          <select id="method">
            ${Object.entries(METHODS).map(([id, title]) => `<option value="${id}" ${state.method === id ? 'selected' : ''}>${title}</option>`).join('')}
          </select>
        </div>
        <a id="go-to-regrouping" href="#fill-ten" hidden>Go to the gem grid</a>
        <div id="hint" class="hint" aria-live="polite"></div>
        ${state.outcome ? `<div class="worked">
          <h3 id="worked-title" tabindex="-1">${state.outcome === 'correct' ? batch.success : 'Worked explanation'}</h3>
          <p>One way to count the gems</p>
          <p id="worked-example"></p>
          <p id="worked-total" class="calculation"></p>
          <button class="primary" id="next-step" type="button">${currentStep ? 'Finish the quest' : 'Try the next batch'} <span aria-hidden="true">→</span></button>
        </div>` : `<form id="answer-form" novalidate>
          <label for="answer">How many gems?</label>
          <div class="answer-actions">
            <input id="answer" class="number-input" type="number" min="0" step="1" inputmode="numeric" autocomplete="off" required aria-describedby="answer-status">
            <button class="primary" type="submit">Check answer <span aria-hidden="true">→</span></button>
          </div>
          <p class="status" id="answer-status" role="status"></p>
        </form>
        <div class="actions hint-actions">
          <button class="secondary" id="open-tray-hint" type="button" aria-controls="tray-hint-heading tray-hint-controls" aria-expanded="false">5 and 10 trays · Visual hint</button>
          <button class="secondary" id="next-hint" type="button" aria-controls="hint">Show a hint</button>
          <button class="text-button" id="show-worked" type="button">See worked explanation</button>
        </div>`}
      </section>
    </div>`
    wireBatch(batch, state)
  }
  if (focusHeading) document.querySelector('#stage-title').focus()
}

function regroupingRow(gems, size, number, isTenRow) {
  const slots = Array.from({ length: size }, (_, index) => {
    const tray = gems[index]
    const style = tray ? `gem${tray % 2 === 0 ? ' gem-lavender' : ''}` : 'empty-slot'
    const accessibility = isTenRow ? 'aria-hidden="true"' : `role="img" aria-label="${tray ? 'Gem' : 'Empty slot'}"`
    return `<span class="${style}" ${accessibility}></span>`
  }).join('')
  const label = isTenRow ? `Row ${number}, ${gems.length ? 'filled' : 'empty'}` : `Tray ${number}`
  return `<div class="regrouping-row" role="${isTenRow ? 'img' : 'group'}" aria-label="${label}">
    <span class="tray-number" aria-hidden="true">${number}</span>${slots}
  </div>`
}

function wireBatch(batch, state) {
  const { trays } = batch
  const { work } = state
  const known = work.known
  const build = work.steps
  const grid = document.querySelector('#gem-grid')
  const rows = [...grid.querySelectorAll('button')]
  const instruction = document.querySelector('#grid-instruction')
  const legend = document.querySelector('#grid-legend')
  const regroupingGrid = document.querySelector('#regrouping-grid')
  const goToRegrouping = document.querySelector('#go-to-regrouping')
  const fillTen = document.querySelector('#fill-ten')
  const regroupingStatus = document.querySelector('#regrouping-status')
  const tensRows = document.querySelector('#tens-rows')
  const remainingTrays = document.querySelector('#remaining-trays')
  const maxTens = Math.floor(trays * GEMS_PER_TRAY / GEMS_PER_TEN)
  const method = document.querySelector('#method')
  const methodTitle = document.querySelector('#method-title')
  const facts = document.querySelector('#method-facts')
  const subtotalField = document.querySelector('#subtotal-field')
  const subtotal = document.querySelector('#subtotal')
  const subtotalStatus = document.querySelector('#subtotal-status')
  const gapForm = document.querySelector('#gap-form')
  const gapInput = document.querySelector('#gap-subtotal')
  const gapStatus = document.querySelector('#gap-subtotal-status')
  const gapLabel = gapForm.querySelector('label')
  const gapGridActions = document.querySelector('#gap-grid-actions')
  const gapVisual = document.querySelector('#gap-visual')
  const goToGapGrid = document.querySelector('#go-to-gap-grid')
  const answerForm = document.querySelector('#answer-form')
  const groupActions = document.querySelector('#group-actions')
  const addGroup = document.querySelector('#add-group')
  const undoGroup = document.querySelector('#undo-group')
  const hint = document.querySelector('#hint')
  const nextHint = document.querySelector('#next-hint')
  let gapHelp = false

  function showSubtotalStatus() {
    if (!subtotal.validity.valid || (subtotal.value && known.subtotal === null)) {
      subtotalStatus.textContent = 'Enter a whole number of gems.'
    } else if (known.subtotal === null) {
      subtotalStatus.textContent = ''
    } else {
      subtotalStatus.textContent = known.subtotal === known.selected.length * GEMS_PER_TRAY
        ? 'That subtotal is right.'
        : 'Check the gems in the selected trays again.'
    }
  }

  function updateWork() {
    const isKnown = state.method === 'known'
    const isSteps = state.method === 'steps'
    const isGap = state.method === 'gap'
    const isTens = state.method === 'tens'
    const counted = build.groups.flat()
    const selected = isKnown ? known.selected.length : isSteps ? counted.length : work.gap
    const remaining = trays - selected
    const readingGap = isGap && !state.outcome
    const gapChecked = work.gapSubtotal !== null
    const groups = new Map()
    build.groups.forEach((group, index) => {
      for (const tray of group) groups.set(tray, index + 1)
    })

    methodTitle.textContent = METHODS[state.method]
    instruction.textContent = {
      known: 'Pick any trays you already know how to count.',
      steps: 'Pick trays for your next group, then add them.',
      gap: 'Pick the last tray of a smaller group you already know.',
      tens: 'Move gems from the trays into rows of 10.',
    }[state.method]
    grid.hidden = legend.hidden = isTens
    regroupingGrid.hidden = !isTens
    goToRegrouping.hidden = !isTens
    gapGridActions.hidden = !readingGap || !selected || gapChecked
    gapVisual.setAttribute('aria-pressed', String(gapHelp))
    grid.classList.toggle('gap-picking', readingGap && !gapChecked)
    grid.classList.toggle('gap-help', readingGap && gapHelp)
    legend.textContent = isSteps ? '✓ Ready to add · G1, G2… Counted groups'
      : !selected || !remaining ? ''
        : readingGap && !gapChecked ? '✓ Chosen trays' : '✓ Chosen trays · Dashed trays are left'

    rows.forEach((row, index) => {
      const tray = index + 1
      const group = isSteps ? groups.get(tray) : undefined
      const picked = isSteps ? build.pending.includes(tray)
        : isKnown ? known.selected.includes(tray) : tray <= work.gap
      row.disabled = Boolean(group) || (isGap && tray === trays)
      row.classList.toggle('picked', picked)
      row.classList.toggle('extra', selected > 0 && !picked && !group && (!readingGap || gapChecked))
      row.classList.toggle('counted', Boolean(group))
      row.setAttribute('aria-pressed', String(isGap ? tray === work.gap : picked || Boolean(group)))
      let label = `Tray ${tray}`
      if (isGap && tray > 1 && tray < trays) label = `Trays 1 to ${tray}`
      if (group) label += `, group ${group}, counted`
      row.setAttribute('aria-label', label)
      row.lastElementChild.textContent = group ? `G${group}` : picked ? '✓' : ''
    })

    if (isKnown) {
      facts.textContent = `${trayCount(selected)} selected · ${trayCount(remaining)} left to count`
    } else if (isSteps) {
      const groupCount = build.groups.length
      facts.textContent = groupCount
        ? `${groupCount} ${groupCount === 1 ? 'group' : 'groups'} built. ${trayCount(remaining)} left to group. Count the gems in each group and add the amounts.`
        : 'Build a group of trays you can count, then make another group.'
      addGroup.disabled = build.pending.length === 0
      addGroup.textContent = build.pending.length ? `Add ${trayCount(build.pending.length)}` : 'Add group'
      undoGroup.disabled = !build.groups.length
    } else if (isGap) {
      facts.textContent = !selected ? 'Choose a smaller group of trays to start.'
        : gapChecked ? `${selected} × ${GEMS_PER_TRAY} = ${work.gapSubtotal}. Now work out the gems in the ${trayCount(remaining)} left and add them.`
          : 'Work out the gems in your chosen trays.'
    } else {
      facts.textContent = 'Start at tray 1. Use the gems left in each tray before moving to the next.'
      updateRegrouping()
    }
    subtotalField.hidden = !isKnown || !selected || !remaining
    gapForm.hidden = !readingGap || !selected || gapChecked
    gapLabel.textContent = `${selected} × ${GEMS_PER_TRAY} =`
    goToGapGrid.hidden = !readingGap
    goToGapGrid.textContent = !selected ? 'Choose trays on the gem grid'
      : gapChecked ? 'See the remaining trays' : 'See the chosen trays'
    if (answerForm) answerForm.hidden = readingGap && !gapChecked
    groupActions.hidden = !isSteps
    if (isKnown && subtotal.value !== String(known.subtotal ?? '')) subtotal.value = known.subtotal ?? ''
    showSubtotalStatus()

    if (state.outcome) {
      const example = getExample(trays, state.method, work)
      document.querySelector('#worked-example').textContent = example.facts.join(' · ')
      document.querySelector('#worked-total').textContent = example.calculation
      return
    }

    const level = state.hints[state.method]
    if (level) {
      const clue = {
        known: 'Choose a group you can count. How many trays are outside it?',
        steps: 'Try a small group, such as two trays. Work out its gems before grouping more trays.',
        gap: `Try a group of ${trays - 1} trays. How many more trays make ${trays}?`,
        tens: 'The first tray has 8 gems. How many from tray 2 will fill the first row of 10?',
      }[state.method]
      const nextClue = {
        known: 'Multiply the trays you chose by the gems in each tray. Do the same for the trays outside your group, then add.',
        steps: 'Count each marked group separately. Include any ungrouped trays before adding the amounts.',
        gap: 'Multiply the trays you chose by the gems per tray. Once you check that subtotal, count the trays left and add their gems.',
        tens: 'Count the filled rows in tens. Then count the gems still in the trays one at a time.',
      }[state.method]
      hint.innerHTML = `<div class="hint-content">
        <p><a href="#${isTens ? 'regrouping-grid' : 'gem-grid'}">Look at the grid.</a> ${clue}</p>
        ${level === 2 ? `<p>${nextClue}</p>` : ''}
      </div>`
    } else {
      hint.innerHTML = ''
    }
    nextHint.disabled = level === 2
    nextHint.textContent = ['Show a hint', 'Show another hint', 'Both hints shown'][level]
  }

  function updateRegrouping() {
    const { tens } = work
    const { rows, remaining } = getRegrouping(trays, tens)
    const complete = tens === maxTens
    fillTen.textContent = complete ? 'All rows filled' : tens ? 'Fill the next row of 10' : 'Fill the first row of 10'
    fillTen.setAttribute('aria-disabled', String(complete))
    const summary = tens ? `${tens} ${tens === 1 ? 'row' : 'rows'} of 10 filled.` : 'No rows filled yet.'
    if (regroupingStatus.textContent !== summary) regroupingStatus.textContent = summary
    tensRows.innerHTML = rows.length
      ? rows.map((gems, index) =>
          regroupingRow(gems, GEMS_PER_TEN, index + 1, true)).join('')
      : regroupingRow([], GEMS_PER_TEN, 1, true)
    remainingTrays.innerHTML = remaining.map((gems, index) =>
      regroupingRow(gems, GEMS_PER_TRAY, index + 1, false)).join('')
  }

  function saveWork() {
    saveProgress()
    updateWork()
  }

  const guide = state.outcome ? null : mountTrayHint(stage, trays, batch === BATCHES[0], updateWork)

  method.addEventListener('change', () => {
    if (guide?.active) guide.close(false)
    state.method = method.value
    saveWork()
  })
  fillTen.addEventListener('click', () => {
    if (work.tens >= maxTens) return
    work.tens += 1
    saveWork()
  })
  grid.addEventListener('click', event => {
    const row = event.target.closest('[data-tray]')
    if (!row || row.disabled || guide?.active) return
    const tray = Number(row.dataset.tray)
    if (state.method === 'gap') {
      work.gap = tray === work.gap ? 0 : tray
      work.gapSubtotal = null
      gapInput.value = ''
      clearGapStatus()
    } else {
      const selection = state.method === 'known' ? known.selected : build.pending
      const index = selection.indexOf(tray)
      if (index === -1) selection.push(tray)
      else selection.splice(index, 1)
      if (state.method === 'known') known.subtotal = null
    }
    saveWork()
  })
  subtotal.addEventListener('input', () => {
    const value = subtotal.valueAsNumber
    known.subtotal = subtotal.validity.valid && Number.isSafeInteger(value) ? value : null
    showSubtotalStatus()
    saveProgress()
  })
  gapVisual.addEventListener('click', () => {
    gapHelp = !gapHelp
    updateWork()
  })
  function clearGapStatus() {
    gapStatus.textContent = ''
    gapInput.removeAttribute('aria-invalid')
  }
  gapInput.addEventListener('input', clearGapStatus)
  gapForm.addEventListener('submit', event => {
    event.preventDefault()
    if (gapForm.hidden) return
    const result = checkAnswer(work.gap, gapInput.valueAsNumber)
    if (result === 'correct') {
      work.gapSubtotal = gapInput.valueAsNumber
      gapHelp = false
      saveWork()
      goToGapGrid.focus()
      return
    }
    gapStatus.textContent = result === 'invalid' ? 'Enter a whole number of gems.'
      : 'Try again. You can show the gems in your chosen trays for help.'
    gapInput.setAttribute('aria-invalid', 'true')
    gapInput.focus()
  })
  addGroup.addEventListener('click', () => {
    build.groups.push(build.pending)
    build.pending = []
    saveWork()
    const nextControl = rows.find(row => !row.disabled) ?? undoGroup
    nextControl.focus()
  })
  undoGroup.addEventListener('click', () => {
    const group = build.groups.pop()
    saveWork()
    rows[group[0] - 1].focus()
  })
  updateWork()

  if (state.outcome) {
    document.querySelector('#next-step').addEventListener('click', () => goTo(progress.currentStep + 1))
    return
  }

  function showWorked(outcome) {
    state.outcome = outcome
    saveProgress()
    renderStage()
    document.querySelector('#worked-title').focus()
  }

  nextHint.addEventListener('click', () => {
    state.hints[state.method] += 1
    saveWork()
    if (nextHint.disabled) document.querySelector('#show-worked').focus()
  })
  document.querySelector('#show-worked').addEventListener('click', () => showWorked('worked'))
  const answer = document.querySelector('#answer')
  const answerStatus = document.querySelector('#answer-status')
  answer.addEventListener('input', () => { answerStatus.textContent = '' })
  answerForm.addEventListener('submit', event => {
    event.preventDefault()
    if (answerForm.hidden) return
    const result = checkAnswer(trays, answer.valueAsNumber)
    if (result === 'correct') {
      awardGem(batch.id)
      showWorked('correct')
      return
    }
    answerStatus.textContent = result === 'invalid'
      ? 'Enter a whole number of gems.'
      : 'Have another go. You can use the grid or ask for a hint.'
    answer.focus()
  })
}

function goTo(step) {
  progress.currentStep = step
  saveProgress()
  renderStage(true)
}

steps.forEach((button, index) => button.addEventListener('click', () => goTo(index)))
renderStage()
setupSideQuest(awardGem)

setupProgressReset(document.querySelector('#replay-forge'), {
  title: 'Replay the Gem Forge?',
  description: 'Start again at the first batch. This clears your quest steps, tray work and hints. Your Gems, practice progress and saved feedback stay.',
}, () => {
  progress = readProgress(null)
  try {
    localStorage.removeItem(PROGRESS_KEY)
    progressStatus.textContent = 'The Gem Forge is ready to replay.'
  } catch {
    progressStatus.textContent = 'You can replay the Gem Forge here, but this browser couldn’t clear its saved progress.'
  }
  renderStage(true)
})
watchProgressReset(PROGRESS_KEY, () => {
  progressStatus.textContent = ''
  progress = loadProgress()
  renderStage()
})

const topics = document.querySelector('#topics')
const storageStatus = document.querySelector('#storage-status')
const report = document.querySelector('#report')
const reviewed = document.querySelector('#reviewed')
const copy = document.querySelector('#copy-report')
const copyStatus = document.querySelector('#copy-status')
const clear = document.querySelector('#clear-feedback')
const clearDialog = document.querySelector('#clear-dialog')

function loadFeedback() {
  try {
    return readFeedback(localStorage.getItem(FEEDBACK_KEY))
  } catch {
    storageStatus.textContent = 'This browser can only keep your feedback while this page is open.'
    return readFeedback(null)
  }
}

let feedback = loadFeedback()
topics.innerHTML = TOPICS.map(topic => `<section class="topic" id="${topic.id}" aria-labelledby="${topic.id}-title">
  <h3 id="${topic.id}-title">${topic.label}</h3>
  <fieldset class="ratings">
    <legend class="sr-only">How did ${topic.label.toLowerCase()} feel?</legend>
    ${RATINGS.map(rating => `<label>
      <input type="radio" name="${topic.id}" value="${rating}">
      <span>${rating}</span>
    </label>`).join('')}
  </fieldset>
  <button class="text-button help-button" type="button" aria-expanded="false" aria-controls="${topic.id}-help">Help with this topic</button>
  <div class="topic-help" id="${topic.id}-help" hidden>
    <p>${topic.hint}</p>
    <details><summary>See an example</summary><p>${topic.example}</p></details>
  </div>
</section>`).join('')

function updateFeedback() {
  topics.querySelectorAll('input').forEach(input => {
    input.checked = feedback[input.name].rating === input.value
  })
  const hasEntries = hasFeedback(feedback)
  report.textContent = hasEntries ? feedbackSummary(feedback) : 'No ratings or help requests yet.'
  reviewed.checked = false
  reviewed.disabled = !hasEntries
  copy.disabled = true
  copyStatus.textContent = ''
}

function saveFeedback() {
  try {
    localStorage.setItem(FEEDBACK_KEY, JSON.stringify(feedback))
    storageStatus.textContent = ''
  } catch {
    storageStatus.textContent = 'This browser can only keep your feedback while this page is open.'
  }
  updateFeedback()
}

topics.addEventListener('change', event => {
  const { name, value } = event.target
  feedback[name].rating = value
  saveFeedback()
})

for (const button of topics.querySelectorAll('.help-button')) {
  const help = document.getElementById(button.getAttribute('aria-controls'))
  button.addEventListener('click', () => {
    const opening = help.hidden
    help.hidden = !opening
    button.setAttribute('aria-expanded', String(opening))
    const topic = button.closest('.topic').id
    if (opening && !feedback[topic].help) {
      feedback[topic].help = true
      saveFeedback()
    }
  })
}

reviewed.addEventListener('change', () => {
  copy.disabled = !reviewed.checked
  copyStatus.textContent = ''
})
copy.addEventListener('click', async () => {
  const summary = report.textContent
  try {
    await navigator.clipboard.writeText(summary)
    if (reviewed.checked && report.textContent === summary) copyStatus.textContent = 'Summary copied.'
  } catch {
    if (!reviewed.checked || report.textContent !== summary) return
    report.focus()
    const range = document.createRange()
    range.selectNodeContents(report)
    const selection = window.getSelection()
    selection.removeAllRanges()
    selection.addRange(range)
    copyStatus.textContent = 'The summary is selected. Use your device’s Copy command.'
  }
})
clear.addEventListener('click', () => {
  clearDialog.returnValue = ''
  clearDialog.showModal()
})
clearDialog.addEventListener('close', () => {
  if (clearDialog.returnValue !== 'clear') return
  feedback = readFeedback(null)
  try {
    localStorage.removeItem(FEEDBACK_KEY)
    storageStatus.textContent = 'Saved feedback cleared.'
  } catch {
    storageStatus.textContent = 'Feedback on this page was cleared. Use your browser’s site settings to clear any saved feedback.'
  }
  for (const button of topics.querySelectorAll('.help-button')) {
    button.setAttribute('aria-expanded', 'false')
    const help = document.getElementById(button.getAttribute('aria-controls'))
    help.hidden = true
    help.querySelector('details').open = false
  }
  updateFeedback()
})
window.addEventListener('storage', event => {
  if (event.key !== null && event.key !== FEEDBACK_KEY) return
  feedback = loadFeedback()
  updateFeedback()
})
updateFeedback()
