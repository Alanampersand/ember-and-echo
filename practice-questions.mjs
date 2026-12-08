export const PRACTICE_LEVELS = [
  { id: 'idea', title: 'Build the idea', description: 'Make equal groups, share gems and count arrays.' },
  { id: 'connections', title: 'Make connections', description: 'Use related facts, split products and find missing factors.' },
  { id: 'sixth', title: 'Sixth Class', description: 'Choose strategies for multi-step problems, decimals and remainders.' },
]

function question(id, skill, prompt, unit, answer, hint, methods, array) {
  const visual = array?.every(size => size <= 10) ? array : undefined
  return { id, skill, prompt, unit, answer, hint, methods, array: visual }
}

function groups(id, trays, gems) {
  const total = trays * gems
  return question(id, 'Equal groups',
    `Ember puts ${gems} gems on each of ${trays} trays. How many gems are there altogether?`, 'Gems', total,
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
    ], [trays, gems])
}

function roundUp(id, total, capacity) {
  const full = Math.floor(total / capacity)
  const remainder = total % capacity
  return question(id, 'Interpret a remainder',
    `Ember needs to carry ${total} gems. Each box holds up to ${capacity} gems. What is the fewest boxes needed?`,
    'Boxes', full + 1, 'Think about what needs to happen to the gems left over after filling the boxes.',
    [
      ['Divide and interpret the remainder', `${total} ÷ ${capacity} gives ${full} full boxes with ${remainder} gems left over. Use one more box, making ${full + 1} in all.`],
      ['Compare capacities', `${full} × ${capacity} = ${full * capacity} spaces, which is too few. ${full + 1} × ${capacity} = ${(full + 1) * capacity} spaces, which is enough.`],
    ])
}

function share(id, trays, gems) {
  const total = trays * gems
  return question(id, 'Share equally',
    `Share ${total} gems equally among ${trays} trays. How many gems go on each tray?`, 'Gems per tray', gems,
    `Giving one gem to each tray uses ${trays} gems. Imagine repeating that until all the gems are used.`,
    [
      ['Deal one at a time', `Each round shares ${trays} gems. ${gems} rounds use up ${total} gems and put ${gems} on each tray.`],
      ['Find the missing factor', `${trays} × ${gems} = ${total}, so ${total} ÷ ${trays} = ${gems} gems per tray.`],
    ], [trays, gems])
}

function pack(id, trays, gems) {
  const total = trays * gems
  return question(id, 'Count equal groups',
    `Pack ${total} gems into trays with exactly ${gems} on each. How many trays will be filled?`, 'Trays', trays,
    `Count up in jumps of ${gems} until you reach ${total}. Count the jumps.`,
    [
      ['Take away one tray at a time', `${total} − ${Array(trays).fill(gems).join(' − ')} = 0. You filled ${trays} trays.`],
      ['Use multiplication', `${trays} × ${gems} = ${total}, so ${total} ÷ ${gems} = ${trays} filled trays.`],
    ], [trays, gems])
}

function array(id, rows, columns) {
  const total = rows * columns
  return question(id, 'Read an array',
    `A gem mosaic has ${rows} rows and ${columns} columns, with one gem in each spot. How many gems are in the mosaic?`, 'Gems', total,
    'Choose whether to count in rows or in columns. How many gems are in each?',
    [
      ['Count the rows', `${rows} rows of ${columns} give ${rows} × ${columns} = ${total}.`],
      ['Count the columns', `${columns} columns of ${rows} give ${columns} × ${rows} = ${total}.`],
    ], [rows, columns])
}

function splitProduct(id, trays, gems) {
  const total = trays * gems
  const tens = Math.floor(trays / 10) * 10
  const ones = trays - tens
  const friendly = tens + 10
  return question(id, 'Split or adjust a product',
    `What is ${trays} × ${gems}?`, 'Product', total,
    `Start with ${tens} × ${gems}. How much is left to multiply?`,
    [
      ['Split into tens and ones', `${tens} × ${gems} + ${ones} × ${gems} = ${tens * gems} + ${ones * gems} = ${total}.`],
      ['Use a friendly number', `${friendly} × ${gems} = ${friendly * gems}. Subtract the extra ${friendly - trays} × ${gems} to get ${total}.`],
    ])
}

function divideInParts(id, divisor, first, second) {
  const left = divisor * first
  const right = divisor * second
  const total = left + right
  return question(id, 'Partition a dividend',
    `What is ${total} ÷ ${divisor}?`, 'Quotient', first + second,
    `Look for a multiple of ${divisor} near ${total} that you already know.`,
    [
      ['Split into two known multiples', `${left} ÷ ${divisor} = ${first} and ${right} ÷ ${divisor} = ${second}. Add the quotients to get ${first + second}.`],
      ['Think in reverse', `${divisor} × ${first + second} = ${total}, so ${total} ÷ ${divisor} = ${first + second}.`],
    ])
}

function compareGroups(id, small, multiplier) {
  const large = small * multiplier
  return question(id, 'Multiplicative comparison',
    `A small lantern uses ${small} gems. A large lantern uses ${large} gems. How many times as many gems does the large lantern use?`, 'Times as many', multiplier,
    `Find how many groups of ${small} fit into ${large}.`,
    [
      ['Count in equal jumps', `${Array.from({ length: multiplier }, (_, i) => small * (i + 1)).join(', ')}. It takes ${multiplier} jumps.`],
      ['Divide to compare', `${large} ÷ ${small} = ${multiplier}, so the large lantern uses ${multiplier} times as many gems.`],
    ], [multiplier, small])
}

export const PRACTICE_QUESTIONS = {
  idea: [
    groups('four-trays', 4, 3),
    share('share-15', 3, 5),
    pack('pack-20', 5, 4),
    array('mosaic-3-6', 3, 6),
    question('equal-or-unequal', 'Recognise equal groups',
      'Three trays hold 4, 4 and 2 gems. How many gems must you add to the last tray so all three trays hold 4 each?',
      'Gems to add', 2, 'Compare the last tray with either of the full trays.',
      [
        ['Complete the last tray', 'The last tray has 2 gems. Count up from 2 to 4 to find the 2 missing gems.'],
        ['Compare the totals', 'Three full trays hold 12. There are 4 + 4 + 2 = 10 gems now, so 12 − 10 = 2 more are needed.'],
      ]),
    groups('six-trays', 6, 2),
    share('share-24', 4, 6),
    pack('pack-21', 3, 7),
    array('mosaic-2-9', 2, 9),
    question('double-five', 'Double a group',
      'Ember has 5 trays with 3 gems on each. A second stack is just like the first. How many gems are in both stacks together?',
      'Gems', 30, 'Find the gems in one stack, then use the fact that both stacks match.',
      [
        ['Double the gems', '5 × 3 = 15 gems in one stack. Double 15 to get 30.'],
        ['Double the trays', '5 + 5 = 10 trays. Count 3 per tray to get 10 × 3 = 30.'],
      ], [10, 3]),
    pack('pack-32', 8, 4),
    share('share-28', 7, 4),
    array('mosaic-5-7', 5, 7),
    question('one-tray-more', 'Build on a known group',
      'Five trays of 6 gems hold 30 gems. Ember adds one more tray of 6. How many gems are there now?',
      'Gems', 36, 'The first 30 gems are already counted. How many are new?',
      [
        ['Add one group', '30 + 6 = 36 gems.'],
        ['Use a double', 'Six trays can be split into two groups of three. 3 × 6 = 18, and 18 + 18 = 36.'],
      ], [6, 6]),
    groups('eight-trays', 8, 3),
    share('share-42', 6, 7),
    pack('pack-45', 9, 5),
    array('mosaic-4-8', 4, 8),
    groups('four-trays-of-nine', 4, 9),
    share('share-48', 6, 8),
    pack('pack-40', 8, 5),
    array('mosaic-7-7', 7, 7),
  ],
  connections: [
    missingFactor('missing-six', 4, 6),
    splitProduct('split-14-6', 14, 6),
    divideInParts('partition-72', 6, 10, 2),
    compareGroups('compare-28-7', 7, 4),
    question('same-product', 'Use equivalence',
      '6 × 8 and 3 × □ have the same product. What number fills the box?',
      'Missing number', 16, 'There are half as many groups in 3 × □. What happens to the size of each group?',
      [
        ['Halve and double', 'Halve the 6 groups to 3, and double 8 to 16 to keep the same total.'],
        ['Find then share the total', '6 × 8 = 48. Share 48 by 3 to get 16.'],
      ], [6, 8]),
    question('near-ten', 'Use a nearby fact',
      'Use a fact you know to work out 9 × 7.', 'Product', 63,
      'Try a fact with one more group of 7, or split 9 into 5 and 4.',
      [
        ['Subtract from ten groups', '10 × 7 = 70. Subtract one group of 7 to get 63.'],
        ['Split the nine groups', '5 × 7 = 35 and 4 × 7 = 28. Together they make 63.'],
      ], [9, 7]),
    divideInParts('partition-91', 7, 10, 3),
    compareGroups('compare-54-9', 9, 6),
    missingFactor('missing-12', 8, 12),
    question('inverse-81', 'Connect inverse facts',
      'You know 10 × 7 = 70. What is 63 ÷ 7?', 'Quotient', 9,
      'Compare 70 and 63. How would you adjust the number of groups of 7?',
      [
        ['Build on the known fact', 'Ten groups of 7 make 70. One fewer group makes 63, so 63 ÷ 7 = 9.'],
        ['Split into easier multiples', '63 is 35 + 28. That is five groups of 7 plus four more, making nine groups.'],
      ], [9, 7]),
    splitProduct('split-18-7', 18, 7),
    question('scale-both', 'Scale a division fact',
      'Work out 48 ÷ 12. How can 24 ÷ 6 help?', 'Quotient', 4,
      'Compare 48 with 24 and 12 with 6.',
      [
        ['Double both numbers', '24 ÷ 6 = 4. Double the total and the group size. The same 4 groups still fit.'],
        ['Check with multiplication', '4 × 12 = 48, which confirms 48 ÷ 12 = 4.'],
      ]),
    divideInParts('partition-156', 12, 10, 3),
    compareGroups('compare-96-12', 12, 8),
    missingFactor('missing-14', 7, 14),
    question('two-factors', 'Find factor pairs',
      'A mosaic has 36 gems arranged in equal rows. There are more than 4 but fewer than 8 rows. How many rows are there?',
      'Rows', 6, 'Try dividing by each possible number of rows. Which division has no remainder?',
      [
        ['Use a square fact', '6 × 6 = 36, so 6 rows of 6 work. The 5 and 7 times tables do not contain 36.'],
        ['Check for remainders', '36 ÷ 5 leaves 1, 36 ÷ 6 leaves 0, and 36 ÷ 7 leaves 1. Only 6 uses every gem.'],
      ], [6, 6]),
    splitProduct('split-27-4', 27, 4),
    question('missing-divisor', 'Find the group size',
      '48 ÷ □ = 6. What is the divisor?', 'Missing number', 8,
      'If there are 6 equal groups in 48, how many are in each group?',
      [
        ['Share the total', '48 ÷ 6 = 8, so each of the 6 groups has 8.'],
        ['Check the factor pair', '6 × 8 = 48. The factor paired with the quotient 6 is 8.'],
      ], [6, 8]),
    splitProduct('split-16-8', 16, 8),
    missingFactor('missing-13', 9, 13),
    divideInParts('partition-135', 9, 10, 5),
  ],
  sixth: [
    roundUp('carry-95', 95, 8),
    question('full-packs', 'Interpret a remainder',
      'Ember has 95 gems and sells only full packs of 8. How many packs can be sold?',
      'Full packs', 11, 'Decide whether the leftover gems make a pack that can be sold.',
      [
        ['Divide and interpret the remainder', '95 ÷ 8 gives 11 full packs with 7 gems left over. Only the 11 full packs can be sold.'],
        ['Compare nearby products', '11 × 8 = 88 and 12 × 8 = 96. There are enough gems for 11 packs.'],
      ]),
    question('decimal-cost', 'Multiply a decimal',
      'One ribbon costs €1.25. How much do 8 identical ribbons cost?', 'Euro', 10,
      'Split €1.25 into €1 and 25 cent, or work entirely in cent.',
      [
        ['Split euros and cent', '8 × €1 = €8 and 8 × 25 cent = €2, making €10.'],
        ['Use a benchmark', 'Four lots of €1.25 make €5. Double that for eight ribbons to get €10.'],
      ]),
    question('two-stage-share', 'Multiply then divide',
      'Six boxes of 18 gems are shared equally among 9 makers. How many gems does each maker get?',
      'Gems per maker', 12, 'Find the total first, or share each box separately.',
      [
        ['Find then share the total', '6 × 18 = 108 gems. 108 ÷ 9 = 12 per maker.'],
        ['Share one box at a time', '18 ÷ 9 = 2 each from every box. Six boxes give each maker 6 × 2 = 12.'],
      ]),
    question('decimal-share', 'Divide a decimal',
      'Split 7.5 metres of ribbon into 6 equal pieces. How long is each piece?',
      'Metres per piece', 1.25, 'Try splitting 7.5 into 6 metres and 1.5 metres.',
      [
        ['Split the length', '6 ÷ 6 = 1 and 1.5 ÷ 6 = 0.25, giving 1.25 metres each.'],
        ['Change units', '7.5 metres is 750 cm. 750 ÷ 6 = 125 cm, or 1.25 metres.'],
      ]),
    question('how-many-left', 'Find the remainder',
      'There are 143 gems. Fill as many bags of 12 as you can. How many gems are left unpacked?',
      'Gems left', 11, 'Which multiple of 12 is closest to 143 without going over?',
      [
        ['Subtract the largest full batch', '11 × 12 = 132, so 143 − 132 = 11 gems remain.'],
        ['Use a nearby multiple', '12 × 12 = 144, one more than you have. Fill one fewer bag and leave 12 − 1 = 11 gems.'],
      ]),
    question('unit-price', 'Compare unit rates',
      'One offer is 6 lamps for €15. Another is 4 lamps for €9. What is the lower price per lamp?',
      'Euro per lamp', 2.25, 'Work out the cost of just one lamp for each offer.',
      [
        ['Find both unit prices', '€15 ÷ 6 = €2.50 and €9 ÷ 4 = €2.25. The lower price is €2.25.'],
        ['Compare equal quantities', 'Twelve lamps cost €30 in the first offer and €27 in the second. €27 ÷ 12 = €2.25.'],
      ]),
    question('bulk-product', 'Multiply two two-digit numbers',
      'There are 24 shelves with 18 lanterns on each shelf. How many lanterns are there?',
      'Lanterns', 432, 'Try splitting 18 into 10 and 8, or adjusting from 20.',
      [
        ['Split into tens and ones', '24 × 10 + 24 × 8 = 240 + 192 = 432.'],
        ['Compensate from twenty', '24 × 20 = 480. Subtract 24 × 2 = 48 to get 432.'],
      ]),
    question('divide-by-two-digits', 'Divide by a two-digit number',
      '672 gems are divided equally among 24 makers. How many does each maker get?',
      'Gems per maker', 28, 'Find how many gems it takes to give every maker 20.',
      [
        ['Use partial quotients', 'Give each maker 20 using 480 gems. The 192 remaining give each maker 8 more, making 28 each.'],
        ['Factorise the divisor', '24 = 6 × 4. Divide 672 by 6 to get 112, then 112 by 4 to get 28.'],
      ]),
    roundUp('carry-157', 157, 12),
    question('fraction-of-batch', 'Find a fractional part',
      'Three quarters of 84 gems are blue. How many gems are blue?',
      'Blue gems', 63, 'Find one quarter by sharing into four equal groups.',
      [
        ['Find one quarter first', '84 ÷ 4 = 21. Three of those groups make 3 × 21 = 63.'],
        ['Subtract the other quarter', 'One quarter is 21 gems. Take those away from 84 to leave 63 blue gems.'],
      ]),
    question('decimal-batches', 'Scale by a decimal',
      'One flask holds 0.75 litres. How many litres do 12 full flasks hold?',
      'Litres', 9, 'Look for a number of flasks that makes a whole number of litres.',
      [
        ['Group four flasks', '4 × 0.75 = 3 litres. Twelve flasks make three such groups, or 9 litres.'],
        ['Subtract a quarter each', 'Twelve 1-litre flasks would hold 12 litres. Take off twelve quarters, or 3 litres, to get 9.'],
      ]),
    question('left-after-sharing', 'Subtract then divide',
      'Ember keeps 18 of 150 gems and gives the rest equally to 12 makers. How many gems does each maker get?',
      'Gems per maker', 11, 'Work out the number of gems that are actually shared.',
      [
        ['Subtract then share', '150 − 18 = 132 and 132 ÷ 12 = 11.'],
        ['Build equal shares', 'Start with 10 each. That uses 120 gems. Put aside Ember’s 18 and share the final 12 as one more each.'],
      ]),
    question('number-of-pieces', 'Divide by a decimal',
      'A ribbon is 9 metres long. How many pieces of 0.75 metres can you cut from it?',
      'Pieces', 12, 'Change the lengths to centimetres, or think in quarters of a metre.',
      [
        ['Use quarter-metres', '9 metres contains 36 quarters. Each piece takes 3 quarters, so 36 ÷ 3 = 12 pieces.'],
        ['Build up from a known group', 'Four pieces use 4 × 0.75 = 3 metres. Nine metres makes three groups of four pieces.'],
      ]),
    question('budget', 'Combine multiplication and division',
      'You have €50. You buy 3 lanterns at €8 each. How many whole packs of gems at €6 each can you buy with the remaining money?',
      'Packs', 4, 'Find the money left after buying the lanterns.',
      [
        ['Spend then divide', 'The lanterns cost €24, leaving €26. Four packs cost €24 and there is €2 left.'],
        ['Compare total costs', 'Three lanterns and four packs cost €48. A fifth pack would take the total to €54.'],
      ]),
    question('scale-recipe', 'Scale in two steps',
      'A dye recipe uses 18 grams of powder for 12 gems. How many grams are needed for 30 gems at the same rate?',
      'Grams', 45, 'Find the amount for 6 gems, then build up to 30.',
      [
        ['Scale through a smaller batch', 'Six gems use 18 ÷ 2 = 9 grams. Five batches of six need 5 × 9 = 45 grams.'],
        ['Find the unit rate', 'Each gem needs 18 ÷ 12 = 1.5 grams. 30 × 1.5 = 45 grams.'],
      ]),
    question('decimal-area', 'Multiply two decimals',
      'A rectangular banner is 2.5 metres long and 1.8 metres wide. What is its area?',
      'Square metres', 4.5, 'Use 1.8 as 2 − 0.2, or split 2.5 into 2 and 0.5.',
      [
        ['Adjust from two metres', '2.5 × 2 = 5 square metres. Subtract 2.5 × 0.2 = 0.5 to get 4.5.'],
        ['Split the length', '2 × 1.8 = 3.6 and 0.5 × 1.8 = 0.9. Add them for 4.5 square metres.'],
      ]),
    question('fractional-remainder', 'Share a remainder exactly',
      'Three makers share 14 metres of ribbon equally. How many centimetres, rounded to the nearest centimetre, does each maker get?',
      'Centimetres', 467, 'Convert all 14 metres to centimetres before dividing and rounding.',
      [
        ['Divide in centimetres', '14 metres is 1,400 cm. 1,400 ÷ 3 = 466⅔ cm, which rounds to 467 cm.'],
        ['Divide in metres', '12 metres gives 4 metres each. The last 2 metres gives another ⅔ metre, about 67 cm each.'],
      ]),
    roundUp('carry-182', 182, 15),
    question('cord-pieces', 'Divide by a decimal',
      'A cord is 8.4 metres long. How many pieces of 0.6 metres can you cut from it?',
      'Pieces', 14, 'Use tenths of a metre for both lengths, or find how much cord ten pieces use.',
      [
        ['Count in tenths', '8.4 metres is 84 tenths. Each piece takes 6 tenths, so 84 ÷ 6 = 14 pieces.'],
        ['Build on ten pieces', 'Ten pieces use 6 metres. The remaining 2.4 metres make four more pieces, for 14 in all.'],
      ]),
    question('share-lantern-beads', 'Multiply then divide',
      'Eight pouches hold 21 beads each. Seven makers share all the beads equally. How many beads does each maker get?',
      'Beads per maker', 24, 'Find the total first, or find what one maker gets from a single pouch.',
      [
        ['Find then share the total', '8 × 21 = 168 beads. 168 ÷ 7 = 24 per maker.'],
        ['Share one pouch at a time', '21 ÷ 7 = 3 beads per maker from each pouch. Eight pouches give each maker 8 × 3 = 24.'],
      ]),
  ],
}
