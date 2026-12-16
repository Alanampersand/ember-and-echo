import test from 'node:test'
import assert from 'node:assert/strict'
import { checkFractionResponse, FRACTION_QUESTIONS, greatestCommonDivisor, parseFractionResponse } from '../fraction-island-questions.mjs'
import { getFractionAreaModel } from '../fraction-area-model.mjs'
import { FRACTION_ISLAND_KEY, readFractionIslandProgress } from '../fraction-island-progress.mjs'

function simplify(numerator, denominator) {
  const divisor = greatestCommonDivisor(numerator, denominator)
  return [numerator / divisor, denominator / divisor]
}

test('the island bank has 24 unique, increasingly challenging questions with checked answers', () => {
  assert.equal(FRACTION_ISLAND_KEY, 'ember-and-echo:fraction-island:progress')
  assert.equal(FRACTION_QUESTIONS.length, 24)
  assert.equal(new Set(FRACTION_QUESTIONS.map(question => question.id)).size, 24)
  assert.deepEqual([
    FRACTION_QUESTIONS.filter(question => question.id.startsWith('harbour-')).length,
    FRACTION_QUESTIONS.filter(question => question.id.startsWith('open-water-')).length,
    FRACTION_QUESTIONS.filter(question => question.id.startsWith('crosscurrent-')).length,
    FRACTION_QUESTIONS.filter(question => question.id.startsWith('island-case-')).length,
    FRACTION_QUESTIONS.filter(question => question.id.startsWith('high-tide-')).length,
  ], [4, 8, 6, 5, 1])

  for (const question of FRACTION_QUESTIONS) {
    const numerator = question.factors[0][0] * question.factors[1][0]
    const denominator = question.factors[0][1] * question.factors[1][1]
    assert.deepEqual(question.answer, simplify(numerator, denominator), question.id)
    assert.ok(question.hint.length > 0, question.id)
    assert.ok(question.solution.length > 0, question.id)
  }
  assert.ok(FRACTION_QUESTIONS.at(-1).factors.some(factor => factor[0] > factor[1]))
})

test('fraction answers accept whole numbers and reject invalid or zero-denominator input', () => {
  assert.deepEqual(parseFractionResponse(' 7 / 10 '), {
    numerator: 7, denominator: 10, reducedNumerator: 7, reducedDenominator: 10, simplified: true,
  })
  assert.deepEqual(parseFractionResponse('6'), {
    numerator: 6, denominator: 1, reducedNumerator: 6, reducedDenominator: 1, simplified: true,
  })
  assert.equal(checkFractionResponse('6', [6, 1]), 'correct')
  assert.equal(checkFractionResponse('9/4', [9, 4]), 'correct')
  for (const value of ['', '3/0', '1/2/3', '-1/2', '3.5', '9007199254740992/3']) {
    assert.equal(checkFractionResponse(value, [1, 2]), 'invalid', value)
  }
})

test('area-model hints use only manageable proper-fraction grids', () => {
  assert.deepEqual(getFractionAreaModel(FRACTION_QUESTIONS[6]), {
    rowNumerator: 2,
    rowDenominator: 3,
    columnNumerator: 3,
    columnDenominator: 5,
    totalParts: 15,
    overlapParts: 6,
  })
  assert.equal(getFractionAreaModel(FRACTION_QUESTIONS[0]), null, 'whole-number × fraction stays on its existing hint')
  assert.equal(getFractionAreaModel(FRACTION_QUESTIONS[12]), null, 'large cross-cancellation grids stay on their existing hint')
  assert.equal(getFractionAreaModel(FRACTION_QUESTIONS[23]), null, 'improper-fraction products stay on their existing hint')
  assert.equal(getFractionAreaModel(FRACTION_QUESTIONS[5]), null, 'a denominator above the grid limit stays on its existing hint')
})

test('equivalent answers must be in simplest form before they count as correct', () => {
  assert.equal(checkFractionResponse('6/8', [3, 4]), 'simplify')
  assert.equal(checkFractionResponse('3/4', [3, 4]), 'correct')
  assert.equal(checkFractionResponse('2/3', [3, 4]), 'incorrect')
  assert.equal(checkFractionResponse('6/1', [6, 1]), 'simplify')
})

test('mixed numbers are accepted when their fractional part is simplified', () => {
  assert.deepEqual(parseFractionResponse('1 1/5'), {
    numerator: 6, denominator: 5, reducedNumerator: 6, reducedDenominator: 5, simplified: true,
  })
  assert.equal(checkFractionResponse('1 1 / 5', [6, 5]), 'correct')
  assert.equal(checkFractionResponse('1 2/10', [6, 5]), 'simplify')
  assert.equal(checkFractionResponse('1 5/5', [2, 1]), 'simplify')
  assert.equal(checkFractionResponse('1 1/0', [6, 5]), 'invalid')
})

test('saved progress resumes a valid unanswered question and filters unknown or duplicate IDs', () => {
  const firstId = FRACTION_QUESTIONS[0].id
  const secondId = FRACTION_QUESTIONS[1].id
  const fourthId = FRACTION_QUESTIONS[3].id
  assert.deepEqual(readFractionIslandProgress(null), { currentId: firstId, solved: [] })
  assert.deepEqual(readFractionIslandProgress('{broken'), { currentId: firstId, solved: [] })
  assert.deepEqual(readFractionIslandProgress(JSON.stringify({
    currentId: fourthId,
    solved: [firstId, firstId, 'unknown', 5],
  })), { currentId: fourthId, solved: [firstId] })
  assert.deepEqual(readFractionIslandProgress(JSON.stringify({ currentId: firstId, solved: [firstId] })), {
    currentId: secondId, solved: [firstId],
  })
})

test('completed progress stays complete until the learner starts a replay', () => {
  const allSolved = FRACTION_QUESTIONS.map(question => question.id)
  assert.deepEqual(readFractionIslandProgress(JSON.stringify({ currentId: null, solved: allSolved })), {
    currentId: null, solved: allSolved,
  })
})
