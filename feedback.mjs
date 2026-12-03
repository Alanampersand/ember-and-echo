export const FEEDBACK_KEY = 'ember-and-echo:gem-forge:feedback'
export const RATINGS = ['Easy', 'Okay', 'Hard']

export const TOPICS = [
  {
    id: 'times-tables',
    label: '8 times table',
    hint: 'Think of 8 as double 4. If you know 3 × 4, try doubling it to find 3 × 8.',
    example: '3 × 4 is 12. Double 12 to get 24, so 3 × 8 = 24.',
  },
  {
    id: 'number-bonds',
    label: 'Number bonds',
    hint: 'Picture a full set of 10 trays. If 7 are filled, how many spaces are empty?',
    example: '7 + 3 = 10, so 10 − 3 = 7. Another way to make 7 is 5 + 2.',
  },
  {
    id: 'mental-maths',
    label: 'Mental maths strategies',
    hint: 'For 6 × 8, start with a fact you know, such as 5 × 8. How many more groups of 8 do you need?',
    example: '6 trays are 5 trays plus 1 more. So 6 × 8 = 40 + 8 = 48.',
  },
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
