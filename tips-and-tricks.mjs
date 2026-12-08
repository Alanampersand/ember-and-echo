import { GEMS_PER_TEN } from './maths.mjs'

const gem = '<span class="gem"></span>'
const lavenderGem = '<span class="gem gem-lavender"></span>'

function jumpProblem(start, add) {
  const target = Math.ceil(start / GEMS_PER_TEN) * GEMS_PER_TEN
  const gap = target - start
  return { start, add, target, gap, remainder: add - gap, total: start + add }
}

function tenFrames({ start, target }, moved) {
  return Array.from({ length: target / GEMS_PER_TEN }, (_, frame) => {
    const cells = Array.from({ length: GEMS_PER_TEN }, (_, cell) => {
      const index = frame * GEMS_PER_TEN + cell
      const content = index < start ? gem : index < start + moved ? lavenderGem : ''
      return `<span class="tip-frame-cell">${content}</span>`
    })
    return `<div class="tip-frame">${cells.join('')}</div>`
  }).join('')
}

function jumpVisual(problem, moved) {
  return `<div class="tip-visual tip-jump-model" aria-hidden="true">
    <div>
      <p class="tip-visual-label">Ten-frames</p>
      <div class="tip-frames">${tenFrames(problem, moved)}</div>
    </div>
    <div>
      <p class="tip-visual-label">${moved ? 'Loose gems left' : 'Loose gems to add'}</p>
      <div class="tip-loose">${lavenderGem.repeat(problem.add - moved)}</div>
    </div>
  </div>`
}

function trayArray(size, rows) {
  return `<div class="tip-visual tip-array" role="img" aria-label="${rows} rows with ${size} gems in each row" style="--gems-per-row: ${size}">
    ${[0, 1].slice(0, rows / 5).map(group => `<div class="tip-array-bank" aria-hidden="true">
      <p class="tip-visual-label">${group ? 'Five more rows' : 'First five rows'}</p>
      ${`<div class="tip-array-row">${(group ? lavenderGem : gem).repeat(size)}</div>`.repeat(5)}
    </div>`).join('')}
  </div>`
}

function layout(visual = '', content) {
  return `<div class="tip-activity${visual ? '' : ' tip-activity-text'}">
    ${visual}
    <div class="tip-task">${content}</div>
  </div>`
}

const jumpExamples = [jumpProblem(9, 6), jumpProblem(18, 6)]

function workedJump(id, { example, moved, step }, exercise) {
  const problem = jumpExamples[example]
  const { gap } = problem
  const next = example === 0
    ? '<button class="primary" type="button" data-action="extend">Jump to the next ten</button>'
    : '<button class="primary" type="button" data-phase="guided">Start guided attempt</button>'
  return layout(jumpVisual(problem, moved ? gap : 0), `
    <h3 tabindex="-1" id="${id}-question" class="tip-equation">${exercise.question}</h3>
    ${moved
      ? `${renderAnswer(id, exercise, step, next)}
         ${workedSolution([...exercise.steps.filter(item => item.note).map(item => item.note), exercise.solution])}`
      : `<p>Move loose gems to fill the empty spaces.</p>
         <div class="actions"><button class="primary" type="button" data-action="move">Move ${gap === 1 ? 'one gem' : `${gap} gems`}</button></div>`}`)
}

function workedTables(id, { size, rows, step }, exercise) {
  return layout(trayArray(size, rows), `
    <h3 tabindex="-1" id="${id}-question">Build the ${rows}s table</h3>
    <p>${rows} rows of ${size} ${size === 1 ? 'gem' : 'gems'}.</p>
    <div class="actions">
      <button class="secondary" type="button" data-action="remove" aria-disabled="${size === 1}">Remove one per row</button>
      <button class="secondary" type="button" data-action="add" aria-disabled="${size === 12}">Add one per row</button>
      <button class="primary" type="button" data-action="switch-rows">${rows === 5 ? 'Double to 10 rows' : 'Halve to 5 rows'}</button>
    </div>
    ${renderAnswer(id, exercise, step)}
    ${workedSolution([
      exercise.solution,
      size > 1 && `Add ${rows} to the previous total. ${(size - 1) * rows} + ${rows} = ${size * rows}.`,
      rows === 10 && `Five rows hold ${size * 5} gems. Double ${size * 5} to get ${size * rows}, or halve ${size * rows} to get back to ${size * 5}.`,
    ])}
    <a class="text-button" href="multiplication-division.html#quest">Try the 5 and 10 times tables side quest at the Gem Forge</a>`)
}

function workedSolution(lines) {
  return `<details class="tip-solution">
    <summary>See worked solution</summary>
    ${lines.filter(Boolean).map(line => `<p>${line}</p>`).join('')}
  </details>`
}

function jumpExercise(problem, phase) {
  const { start, add, target, gap, remainder, total } = problem
  const steps = [
    { prompt: `How many gems would bring ${start} up to the next multiple of ten?`, answer: gap },
    { prompt: `${start} + ${gap} =`, answer: target, note: `${start} + ${gap} = ${target}` },
    { prompt: `${add} − ${gap} =`, answer: remainder, note: `${add} − ${gap} = ${remainder}` },
    { prompt: `${target} + ${remainder} =`, answer: total },
  ]
  return {
    question: `${start} + ${add}`,
    steps: phase === 'worked' ? steps.slice(1) : steps,
    visual: phase === 'guided' ? step => jumpVisual(problem, step > 0 ? gap : 0) : null,
    solution: `${start} + ${add} = ${target} + ${remainder} = ${total}`,
  }
}

function workedTableExercise({ rows, size }) {
  return {
    steps: [{ prompt: `${rows} × ${size} =`, answer: rows * size }],
    solution: `${rows} × ${size} = ${rows * size}`,
  }
}

function tableExercise(kind, rows, size, guided) {
  const answer = rows * size
  const otherRows = rows === 5 ? 10 : 5
  const given = kind === 'build'
    ? `You know ${rows} × ${size - 1} = ${rows * (size - 1)}.`
    : `You know ${otherRows} × ${size} = ${otherRows * size}.`
  const hint = {
    build: `Add one gem to each of the ${rows} rows.`,
    double: 'Think about adding a second set of five equal rows.',
    halve: 'Split the ten rows into two equal sets. Use one set.',
  }[kind]
  return {
    question: `${rows} × ${size}`,
    given,
    hint: guided ? hint : '',
    steps: [{ prompt: 'How many gems is that?', answer }],
    visual: guided ? () => trayArray(size, kind === 'build' ? rows : 10) : null,
    solution: `${rows} × ${size} = ${answer}`,
  }
}

// Each slot draws from a separate pool without repeats until that pool cycles.
function freshProblems(pools) {
  const decks = pools.map(pool => ({ remaining: [...pool], last: null, pool }))
  return () => decks.map(deck => {
    let offset = 0
    if (!deck.remaining.length) {
      deck.remaining = [deck.last, ...deck.pool.filter(problem => problem !== deck.last)]
      offset = 1
    }
    const index = offset + Math.floor(Math.random() * (deck.remaining.length - offset))
    const [problem] = deck.remaining.splice(index, 1)
    deck.last = problem
    return problem
  })
}

const tableKinds = [['build', 5], ['build', 10], ['double', 10], ['halve', 5]]
const jumpAddends = [5, 7, 8, 9]
const jumpPools = [
  [...[6, 7, 9].flatMap(start => jumpAddends.map(add => [start, add])), [8, 5], [8, 7], [8, 9], [9, 4]],
  [...[16, 17, 19].flatMap(start => jumpAddends.map(add => [start, add])), [18, 5], [18, 7], [18, 9]],
  [...[26, 28, 29].flatMap(start => jumpAddends.map(add => [start, add])), [27, 5], [27, 6], [27, 9]],
]
const tableFactors = [
  [13, 14, 15, 16, 17, 33, 34, 35],
  [18, 19, 20, 21, 22, 36, 37, 38],
  [23, 24, 25, 26, 27, 39, 40],
  [28, 29, 30, 31, 32, 41, 42],
]
const lessons = {
  'jump-to-10': {
    worked: workedJump,
    workedExercise: ({ example }) => jumpExercise(jumpExamples[example], 'worked'),
    guided: [jumpProblem(8, 6), jumpProblem(27, 8)].map(problem => jumpExercise(problem, 'guided')),
    fresh: freshProblems(jumpPools.map(pool =>
      pool.map(([start, add]) => jumpExercise(jumpProblem(start, add), 'independent')))),
  },
  'working-with-5s-and-10s': {
    worked: workedTables,
    workedExercise: workedTableExercise,
    guided: tableKinds.map(([kind, rows], index) => tableExercise(kind, rows, [3, 7, 9, 11][index], true)),
    fresh: freshProblems(tableKinds.map(([kind, rows], index) =>
      tableFactors[index].map(size => tableExercise(kind, rows, size, false)))),
  },
}

function renderPractice(id, { phase, problems, index, step }) {
  const problem = problems[index]
  const previous = problems[index - 1]
  const result = previous ? `<p class="tip-fact" role="status">Correct! ${previous.solution}</p>` : ''
  if (!problem) {
    const guided = phase === 'guided'
    return layout('', `
      <h3 tabindex="-1">${guided ? 'Guided attempt complete' : 'Practice complete'}</h3>
      <p>You solved all ${problems.length} questions.</p>
      ${result}
      <div class="actions">
        <button class="primary" type="button" data-phase="independent">${guided ? 'Start independent practice' : 'Try fresh questions'}</button>
      </div>`)
  }

  const { question, given, hint, visual } = problem
  return layout(visual?.(step), `
    ${result}
    <p class="tip-position">Question ${index + 1} of ${problems.length}</p>
    <h3 tabindex="-1" id="${id}-question" class="tip-equation">${question}</h3>
    ${given ? `<p id="${id}-given">${given}</p>` : ''}
    ${hint ? `<p id="${id}-hint">${hint}</p>` : ''}
    ${renderAnswer(id, problem, step)}`)
}

function renderAnswer(id, { given, hint, steps, solution }, step, next = '') {
  const current = steps[step]
  if (!current) {
    return `<p class="tip-fact" tabindex="-1" data-correct>Correct! ${solution}</p>
      ${next ? `<div class="actions">${next}</div>` : ''}`
  }

  const checked = steps.slice(0, step).filter(item => item.note)
  return `${checked.length ? `<p id="${id}-checked" class="tip-fact">Checked · ${checked.map(item => item.note).join(' · ')}</p>` : ''}
    <form class="tip-answer" novalidate>
      <label for="${id}-answer">${current.prompt}</label>
      <div class="answer-actions">
        <input class="number-input" id="${id}-answer" name="answer" type="number" inputmode="numeric" min="0" step="1" autocomplete="off"
          aria-describedby="${[`${id}-question`, given && `${id}-given`, hint && `${id}-hint`, checked.length && `${id}-checked`, `${id}-status`].filter(Boolean).join(' ')}">
        <button class="primary" type="submit">Check answer</button>
      </div>
      <p id="${id}-status" class="status" role="status"></p>
    </form>`
}

function mountLesson(module) {
  const id = module.dataset.module
  const lesson = lessons[id]
  module.append(document.querySelector('#lesson-template').content.cloneNode(true))
  const screen = module.querySelector('[data-lesson]')
  const stages = module.querySelector('.tip-phases')
  const worked = { example: 0, moved: false, size: 1, rows: 5, step: 0 }
  const guided = { phase: 'guided', index: 0, step: 0, problems: lesson.guided }
  let state = { phase: 'worked' }

  function render(focus) {
    screen.innerHTML = state.phase === 'worked'
      ? lesson.worked(id, worked, lesson.workedExercise(worked))
      : renderPractice(id, state)
    if (focus) screen.querySelector(focus)?.focus()
  }

  module.addEventListener('click', event => {
    const button = event.target.closest('button')
    if (!button || button.getAttribute('aria-disabled') === 'true') return
    const { phase, action } = button.dataset
    if (phase) {
      if (stages.contains(button) && phase === state.phase) return
      if (phase === 'guided') state = guided
      else if (phase === 'independent') state = { phase, index: 0, step: 0, problems: lesson.fresh() }
      else state = { phase }
      for (const control of stages.querySelectorAll('button')) {
        control.setAttribute('aria-pressed', String(control.dataset.phase === phase))
      }
      render('h3')
      return
    }

    let focus = 'h3'
    switch (action) {
      case 'move':
        worked.moved = true
        focus = 'input'
        break
      case 'extend':
        worked.example = 1
        worked.moved = false
        worked.step = 0
        break
      case 'add':
      case 'remove':
        worked.size += action === 'add' ? 1 : -1
        worked.step = 0
        focus = `[data-action="${action}"]`
        break
      case 'switch-rows':
        worked.rows = worked.rows === 5 ? 10 : 5
        worked.step = 0
        break
      default: return
    }
    render(focus)
  })

  screen.addEventListener('input', event => {
    if (event.target.name !== 'answer') return
    event.target.removeAttribute('aria-invalid')
    event.target.form.querySelector('[role="status"]').textContent = ''
  })

  screen.addEventListener('submit', event => {
    event.preventDefault()
    const { answer } = event.target.elements
    const value = answer.valueAsNumber
    const valid = Number.isInteger(value) && value >= 0
    const progress = state.phase === 'worked' ? worked : state
    const problem = progress === worked ? lesson.workedExercise(worked) : state.problems[state.index]
    if (!valid || value !== problem.steps[progress.step].answer) {
      answer.setAttribute('aria-invalid', 'true')
      answer.form.querySelector('[role="status"]').textContent = valid ? 'Have another go.' : 'Enter a whole number.'
      answer.focus()
      return
    }

    progress.step += 1
    if (progress.step < problem.steps.length) {
      render('input')
    } else if (progress === worked) {
      render('[data-correct]')
    } else {
      state.index += 1
      state.step = 0
      render(state.problems[state.index] ? 'input' : 'h3')
    }
  })

  render()
}

const modules = Array.from(document.querySelectorAll('[data-module]'))
modules.forEach(mountLesson)

function showModule(focus = false) {
  const selected = modules.find(module => `#${module.dataset.module}` === location.hash)
  if (!selected && location.hash) {
    if (modules.every(module => module.hidden)) modules[0].hidden = false
    else return
  }
  const active = selected ?? modules[0]
  for (const module of modules) module.hidden = module !== active
  for (const link of document.querySelectorAll('.tip-navigation a')) {
    if (link.hash === `#${active.dataset.module}`) link.setAttribute('aria-current', 'page')
    else link.removeAttribute('aria-current')
  }
  if (focus) active.querySelector('h2').focus()
}

window.addEventListener('hashchange', () => showModule(true))
showModule()
