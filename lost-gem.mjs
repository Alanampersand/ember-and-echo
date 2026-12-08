import { playDragonEffect, playGemClink } from './game-audio.mjs?v=startled-dragons'
import { createGemMaze } from './gem-maze.mjs?v=lost-gem-maze'
import { dropGem, getGemRecovery, recoverGem } from './gem-score.mjs?v=starter'

const pendingClue = 'Oh no! One Gem fell out of the bowl. Look for its glow at the bottom of the page.'

export function setupLostGem(reducedMotion) {
  const clue = document.querySelector('#lost-gem-clue')
  const landing = document.querySelector('#lost-gem-landing')
  const target = landing.querySelector('button')
  const targetLabel = target.querySelector('span')
  const bowlGem = document.querySelector('.gem-sprite')
  const cards = [...document.querySelectorAll('.home-overview .subject-card')]
  const dragons = [...document.querySelectorAll('.ember-sprite, .echo-sprite')]
  let presses = 0
  let dropping = false
  let state
  let stopFlight

  const maze = createGemMaze(async token => {
    if (!token) return 'replay'
    try {
      return await recoverGem(token)
    } catch {
      return 'unavailable'
    }
  })

  function render() {
    const { state: next, bonus } = getGemRecovery()
    if (next !== state) stopFlight?.()
    landing.hidden = next === 'ready'
    bowlGem.style.visibility = next === 'pending' ? 'hidden' : ''
    targetLabel.textContent = next === 'recovered' ? 'Replay the Gem maze' : 'Recover the lost Gem'
    target.classList.toggle('gem-found', next === 'recovered')
    if (next !== state) {
      presses = 0
      clue.textContent = next === 'pending' ? pendingClue : ''
      if (next === 'recovered') {
        clue.textContent = `Lost Gem found. The treasure trove added ${bonus} bonus Gems.`
      }
      state = next
    }
  }

  function animateDrop(hiddenDuringFlight = landing) {
    const start = bowlGem.getBoundingClientRect()
    const size = Math.max(22, start.width)
    const flight = bowlGem.cloneNode()
    flight.className = 'gem-drop-flight'
    flight.style.visibility = ''
    flight.style.width = `${size}px`
    document.body.append(flight)
    hiddenDuringFlight.classList.add('gem-in-flight')

    const end = target.querySelector('img').getBoundingClientRect()
    const [first, second] = cards.map(card => card.getBoundingClientRect())
    const firstHit = first.left + first.width * 0.78
    const secondHit = second.left + second.width * 0.43
    const endX = end.left + end.width / 2
    const endY = end.top + end.height / 2
    const points = [
      [start.left + start.width / 2, start.top + start.height / 2, 0, 0],
      [start.left + size * 2, start.bottom + 8, 0.28, 0.10],
      [firstHit, first.top - size / 2, 1.24, 0.29],
      [firstHit - 41, first.top - 35, 1.58, 0.36],
      [secondHit, second.top - size / 2, 2.37, 0.51],
      [secondHit + 45, second.top - 29, 2.71, 0.59],
      [Math.min(innerWidth - 22, second.right + 12), second.bottom + 51, 3.48, 0.72],
      [endX - 29, endY - 61, 4.53, 0.88],
      [endX + 8, endY - 5, 4.97, 0.97],
      [endX, endY, 5, 1],
    ]
    const duration = 2450
    const animation = flight.animate(points.map(([x, y, turns, offset]) => ({
      transform: `translate(${x + scrollX - size / 2}px, ${y + scrollY - size / 2}px) rotate(${turns}turn)`,
      offset,
    })), { duration })
    const impacts = cards.map((card, index) => card.animate([
      { borderColor: '#f8c287', boxShadow: '0 0 19px #f8c28755' },
      { borderColor: '', boxShadow: '' },
    ], { duration: 300, delay: duration * points[index === 0 ? 2 : 4][3], easing: 'ease-out' }))

    stopFlight = () => {
      animation.onfinish = null
      animation.cancel()
      for (const impact of impacts) impact.cancel()
      flight.remove()
      hiddenDuringFlight.classList.remove('gem-in-flight')
      stopFlight = undefined
    }
    animation.onfinish = stopFlight
  }

  function react() {
    for (const dragon of dragons) {
      for (const animation of dragon.getAnimations()) animation.cancel()
      dragon.animate(reducedMotion.matches ? [
        { filter: 'brightness(1)' },
        { filter: 'brightness(1.15)' },
        { filter: 'brightness(1)' },
      ] : [
        { transform: 'none', '--startled': '0', easing: 'ease-out' },
        { transform: 'scaleY(1.035)', '--startled': '1', offset: 0.16 },
        { transform: 'scaleY(1.015)', '--startled': '1', offset: 0.53 },
        { transform: 'none', '--startled': '0' },
      ], { duration: reducedMotion.matches ? 320 : 760 })
    }
  }

  async function tryDrop(event) {
    dropping = true
    let outcome
    try {
      outcome = await dropGem()
    } catch {
      outcome = 'unavailable'
    } finally {
      dropping = false
    }
    if (outcome === 'unavailable') {
      clue.textContent = 'The bowl couldn’t save a lost Gem. Try tapping again.'
    } else if (outcome === 'dropped') {
      react()
      if (!reducedMotion.matches) animateDrop()
      playDragonEffect(event, 'distressed')
    }
  }

  function replayTumble(event) {
    presses = 0
    react()
    playDragonEffect(event, 'distressed')
    if (!reducedMotion.matches) animateDrop(bowlGem)
  }

  target.addEventListener('click', () => {
    const current = getGemRecovery()
    if (current.state === 'ready') return
    stopFlight?.()
    maze.open(current)
  })
  document.addEventListener('gem-recovery-change', render)
  document.addEventListener('game-progress-reset', () => {
    presses = 0
    clue.textContent = ''
  })
  reducedMotion.addEventListener('change', () => {
    stopFlight?.()
    for (const dragon of dragons) {
      for (const animation of dragon.getAnimations()) animation.cancel()
    }
  })
  window.addEventListener('resize', () => stopFlight?.())
  render()

  return (event, bounce) => {
    if (state === 'pending' || dropping || stopFlight) return true
    presses = Math.min(presses + 1, 5)
    if (presses === 5) {
      if (state === 'recovered') replayTumble(event)
      else void tryDrop(event)
      return true
    }
    bounce?.(presses)
    playGemClink(event)
    return false
  }
}
