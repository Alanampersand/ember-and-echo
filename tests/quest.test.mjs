import test from 'node:test'
import assert from 'node:assert/strict'
import { checkAnswer, getExample } from '../maths.mjs'
import { feedbackSummary, hasFeedback, readFeedback } from '../feedback.mjs'

test('worked examples follow the selected trays and counted groups', () => {
  const work = {
    known: { selected: [2, 4, 6, 7], subtotal: 31 },
    steps: { groups: [[1, 2], [4, 5]], pending: [7] },
    gap: 6,
  }
  assert.deepEqual(getExample(7, 'known', work), {
    facts: ['4 × 8 = 32', '3 × 8 = 24'],
    calculation: '32 + 24 = 56',
  })
  assert.deepEqual(getExample(7, 'steps', work), {
    facts: ['2 × 8 = 16', '2 × 8 = 16', '3 × 8 = 24'],
    calculation: '16 + 16 + 24 = 56',
  })
  assert.deepEqual(getExample(7, 'gap', work), {
    facts: ['6 × 8 = 48', '1 × 8 = 8'],
    calculation: '48 + 8 = 56',
  })
})

test('examples also work on the next batch before or after counting all trays', () => {
  const work = { known: { selected: [] }, steps: { groups: [] }, gap: 0 }
  assert.equal(getExample(9, 'known', work).calculation, '32 + 40 = 72')
  assert.equal(getExample(9, 'steps', work).calculation, '16 + 16 + 40 = 72')
  assert.equal(getExample(9, 'gap', work).calculation, '64 + 8 = 72')

  work.known.selected = [1, 2, 3, 4, 5, 6, 7, 8, 9]
  work.steps.groups = [[1, 2], [3, 4, 5, 6], [7, 8, 9]]
  assert.deepEqual(getExample(9, 'known', work), {
    facts: ['9 × 8 = 72'],
    calculation: '72 gems altogether',
  })
  assert.equal(getExample(9, 'steps', work).calculation, '16 + 32 + 24 = 72')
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
