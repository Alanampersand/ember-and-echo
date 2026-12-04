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
      next.click()
      checked += 1
    }
  }
  return `${checked} ${numberBonds ? 'Number Bonds' : 'Multiplication & Division'} cards passed`
})
JS
done
