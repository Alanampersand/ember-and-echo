#!/usr/bin/env bash
set -euo pipefail

base_url=${1:-http://localhost:8000}
export AGENT_BROWSER_SESSION="pre-answer-$$"
trap 'agent-browser close >/dev/null' EXIT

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
      submit('#gap-subtotal', 40)
      assert(!get('#answer-form').hidden && gemCount('#gem-grid .extra .gem') === total - 40, 'Checked subtotal should show the remaining gems')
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
  get('#show-worked').click()
  assert(get('#worked-total').innerText.endsWith(String(total)), 'Worked explanation should show the total')
  get('#next-step').click()
}

get('#open-side-quest').click()
assert(get('#side-practice').hidden && get('[data-tray-facts]').hidden, 'Side quest opens with its worked answer visible')
get('[data-tray-next]').click()
assert(get('[data-tray-facts]').hidden, 'Doubling reveals the side quest worked equations early')
get('[data-tray-next]').click()
assert(!get('#side-practice').hidden && !get('[data-tray-facts]').hidden, 'Explicit reveal should show the worked model and different practice facts')
get('[name="five"]').value = 29
get('[name="ten"]').value = 59
get('#side-practice').requestSubmit()
assert(!/30|60/.test(get('#side-practice').innerText), 'Side quest feedback gives a practice answer')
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
      assert(input.getAttribute('aria-invalid') === 'true' && !review.open, `${id}: wrong attempt exposes solution`)
      assert(score() === before, `${id}: wrong attempt changed the Gem score`)
      assert(nextPosition() === initialPosition, `${id}: wrong feedback moves Next question`)
      get('#practice-review summary').click()
      assert(review.open, `${id}: explicit solution should open`)
      get('#practice-retry').click()
      assert(!review.open && input.value === '' && document.activeElement === input, `${id}: retry leaves a solution open`)
      input.value = answer
      input.form.requestSubmit()
      assert(input.readOnly && input.valueAsNumber === answer && get('#practice-answer-status').innerText === 'Correct!',
        `${id}: checking should show the correct answer and feedback`)
      assert(!review.open && review.querySelector('summary').innerText === 'Explore another way',
        `${id}: worked methods should stay optional after checking`)
      assert(nextPosition() === initialPosition && !next.disabled && document.activeElement === next,
        `${id}: Next question should stay in place and receive focus`)
      assert(score() === before + 1, `${id}: first correct answer should earn one Gem`)
      if (id === questions.at(-1).id) {
        get('#practice-retry').click()
        input.value = answer
        input.form.requestSubmit()
        assert(score() === before + 1, `${id}: retry earned a duplicate Gem`)
      } else {
        next.click()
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

agent-browser open "$base_url/tips-and-tricks.html#jump-to-10"
agent-browser eval --stdin <<'JS'
const get = selector => document.querySelector('[data-module]:not([hidden])').querySelector(selector)
const assert = (condition, message) => { if (!condition) throw new Error(message) }
const click = selector => get(selector).click()
const stage = phase => click(`.tip-phases [data-phase="${phase}"]`)
const check = value => {
  const input = get('[name="answer"]')
  assert(input.value === '', 'Answer field was prefilled')
  input.value = value
  input.form.requestSubmit()
}
const expectUnanswered = answer => {
  const copy = [...get('.tip-task').children].filter(item => !item.matches('.tip-position'))
    .map(item => item.innerText).join(' ')
  assert(!get('[data-correct]') && !copy.match(new RegExp(`\\b${answer}\\b`)),
    `Active practice exposes ${answer}`)
}
const incorrect = answer => {
  expectUnanswered(answer)
  check(-1)
  assert(get('[role="status"]').textContent === 'Enter a whole number.', 'Invalid answer feedback is missing')
  const input = get('[name="answer"]')
  input.value = 0
  input.form.requestSubmit()
  assert(get('[role="status"]').textContent === 'Have another go.', 'Wrong answer feedback is missing')
  expectUnanswered(answer)
  input.value = ''
}
const saved = JSON.stringify(localStorage)

assert(get('.tip-frame').querySelectorAll('.gem').length === 9,
  'Worked jump should start with nine gems in one frame')
click('[data-action="move"]')
assert(get('.tip-fact').innerText === '9 + 6 = 10 + 5 = 15', 'Worked jump should move one gem and combine the parts')
click('[data-action="extend"]')
click('[data-action="move"]')
assert(get('.tip-fact').innerText === '18 + 6 = 20 + 4 = 24', 'Worked jump should extend to the next multiple of ten')

stage('guided')
for (const [gap, remainder, total] of [[2, 4, 14], [3, 5, 35]]) {
  assert(!get('.tip-fact'), 'Guided jump shows an unchecked subtotal')
  incorrect(gap)
  check(gap)
  assert(get('.tip-frame-cell:not(:has(.gem))') === null, 'Checking the gap should fill the final frame')
  expectUnanswered(remainder)
  check(remainder)
  incorrect(total)
  check(total)
  assert(get('[data-correct]').innerText.endsWith(String(total)), 'Correct jump should show the completed equation')
  click('[data-action="next"]')
}
click('[data-phase="independent"]:not(.tip-phases button)')
const jumps = [16, 15, 15].map(size => ({ size, seen: new Set(), last: null }))
for (let round = 0; round <= 16; round += 1) {
  for (const pool of jumps) {
    const equation = get('.tip-equation').innerText
    assert(equation !== pool.last && !get('.tip-visual'), 'Independent jumps need fresh, unscaffolded questions')
    assert(!get('.tip-activity').innerText.includes('undefined'), 'Independent jumps should omit the empty visual')
    if (round < pool.size) {
      assert(!pool.seen.has(equation), 'Jump practice repeated before the pool cycled')
      pool.seen.add(equation)
    } else {
      assert(pool.seen.has(equation), 'Jump practice did not cycle through its pool')
    }
    pool.last = equation
    const [start, add] = equation.split(' + ').map(Number)
    assert(start + add > Math.ceil(start / 10) * 10, 'Independent jump should cross the next ten')
    expectUnanswered(start + add)
    check(start + add)
    click('[data-action="next"]')
  }
  click('[data-phase="independent"]:not(.tip-phases button)')
}
assert(JSON.stringify(localStorage) === saved, 'Jump lesson changed stored game data')
'Jump to 10 worked examples and practice passed'
JS

agent-browser open "$base_url/tips-and-tricks.html#working-with-5s-and-10s"
agent-browser eval --stdin <<'JS'
(() => {
  const get = selector => document.querySelector('[data-module]:not([hidden])').querySelector(selector)
  const assert = (condition, message) => { if (!condition) throw new Error(message) }
  const click = selector => get(selector).click()
  const check = value => {
    const input = get('[name="answer"]')
    assert(input.value === '', 'Answer field was prefilled')
    input.value = value
    input.form.requestSubmit()
  }
  const saved = JSON.stringify(localStorage)
  for (let size = 1; size <= 12; size += 1) {
    assert(get('.tip-fact').innerText === `5 × ${size} = ${5 * size}`, 'Five-times-table fact is wrong')
    click('[data-action="switch-rows"]')
    assert(get('.tip-fact').innerText === `10 × ${size} = ${10 * size}`, 'Ten-times-table fact is wrong')
    assert(get('.tip-array').getAttribute('aria-label') === `10 rows with ${size} gems in each row`,
      'Doubling must keep the same number of gems in each row')
    click('[data-action="switch-rows"]')
    click('[data-action="add"]')
  }
  assert(get('[data-action="add"]').getAttribute('aria-disabled') === 'true', 'Worked table should stop at 12')
  assert(get('a[href="multiplication-division.html#quest"]'), 'The Forge side quest link is missing')

  click('.tip-phases [data-phase="guided"]')
  const pools = [8, 8, 7, 7].map(size => ({ size, seen: new Set(), last: null }))
  for (let round = 0; round <= 9; round += 1) {
    for (let index = 0; index < 4; index += 1) {
      const equation = get('.tip-equation').innerText
      const [rows, size] = equation.split(' × ').map(Number)
      const total = rows * size
      assert(rows === [5, 10, 10, 5][index], 'Practice should build both tables and transfer both ways')
      const pool = pools[index]
      if (round > 0) {
        assert(equation !== pool.last, 'Independent practice repeated a fact on consecutive draws')
        if (round <= pool.size) {
          assert(!pool.seen.has(equation), 'Practice repeated a fact before the pool cycled')
          pool.seen.add(equation)
        } else {
          assert(pool.seen.has(equation), 'Table practice did not cycle through its pool')
        }
        pool.last = equation
      }
      assert(Boolean(get('.tip-array')) === (round === 0), 'Only guided practice should provide a tray array')
      assert(!get('.tip-activity').innerText.includes('undefined'), 'Independent tables should omit the empty visual')
      assert(!get('.tip-task').innerText.match(new RegExp(`\\b${total}\\b`)), 'Active practice shows the product')
      check(total + 1)
      assert(!get('[data-correct]') && get('[role="status"]').innerText === 'Have another go.',
        'Incorrect response should leave the product hidden')
      get('[name="answer"]').value = ''
      check(total)
      assert(get('[data-correct]').innerText.endsWith(String(total)), 'Correct response should show the earned product')
      click('[data-action="next"]')
    }
    click('[data-phase="independent"]:not(.tip-phases button)')
  }
  assert(JSON.stringify(localStorage) === saved, 'Tables lesson changed stored game data')
  return 'Working with 5s and 10s worked tables and practice passed'
})()
JS
