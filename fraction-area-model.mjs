import { checkFractionResponse } from './fraction-island-questions.mjs'

export const FRACTION_AREA_MODEL_MAX_DENOMINATOR = 6
export const FRACTION_AREA_MODEL_MAX_CELLS = 36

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
  const selectedRows = new Set()
  const selectedColumns = new Set()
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

  function describeCell(row, column, showOverlap) {
    const rowSelected = selectedRows.has(row)
    const columnSelected = selectedColumns.has(column)
    if (showOverlap && rowSelected && columnSelected) return `Part in row ${row + 1}, column ${column + 1}: crosshatched, chosen in both steps.`
    if (showOverlap && rowSelected) return `Part in row ${row + 1}, column ${column + 1}: selected row.`
    if (showOverlap && columnSelected) return `Part in row ${row + 1}, column ${column + 1}: selected column.`
    if (stage === 'rows' && rowSelected) return `Part in row ${row + 1}, column ${column + 1}: selected row.`
    if (['columns', 'ready'].includes(stage) && rowSelected && columnSelected) return `Part in row ${row + 1}, column ${column + 1}: selected row and selected column.`
    if (['columns', 'ready'].includes(stage) && rowSelected) return `Part in row ${row + 1}, column ${column + 1}: selected row.`
    if (['columns', 'ready'].includes(stage) && columnSelected) return `Part in row ${row + 1}, column ${column + 1}: selected column.`
    return `Equal part in row ${row + 1}, column ${column + 1}.`
  }

  function renderGrid() {
    const showOverlap = ['count', 'simplify', 'complete'].includes(stage)
    const showSelectedRows = showOverlap || ['rows', 'columns', 'ready'].includes(stage)
    const showSelectedColumns = showOverlap || ['columns', 'ready'].includes(stage)
    if (stage === 'partitions') {
      caption.textContent = `The whole is split into ${model.rowDenominator} rows and ${model.columnDenominator} columns. Every part is equal.`
    } else if (stage === 'rows') {
      caption.textContent = 'Gold diagonal lines show the rows selected so far.'
    } else if (stage === 'columns') {
      caption.textContent = 'Gold diagonal lines keep the selected rows visible. Teal dots show the selected columns; the crosshatched parts appear after both choices are checked.'
    } else if (stage === 'ready') {
      caption.textContent = 'Gold diagonal lines show selected rows. Teal dots show selected columns. Show where both choices meet.'
    } else {
      caption.textContent = 'Crosshatched parts show the places chosen by both the row and column choices.'
    }

    body.replaceChildren()
    for (let row = 0; row < model.rowDenominator; row += 1) {
      const tableRow = document.createElement('tr')
      for (let column = 0; column < model.columnDenominator; column += 1) {
        const cell = document.createElement('td')
        const rowSelected = selectedRows.has(row)
        const columnSelected = selectedColumns.has(column)
        if (showOverlap && rowSelected && columnSelected) cell.classList.add('is-overlap')
        else {
          if (showSelectedRows && rowSelected) cell.classList.add('is-row')
          if (showSelectedColumns && columnSelected) cell.classList.add('is-column')
        }
        const text = document.createElement('span')
        text.className = 'sr-only'
        text.textContent = describeCell(row, column, showOverlap)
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
      controls.append(makeButton('Choose the rows', 'primary area-model-action', 'fraction-area-start-rows', () => {
        setStage('rows', '', '.area-choice-row')
      }))
    } else if (stage === 'rows') {
      addSelectionGroup('Row', model.rowDenominator, selectedRows, 'area-choice-row')
      controls.append(makeButton('Check rows', 'primary area-model-action', 'fraction-area-check-rows', () => {
        if (selectedRows.size !== model.rowNumerator) {
          status.textContent = `Choose ${model.rowNumerator} row${model.rowNumerator === 1 ? '' : 's'} for the first fraction, then check again.`
          return
        }
        setStage('columns', `Good. You selected ${model.rowNumerator} of ${model.rowDenominator} rows. Now choose the columns.`, '.area-choice-column')
      }))
    } else if (stage === 'columns') {
      addSelectionGroup('Column', model.columnDenominator, selectedColumns, 'area-choice-column')
      controls.append(makeButton('Check columns', 'primary area-model-action', 'fraction-area-check-columns', () => {
        if (selectedColumns.size !== model.columnNumerator) {
          status.textContent = `Choose ${model.columnNumerator} column${model.columnNumerator === 1 ? '' : 's'} for the second fraction, then check again.`
          return
        }
        setStage('ready', `Good. You selected ${model.rowNumerator} of ${model.rowDenominator} rows and ${model.columnNumerator} of ${model.columnDenominator} columns. You can now show the parts chosen both ways.`, '#fraction-area-reveal')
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
        setStage('simplify', `There are ${count} parts chosen both ways out of ${model.totalParts}, so the fraction is ${count}/${model.totalParts}. Write it as a simpler fraction.`, '#fraction-simplified-answer')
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
          status.textContent = 'That fraction is equivalent. Reduce it further.'
          input.focus()
          return
        }
        if (result !== 'correct') {
          status.textContent = 'Not quite. Try writing the same amount as a simpler fraction.'
          input.focus()
          return
        }
        setStage('complete', `${model.overlapParts}/${model.totalParts} is the same amount as ${question.answer[0]}/${question.answer[1]}.`)
      })
    }
  }

  function render() {
    const stages = {
      partitions: ['Step 1 of 5: Look at the partitions', `The whole is split into ${model.rowDenominator} rows and ${model.columnDenominator} columns. Every small part is equal.`],
      rows: ['Step 2 of 5: Choose the rows', `The first fraction is ${model.rowNumerator}/${model.rowDenominator}. Select ${model.rowNumerator} of the ${model.rowDenominator} rows.`],
      columns: ['Step 3 of 5: Choose the columns', `The second fraction is ${model.columnNumerator}/${model.columnDenominator}. Select ${model.columnNumerator} of the ${model.columnDenominator} columns.`],
      ready: ['Step 4 of 5: Show where both choices meet', 'Your row and column choices are ready. Show where they cross, then count the crosshatched parts.'],
      count: ['Step 4 of 5: Count the crosshatched parts', 'Count the parts chosen both ways and enter how many there are.'],
      simplify: ['Step 5 of 5: Make the fraction simpler', 'Write the same amount as a simpler fraction.'],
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
