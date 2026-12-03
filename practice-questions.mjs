export const PRACTICE_LEVELS = [
  { id: 'idea', title: 'Build the idea', description: 'Make equal groups, share gems and count arrays.' },
  { id: 'connections', title: 'Make connections', description: 'Use related facts, split products and find missing factors.' },
  { id: 'sixth', title: 'Sixth Class', description: 'Choose strategies for multi-step problems, decimals and remainders.' },
]

function question(id, skill, prompt, unit, answer, hint, methods, array) {
  return { id, skill, prompt, unit, answer, hint, methods, array }
}

function groups(id, trays, gems) {
  const total = trays * gems
  return question(id, 'Equal groups',
    `Cinder puts ${gems} gems on each of ${trays} trays. How many gems are there altogether?`, 'Gems', total,
    `Start at zero and count on by ${gems} for each tray.`,
    [
      ['Add equal groups', `${Array(trays).fill(gems).join(' + ')} = ${total}.`],
      ['Turn the array', `Read the ${trays} rows of ${gems} as ${gems} columns of ${trays}. Both ${trays} × ${gems} and ${gems} × ${trays} give ${total}.`],
    ], [trays, gems])
}

function missingFactor(id, trays, gems) {
  const total = trays * gems
  return question(id, 'Missing factor',
    `Fill the box. ${trays} × □ = ${total}`, 'Missing number', gems,
    `Use the related division fact. What is ${total} shared into ${trays} equal groups?`,
    [
      ['Use the inverse', `${total} ÷ ${trays} = ${gems}, so each group has ${gems}.`],
      ['Build the fact', `${trays} × ${gems - 1} = ${total - trays}. Add one more ${trays} to reach ${total}, so the missing factor is ${gems}.`],
    ], trays <= 10 && gems <= 10 ? [trays, gems] : undefined)
}

function roundUp(id, total, capacity) {
  const full = Math.floor(total / capacity)
  const remainder = total % capacity
  return question(id, 'Interpret a remainder',
    `Cinder needs to carry ${total} gems. Each box holds up to ${capacity} gems. What is the fewest boxes needed?`,
    'Boxes', full + 1, 'Think about what needs to happen to the gems left over after filling the boxes.',
    [
      ['Divide and interpret the remainder', `${total} ÷ ${capacity} gives ${full} full boxes with ${remainder} gems left over. Use one more box, making ${full + 1} in all.`],
      ['Compare capacities', `${full} × ${capacity} = ${full * capacity} spaces, which is too few. ${full + 1} × ${capacity} = ${(full + 1) * capacity} spaces, which is enough.`],
    ])
}

export const PRACTICE_QUESTIONS = {
  idea: [groups('four-trays', 4, 3)],
  connections: [missingFactor('missing-six', 4, 6)],
  sixth: [roundUp('carry-95', 95, 8)],
}
