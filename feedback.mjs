export const FEEDBACK_KEY = 'ember-and-echo:gem-forge:feedback'
const RATINGS = ['Easy', 'Okay', 'Hard']

const TOPICS = [
  { id: 'times-tables', label: '8 times table' },
  { id: 'number-bonds', label: 'Number bonds' },
  { id: 'mental-maths', label: 'Mental maths strategies' },
]

export function readFeedback(raw) {
  let saved
  try {
    saved = JSON.parse(raw)
  } catch {
    saved = null
  }
  return Object.fromEntries(TOPICS.map(({ id }) => {
    const item = saved?.[id]
    return [id, {
      rating: RATINGS.includes(item?.rating) ? item.rating : null,
      help: item?.help === true,
    }]
  }))
}

export function feedbackSummary(feedback) {
  const entries = TOPICS.flatMap(({ id, label }) => {
    const { rating, help } = feedback[id]
    if (!rating && !help) return []
    return [`- ${label} — Rating: ${rating ?? 'None selected'}. Help requested: ${help ? 'Yes' : 'No'}.`]
  })
  return ['The Gem Forge — anonymous play feedback', '', ...entries].join('\n')
}

export function hasFeedback(feedback) {
  return TOPICS.some(({ id }) => feedback[id].rating || feedback[id].help)
}
