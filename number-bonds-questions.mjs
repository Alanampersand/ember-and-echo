export const NUMBER_BONDS_KEY = 'ember-and-echo:number-bonds:progress'

export const NUMBER_BONDS_DESCRIPTIONS = {
  idea: 'Build and break apart totals to 10 and 20.',
  connections: 'Find missing parts of 100 and 200, and bridge through a ten.',
  sixth: 'Choose a strategy for decimal measures, money and multi-step problems.',
}

function missingPart(whole, part) {
  const answer = whole - part
  return {
    id: `missing-${whole}-${part}`,
    skill: 'Find a missing part',
    prompt: `Fill the box. ${part} + □ = ${whole}`,
    unit: 'Missing number',
    answer,
    hint: `Start at ${part}. How far do you need to count to reach ${whole}?`,
    methods: [
      ['Count on', `Start at ${part} and count up to ${whole}. You need ${answer} more.`],
      ['Subtract the known part', `${whole} − ${part} = ${answer}, so the other part is ${answer}.`],
    ],
  }
}

function joinParts(first, second) {
  const answer = first + second
  return {
    id: `join-${first}-${second}`,
    skill: 'Put two parts together',
    prompt: `One pouch holds ${first} gems and another holds ${second}. How many gems are there altogether?`,
    unit: 'Gems',
    answer,
    hint: 'Start with the larger group and count on the smaller group.',
    methods: [
      ['Count on', `Start at ${Math.max(first, second)} and count up ${Math.min(first, second)} more to reach ${answer}.`],
      ['Draw the parts', `Draw ${first} dots for one pouch and ${second} for the other. Count all the dots to get ${answer}.`],
    ],
  }
}

function bridgeTen(first, second) {
  const nextTen = Math.ceil(first / 10) * 10
  const toTen = nextTen - first
  const remainder = second - toTen
  const answer = first + second
  return {
    id: `bridge-${first}-${second}`,
    skill: 'Bridge through a ten',
    prompt: `What is ${first} + ${second}?`,
    unit: 'Total',
    answer,
    hint: `Split ${second} so that the first part brings ${first} up to ${nextTen}.`,
    methods: [
      ['Make the next ten', `Split ${second} into ${toTen} and ${remainder}. Then ${first} + ${toTen} = ${nextTen}, and ${nextTen} + ${remainder} = ${answer}.`],
      ['Adjust the first addend', `${nextTen} + ${second} = ${nextTen + second}. Take away the extra ${toTen} to get ${answer}.`],
    ],
  }
}

const decimal = hundredths => (hundredths / 100).toFixed(2)
const euro = cents => `€${decimal(cents)}`

function change(paid, price) {
  const nextEuro = Math.ceil(price / 100) * 100
  return {
    id: `change-${paid}-${price}`,
    skill: 'Work out change',
    prompt: `A notebook costs ${euro(price)}. You pay with ${euro(paid)}. How much change should you get?`,
    unit: 'Change in euro',
    answer: (paid - price) / 100,
    hint: 'Try counting from the price to the next whole euro, then up to the amount paid.',
    methods: [
      ['Count up in two jumps', `Add ${euro(nextEuro - price)} to reach ${euro(nextEuro)}, then ${euro(paid - nextEuro)} to reach ${euro(paid)}. The two jumps total ${euro(paid - price)}.`],
      ['Subtract in cents', `${paid} − ${price} = ${paid - price} cents. That is ${euro(paid - price)}.`],
    ],
  }
}

function budget(total, first, second) {
  const spent = first + second
  return {
    id: `budget-${total}-${first}-${second}`,
    skill: 'Use a budget',
    prompt: `You have ${euro(total)} for craft supplies. Paper costs ${euro(first)} and ribbon costs ${euro(second)}. How much money will you have left?`,
    unit: 'Money left in euro',
    answer: (total - spent) / 100,
    hint: 'Check whether the two prices add to a whole number of euro.',
    methods: [
      ['Combine the costs', `${euro(first)} + ${euro(second)} = ${euro(spent)}. Subtract that from ${euro(total)} to get ${euro(total - spent)}.`],
      ['Subtract in steps', `After the paper you have ${euro(total - first)}. Take away ${euro(second)} for ribbon to leave ${euro(total - spent)}.`],
    ],
  }
}

function distance(total, first, second) {
  const walked = first + second
  const nextKilometre = Math.ceil(walked / 100) * 100
  return {
    id: `distance-${total}-${first}-${second}`,
    skill: 'Find a remaining distance',
    prompt: `A trail is ${decimal(total)} km long. You walk ${decimal(first)} km before a break and ${decimal(second)} km after it. How far is left?`,
    unit: 'Distance left in kilometres',
    answer: (total - walked) / 100,
    hint: 'Add the distances already walked, then think about the missing part of the whole trail.',
    methods: [
      ['Subtract the parts', `You walked ${decimal(first)} + ${decimal(second)} = ${decimal(walked)} km. Then ${decimal(total)} − ${decimal(walked)} = ${decimal(total - walked)} km.`],
      ['Bridge to a whole kilometre', `After walking ${decimal(walked)} km, you need ${decimal(nextKilometre - walked)} km to reach ${decimal(nextKilometre)} km and another ${decimal(total - nextKilometre)} km to finish. Together that is ${decimal(total - walked)} km.`],
    ],
  }
}

export const NUMBER_BONDS_QUESTIONS = {
  idea: [
    ...[6, 2, 8, 5, 3, 9].map(part => missingPart(10, part)),
    ...[[3, 4], [5, 3], [6, 5], [8, 3], [9, 6], [8, 8]].map(parts => joinParts(...parts)),
    ...[13, 17, 11, 15, 18, 14].map(part => missingPart(20, part)),
    missingPart(10, 7),
    missingPart(20, 16),
    joinParts(7, 5),
    joinParts(9, 7),
  ],
  connections: [
    ...[40, 75, 62, 95, 48, 87].map(part => missingPart(100, part)),
    ...[[18, 5], [27, 8], [36, 7], [49, 8], [65, 9], [74, 8]].map(parts => bridgeTen(...parts)),
    ...[120, 155, 182, 198, 135, 176].map(part => missingPart(200, part)),
    missingPart(100, 57),
    missingPart(200, 163),
    bridgeTen(58, 6),
  ],
  sixth: [
    ...[[500, 230], [1000, 485], [500, 175], [2000, 1325], [1000, 560], [2000, 1140]].map(parts => change(...parts)),
    ...[[1500, 375, 225], [1000, 240, 360], [2000, 725, 275], [1200, 345, 455], [1500, 580, 420], [1000, 155, 345]].map(parts => budget(...parts)),
    ...[[550, 175, 115], [600, 245, 130], [750, 340, 140], [450, 120, 145], [700, 260, 215], [850, 315, 245]].map(parts => distance(...parts)),
    change(2000, 1575),
    budget(1800, 465, 335),
    distance(950, 365, 210),
  ],
}
