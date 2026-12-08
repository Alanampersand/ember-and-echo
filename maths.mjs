export const GEMS_PER_TRAY = 8
export const GEMS_PER_TEN = 10
export const BATCHES = [
  {
    id: 'forge:first-batch',
    trays: 7,
    title: 'Ready the forge',
    story: 'Fog has swallowed the Lantern Reach. Ember of the Kilnward Clan brings gems down from Ashstep Ridge to heat the forge. There are 7 trays with 8 gems in each. How many gems are in this batch?',
    success: 'The fire catches!',
  },
  {
    id: 'forge:second-batch',
    trays: 9,
    title: 'Keep the fire glowing',
    story: 'Echo, a young dragon of the Saltglass Clan, needs a beacon lens to guide boats through the Mirror Shoals. Echo brings 9 more trays with 8 gems in each to keep the fire hot. How many gems are in this new batch?',
    success: 'The lens is ready!',
  },
]

export const METHODS = {
  known: 'Show what you know',
  steps: 'Build it in steps',
  gap: 'Fill the gap',
  tens: 'Make groups of 10',
}

export function trayCount(count) {
  return `${count} ${count === 1 ? 'tray' : 'trays'}`
}

export function getRegrouping(trays, tens) {
  const sourceTrays = Array.from({ length: trays }, (_, index) =>
    Array(GEMS_PER_TRAY).fill(index + 1))
  const gems = sourceTrays.flat()
  const moved = tens * GEMS_PER_TEN
  return {
    rows: Array.from({ length: tens }, (_, index) =>
      gems.slice(index * GEMS_PER_TEN, (index + 1) * GEMS_PER_TEN)),
    remaining: sourceTrays.map((tray, index) =>
      tray.slice(Math.max(0, moved - index * GEMS_PER_TRAY))),
  }
}

export function getExample(trays, method, work) {
  const total = trays * GEMS_PER_TRAY
  if (method === 'tens') {
    const tens = Math.floor(total / GEMS_PER_TEN)
    const ones = total % GEMS_PER_TEN
    return {
      facts: [`${tens} × ${GEMS_PER_TEN} = ${tens * GEMS_PER_TEN}`, `${ones} ones left`],
      calculation: `${tens * GEMS_PER_TEN} + ${ones} = ${total}`,
    }
  }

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
  return {
    facts: parts.map((count, index) => `${count} × ${GEMS_PER_TRAY} = ${gems[index]}`),
    calculation: gems.length === 1 ? `${total} gems altogether` : `${gems.join(' + ')} = ${total}`,
  }
}

export function checkAnswer(trays, answer) {
  if (!Number.isInteger(answer) || answer < 0) return 'invalid'
  return answer === trays * GEMS_PER_TRAY ? 'correct' : 'retry'
}
