import { checkFractionResponse } from './fraction-island-questions.mjs'

export const FRACTION_AREA_MODEL_MAX_DENOMINATOR = 6
export const FRACTION_AREA_MODEL_MAX_CELLS = 36

const NUMBER_WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six']
const FRACTION_PART_NAMES = { 2: 'half', 3: 'third', 4: 'quarter', 5: 'fifth', 6: 'sixth' }

function fractionName(numerator, denominator) {
  const number = NUMBER_WORDS[numerator] || String(numerator)
  const part = FRACTION_PART_NAMES[denominator] || `${denominator}th`
  return `${number} ${numerator === 1 ? part : `${part}s`}`
}

export function getFractionAreaModel(question) {
  const factors = question?.factors
  if (!Array.isArray(factors) || factors.length !== 2
    || !Array.isArray(factors[0]) || !Array.isArray(factors[1])
    || factors[0].length !== 2 || factors[1].length !== 2) return null

  const [rowNumerator, rowDenominator] = factors[0]
  const [columnNumerator, columnDenominator] = factors[1]
  const values = [rowNumerator, rowDenominator, columnNumerator, columnDenominator]
  if (!values.every(Number.isSafeInteger)
    || rowNumerator < 1 || rowNumerator >= rowDenominator
    || columnNumerator < 1 || columnNumerator >= columnDenominator
    || rowDenominator < 2 || rowDenominator > FRACTION_AREA_MODEL_MAX_DENOMINATOR
    || columnDenominator < 2 || columnDenominator > FRACTION_AREA_MODEL_MAX_DENOMINATOR) return null

  const totalParts = rowDenominator * columnDenominator
  if (totalParts > FRACTION_AREA_MODEL_MAX_CELLS) return null

  return {
    rowNumerator,
    rowDenominator,
    columnNumerator,
    columnDenominator,
    totalParts,
    overlapParts: rowNumerator * columnNumerator,
  }
}

export function mountFractionAreaModel(root, question, model = getFractionAreaModel(question)) {
  if (!root || !model) return false

  root.replaceChildren()
  let stage = 'partitions'
  let startingAxis = null
  const selectedRows = new Set()
  const selectedColumns = new Set()
  function otherAxis(axis) { return axis === 'rows' ? 'columns' : 'rows' }
  function selectedForAxis(axis) { return axis === 'rows' ? selectedRows : selectedColumns }
  function gridDimensions() {
    if (startingAxis === 'rows') {
      return { rowCount: model.columnDenominator, columnCount: model.rowDenominator }
    }
    return { rowCount: model.rowDenominator, columnCount: model.columnDenominator }
  }
  const heading = document.createElement('h4')
  heading.className = 'area-model-step'
  heading.id = 'fraction-area-step'
  const instruction = document.createElement('p')
  instruction.className = 'area-model-instruction'
  instruction.id = 'fraction-area-instruction'
  const status = document.createElement('p')
  status.className = 'area-model-status status'
  status.id = 'fraction-area-status'
  status.setAttribute('role', 'status')
  status.setAttribute('aria-live', 'polite')
  status.setAttribute('aria-atomic', 'true')

  const table = document.createElement('table')
  table.className = 'area-hint-grid'
  const caption = document.createElement('caption')
  caption.className = 'sr-only'
  const body = document.createElement('tbody')
  table.append(caption, body)
  const controls = document.createElement('div')
  controls.className = 'area-model-controls'
  root.append(heading, instruction, status, table, controls)

  function describeCell(row, column, showResult) {
    const axis = startingAxis || 'columns'
    const startingIndex = axis === 'rows' ? row : column
    const takeIndex = axis === 'rows' ? column : row
    const inStartingShare = startingAxis !== null && selectedForAxis(startingAxis).has(startingIndex)
    const sliceSelected = startingAxis !== null && selectedForAxis(otherAxis(axis)).has(takeIndex)
    if (showResult && inStartingShare && sliceSelected) return `Part in row ${row + 1}, column ${column + 1}: crosshatched, chosen in both steps.`
    if (showResult && inStartingShare) return `Part in row ${row + 1}, column ${column + 1}: in the starting share, not chosen by the next fraction.`
    if (stage === 'startingShare' && inStartingShare) return `Part in row ${row + 1}, column ${column + 1}: selected as part of the starting share.`
    if (['takeShare', 'ready'].includes(stage) && inStartingShare && sliceSelected) return `Part in row ${row + 1}, column ${column + 1}: selected within the starting share, not crosshatched yet.`
    if (['takeShare', 'ready'].includes(stage) && inStartingShare) return `Part in row ${row + 1}, column ${column + 1}: part of the starting share.`
    return `Equal part in row ${row + 1}, column ${column + 1}.`
  }

  function renderGrid() {
    const { rowCount, columnCount } = gridDimensions()
    const showStartingShare = ['startingShare', 'takeShare', 'ready', 'count', 'simplify', 'complete'].includes(stage)
    const showSelectedSlices = ['takeShare', 'ready'].includes(stage)
    const showResult = ['count', 'simplify', 'complete'].includes(stage)
    if (stage === 'partitions') {
      caption.textContent = `The whole is split into ${model.totalParts} equal parts. Choose rows or columns to show the starting share.`
    } else if (stage === 'startingShare') {
      caption.textContent = 'Gold diagonal lines show the starting share. Choose that amount first.'
    } else if (stage === 'takeShare') {
      caption.textContent = 'Gold lines show the starting share. Teal dots mark the next share only within it.'
    } else if (stage === 'ready') {
      caption.textContent = 'Gold lines show the starting share. Teal dots show the next share only inside it; reveal to crosshatch the chosen parts.'
    } else {
      caption.textContent = 'Crosshatched parts show the pieces chosen in both steps. Other gold parts are in the starting share.'
    }

    body.replaceChildren()
    for (let row = 0; row < rowCount; row += 1) {
      const tableRow = document.createElement('tr')
      for (let column = 0; column < columnCount; column += 1) {
        const cell = document.createElement('td')
        const axis = startingAxis || 'columns'
        const startingIndex = axis === 'rows' ? row : column
        const takeIndex = axis === 'rows' ? column : row
        const inStartingShare = startingAxis !== null && selectedForAxis(startingAxis).has(startingIndex)
        const sliceSelected = startingAxis !== null && selectedForAxis(otherAxis(axis)).has(takeIndex)
        if (showResult && inStartingShare && sliceSelected) cell.classList.add('is-overlap')
        else if (showSelectedSlices && inStartingShare && sliceSelected) cell.classList.add('is-take')
        else if (showStartingShare && inStartingShare) cell.classList.add('is-base')
        const text = document.createElement('span')
        text.className = 'sr-only'
        text.textContent = describeCell(row, column, showResult)
        cell.append(text)
        tableRow.append(cell)
      }
      body.append(tableRow)
    }
  }

  function makeButton(text, className, id, onClick) {
    const button = document.createElement('button')
    button.type = 'button'
    button.className = className
    button.id = id
    button.textContent = text
    button.addEventListener('click', onClick)
    return button
  }

  function addSelectionGroup(kind, count, selected, choiceClass) {
    const group = document.createElement('div')
    group.className = 'area-model-selection'
    group.setAttribute('role', 'group')
    group.setAttribute('aria-labelledby', 'fraction-area-instruction')
    for (let index = 0; index < count; index += 1) {
      const button = document.createElement('button')
      button.type = 'button'
      button.className = `secondary area-choice ${choiceClass}`
      button.dataset.index = String(index)
      button.textContent = `${kind} ${index + 1}`
      button.setAttribute('aria-pressed', String(selected.has(index)))
      button.addEventListener('click', () => {
        if (selected.has(index)) selected.delete(index)
        else selected.add(index)
        button.setAttribute('aria-pressed', String(selected.has(index)))
        button.classList.toggle('is-selected', selected.has(index))
        status.textContent = ''
        renderGrid()
      })
      group.append(button)
    }
    controls.append(group)
  }

  function addAnswerForm(id, labelText, inputMode, buttonText, checkAnswer) {
    const form = document.createElement('form')
    form.className = 'area-model-answer-form'
    const label = document.createElement('label')
    label.className = 'area-model-answer-label'
    label.htmlFor = id
    label.textContent = labelText
    const input = document.createElement('input')
    input.className = 'number-input area-model-answer'
    input.id = id
    input.type = inputMode === 'numeric' ? 'number' : 'text'
    input.inputMode = inputMode
    input.autocomplete = 'off'
    input.setAttribute('aria-describedby', 'fraction-area-status')
    if (inputMode === 'numeric') {
      input.min = '1'
      input.max = String(model.totalParts)
      input.step = '1'
    }
    const button = document.createElement('button')
    button.type = 'submit'
    button.className = 'primary area-model-action'
    button.textContent = buttonText
    form.append(label, input, button)
    form.addEventListener('submit', event => {
      event.preventDefault()
      checkAnswer(input.value, input)
    })
    controls.append(form)
    input.focus()
  }

  function setStage(nextStage, message = '', focusSelector = '') {
    stage = nextStage
    status.textContent = message
    render()
    if (focusSelector) controls.querySelector(focusSelector)?.focus()
  }

  function renderControls() {
    controls.replaceChildren()
    if (stage === 'partitions') {
      const startOptions = document.createElement('div')
      startOptions.className = 'area-model-start-options'
      startOptions.setAttribute('role', 'group')
      startOptions.setAttribute('aria-labelledby', 'fraction-area-instruction')
      startOptions.append(
        makeButton('Start with rows', 'secondary area-model-action', 'fraction-area-start-rows', () => {
          startingAxis = 'rows'
          setStage('startingShare', '', '.area-choice-row')
        }),
        makeButton('Start with columns', 'secondary area-model-action', 'fraction-area-start-columns', () => {
          startingAxis = 'columns'
          setStage('startingShare', '', '.area-choice-column')
        }),
      )
      controls.append(startOptions)
    } else if (stage === 'startingShare') {
      const selected = selectedForAxis(startingAxis)
      const choiceClass = `area-choice-${startingAxis === 'rows' ? 'row' : 'column'}`
      addSelectionGroup(startingAxis === 'rows' ? 'Row' : 'Column', model.columnDenominator, selected, choiceClass)
      controls.append(makeButton('Check the starting share', 'primary area-model-action', 'fraction-area-check-start', () => {
        if (selected.size !== model.columnNumerator) {
          status.textContent = `Choose ${model.columnNumerator} of ${model.columnDenominator} ${startingAxis} for the starting share, then check again.`
          return
        }
        const nextAxis = otherAxis(startingAxis)
        setStage('takeShare', `Good. The starting share is ${model.columnNumerator}/${model.columnDenominator}. Now take ${model.rowNumerator}/${model.rowDenominator} of it.`, `.area-choice-${nextAxis === 'rows' ? 'row' : 'column'}`)
      }))
    } else if (stage === 'takeShare') {
      const nextAxis = otherAxis(startingAxis)
      const selected = selectedForAxis(nextAxis)
      const choiceClass = `area-choice-${nextAxis === 'rows' ? 'row' : 'column'}`
      addSelectionGroup(nextAxis === 'rows' ? 'Row' : 'Column', model.rowDenominator, selected, choiceClass)
      controls.append(makeButton('Check the next share', 'primary area-model-action', 'fraction-area-check-take', () => {
        if (selected.size !== model.rowNumerator) {
          status.textContent = `Choose ${model.rowNumerator} of ${model.rowDenominator} ${nextAxis} within the starting share, then check again.`
          return
        }
        setStage('ready', `Good. You chose ${model.rowNumerator} of ${model.rowDenominator} ${nextAxis} within the starting share. Show both choices.`, '#fraction-area-reveal')
      }))
    } else if (stage === 'ready') {
      controls.append(makeButton('Show the parts chosen both ways', 'primary area-model-action', 'fraction-area-reveal', () => {
        setStage('count', 'The crosshatched parts are the pieces chosen both ways. Count them.', '#fraction-overlap-count')
      }))
    } else if (stage === 'count') {
      addAnswerForm('fraction-overlap-count', 'How many crosshatched parts show both choices?', 'numeric', 'Check the count', (value, input) => {
        const count = Number(value)
        if (!value.trim() || !Number.isSafeInteger(count) || count < 1 || count > model.totalParts) {
          status.textContent = 'Enter a whole-number count of the crosshatched parts.'
          input.focus()
          return
        }
        if (count !== model.overlapParts) {
          status.textContent = 'Not quite. Count the crosshatched parts and try again.'
          input.focus()
          return
        }
        const reductionFactor = model.overlapParts / question.answer[0]
        const productExplanation = `The starting share has ${model.columnNumerator} parts. Taking ${fractionName(model.rowNumerator, model.rowDenominator)} of each gives ${model.columnNumerator} × ${model.rowNumerator} = ${count} chosen parts. ${model.columnDenominator} × ${model.rowDenominator} = ${model.totalParts} equal parts altogether, so the fraction is ${count}/${model.totalParts}.`
        if (reductionFactor === 1) {
          setStage('complete', `${productExplanation} It is already in simplest form.`)
          return
        }
        setStage('simplify', `${productExplanation} Divide the top and bottom by ${reductionFactor} to simplify it.`, '#fraction-simplified-answer')
      })
    } else if (stage === 'simplify') {
      addAnswerForm('fraction-simplified-answer', `Write ${model.overlapParts}/${model.totalParts} as a simpler fraction.`, 'text', 'Check the simpler fraction', (value, input) => {
        const result = checkFractionResponse(value, question.answer)
        if (result === 'invalid') {
          status.textContent = 'Write a whole number or a fraction such as 3/5.'
          input.focus()
          return
        }
        if (result === 'simplify') {
          const reductionFactor = model.overlapParts / question.answer[0]
          status.textContent = `That fraction is equivalent. Divide the top and bottom by ${reductionFactor} to reduce it further.`
          input.focus()
          return
        }
        if (result !== 'correct') {
          const reductionFactor = model.overlapParts / question.answer[0]
          status.textContent = `Not quite. Divide the top and bottom by ${reductionFactor} to write the same amount more simply.`
          input.focus()
          return
        }
        setStage('complete', `${model.overlapParts}/${model.totalParts} is the same amount as ${question.answer[0]}/${question.answer[1]}.`)
      })
    }
  }

  function render() {
    const startingAxisName = startingAxis || 'columns'
    const nextAxisName = startingAxis ? otherAxis(startingAxis) : 'rows'
    const stages = {
      partitions: ['Step 1 of 5: Look at the equal parts', `There are ${model.columnDenominator} starting parts, each split into ${model.rowDenominator} slices: ${model.columnDenominator} × ${model.rowDenominator} = ${model.totalParts} equal parts. Choose rows or columns first.`],
      startingShare: ['Step 2 of 5: Choose the starting share', `Start with ${model.columnNumerator}/${model.columnDenominator} (${fractionName(model.columnNumerator, model.columnDenominator)}). Select ${model.columnNumerator} of ${model.columnDenominator} ${startingAxisName}.`],
      takeShare: ['Step 3 of 5: Take a share of it', `Now take ${model.rowNumerator}/${model.rowDenominator} (${fractionName(model.rowNumerator, model.rowDenominator)}) of the shaded starting share. Choose ${model.rowNumerator} of ${model.rowDenominator} ${nextAxisName}.`],
      ready: ['Step 4 of 5: Show where both choices meet', 'Your next share is selected only inside the starting amount. Reveal to see the crosshatched parts.'],
      count: ['Step 4 of 5: Count the crosshatched parts', 'Count the parts chosen both ways and enter how many there are.'],
      simplify: ['Step 5 of 5: Make the fraction simpler', `Divide the top and bottom by ${model.overlapParts / question.answer[0]} to write the same amount more simply.`],
      complete: ['Area model complete', 'You counted the parts chosen both ways and wrote the fraction more simply.'],
    }
    heading.textContent = stages[stage][0]
    instruction.textContent = stages[stage][1]
    renderGrid()
    renderControls()
  }

  render()
  return true
}
