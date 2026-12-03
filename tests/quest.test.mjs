import test from 'node:test'
import assert from 'node:assert/strict'
import { checkAnswer, getStrategy } from '../maths.mjs'
import { feedbackSummary, hasFeedback, readFeedback } from '../feedback.mjs'

test('both strategies use known eight-times-table facts for each batch', () => {
  const cases = [
    [7, 'split', '(5 + 2) × 8', '40 + 16 = 56'],
    [7, 'subtract', '(10 − 3) × 8', '80 − 24 = 56'],
    [9, 'split', '(5 + 4) × 8', '40 + 32 = 72'],
    [9, 'subtract', '(10 − 1) × 8', '80 − 8 = 72'],
  ]
  for (const [trays, method, expression, calculation] of cases) {
    const strategy = getStrategy(trays, method)
    assert.equal(strategy.expression, expression)
    assert.equal(strategy.calculation, calculation)
  }
  assert.match(getStrategy(9, 'subtract').explanation, /1 tray, or 8 gems/)
})

test('whole-number answers can be retried for either batch', () => {
  assert.equal(checkAnswer(7, 55), 'retry')
  assert.equal(checkAnswer(7, 56), 'correct')
  assert.equal(checkAnswer(9, 56), 'retry')
  assert.equal(checkAnswer(9, 72), 'correct')
  for (const value of [NaN, Infinity, -1, 56.5, '56']) {
    assert.equal(checkAnswer(7, value), 'invalid')
  }
})

test('only preset ratings and topic help flags survive loading and summary generation', () => {
  const feedback = readFeedback(JSON.stringify({
    'times-tables': { rating: 'Hard', help: true, extra: 'unexpected' },
    'number-bonds': { rating: 'invalid', help: true },
    'mental-maths': { rating: 'Okay', help: 'false' },
    unknown: { rating: 'Easy', help: true },
  }))
  assert.equal(hasFeedback(feedback), true)
  assert.equal(feedbackSummary(feedback), [
    'The Gem Forge — anonymous play feedback',
    '',
    '- 8 times table — Rating: Hard. Help requested: Yes.',
    '- Number bonds — Rating: None selected. Help requested: Yes.',
    '- Mental maths strategies — Rating: Okay. Help requested: No.',
  ].join('\n'))
  assert.deepEqual(readFeedback(JSON.stringify(feedback)), feedback)
  for (const raw of [null, 'null', 'broken', '{}']) {
    assert.equal(hasFeedback(readFeedback(raw)), false)
  }
})
