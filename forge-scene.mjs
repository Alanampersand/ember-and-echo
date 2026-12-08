import { setupLostGem } from './lost-gem.mjs?v=startled-dragons'

const reactions = {
  ember: [
    { transform: 'none' },
    { transform: 'translateY(-4%) rotate(-5deg)', offset: 0.4 },
    { transform: 'rotate(2deg)', offset: 0.72 },
    { transform: 'none' },
  ],
  echo: [
    { transform: 'none' },
    { transform: 'translateY(-3%) rotate(5deg)', offset: 0.4 },
    { transform: 'rotate(-2deg)', offset: 0.72 },
    { transform: 'none' },
  ],
}

const gemBounces = [
  { origin: '46% 58%', launch: -12, apex: 70, height: 84, landing: 120 },
  { origin: '55% 56%', launch: 8, apex: 93, height: 96, landing: 143 },
  { origin: '44% 63%', launch: -5, apex: 61, height: 75, landing: 105 },
  { origin: '53% 61%', launch: 13, apex: 84, height: 90, landing: 131 },
].map(({ origin, launch, apex, height, landing }) =>
  [
    { transform: 'none' },
    { transform: `translateX(${launch}%)`, offset: 0.12 },
    { transform: `translate(${apex}%, -${height}%) rotate(105deg)`, offset: 0.34 },
    { transform: `translate(${landing}%, 48%) rotate(220deg)`, offset: 0.55 },
    { transform: `translate(${Math.round(apex / 3)}%, -22%) rotate(315deg)`, offset: 0.8 },
    { transform: 'rotate(360deg)' },
  ].map(frame => ({ ...frame, transformOrigin: origin })),
)

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
const flashes = [{ filter: 'brightness(1)' }, { filter: 'brightness(1.3)' }, { filter: 'brightness(1)' }]
const tapGemBowl = setupLostGem(reducedMotion)

for (const button of document.querySelectorAll('[data-forge-action]')) {
  const action = button.dataset.forgeAction
  const sprite = document.querySelector(`.${action}-sprite`)
  let reaction
  function animate(frames) {
    reaction = sprite.animate(reducedMotion.matches ? flashes : frames, {
      duration: reducedMotion.matches ? 320 : 720,
      easing: 'ease-in-out',
    })
  }
  button.addEventListener('click', event => {
    reaction?.cancel()
    if (action === 'gem') {
      tapGemBowl(event, press => animate(gemBounces[press - 1]))
    } else {
      animate(reactions[action])
    }
  })
  reducedMotion.addEventListener('change', () => reaction?.cancel())
}
