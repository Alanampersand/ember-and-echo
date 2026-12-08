import { GEMS_PER_TRAY, checkAnswer, trayCount } from './maths.mjs'

const FIVE = 5
const TEN = 10

export function trayMarkup(number, spare = false) {
  return `<button type="button" class="tray" data-tray="${number}" ${spare ? 'hidden' : ''}>
    <span class="tray-number" aria-hidden="true">${number}</span>
    ${'<span class="gem" aria-hidden="true"></span>'.repeat(GEMS_PER_TRAY)}
    <span class="tray-mark" aria-hidden="true"></span>
  </button>`
}

export function trayHintHeading(worked) {
  return `<div id="tray-hint-heading" hidden>
    <p class="kicker">${worked ? 'Worked example' : 'Try it yourself'}</p>
    <h3 tabindex="-1">Make the batch from 5 or 10 trays</h3>
    <div class="actions" role="group" aria-label="Starting number of trays">
      <button class="secondary" type="button" data-start="${FIVE}">Start with five</button>
      <button class="secondary" type="button" data-start="${TEN}">Start with ten</button>
    </div>
  </div>`
}

export function trayHintControls() {
  return `<div id="tray-hint-controls" hidden>
    <div class="actions">
      <button class="secondary" id="move-trays" type="button" hidden></button>
    </div>
    <form id="tray-subtotal-form" novalidate hidden>
      <label for="tray-subtotal"></label>
      <div class="actions">
        <input id="tray-subtotal" class="number-input" type="number" min="0" step="1" inputmode="numeric" autocomplete="off" required aria-describedby="tray-subtotal-status">
        <button class="secondary" type="submit">Check subtotal</button>
      </div>
      <p class="status" id="tray-subtotal-status" role="status"></p>
    </form>
    <button class="secondary" id="show-tray-equation" type="button" hidden>See worked equation</button>
    <div id="tray-equation" hidden>
      <p class="calculation" tabindex="-1"></p>
    </div>
    <button class="text-button" id="close-tray-hint" type="button">Back to your method</button>
  </div>`
}

export function mountTrayHint(stage, target, worked, restoreGrid) {
  const find = selector => stage.querySelector(selector)
  const grid = find('#gem-grid')
  grid.insertAdjacentHTML('beforeend', Array.from({ length: TEN - target }, (_, index) =>
    trayMarkup(target + index + 1, true)).join(''))
  const rows = [...grid.querySelectorAll('[data-tray]')]
  const opener = find('#open-tray-hint')
  const heading = find('#tray-hint-heading')
  const controls = find('#tray-hint-controls')
  const routes = [...heading.querySelectorAll('[data-start]')]
  const instruction = find('#grid-instruction')
  const legend = find('#grid-legend')
  const moveGroup = find('#move-trays')
  const form = find('#tray-subtotal-form')
  const label = form.querySelector('label')
  const input = find('#tray-subtotal')
  const status = find('#tray-subtotal-status')
  const showEquation = find('#show-tray-equation')
  const equation = find('#tray-equation')
  const calculation = equation.querySelector('p')
  const normalPanels = ['#grid-heading', '.method-panel', '#hint', '#next-hint', '#show-worked'].map(find)
  let start = null
  let moved = new Set()
  let checked = false

  const adding = () => start === FIVE
  const movable = tray => adding() ? tray > FIVE && tray <= target : tray > target
  const gemTotal = trays => trays * GEMS_PER_TRAY
  const batchTotal = gemTotal(target)

  function render() {
    const count = adding() ? start + moved.size : start - moved.size
    const change = Math.abs(target - start)
    const complete = count === target
    const action = adding() ? 'Add' : 'Remove'
    const nextMove = worked ? `${action} ${trayCount(change - moved.size)}.` : 'Choose trays to make the batch.'
    instruction.textContent = complete
      ? `You made the ${target}-tray batch. Check the number of gems you moved.`
      : `${trayCount(count)} in the count. Make ${trayCount(target)}. ${nextMove}`
    if (checked) instruction.textContent = 'Your subtotal is right. You can work out the batch total or see the worked equation.'
    legend.textContent = adding()
      ? '✓ In the count · + Ready to add'
      : '✓ Staying in the count · − Spare trays · Dashed trays are out'

    routes.forEach(route => route.setAttribute('aria-pressed', String(Number(route.dataset.start) === start)))
    rows.forEach((row, index) => {
      const tray = index + 1
      const canMove = movable(tray) && !moved.has(tray)
      const included = adding() ? tray <= FIVE || moved.has(tray) : !moved.has(tray)
      row.hidden = adding() && tray > target
      row.disabled = !canMove
      row.classList.toggle('picked', included)
      row.classList.toggle('extra', !included)
      row.classList.toggle('tray-removed', !adding() && !included)
      row.classList.remove('counted')
      row.removeAttribute('aria-pressed')
      row.setAttribute('aria-label', canMove ? `${action} tray ${tray}`
        : `Tray ${tray}, ${included ? 'in the count' : 'removed from the count'}`)
      row.lastElementChild.textContent = canMove || !included ? (adding() ? '+' : '−') : '✓'
    })

    moveGroup.hidden = !worked || moved.size > 0
    moveGroup.textContent = `${action} ${trayCount(change)}`
    form.hidden = !complete || checked
    label.textContent = `How many gems did you ${action.toLowerCase()}?`
    showEquation.hidden = !checked || !equation.hidden
    const changeTotal = gemTotal(change)
    calculation.textContent = `${start} × ${GEMS_PER_TRAY} = ${gemTotal(start)} · ${change} × ${GEMS_PER_TRAY} = ${changeTotal}. ${gemTotal(start)} ${adding() ? '+' : '−'} ${changeTotal} = ${batchTotal}`
  }

  function begin(from) {
    start = from
    moved = new Set()
    checked = false
    equation.hidden = true
    input.value = status.textContent = ''
    input.removeAttribute('aria-invalid')
    render()
  }

  function focusNextMove() {
    const nextControl = rows.find(row => !row.disabled && !row.hidden) ?? input
    nextControl.focus()
  }

  function close(restoreFocus = true) {
    start = null
    opener.setAttribute('aria-expanded', 'false')
    heading.hidden = controls.hidden = true
    normalPanels.forEach(panel => { panel.hidden = false })
    rows.forEach((row, index) => {
      row.hidden = index >= target
      row.classList.remove('tray-removed')
    })
    instruction.removeAttribute('role')
    restoreGrid()
    if (restoreFocus) opener.focus()
  }

  opener.addEventListener('click', () => {
    if (start !== null) {
      close()
      return
    }
    opener.setAttribute('aria-expanded', 'true')
    normalPanels.forEach(panel => { panel.hidden = true })
    find('#regrouping-grid').hidden = find('#go-to-regrouping').hidden = find('#gap-grid-actions').hidden = true
    grid.classList.remove('gap-picking', 'gap-help')
    heading.hidden = controls.hidden = grid.hidden = legend.hidden = false
    instruction.setAttribute('role', 'status')
    begin(FIVE)
    heading.querySelector('h3').focus()
  })
  find('#close-tray-hint').addEventListener('click', () => close())
  routes.forEach(route => route.addEventListener('click', () => {
    const from = Number(route.dataset.start)
    if (from !== start) begin(from)
  }))
  grid.addEventListener('click', event => {
    const row = event.target.closest('[data-tray]')
    if (start === null || !row || row.disabled) return
    moved.add(Number(row.dataset.tray))
    render()
    focusNextMove()
  })
  moveGroup.addEventListener('click', () => {
    moved = new Set(rows.map(row => Number(row.dataset.tray)).filter(movable))
    render()
    input.focus()
  })
  input.addEventListener('input', () => {
    status.textContent = ''
    input.removeAttribute('aria-invalid')
  })
  form.addEventListener('submit', event => {
    event.preventDefault()
    if (start === null || form.hidden) return
    const result = checkAnswer(moved.size, input.valueAsNumber)
    if (result === 'correct') {
      checked = true
      render()
      showEquation.focus()
    } else {
      status.textContent = result === 'invalid' ? 'Enter a whole number of gems.'
        : 'Try again. Count the gems in the trays you moved.'
      input.setAttribute('aria-invalid', 'true')
      input.focus()
    }
  })
  showEquation.addEventListener('click', () => {
    showEquation.hidden = true
    equation.hidden = false
    calculation.focus()
  })
  return { get active() { return start !== null }, close }
}
