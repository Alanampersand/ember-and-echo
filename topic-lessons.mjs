const gems = '<span class="gem"></span>'
const frameCell = `<span>${gems}</span>`
const arrayRow = `<div>${gems.repeat(4)}</div>`

const lessons = {
  'number-bonds': {
    title: 'Number Bonds',
    explanation: 'A number bond shows how two parts make a whole. Add the parts to find the whole, or subtract a known part to find the missing part.',
    examples: [
      {
        title: 'Find the missing part of 10',
        level: 'Build the idea',
        visual: `<div class="lesson-ten-frame">${frameCell.repeat(10)}</div>`,
        equation: '7 + 3 = 10',
        explanation: 'Start with seven gold gems. Three purple gems fill the empty spaces in the ten-frame. The same bond gives 10 − 7 = 3.',
      },
      {
        title: 'Work out change',
        level: 'Sixth Class application',
        visual: `<div class="lesson-jumps">
          <div><strong>€3.65</strong><span>Price</span></div>
          <div><strong>€4.00</strong><span>+ €0.35</span></div>
          <div><strong>€5.00</strong><span>+ €1.00</span></div>
        </div>`,
        equation: '€0.35 + €1.00 = €1.35',
        explanation: 'Count up from €3.65 to the next whole euro, then to €5.00. Add the two jumps to find the change.',
      },
    ],
    methods: [
      'Draw the parts or fill a ten-frame when the numbers are small.',
      'Count up through a round number or subtract the known part from the whole. Choose the easier calculation for the numbers you have.',
    ],
  },
  'multiplication-division': {
    title: 'Multiplication & Division',
    explanation: 'Multiplication finds the total in equal groups. Division can find the size of each group or how many equal groups fit into the total.',
    examples: [
      {
        title: 'Read equal groups both ways',
        level: 'Build the idea',
        visual: `<div class="lesson-array">${arrayRow.repeat(3)}</div>`,
        equation: '3 × 4 = 12 and 12 ÷ 3 = 4',
        explanation: 'Three rows of four gems make twelve. Share those same twelve gems across three rows and you have four in each row.',
      },
      {
        title: 'Split a larger product',
        level: 'Sixth Class application',
        visual: `<div class="lesson-product"><span>10 × 6</span><span>4 × 6</span></div>`,
        equation: '14 × 6 = 60 + 24 = 84',
        explanation: 'Split fourteen groups into ten groups and four groups. Find the two smaller products and add them to get 84.',
      },
    ],
    methods: [
      'Draw equal groups or use an array to see a multiplication fact and its related division facts.',
      'Split a larger number into parts you know, or start with a nearby fact and adjust. For 14 × 6, you could also take 6 away from 15 × 6.',
    ],
  },
}

export function mountTopicLesson(panel) {
  const lesson = lessons[panel.dataset.topic]
  const opener = panel.querySelector('[data-open-lesson]')
  if (!lesson || !opener) return

  const dialog = document.createElement('dialog')
  dialog.className = 'topic-lesson'
  dialog.setAttribute('aria-labelledby', 'topic-lesson-title')
  dialog.innerHTML = `
    <header class="topic-lesson-heading">
      <div>
        <p class="kicker">Optional lesson</p>
        <h2 id="topic-lesson-title" tabindex="-1" autofocus>${lesson.title}</h2>
      </div>
      <form method="dialog"><button class="secondary" type="submit">Back to questions</button></form>
    </header>
    <p>${lesson.explanation}</p>
    <div class="lesson-examples">
      ${lesson.examples.map(example => `
        <figure class="lesson-example">
          <figcaption>
            <p class="kicker">${example.level}</p>
            <h3>${example.title}</h3>
          </figcaption>
          <div class="lesson-visual" aria-hidden="true">${example.visual}</div>
          <p class="calculation">${example.equation}</p>
          <p>${example.explanation}</p>
        </figure>
      `).join('')}
    </div>
    <h3>Methods to try</h3>
    <ul>${lesson.methods.map(method => `<li>${method}</li>`).join('')}</ul>
  `
  panel.append(dialog)
  opener.addEventListener('click', () => {
    dialog.showModal()
    dialog.scrollTop = 0
  })
  opener.hidden = false
}
