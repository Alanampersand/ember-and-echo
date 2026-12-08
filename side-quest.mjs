import { GEMS_PER_TRAY } from './maths.mjs'

export function trayModelMarkup() {
  const groups = ['First five trays', 'Five more trays']
  return `<figure class="tray-model">
    <figcaption>
      <h3 data-tray-heading tabindex="-1">Start with five trays</h3>
      <p>Each tray holds ${GEMS_PER_TRAY} gems.</p>
    </figcaption>
    <div class="tray-model-groups">
      ${groups.map((label, group) => `<div class="tray-model-group" role="img"
        aria-label="${label}, with ${GEMS_PER_TRAY} gems per tray" ${group ? 'data-double hidden' : ''}>
        <p aria-hidden="true">${label}</p>
        ${Array.from({ length: 5 }, (_, index) => `<div class="tray ${group ? 'extra' : ''}" aria-hidden="true">
          <span class="tray-number">${group * 5 + index + 1}</span>
          ${'<span class="gem"></span>'.repeat(GEMS_PER_TRAY)}
        </div>`).join('')}
      </div>`).join('')}
    </div>
    <div class="tray-model-facts" data-tray-facts hidden>
      <h3 tabindex="-1">Worked example with eight gems per tray</h3>
      <p>Five trays <strong>5 × ${GEMS_PER_TRAY} = ${5 * GEMS_PER_TRAY}</strong></p>
      <p>Ten trays <strong>10 × ${GEMS_PER_TRAY} = ${10 * GEMS_PER_TRAY}</strong></p>
      <p>Double ${5 * GEMS_PER_TRAY} to get ${10 * GEMS_PER_TRAY}.</p>
    </div>
    <button class="secondary" data-tray-next type="button">Add five more trays</button>
  </figure>`
}

export function mountTrayModel(container, onFacts = () => {}) {
  container.innerHTML = trayModelMarkup()
  const heading = container.querySelector('[data-tray-heading]')
  const double = container.querySelector('[data-double]')
  const facts = container.querySelector('[data-tray-facts]')
  const next = container.querySelector('[data-tray-next]')

  next.addEventListener('click', () => {
    if (double.hidden) {
      double.hidden = false
      heading.textContent = 'Double to ten trays'
      next.textContent = 'See the worked equations'
      heading.focus()
      return
    }
    facts.hidden = false
    next.hidden = true
    onFacts()
    facts.querySelector('h3').focus()
  })
}

export function checkPracticeAnswer(trays, answer) {
  if (!Number.isInteger(answer) || answer < 0) return 'invalid'
  return answer === trays * 6 ? 'correct' : 'retry'
}

export function setupSideQuest(awardGem) {
  const open = document.querySelector('#open-side-quest')
  const dialog = document.querySelector('#side-quest')
  const model = document.querySelector('#side-quest-model')
  const practice = document.querySelector('#side-practice')
  const fields = [
    { id: 'side-quest:five-trays', input: practice.elements.five, trays: 5, result: practice.querySelector('#five-result'), clue: 'Count five groups of six.' },
    { id: 'side-quest:ten-trays', input: practice.elements.ten, trays: 10, result: practice.querySelector('#ten-result'), clue: 'Double the total for five trays.' },
  ]
  const summary = practice.querySelector('#practice-result')
  const check = practice.querySelector('button[type="submit"]')
  const ten = fields[1]
  let step = 0

  open.addEventListener('click', () => {
    practice.reset()
    practice.hidden = true
    step = 0
    ten.input.labels[0].hidden = ten.result.hidden = true
    check.disabled = false
    summary.textContent = ''
    for (const field of fields) {
      field.result.textContent = ''
      field.input.readOnly = false
      field.input.removeAttribute('aria-invalid')
    }
    mountTrayModel(model, () => { practice.hidden = false })
    dialog.showModal()
  })
  for (const { input, result } of fields) {
    input.addEventListener('input', () => {
      result.textContent = ''
      input.removeAttribute('aria-invalid')
    })
  }
  practice.addEventListener('submit', event => {
    event.preventDefault()
    const field = fields[step]
    if (!dialog.open || practice.hidden || !field) return

    const { id, input, trays, result, clue } = field
    const outcome = checkPracticeAnswer(trays, input.valueAsNumber)
    if (outcome !== 'correct') {
      result.textContent = outcome === 'invalid' ? 'Enter a whole number of gems.' : `Have another go. ${clue}`
      input.setAttribute('aria-invalid', 'true')
      input.focus()
      return
    }

    awardGem(id)
    result.textContent = 'Correct!'
    input.readOnly = true
    input.removeAttribute('aria-invalid')
    step += 1
    if (step === 1) {
      ten.input.labels[0].hidden = ten.result.hidden = false
      ten.input.focus()
    } else {
      check.disabled = true
      summary.textContent = 'Side quest complete! You used five trays to find the total for ten.'
      summary.focus()
    }
  })

  open.hidden = false
}
