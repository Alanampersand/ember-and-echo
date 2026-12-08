#!/usr/bin/env bash
set -euo pipefail

base_url=${1:-http://localhost:8000}
export AGENT_BROWSER_SESSION="pre-answer-$$"
close_browser() { agent-browser close >/dev/null 2>&1 || true; }
trap close_browser EXIT

agent-browser open "$base_url/multiplication-division.html"
agent-browser eval --stdin <<'JS'
const get = selector => document.querySelector(selector)
const assert = (condition, message) => { if (!condition) throw new Error(message) }
const changeMethod = value => {
  get('#method').value = value
  get('#method').dispatchEvent(new Event('change'))
}
const submit = (input, value) => {
  get(input).value = value
  get(input).form.requestSubmit()
}
const gemCount = selector => [...document.querySelectorAll(selector)]
  .filter(gem => getComputedStyle(gem).visibility === 'visible').length

for (const [trays, total, tens] of [[7, 56, 5], [9, 72, 7]]) {
  for (const method of ['known', 'steps', 'gap', 'tens']) {
    changeMethod(method)
    assert(get('#hint').innerText.trim() === '', `${method}: hint visible by default`)
    assert(!get('#stage').innerText.includes(String(total)), `${method}: starting total visible`)
    if (method === 'known' || method === 'steps') {
      for (let tray = 1; tray <= trays; tray += 1) get(`[data-tray="${tray}"]`).click()
      if (method === 'steps') get('#add-group').click()
      else assert(get('#subtotal-field').hidden, 'Known subtotal duplicates the final question')
      assert(!get('#method-facts').innerText.includes(String(total)), `${method}: completed trays give the total`)
    } else if (method === 'gap') {
      get('[data-tray="5"]').click()
      assert(get('#gap-form label').innerText === '5 × 8 =', 'Gap field shows the subtotal')
      assert(get('#gap-subtotal').value === '', 'Gap field is prefilled')
      assert(get('#answer-form').hidden && gemCount('#gem-grid .gem') === 0, 'Gap reveals the remaining gems too early')
      get('#gap-visual').click()
      assert(gemCount('#gem-grid .gem') === 40, 'Gap visual help should show just the chosen gems')
      submit('#gap-subtotal', 39)
      assert(get('#answer-form').hidden && !get('#gap-subtotal-status').innerText.includes('40'), 'Wrong subtotal gives away progress')
      assert(document.activeElement === get('#gap-subtotal'), 'A wrong subtotal should focus the same input')
      submit('#gap-subtotal', 40)
      assert(!get('#answer-form').hidden && gemCount('#gem-grid .extra .gem') === total - 40, 'Checked subtotal should show the remaining gems')
      assert(document.activeElement === get('#answer') && get('#answer').value === '', 'A checked subtotal should focus the blank batch answer')
      get('[data-tray="6"]').click()
      assert(get('#gap-subtotal').value === '' && get('#answer-form').hidden, 'Changing trays should require a new subtotal')
    } else {
      for (let row = 0; row <= tens; row += 1) {
        const status = get('#regrouping-status').innerText
        assert(!/gems|ones/.test(status), 'Regrouping status gives a remaining count')
        assert(!get('#remaining-trays [role="group"]').getAttribute('aria-label').includes('gems'), 'Regrouping tray names give a numeric count')
        assert(document.querySelectorAll('#tens-rows .gem').length === row * 10, 'Regrouping should keep the filled rows visible')
        get('#fill-ten').click()
      }
      submit('#answer', total - 1)
      assert(!get('#answer-status').innerText.includes(String(total)), 'Wrong answer gives the total')
    }
    get('#next-hint').click()
    get('#next-hint').click()
    assert(!/\s=\s|\d+ ones/.test(get('#hint').innerText), `${method}: hint shows a computed result`)
  }

  get('#open-tray-hint').click()
  for (const start of [5, 10]) {
    get(`[data-start="${start}"]`).click()
    for (const tray of document.querySelectorAll('#gem-grid [data-tray]:not(:disabled):not([hidden])')) {
      tray.click()
    }
    assert(!get('#grid-instruction').innerText.includes(String(total)), 'Visual guide gives the unchecked total')
    const moved = Math.abs(trays - start) * 8
    submit('#tray-subtotal', moved - 1)
    assert(!get('#tray-subtotal-status').innerText.includes(String(moved)), 'Visual guide gives the subtotal after a wrong attempt')
    submit('#tray-subtotal', moved)
    assert(get('#tray-equation').hidden, 'Correct visual-guide subtotal auto-opens the equation')
    get('#show-tray-equation').click()
    assert(get('#tray-equation').innerText.endsWith(String(total)), 'Explicit worked equation should include the total')
  }
  get('#close-tray-hint').click()
  if (trays === 7) {
    const score = get('[data-gem-total]').textContent
    submit('#answer', total - 1)
    assert(document.activeElement === get('#answer') && get('#answer').getAttribute('aria-invalid') === 'true',
      'A wrong batch total should leave focus on the answer')
    assert(get('[data-gem-total]').textContent === score, 'A wrong batch total earned a Gem')
    submit('#answer', total)
    assert(document.activeElement === get('#worked-title'), 'A correct batch total should focus the result')
    assert(parseInt(get('[data-gem-total]').textContent, 10) === parseInt(score, 10) + 1, 'A correct batch total should earn one Gem')
  } else {
    get('#show-worked').click()
  }
  assert(get('#worked-total').innerText.endsWith(String(total)), 'Worked explanation should show the total')
  get('#next-step').click()
  assert(document.activeElement.id === (trays === 7 ? 'answer' : 'stage-title'), 'Continuing should focus the next answer or the finale')
}

get('#open-side-quest').click()
assert(get('#side-practice').hidden && get('[data-tray-facts]').hidden, 'Side quest opens with its worked answer visible')
get('[data-tray-next]').click()
assert(get('[data-tray-facts]').hidden, 'Doubling reveals the side quest worked equations early')
get('[data-tray-next]').click()
assert(!get('#side-practice').hidden && !get('[data-tray-facts]').hidden, 'Explicit reveal should show the worked model and different practice facts')
const five = get('[name="five"]')
const ten = get('[name="ten"]')
assert(five.value === '' && ten.labels[0].hidden, 'Side quest should start with a blank five-tray question only')
submit('[name="five"]', 29)
assert(ten.labels[0].hidden && five.getAttribute('aria-invalid') === 'true' && !/30|60/.test(get('#side-practice').innerText),
  'Wrong five-tray answer reveals the next equation or gives away an answer')
submit('[name="five"]', 30)
assert(five.readOnly && !ten.labels[0].hidden && ten.value === '' && document.activeElement === ten,
  'A checked five-tray answer should open the blank ten-tray question')
submit('[name="ten"]', 59)
assert(ten.getAttribute('aria-invalid') === 'true' && !get('#practice-result').innerText && !get('#ten-result').innerText.includes('60'),
  'Wrong ten-tray answer reveals the total or completes the side quest')
submit('[name="ten"]', 60)
assert(ten.readOnly && get('#practice-result').innerText.startsWith('Side quest complete!')
  && document.activeElement === get('#practice-result'), 'Correct ten-tray answer should finish practice and focus the result')
get('#side-quest').close()
get('#open-side-quest').click()
get('[data-tray-next]').click()
get('[data-tray-next]').click()
assert(five.value === '' && !five.readOnly && ten.labels[0].hidden, 'Reopening the side quest should reset the answer steps')
get('#side-quest').close()
'Both Forge batches, all methods and the side quest passed'
JS

for page in multiplication-division number-bonds; do
  agent-browser open "$base_url/$page.html"
  agent-browser eval --stdin <<'JS'
const numberBonds = document.querySelector('#practice').dataset.topic === 'number-bonds'
const get = selector => document.querySelector(selector)
const assert = (condition, message) => { if (!condition) throw new Error(message) }
const score = () => parseInt(get('[data-gem-total]').textContent, 10)
import(numberBonds ? './number-bonds-questions.mjs' : './practice-questions.mjs').then(module => {
  const bank = numberBonds ? module.NUMBER_BONDS_QUESTIONS : module.PRACTICE_QUESTIONS
  let checked = 0
  for (const [level, questions] of Object.entries(bank)) {
    get('#practice-level').value = level
    get('#practice-level').dispatchEvent(new Event('change'))
    for (const { id, prompt, hint, unit, answer } of questions) {
      const input = get('#practice-answer')
      const review = get('#practice-review')
      const hintPanel = get('#practice-hint')
      const next = get('#practice-next')
      const before = score()
      const nextPosition = () => `${next.offsetLeft},${next.offsetTop}`
      const initialPosition = nextPosition()
      assert(get('#practice-question').innerText === prompt && input.labels[0].innerText === unit, `${id}: prompt or label mismatch`)
      assert(!review.open && !hintPanel.open && input.value === '', `${id}: support or answer appears by default`)
      assert(!get('#practice-stage').innerText.includes(hint), `${id}: closed hint text is visible`)
      get('#practice-hint summary').click()
      assert(hintPanel.open && hintPanel.querySelector('p').innerText === hint, `${id}: optional hint is missing`)
      input.value = answer + 1
      input.form.requestSubmit()
      assert(input.getAttribute('aria-invalid') === 'true' && document.activeElement === input && !review.open,
        `${id}: wrong attempt moved focus or exposed the solution`)
      assert(score() === before, `${id}: wrong attempt changed the Gem score`)
      assert(nextPosition() === initialPosition, `${id}: wrong feedback moves Next question`)
      get('#practice-review summary').click()
      assert(review.open, `${id}: explicit solution should open`)
      get('#practice-retry').click()
      assert(!review.open && input.value === '' && document.activeElement === input, `${id}: retry leaves a solution open`)
      input.value = answer
      input.dispatchEvent(new Event('input'))
      assert(get('#practice-answer') === input && score() === before, `${id}: typing alone advanced or earned a Gem`)
      input.form.requestSubmit()
      const expectedFeedback = id === questions.at(-1).id ? 'Correct!' : 'Previous answer was correct.'
      assert(get('#practice-answer-status').innerText === expectedFeedback, `${id}: feedback is missing`)
      assert(score() === before + 1, `${id}: first correct answer should earn one Gem`)
      if (id === questions.at(-1).id) {
        assert(input.readOnly && input.valueAsNumber === answer && document.activeElement === next,
          `${id}: finishing the level should show the result and focus Next question`)
        assert(!review.open && review.querySelector('summary').innerText === 'Explore another way',
          `${id}: worked methods should stay optional after checking`)
        get('#practice-retry').click()
        input.value = answer
        input.form.requestSubmit()
        assert(score() === before + 1, `${id}: retry earned a duplicate Gem`)
      } else {
        const nextInput = get('#practice-answer')
        assert(nextInput !== input && document.activeElement === nextInput && !nextInput.readOnly && nextInput.value === '',
          `${id}: checking should advance to a blank answer and focus it`)
      }
      checked += 1
    }
  }
  return `${checked} ${numberBonds ? 'Number Bonds' : 'Multiplication & Division'} cards passed`
})
JS
  expected_score=$(agent-browser get text '[data-gem-total]')
  agent-browser reload
  [[ $(agent-browser get text '[data-gem-total]') == "$expected_score" ]]
  agent-browser eval --stdin <<'JS'
const get = selector => document.querySelector(selector)
const assert = (condition, message) => { if (!condition) throw new Error(message) }
const numberBonds = get('#practice').dataset.topic === 'number-bonds'
import(numberBonds ? './number-bonds-questions.mjs' : './practice-questions.mjs').then(module => {
  const { sixth } = numberBonds ? module.NUMBER_BONDS_QUESTIONS : module.PRACTICE_QUESTIONS
  assert(get('#practice-level').value === 'sixth', 'Selected level did not survive reload')
  for (const question of [sixth.at(-1), sixth[0]]) {
    assert(get('#practice-question').innerText === question.prompt, `${question.id}: did not resume by ID`)
    assert(get('#practice-answer').readOnly && get('#practice-answer').valueAsNumber === question.answer,
      `${question.id}: solved answer did not survive reload`)
    get('#practice-next').click()
  }
  return 'New and existing solved questions resumed after reload'
})
JS
done

close_browser
for viewport in '1440 900' '320 800'; do
  read -r width height <<< "$viewport"
  export AGENT_BROWSER_SESSION="pre-answer-$$-$width"
  agent-browser set viewport "$width" "$height"
  for topic in number-bonds multiplication-division; do
    agent-browser open "$base_url/"
    topic_link="a[href=\"$topic.html#practice\"]"
    agent-browser scrollintoview "$topic_link"
    agent-browser click "$topic_link"
    agent-browser eval --stdin <<'JS'
(() => {
  const get = selector => document.querySelector(selector)
  const all = selector => [...document.querySelectorAll(selector)]
  const assert = (condition, message) => { if (!condition) throw new Error(message) }
  const sameRow = gems => new Set(gems.map(gem => Math.round(gem.getBoundingClientRect().top))).size === 1
  const checkRows = (selector, count) => {
    const rows = all(selector)
    assert(rows.length > 0, `No rows rendered in ${selector}`)
    for (const row of rows) {
      const gems = [...row.querySelectorAll('.gem')]
      assert(gems.length === count && sameRow(gems) && gems.every(gem => gem.offsetWidth > 0),
        `Expected a horizontal row of ${count} gems in ${selector}`)
    }
  }
  const topic = get('#practice').dataset.topic
  assert(!get('.topic-lesson').open && !get('#practice-review').open, 'Lessons and worked solutions should open on request')
  get('[data-open-lesson]').click()
  if (topic === 'number-bonds') {
    const cells = all('.lesson-ten-frame > span')
    assert(cells.length === 10 && sameRow(cells.slice(0, 5)) && sameRow(cells.slice(5)) && !sameRow(cells),
      'Number Bonds lesson should show a two-by-five ten-frame')
  } else {
    checkRows('.lesson-array > div', 4)
  }
  get('.topic-lesson').close()
  assert(get('#practice-answer').value === '' && !get('#practice-review').open, 'Optional lesson should leave the current answer blank')

  if (topic === 'multiplication-division') {
    const level = get('#practice-level')
    level.value = 'idea'
    level.dispatchEvent(new Event('change'))
    get('#practice-review summary').click()
    const first = get('.practice-row')
    const rowCount = all('.practice-row').length
    const columns = first.querySelectorAll('.gem').length
    checkRows('.practice-row', columns)
    first.click()
    get('.practice-array > button').click()
    assert(all('.practice-row').length === columns, 'Turning the review array should swap rows and columns')
    checkRows('.practice-row', rowCount)
    checkRows('#gem-grid .tray:not([hidden])', 8)

    const method = get('#method')
    method.value = 'tens'
    method.dispatchEvent(new Event('change'))
    get('#fill-ten').click()
    checkRows('#tens-rows .regrouping-row', 10)
    assert(get('#remaining-trays').getBoundingClientRect().top >= get('#tens-rows').getBoundingClientRect().bottom
      || get('#remaining-trays').getBoundingClientRect().left >= get('#tens-rows').getBoundingClientRect().right,
    'Gem Forge tens and remaining trays should be visually separate')
    get('#open-side-quest').click()
    get('[data-tray-next]').click()
    checkRows('.tray-model-group:not([hidden]) .tray', 8)
    assert(get('[data-tray-facts]').hidden, 'Adding five trays should leave the worked equations hidden')
    get('[data-tray-next]').click()
    assert(get('[name="ten"]').labels[0].hidden && get('#side-quest').scrollWidth === get('#side-quest').clientWidth,
      'Side quest should fit horizontally and start at the five-tray question')
    get('#side-quest').close()
  }
  return `${topic} sibling layouts passed at ${innerWidth}px`
})()
JS
  done
  for module in jump-to-10 working-with-5s-and-10s; do
    agent-browser open "$base_url/"
    agent-browser scrollintoview 'a[href="tips-and-tricks.html"]'
    agent-browser click 'a[href="tips-and-tricks.html"]'
    agent-browser click ".tip-navigation a[href=\"#$module\"]"
    agent-browser eval --stdin <<'JS'
(() => {
  const active = document.querySelector('[data-module]:not([hidden])')
  const get = selector => active.querySelector(selector)
  const all = selector => [...active.querySelectorAll(selector)]
  const assert = (condition, message) => { if (!condition) throw new Error(message) }
  const click = selector => get(selector).click()
  const stage = phase => click(`.tip-phases [data-phase="${phase}"]`)
  const refresh = () => click('.tip-task [data-phase="independent"]')
  const form = () => get('.tip-answer')
  const submit = value => {
    form().elements.answer.value = value
    form().requestSubmit()
  }
  const copy = () => get('.tip-task').innerText
  const saved = JSON.stringify(localStorage)

  function unanswered(solution) {
    assert(!get('[data-correct]') && !get('.tip-solution')?.open && !copy().includes(solution),
      `Work reveals ${solution} before a correct answer`)
  }

  function solve(prompt, answer, solution, later = []) {
    const input = form().elements.answer
    assert(input.value === '' && input.labels[0].innerText === prompt, `Expected a blank field for "${prompt}"`)
    unanswered(solution)
    for (const equation of later) assert(!copy().includes(equation), `Shows ${equation} too soon`)
    for (const value of [-1, answer + 1]) {
      submit(value)
      assert(form().elements.answer === input && input.getAttribute('aria-invalid') === 'true',
        'Incorrect attempt advanced or was not marked invalid')
      assert(document.activeElement === input, 'Incorrect attempt should refocus the answer')
      assert(form().querySelector('[role="status"]').textContent === (value === -1 ? 'Enter a whole number.' : 'Have another go.'),
        'Incorrect feedback is missing or gives away the answer')
      unanswered(solution)
      for (const equation of later) assert(!copy().includes(equation), `Shows ${equation} too soon`)
    }
    submit(answer)
    assert(document.activeElement === (form()?.elements.answer ?? get('[data-correct]') ?? get('h3')),
      'Correct answer should focus the next input or result')
  }

  function checkReveal(solution) {
    const input = form().elements.answer
    unanswered(solution)
    click('.tip-solution summary')
    assert(get('.tip-solution').open && get('.tip-solution').innerText.includes(solution), 'Explicit solution is missing')
    assert(form().elements.answer === input && input.value === '' && !get('[data-correct]'),
      'Opening the worked solution should not check or advance the exercise')
    click('.tip-solution summary')
    unanswered(solution)
  }

  const rect = element => element.getBoundingClientRect()
  const distinct = (elements, axis) => new Set(elements.map(element => Math.round(rect(element)[axis]))).size

  function checkFit() {
    assert(document.documentElement.scrollWidth === innerWidth, 'Page overflows the viewport horizontally')
    for (const card of all('.tip-visual, .tip-task')) {
      assert(card.scrollWidth === card.clientWidth, 'Tips & Tricks card overflows horizontally')
    }
  }

  function checkFrames(frameCount, filled, looseCount) {
    checkFit()
    const frames = all('.tip-frame')
    assert(frames.length === frameCount && all('.tip-frame .gem').length === filled, 'Unexpected gems in ten-frames')
    for (const frame of frames) {
      const cells = [...frame.children]
      assert(cells.length === 10 && distinct(cells, 'x') === 5 && distinct(cells, 'y') === 2,
        'Ten-frame must render as two rows of five')
      assert(cells.every(cell => rect(cell).width > 0 && rect(cell).height > 0), 'Ten-frame has collapsed cells')
    }
    const loose = all('.tip-loose .gem')
    assert(loose.length === looseCount && distinct(loose, 'x') === Math.min(looseCount, 5),
      'Loose gems must render in a separate group of up to five per row')
    assert(rect(get('.tip-loose')).top >= rect(get('.tip-frames')).bottom, 'Loose gems overlap the ten-frames')
  }

  function solveJump(start, add, mode, afterGap) {
    const target = Math.ceil(start / 10) * 10
    const gap = target - start
    const left = add - gap
    const total = start + add
    const solution = `${start} + ${add} = ${target} + ${left} = ${total}`
    const bridge = `${start} + ${gap} =`
    const subtract = `${add} − ${gap} =`
    const combine = `${target} + ${left} =`
    unanswered(solution)
    if (mode !== 'independent') checkFrames(target / 10, start, add)
    else assert(!get('.tip-visual'), 'Independent jump has a visual scaffold')

    if (mode === 'worked') {
      assert(!form(), 'Worked jump asks for a result before moving')
      click('[data-action="move"]')
      checkReveal(solution)
    } else {
      solve(`How many gems would bring ${start} up to the next multiple of ten?`, gap, solution, [bridge, subtract, combine])
      afterGap?.()
    }
    if (mode !== 'independent') checkFrames(target / 10, target, left)
    solve(bridge, target, solution, [`${bridge} ${target}`, subtract, combine])
    assert(copy().includes(`${bridge} ${target}`), 'Checked bridge is missing')
    solve(subtract, left, solution, [`${subtract} ${left}`, combine])
    assert(copy().includes(`${subtract} ${left}`), 'Checked remainder is missing')
    solve(combine, total, solution)
    const result = get(mode === 'worked' ? '[data-correct]' : '.tip-fact[role="status"]')
    assert(result?.innerText === `Correct! ${solution}`, 'Correct jump should show the completed equation')
  }

  function checkArray(rows, size) {
    checkFit()
    const bankRows = all('.tip-array-row')
    assert(bankRows.length === rows && get('.tip-array').getAttribute('aria-label') === `${rows} rows with ${size} gems in each row`,
      'Array should show and name the correct number of rows and gems')
    for (const bank of all('.tip-array-bank')) {
      const trays = [...bank.querySelectorAll('.tip-array-row')]
      assert(trays.length === 5 && distinct(trays, 'y') === 5, 'Each bank should show five distinct rows')
      assert(bank.scrollWidth === bank.clientWidth, 'A tray or label overflows its bank')
    }
    for (const row of bankRows) {
      const gems = [...row.children]
      assert(gems.length === size && distinct(gems, 'y') === 1 && distinct(gems, 'x') === size,
        'Each array row must render its gems side by side')
      assert(gems.every(gem => rect(gem).width > 0 && rect(gem).height > 0), 'Array row has collapsed gems')
    }
  }

  const expectPool = (pool, equation, round) => {
    assert(equation !== pool.last, 'Independent practice repeated a fact on consecutive draws')
    if (round < pool.size) {
      assert(!pool.seen.has(equation), 'Practice repeated a fact before the pool cycled')
      pool.seen.add(equation)
    } else {
      assert(pool.seen.has(equation), 'Practice drew outside its pool after cycling')
    }
    pool.last = equation
  }
  const pools = sizes => sizes.map(size => ({ size, seen: new Set(), last: null }))

  if (active.dataset.module === 'jump-to-10') {
    solveJump(9, 6, 'worked')
    click('[data-action="extend"]')
    solveJump(18, 6, 'worked')
    click('.tip-task [data-phase="guided"]')
    for (const [start, add] of [[8, 6], [27, 8]]) {
      solveJump(start, add, 'guided', () => {
        stage('worked')
        click('.tip-task [data-phase="guided"]')
        assert(get('.tip-equation').innerText === `${start} + ${add}`, 'Returning to Guided restarted the question')
      })
    }
    refresh()
    const jumps = pools([16, 15, 15])
    for (let round = 0; round <= 16; round += 1) {
      for (const pool of jumps) {
        const equation = get('.tip-equation').innerText
        const [start, add] = equation.split(' + ').map(Number)
        expectPool(pool, equation, round)
        assert(start + add > Math.ceil(start / 10) * 10, 'Independent jump should cross the next ten')
        assert(!copy().includes('undefined'), 'Independent jump rendered a missing visual')
        solveJump(start, add, 'independent')
      }
      refresh()
    }
  } else {
    checkArray(5, 1)
    checkReveal('5 × 1 = 5')
    for (let size = 1; size <= 12; size += 1) {
      for (const rows of [5, 10]) {
        const prompt = `${rows} × ${size} =`
        const solution = `${prompt} ${rows * size}`
        checkArray(rows, size)
        unanswered(solution)
        solve(prompt, rows * size, solution)
        assert(get('[data-correct]')?.innerText === `Correct! ${solution}`, 'Worked table product is wrong')
        click('[data-action="switch-rows"]')
      }
      click('[data-action="add"]')
    }
    assert(get('[data-action="add"]').getAttribute('aria-disabled') === 'true', 'Worked table should stop at 12')
    click('[data-action="remove"]')
    checkArray(5, 11)
    unanswered('5 × 11 = 55')
    assert(get('a[href="multiplication-division.html#quest"]'), 'The Forge side quest link is missing')

    stage('guided')
    const tables = pools([8, 8, 7, 7])
    for (let round = -1; round <= 8; round += 1) {
      for (let index = 0; index < 4; index += 1) {
        const equation = get('.tip-equation').innerText
        const [rows, size] = equation.split(' × ').map(Number)
        const total = rows * size
        const solution = `${equation} = ${total}`
        assert(rows === [5, 10, 10, 5][index], 'Practice should build both tables and transfer both ways')
        if (round < 0) checkArray(index === 3 ? 10 : rows, size)
        else {
          expectPool(tables[index], equation, round)
          assert(!get('.tip-array') && !copy().includes('undefined'), 'Independent table should omit visuals')
        }
        assert(!copy().match(new RegExp(`\\b${total}\\b`)), 'Active practice shows the product')
        solve('How many gems is that?', total, solution)
        assert(get('.tip-fact[role="status"]')?.innerText === `Correct! ${solution}`, 'Correct response should show the earned product')
      }
      refresh()
    }
  }
  stage('guided')
  assert(get('h3').innerText === 'Guided attempt complete' && !form(), 'Returning to Guided repeated completed questions')
  assert(JSON.stringify(localStorage) === saved, 'Tips & Tricks changed stored game data')
  return `${active.dataset.module} layout and answer checks passed at ${innerWidth}px`
})()
JS
  done
  close_browser
done
