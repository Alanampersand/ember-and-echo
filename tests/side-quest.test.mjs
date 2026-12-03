import test from 'node:test'
import assert from 'node:assert/strict'
import { checkPracticeAnswer, trayModelMarkup } from '../side-quest.mjs'

test('the tray model starts with five groups of eight and hides the second five and the equations', () => {
  const [firstFive, nextFive] = trayModelMarkup().split('data-double hidden')
  assert.equal(firstFive.match(/class="tray-number"/g).length, 5)
  assert.equal(firstFive.match(/class="gem"/g).length, 40)
  assert.equal(nextFive.match(/class="tray-number"/g).length, 5)
  assert.equal(nextFive.match(/class="gem"/g).length, 40)
  assert.doesNotMatch(firstFive, /×/)
  assert.match(nextFive, /data-tray-facts hidden[\s\S]*5 × 8 = 40[\s\S]*10 × 8 = 80/)
})

test('practice uses six gems per tray and allows retries on both facts', () => {
  assert.equal(checkPracticeAnswer(5, 30), 'correct')
  assert.equal(checkPracticeAnswer(10, 60), 'correct')
  assert.equal(checkPracticeAnswer(5, 40), 'retry')
  assert.equal(checkPracticeAnswer(10, 80), 'retry')
  for (const answer of [NaN, Infinity, -1, 30.5, '30']) {
    assert.equal(checkPracticeAnswer(5, answer), 'invalid')
  }
})
