const gems = '<span class="gem"></span>'
const frameCell = `<span>${gems}</span>`
const arrayRow = `<div>${gems.repeat(4)}</div>`

const lessons = {
  'number-bonds': {
    title: 'Number Bonds',
    explanation: 'A number bond shows how two parts make a whole. Add the parts to find the whole, or subtract a known part to find the missing part.',
    examples: [
      {
        title: 'Find the missing part of 8',
        level: 'Build the idea',
        visual: `<div class="lesson-ten-frame">${frameCell.repeat(8)}<span></span><span></span></div>`,
        equation: '6 + 2 = 8',
        explanation: 'Start with six gold gems. Add purple gems until there are eight gems altogether. The same bond gives 8 − 6 = 2.',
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
        visual: `<div class="lesson-array">${arrayRow.repeat(2)}</div>`,
        equation: '2 × 4 = 8 and 8 ÷ 2 = 4',
        explanation: 'Two rows of four gems make eight. Share those same eight gems across two rows and you have four in each row.',
      },
      {
        title: 'Split a larger product',
        level: 'Sixth Class application',
        visual: `<div class="lesson-product"><span>10 × 6</span><span>6 × 6</span></div>`,
        equation: '16 × 6 = 60 + 36 = 96',
        explanation: 'Split sixteen groups into ten groups and six groups. Find the two smaller products and add them to get 96.',
      },
    ],
    methods: [
      'Draw equal groups or use an array to see a multiplication fact and its related division facts.',
      'Split a larger number into parts you know, or start with a nearby fact and adjust. For 16 × 6, you could also add 6 to 15 × 6.',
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
