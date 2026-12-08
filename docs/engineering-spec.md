# Ember & Echo engineering spec

See the [player guide](../README.md) for activity descriptions and the [changelog](../CHANGELOG.md) for merge and deployment history.

## Runtime and teaching flows

The game is static HTML, CSS and browser ES modules served over HTTP. It has no build step, account system or game backend. The homepage links to three activity pages.

| Entry point | Behavior and code |
| --- | --- |
| [Home](../index.html) | [`forge-scene.mjs`](../forge-scene.mjs) handles artwork interactions. [`game-audio.mjs`](../game-audio.mjs) handles independent music and effects preferences, playback after a trusted interaction and pausing audio when the page is hidden. [`dragon-roar.mjs`](../dragon-roar.mjs) generates the dragon sounds. |
| [Multiplication & Division](../multiplication-division.html) | [`quest.mjs`](../quest.mjs) runs the two Forge batches and restores work per method: Show what you know, Build it in steps, Fill the gap and Make groups of 10. A correct answer or an explicit worked explanation unlocks the next stage. [`tray-hint.mjs`](../tray-hint.mjs) checks the moved subtotal before offering the worked equation. [`side-quest.mjs`](../side-quest.mjs) uses a worked tray model and separate practice facts. |
| [Multiplication & Division](../multiplication-division.html#practice) and [Number Bonds](../number-bonds.html#practice) | [`practice.mjs`](../practice.mjs) uses the activity's question bank, stable question IDs, three levels and two worked methods after a correct answer. [`topic-lessons.mjs`](../topic-lessons.mjs) supplies the optional lessons. Lesson navigation preserves the open practice view and input. |
| [Tips & Tricks](../tips-and-tricks.html) | [`tips-and-tricks.mjs`](../tips-and-tricks.mjs) mounts two optional modules with worked, guided and independent phases. On `main`, the Jump to 10 worked example shows the calculation when the gems move. Guided practice checks the gap, the remaining gems and then the total. The tables worked model shows facts while adding, removing, doubling or halving rows. Independent practice draws fresh problems from in-memory pools. These lessons neither write a save nor award Gems. |

The Forge supports the NCCA *Primary Mathematics Curriculum*, Stage 4 Number → Sets and operations (printed p. 22), “build on, select and use a range of operation strategies.” **Build the idea** and **Make connections** develop the prerequisite strategies. **Sixth Class** uses them in new contexts. Worked examples model methods for learners to compare (pp. 30–31). See the [Curriculum & Design Guide](https://linear.app/ampersandellipsis/document/curriculum-and-design-guide-94c5e082944a).

## Browser storage

| Data | Storage and behavior |
| --- | --- |
| Forge | [`progress.mjs`](../progress.mjs) validates `ember-and-echo:gem-forge:progress`, including old saves, and restores the current batch, selected methods, tray work, hints and outcomes. |
| Practice | [`practice-progress.mjs`](../practice-progress.mjs) reads each bank's save under `ember-and-echo:multiplication-division:progress` or `ember-and-echo:number-bonds:progress`. It stores the selected level, each level's current question ID and solved IDs. |
| Gems and milestones | [`gems.mjs`](../gems.mjs) stores one `ember-and-echo:gems:earned:` key per solved question so repeat solves and tabs can share a score. It credits correct answers from older Forge and practice saves and stores milestone settings separately under `ember-and-echo:gems:milestones`. |
| Audio and feedback | Audio uses `ember-and-echo:audio:music` and `ember-and-echo:audio:effects`. [`feedback.mjs`](../feedback.mjs) accepts only preset ratings and topic help flags under `ember-and-echo:gem-forge:feedback`. [`feedback-panel.mjs`](../feedback-panel.mjs) offers an adult-reviewed copy flow. Sharing the summary is a manual action. |

Keep keys and question IDs stable or provide compatible reads for existing saves. Open activities can be played without browser storage, but progress and settings may then last only for the open page. [`progress-reset.mjs`](../progress-reset.mjs) clears individual saves on section reset and clears all activity saves and award keys on whole-game restart. Milestones, audio and feedback have separate lifecycles. Open activity pages account for resets in another tab or when restored from browser history.

## Review questions before adding them

1. Write down what the learner must work out, including the final answer and each subtotal. Mark the facts supplied by the prompt and check for equivalent facts or results the learner can simply copy.
2. Use trays, rows, number lines and given operands to show what to count. Moving or regrouping objects must leave the target arithmetic for the learner. Have the learner enter and check each intermediate result before showing the next equation. Reveal the final result after a correct solve and put worked solutions, including fully labeled solution diagrams, behind a separate, explicit reveal. Use different numbers in stand-alone lessons when their examples would solve a practice item.
3. Start from the homepage and review the rendered desktop and mobile layouts. Verify visual groups, empty answer fields and visible text before answering and after each action. Check selections, intermediate steps, optional hints, accessible names and status messages, wrong attempts, retries and resumed work where supported.
4. When you find a teaching, interaction or visual problem, crosscheck sibling activities that use the same pattern. Check both Tips & Tricks modules, Number Bonds, Multiplication & Division and the Gem Forge where they share a visual model, control or answer sequence. Record what you checked and any out-of-scope activities in the PR. This follows the [ALA-47 sibling-activity audit](https://linear.app/ampersandellipsis/issue/ALA-47/fix-jump-to-10-layout-and-answer-sequencing).
5. Expand a question set only after reviewing each item and exercising each new shared path in the browser. Run `node --test tests/practice.test.mjs` for simple numeric leaks. Review equivalent facts, written-out numbers and answers learners can read directly from a label or diagram.

Run `node --test` for the unit suite. With the game running and `agent-browser` installed, run [`bash tests/pre-answer.browser.sh`](../tests/pre-answer.browser.sh) to exercise the Forge, the side quest, both practice banks and both Tips & Tricks modules.

## Documentation and release maintenance

In the same PR as a player-visible change, update the player guide where instructions change, this spec where behavior or design changes, and the changelog's **Unreleased** section. Include changes to teaching flows, layouts, progress, rewards, audio, privacy and accessibility. Follow the [contributor instructions](../AGENTS.md) and [PR checklist](../.github/pull_request_template.md). Keep names, learner records and identifiable screenshots or recordings out of the repository and PR.

Run `python3 scripts/check-docs.py origin/main` from the repository root with the base fetched. The workflow checks repository-relative inline Markdown links and image paths, including Markdown heading and HTML ID fragments. Use relative inline links for local documentation and review external URLs separately. The changelog check compares the working tree with the PR merge base and expects a new bullet under **Unreleased** when a root-level HTML, CSS or JavaScript file or an asset changes.

Internal-only changes such as tests, CI or refactors with identical player behavior can skip the changelog. If the check flags a runtime file for an internal-only change, add a visible line to the PR body starting with `Changelog exception: internal-only - ` and give a concrete reason. The reviewer checks that the exception fits the diff. Editing the PR body reruns the check. For a local check with the exception, set `PR_BODY` to the same line.

A merge puts code on `main`. Keep an entry under **Unreleased** until the change has a confirmed deployment. Record the live URL, date and matching commit or tag when a maintainer verifies the deployment. The historical version names record merged work. AI-assisted prose goes through human review in the PR. Publishing and any changes to branch rules require a separate, explicit maintainer decision.
