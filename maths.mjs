export const GEMS_PER_TRAY = 8
export const BATCHES = [
  {
    trays: 7,
    title: 'Ready the forge',
    story: 'Cinder lays out 7 trays with 8 gems on each. How many gems are there altogether?',
    success: 'The first batch is ready!',
  },
  {
    trays: 9,
    title: 'Keep the fire glowing',
    story: 'The forge is warming up! Cinder brings 9 more trays with 8 gems on each. How many gems are in this new batch?',
    success: 'The forge is glowing!',
  },
]

export const METHODS = {
  known: 'Show what you know',
  steps: 'Build it in steps',
  gap: 'Fill the gap',
}

export function trayCount(count) {
  return `${count} ${count === 1 ? 'tray' : 'trays'}`
}

export function getExample(trays, method, work) {
  let parts
  if (method === 'steps') {
    parts = work.steps.groups.map(group => group.length)
    if (!parts.length) parts = [2, 2]
  } else if (method === 'gap') {
    parts = [work.gap || trays - 1]
  } else {
    parts = [work.known.selected.length || 4]
  }
  const remaining = trays - parts.reduce((sum, count) => sum + count, 0)
  if (remaining) parts.push(remaining)

  const gems = parts.map(count => count * GEMS_PER_TRAY)
  const total = trays * GEMS_PER_TRAY
  return {
    facts: parts.map((count, index) => `${count} × ${GEMS_PER_TRAY} = ${gems[index]}`),
    calculation: gems.length === 1 ? `${total} gems altogether` : `${gems.join(' + ')} = ${total}`,
  }
}

export function checkAnswer(trays, answer) {
  if (!Number.isInteger(answer) || answer < 0) return 'invalid'
  return answer === trays * GEMS_PER_TRAY ? 'correct' : 'retry'
}
