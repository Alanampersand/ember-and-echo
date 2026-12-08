import { TREASURE_GEMS } from './gems.mjs?v=zero-gem'

const maze = [
  'S..#..G',
  '##.#.##',
  '.......',
  '.##.##.',
  '.......',
]

const directions = {
  ArrowLeft: [-1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
  ArrowRight: [1, 0],
}

export function createGemMaze(onFinish) {
  const dialog = document.querySelector('#gem-maze')
  const title = dialog.querySelector('h2')
  const play = dialog.querySelector('#gem-maze-play')
  const board = dialog.querySelector('#gem-maze-board')
  const position = dialog.querySelector('#gem-maze-position')
  const result = dialog.querySelector('#gem-maze-result')
  const resultTitle = result.querySelector('h3')
  const restored = result.querySelector('#gem-maze-restored')
  const bonus = result.querySelector('#gem-maze-bonus')
  const error = result.querySelector('#gem-maze-error')
  const retry = result.querySelector('#retry-gem-recovery')
  const controls = dialog.querySelector('.gem-maze-directions')
  const dragon = new Image()
  dragon.src = 'assets/forge-ember.webp'
  dragon.alt = ''

  let start
  const cells = maze.map((row, y) => [...row].map((tile, x) => {
    const cell = document.createElement('div')
    cell.className = tile === '#' ? 'maze-wall' : 'maze-path'
    cell.setAttribute('aria-hidden', 'true')
    if (tile === 'S') start = [x, y]
    if (tile === 'G') {
      const gem = new Image()
      gem.src = 'assets/forge-gem.webp'
      gem.alt = ''
      cell.classList.add('maze-goal')
      cell.append(gem)
      board.setAttribute('aria-label', `Maze board. The Gem is at row ${y + 1}, column ${x + 1}.`)
    }
    board.append(cell)
    return cell
  }))
  board.style.setProperty('--maze-columns', maze[0].length)

  let x, y
  let attempt

  function canMove(dx, dy) {
    const tile = maze[y + dy]?.[x + dx]
    return tile !== undefined && tile !== '#'
  }

  function announce(message = '') {
    const moves = Object.entries(directions)
      .filter(([, [dx, dy]]) => canMove(dx, dy))
      .map(([key]) => key.slice(5).toLowerCase())
    position.textContent = `${message}Row ${y + 1}, column ${x + 1}. You can move ${moves.join(' or ')}.`
  }

  function showDragon() {
    cells[y][x].append(dragon)
  }

  async function finish() {
    const current = attempt
    if (current.saving) return
    current.saving = true
    retry.disabled = true
    const outcome = await onFinish(current.token)
    if (attempt !== current) return
    current.saving = false
    retry.disabled = false
    play.hidden = true
    result.hidden = false
    resultTitle.textContent = outcome === 'replay' ? 'Maze complete!' : 'You reached the Gem!'
    restored.textContent = outcome === 'recovered' && current.deducted
      ? 'Lost Gem returned · 1 Gem restored to your score.'
      : ''
    bonus.textContent = outcome === 'recovered' ? `Treasure trove found · ${TREASURE_GEMS} bonus Gems added!` : ''
    error.textContent = outcome === 'unavailable'
      ? 'Your browser couldn’t save the recovery. Try again to put the Gem back.'
      : ''
    if (outcome === 'stale') resultTitle.textContent = 'This Gem is no longer lost.'
    retry.hidden = outcome !== 'unavailable'
    if (dialog.open) resultTitle.focus()
  }

  function move(dx, dy, speak = false) {
    if (play.hidden || attempt.saving) return false
    if (!canMove(dx, dy)) {
      if (speak) announce('A wall blocks the way. ')
      return false
    }
    x += dx
    y += dy
    showDragon()
    if (maze[y][x] === 'G') void finish()
    else if (speak) announce()
    return true
  }

  function guide(event) {
    const { left, top, width, height } = board.getBoundingClientRect()
    const targetX = Math.floor((event.clientX - left) / width * maze[0].length)
    const targetY = Math.floor((event.clientY - top) / height * maze.length)
    if (!maze[targetY]?.[targetX]) return
    // Follow straight passes over adjacent cells and stop at the first wall.
    if (targetY === y) {
      while (x !== targetX && move(Math.sign(targetX - x), 0)) {}
    } else if (targetX === x) {
      while (y !== targetY && move(0, Math.sign(targetY - y))) {}
    }
  }

  board.addEventListener('pointerdown', event => {
    if (!event.isPrimary) return
    if (event.pointerType !== 'mouse') board.setPointerCapture(event.pointerId)
    guide(event)
  })
  board.addEventListener('pointermove', event => {
    if (event.isPrimary && (event.pointerType === 'mouse' || board.hasPointerCapture(event.pointerId))) guide(event)
  })
  board.addEventListener('focus', () => announce())
  dialog.addEventListener('keydown', event => {
    const direction = directions[event.key]
    if (!direction || (event.target !== board && !controls.contains(event.target))) return
    event.preventDefault()
    move(...direction, true)
  })
  for (const button of controls.querySelectorAll('button')) {
    button.addEventListener('click', () => move(...directions['Arrow' + button.dataset.direction], true))
  }
  retry.addEventListener('click', finish)

  return {
    open({ token, deducted } = {}) {
      attempt = { token, deducted, saving: false }
      x = start[0]
      y = start[1]
      showDragon()
      position.textContent = ''
      title.textContent = token ? 'The Lost Gem' : 'Replay the Gem maze'
      result.hidden = true
      play.hidden = false
      dialog.showModal()
      board.focus()
      announce()
    },
  }
}
