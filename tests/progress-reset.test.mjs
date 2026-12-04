import { test } from 'node:test'
import assert from 'node:assert/strict'
import { FEEDBACK_KEY } from '../feedback.mjs'
import { NUMBER_BONDS_KEY } from '../number-bonds-questions.mjs'
import { PRACTICE_KEY } from '../practice-progress.mjs'
import { PROGRESS_KEY } from '../progress.mjs'
import { clearGameProgress } from '../progress-reset.mjs'

test('restarting clears the three activity saves and preserves other browser data', () => {
  const otherData = [
    [FEEDBACK_KEY, 'feedback'],
    ['ember-and-echo:reward-settings', 'settings'],
    ['another-app:progress', 'progress'],
  ]
  const data = new Map([
    [PROGRESS_KEY, 'quest'],
    [PRACTICE_KEY, 'multiplication'],
    [NUMBER_BONDS_KEY, 'number bonds'],
    ...otherData,
  ])
  const storage = { removeItem: key => data.delete(key) }

  clearGameProgress(storage)
  clearGameProgress(storage)

  assert.deepEqual([...data], otherData)
})
