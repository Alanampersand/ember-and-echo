import { setupLostGem } from './lost-gem.mjs'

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
  gem: [
    { transform: 'none' },
    { transform: 'translate(80%, -80%) rotate(105deg)', offset: 0.34 },
    { transform: 'translate(135%, 55%) rotate(220deg)', offset: 0.55 },
    { transform: 'translate(30%, -22%) rotate(315deg)', offset: 0.8 },
    { transform: 'rotate(360deg)' },
  ],
}

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
const flashes = [{ filter: 'brightness(1)' }, { filter: 'brightness(1.3)' }, { filter: 'brightness(1)' }]
const tapGemBowl = setupLostGem(reducedMotion)

for (const button of document.querySelectorAll('[data-forge-action]')) {
  const action = button.dataset.forgeAction
  const sprite = document.querySelector(`.${action}-sprite`)
  let reaction
  button.addEventListener('click', event => {
    reaction?.cancel()
    if (action === 'gem' && tapGemBowl(event)) return
    reaction = sprite.animate(reducedMotion.matches ? flashes : reactions[action], {
      duration: reducedMotion.matches ? 320 : 720,
      easing: 'ease-in-out',
    })
  })
  reducedMotion.addEventListener('change', () => reaction?.cancel())
}
