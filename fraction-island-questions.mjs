const question = (id, chapter, prompt, equation, factors, answer, hint, solution, unit = '') => ({ id, chapter, prompt, equation, factors, answer, hint, solution, unit })

export const FRACTION_QUESTIONS = [
  question('harbour-01', 'Harbour warm-up · Whole number × fraction', 'Three lantern flashes each last one eighth of a minute. How long are they altogether?', '3 × 1/8 = ?', [[3, 1], [1, 8]], [3, 8], 'Think of three groups of one eighth. Multiply the whole number by the numerator.', '3 × 1/8 = 3/8 minute.', 'minutes'),
  question('harbour-02', 'Harbour warm-up · Whole number × fraction', 'Four flags each use two sevenths of a metre of ribbon. How much ribbon is that altogether?', '4 × 2/7 = ?', [[4, 1], [2, 7]], [8, 7], 'Multiply the number of flags by the numerator. Keep sevenths as the unit.', '4 × 2/7 = 8/7 metres. This is an improper fraction.', 'metres'),
  question('harbour-03', 'Harbour warm-up · Whole number × fraction', 'Four pennants each need three tenths of a metre of thread. How much thread is needed altogether?', '4 × 3/10 = ?', [[4, 1], [3, 10]], [6, 5], 'Multiply the whole number by the numerator, then reduce the fraction.', '4 × 3/10 = 12/10 = 6/5 metres.', 'metres'),
  question('harbour-04', 'Harbour warm-up · Whole number × fraction', 'Three lanterns each use five twelfths of a jar of oil. How many jars is that?', '3 × 5/12 = ?', [[3, 1], [5, 12]], [5, 4], 'Multiply the whole number by the numerator. Simplify your result.', '3 × 5/12 = 15/12 = 5/4 jars.', 'jars'),
  question('open-water-01', 'Open water · A fraction of a fraction', 'What is one half of three fifths?', '1/2 × 3/5 = ?', [[1, 2], [3, 5]], [3, 10], '“Of” means multiply. Multiply the numerators together and the denominators together.', '1/2 × 3/5 = 3/10.'),
  question('open-water-02', 'Open water · A fraction of a fraction', 'What is one third of three eighths?', '1/3 × 3/8 = ?', [[1, 3], [3, 8]], [1, 8], 'Multiply across, then simplify if the numerator and denominator share a factor.', '1/3 × 3/8 = 3/24 = 1/8.'),
  question('open-water-03', 'Open water · A fraction of a fraction', 'Find two thirds of three fifths.', '2/3 × 3/5 = ?', [[2, 3], [3, 5]], [2, 5], 'Multiply across, then look for a common factor in the result.', '2/3 × 3/5 = 6/15 = 2/5.'),
  question('open-water-04', 'Open water · A fraction of a fraction', 'Find three quarters of two fifths.', '3/4 × 2/5 = ?', [[3, 4], [2, 5]], [3, 10], 'Multiply the top numbers and the bottom numbers, then reduce.', '3/4 × 2/5 = 6/20 = 3/10.'),
  question('open-water-05', 'Open water · A fraction of a fraction', 'Find two fifths of five eighths.', '2/5 × 5/8 = ?', [[2, 5], [5, 8]], [1, 4], 'The five in the numerator and denominator can cancel before multiplying.', '2/5 × 5/8 = 10/40 = 1/4.'),
  question('open-water-06', 'Open water · A fraction of a fraction', 'Find three eighths of four fifths.', '3/8 × 4/5 = ?', [[3, 8], [4, 5]], [3, 10], 'Multiply across, then divide the numerator and denominator by their common factor.', '3/8 × 4/5 = 12/40 = 3/10.'),
  question('open-water-07', 'Open water · A fraction of a fraction', 'Find five sixths of three tenths.', '5/6 × 3/10 = ?', [[5, 6], [3, 10]], [1, 4], 'Look for common factors across the two fractions before multiplying.', '5/6 × 3/10 = 15/60 = 1/4.'),
  question('open-water-08', 'Open water · A fraction of a fraction', 'Find four ninths of three eighths.', '4/9 × 3/8 = ?', [[4, 9], [3, 8]], [1, 6], 'Multiply across and simplify the resulting fraction.', '4/9 × 3/8 = 12/72 = 1/6.'),
  question('crosscurrent-01', 'Cross-current · Simplify as you multiply', 'Multiply and give the answer in simplest form.', '7/12 × 6/7 = ?', [[7, 12], [6, 7]], [1, 2], 'Cancel the matching sevens, then simplify six twelfths.', '7/12 × 6/7 = 6/12 = 1/2.'),
  question('crosscurrent-02', 'Cross-current · Simplify as you multiply', 'Multiply and give the answer in simplest form.', '5/8 × 4/15 = ?', [[5, 8], [4, 15]], [1, 6], 'Cancel common factors between the numerators and the other denominators before multiplying.', '5/8 × 4/15 = (1/2) × (1/3) = 1/6.'),
  question('crosscurrent-03', 'Cross-current · Simplify as you multiply', 'Multiply and give the answer in simplest form.', '7/10 × 5/14 = ?', [[7, 10], [5, 14]], [1, 4], 'Cancel seven with fourteen, and five with ten.', '7/10 × 5/14 = (1/2) × (1/2) = 1/4.'),
  question('crosscurrent-04', 'Cross-current · Simplify as you multiply', 'Multiply and give the answer in simplest form.', '5/12 × 6/25 = ?', [[5, 12], [6, 25]], [1, 10], 'Reduce five with twenty-five, and six with twelve.', '5/12 × 6/25 = (1/5) × (1/2) = 1/10.'),
  question('crosscurrent-05', 'Cross-current · Simplify as you multiply', 'Multiply and give the answer in simplest form.', '3/11 × 22/9 = ?', [[3, 11], [22, 9]], [2, 3], 'Twenty-two divided by eleven is two; three ninths reduces to one third.', '3/11 × 22/9 = 1/3 × 2 = 2/3.'),
  question('crosscurrent-06', 'Cross-current · Simplify as you multiply', 'Multiply and give the answer in simplest form.', '9/10 × 5/6 = ?', [[9, 10], [5, 6]], [3, 4], 'Cancel common factors across the fractions before multiplying.', '9/10 × 5/6 = (3/2) × (1/2) = 3/4.'),
  question('island-case-01', 'Island cases · Use what you know', 'The boat’s safe route is three quarters of a nautical mile. It has travelled two fifths of the route. How far has it travelled?', '2/5 × 3/4 = ?', [[2, 5], [3, 4]], [3, 10], 'Find two fifths of three quarters. Your answer is a fraction of a nautical mile.', '2/5 × 3/4 = 6/20 = 3/10 nautical mile.', 'nautical miles'),
  question('island-case-02', 'Island cases · Use what you know', 'A sail patch covers three sevenths of a sail. Echo has stitched two thirds of that patch. What fraction of the whole sail is stitched?', '2/3 × 3/7 = ?', [[2, 3], [3, 7]], [2, 7], 'The stitched part is two thirds of the three-sevenths patch.', '2/3 × 3/7 = 6/21 = 2/7.'),
  question('island-case-03', 'Island cases · Use what you know', 'The island store has five eighths of a basket of fruit. Four fifths of that fruit is ripe. What fraction of a full basket is ripe?', '4/5 × 5/8 = ?', [[4, 5], [5, 8]], [1, 2], 'Find four fifths of the amount in the basket. Cancel the fives if useful.', '4/5 × 5/8 = 20/40 = 1/2 basket.', 'baskets'),
  question('island-case-04', 'Island cases · Use what you know', 'Two sevenths of a map’s markings are still visible. Seven eighths of those show safe water. What fraction of all the markings show safe water?', '7/8 × 2/7 = ?', [[7, 8], [2, 7]], [1, 4], 'Take seven eighths of the two sevenths that remain visible.', '7/8 × 2/7 = 14/56 = 1/4.'),
  question('island-case-05', 'Island cases · Use what you know', 'The lighthouse shines across five sixths of the bay. Only three fifths of that area is safe to sail. What fraction of the whole bay is safe?', '3/5 × 5/6 = ?', [[3, 5], [5, 6]], [1, 2], 'Find three fifths of the lit area, which is five sixths of the bay.', '3/5 × 5/6 = 15/30 = 1/2.'),
  question('high-tide-01', 'High tide · Stretch challenge', 'A map segment is five quarters of a kilometre long. The boat sails two thirds of it. How far has it travelled?', '2/3 × 5/4 = ?', [[2, 3], [5, 4]], [5, 6], 'Multiply across. The result should be less than the full segment.', '2/3 × 5/4 = 10/12 = 5/6 kilometre.', 'kilometres'),
]

export function greatestCommonDivisor(a, b) {
  let left = Math.abs(a)
  let right = Math.abs(b)
  while (right !== 0) {
    const remainder = left % right
    left = right
    right = remainder
  }
  return left || 1
}

export function parseFractionResponse(value) {
  if (typeof value !== 'string') return null
  const text = value.trim()
  const mixed = text.match(/^(\d+)\s+(\d+)\s*\/\s*(\d+)$/)
  if (mixed) {
    const whole = Number(mixed[1])
    const partNumerator = Number(mixed[2])
    const denominator = Number(mixed[3])
    if (!Number.isSafeInteger(whole) || !Number.isSafeInteger(partNumerator)
      || !Number.isSafeInteger(denominator) || denominator === 0) return null
    const numerator = whole * denominator + partNumerator
    if (!Number.isSafeInteger(numerator)) return null
    const divisor = greatestCommonDivisor(numerator, denominator)
    return {
      numerator,
      denominator,
      reducedNumerator: numerator / divisor,
      reducedDenominator: denominator / divisor,
      simplified: whole > 0 && partNumerator > 0 && partNumerator < denominator
        && greatestCommonDivisor(partNumerator, denominator) === 1,
    }
  }
  const match = text.match(/^(\d+)(?:\s*\/\s*(\d+))?$/)
  if (!match) return null
  const numerator = Number(match[1])
  const denominator = match[2] === undefined ? 1 : Number(match[2])
  if (!Number.isSafeInteger(numerator) || !Number.isSafeInteger(denominator) || denominator === 0) return null
  const divisor = greatestCommonDivisor(numerator, denominator)
  return { numerator, denominator, reducedNumerator: numerator / divisor, reducedDenominator: denominator / divisor, simplified: divisor === 1 && !(match[2] !== undefined && denominator === 1) }
}

export function checkFractionResponse(value, expected) {
  const parsed = parseFractionResponse(value)
  if (!parsed) return 'invalid'
  if (parsed.reducedNumerator !== expected[0] || parsed.reducedDenominator !== expected[1]) return 'incorrect'
  return parsed.simplified ? 'correct' : 'simplify'
}
