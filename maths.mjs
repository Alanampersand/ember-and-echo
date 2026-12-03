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

export function getStrategy(trays, method) {
  const parts = method === 'split' ? [5, trays - 5] : [10, 10 - trays]
  const products = parts.map(part => part * GEMS_PER_TRAY)
  const symbol = method === 'split' ? '+' : '−'
  const total = trays * GEMS_PER_TRAY
  const bond = parts.join(` ${symbol} `)
  return {
    title: method === 'split' ? 'Split at five' : 'Start at ten',
    expression: `(${bond}) × ${GEMS_PER_TRAY}`,
    calculation: `${products.join(` ${symbol} `)} = ${total}`,
    clue: method === 'split'
      ? `Find a group of 5 trays in the grid. How many trays are left to add?`
      : `Imagine 10 trays. How many trays would you take away to leave ${trays}?`,
    facts: `Use ${parts[0]} × 8 = ${products[0]} and ${parts[1]} × 8 = ${products[1]}. Now ${method === 'split' ? 'add' : 'subtract'} the two amounts.`,
    explanation: method === 'split'
      ? `Start with 5 trays, or ${products[0]} gems. Add ${parts[1]} more ${parts[1] === 1 ? 'tray' : 'trays'}, or ${products[1]} gems.`
      : `Start with 10 trays, or ${products[0]} gems. Take away ${parts[1]} ${parts[1] === 1 ? 'tray' : 'trays'}, or ${products[1]} gems.`,
  }
}

export function checkAnswer(trays, answer) {
  if (!Number.isInteger(answer) || answer < 0) return 'invalid'
  return answer === trays * GEMS_PER_TRAY ? 'correct' : 'retry'
}
