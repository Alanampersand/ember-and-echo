# Ember & Echo

The Gem Forge is a browser maths quest for Sixth Class. Help Ember and Echo relight the forge by counting equal groups of gems. Start by selecting trays you already know how to count. On the same batch, you can make smaller groups and add their totals, start from a smaller known fact and fill the gap, or regroup the gems into tens. Hints and worked examples are available throughout, with unlimited tries at the player’s own pace.

The quest supports the NCCA *Primary Mathematics Curriculum*, Stage 4 Number → Sets and operations (printed p. 22). The outcome is to “build on, select and use a range of operation strategies.”

## Play locally

Serve the repository over HTTP and open `http://localhost:8000` in a browser. From **Dragon Camp**, follow the camp trail and select a stop’s illustration or sign. Choose **The Gem Forge** to play the quest or **Multiplication & Division** for lessons and practice. No installation or build step is needed if you have Python 3.

```sh
python3 -m http.server 8000
```

Run the quest tests with `node --test`.

The quest saves your current puzzle, chosen methods, tray selections and subtotals, revealed hints and completion in this browser profile for this site. Reopen the quest in the same browser to pick up where you left off. Answers typed into the input and retry messages are temporary. If browser storage is unavailable, you can still play through the quest while the page is open.

Press **Enter** in an answer box or use **Check answer** to submit. If an answer needs another try, focus returns to that box. A correct Fill the gap subtotal moves focus to the batch answer. After checking a batch, read the worked result and choose **Try the next batch** to continue.

## 5 and 10 times tables side quest (v1.0.0)

Open the optional side quest above the first batch to explore five trays, double them to ten, and then see the equations. Try the same idea on a batch with six gems per tray. The side quest starts fresh each time you open it.

In the main puzzles, open **5 and 10 trays · Visual hint** to count the batch from five or ten. Move trays, count the gems you moved and check your subtotal. Choose **See worked equation** to reveal the full calculation. The hint starts fresh each time you open it.

## Multiplication & Division practice

- **Build the idea** uses arrays, equal groups and sharing.
- **Make connections** links multiplication and division through missing factors, partitioning and related facts.
- **Sixth Class** uses multi-step problems, decimals, unit rates and remainders.

Build the idea has 22 questions. Make connections and Sixth Class have 21 each. A correct submission moves to the next unanswered question in the level and focuses its answer box. **Next question** cycles through all cards, including completed ones. On a completed card, **Explore another way** shows two worked methods and, for questions with a gem array, lets you split and turn the array. **Try again** clears the current answer and result.

The browser saves the selected level, each level’s current question and correct results. Practice has its own save, separate from quest progress and feedback.

## Fraction Island

Choose **Fraction Island** on the Dragon Camp map to practise multiplying fractions. Answers can be whole numbers, simplified fractions or mixed numbers with a simplified fractional part, such as `1 2/5`.

Before practice, Ember guides one playful part-whole story: an equal-piece area model shows the share after “of,” then the share chosen inside it, with Ember naming 2 of 3 slices in each shaded quarter as 2/3. Collapsible explanations connect the chosen and total pieces to the numerator and denominator products, show how to simplify before or after multiplying, and explain why simplifying paired factors keeps the value the same.

Suitable fraction × fraction questions offer an optional **Try an area-model hint**. Choose rows or columns to show the amount after “of” first, then select the first fraction only inside that shaded share. The regular question hint remains available.

## Review questions before adding them

1. Write down what the learner must work out. Include the final answer and any subtotals the exercise asks them to find. Mark the facts supplied by the prompt and check whether they accidentally give away the answer, including through an equivalent fact or a result that can simply be copied.
2. Use visuals such as trays, rows and number lines to show what to count. Moving or regrouping objects must leave the target arithmetic for the learner. Ask learners to enter and check each subtotal before showing the next equation, and show the final result after a correct solve. Put any worked solution behind a separate, explicit reveal. Use different numbers in stand-alone lessons when their examples would solve a practice item.
3. Start from the game homepage and review the rendered desktop and mobile layouts. Verify the visual groups, empty answer fields, and the text visible before answering and after each action. Check optional hints, accessible names and status messages, wrong attempts, retries and resumed work.
4. Expand a question set after its shared paths pass the layout and pre-answer review. Run `node --test tests/practice.test.mjs` to catch simple numeric leaks in bank copy. Review equivalent facts, written-out numbers and answers that can be copied from a label or diagram.
5. Follow the [contributor guidance](AGENTS.md) to check sibling activities when a shared teaching, interaction or visual pattern has a defect.

With the game running locally and `agent-browser` installed, run `bash tests/pre-answer.browser.sh` to exercise the Forge, side quest, practice banks and both Tips & Tricks modules.

## Number Bonds and topic lessons

Choose **Number Bonds** on the game homepage to practise finding missing parts, bridging through tens and solving problems with money and measures. It uses the same three practice levels and question counts, and saves its progress separately in the browser.

Choose **View lesson** above the questions in Number Bonds or Multiplication & Division for an explanation, visual worked examples and methods to try. **Back to questions** returns to the same question, including any answer you were typing.

**Build the idea** and **Make connections** give learners foundational practice. **Sixth Class** applies those ideas to choosing and using operation strategies in new contexts, as described in the NCCA *Primary Mathematics Curriculum*, Stage 4 Number → Sets and operations (printed p. 22). The worked examples suggest possible methods for learners to compare (pp. 30–31). See the [Curriculum & Design Guide](https://linear.app/ampersandellipsis/document/curriculum-and-design-guide-94c5e082944a).

## Make-ten Door

Choose **Make-ten Door**, the lantern-lit tunnel on the camp map, when your score shows at least **3 Gems**. Entry costs no Gems. With the starter Gem, two correct Number Bonds practice answers are enough to enter. Lessons and practice are open at every balance.

Make ten, use that idea to bridge through ten in a new sum, then find a missing part. A correct submission opens the next challenge and focuses its answer box. Each stage has an optional ten-frame hint and you can try as often as you like at your own pace. The trail opens to **Lantern Lookout**, where Ember and Echo are still building. Your stage and the open trail are saved in this browser and cleared by **Restart game**. Once opened, the trail stays accessible at any Gem balance.

The door's `data-entry-gems` setting checks the current balance shown on the score panel. If your balance falls below the entry threshold before you finish, your saved stage is available again when you meet it.

## Settings & Feedback

Open **Menu → Settings & Feedback** from the top right of any game page. Use **Music** in the game header or on the settings page to change the same saved choice. **Sound effects** controls dragon roars and Gem sounds.

Choose **Restart game** under **Game progress** to start over. The confirmation lists the Gems, activity progress and unlocks you’ll lose. A fresh game starts with one Gem and keeps your saved feedback, audio choices and milestone settings.

The settings page uses the same browser storage as the game pages. It shares the audio preference module with them and uses the existing game reset routine to clear progression keys.

## Gem milestones

Earn one Gem the first time you correctly answer each quest, side quest or practice question, including Number Bonds. On the homepage, **Overall Gem score** shows your total and milestone progress. In **Settings & Feedback**, open **For an adult · Set Gem milestones** to choose the thresholds and in-game reward labels. Replaying a section keeps your Gems. Restarting the whole game clears them and keeps your reward settings.

## Review and share anonymous feedback

1. In **Settings & Feedback** under **Feedback & help**, a player can mark each preset topic **Easy**, **Okay** or **Hard**. Opening **Help with this topic** records a request and reveals a hint and a worked example.
2. An adult opens **For an adult · Review anonymous summary** and reviews the ratings and help requests. If they want to share the summary, they tick the review box and choose **Copy summary**. If clipboard access is unavailable, the app selects the summary for manual copying.
3. The adult can paste the summary into a [new GitHub issue](https://github.com/Alanampersand/ember-and-echo/issues/new) and submit it manually. Use a title such as “Gem Forge play feedback” and share only the preset summary, without adding personal details.

Feedback stays in this browser profile for this site unless an adult copies and shares it. Feedback records the current ratings and whether help was requested for each preset topic. **Clear saved feedback** removes those choices and clears the summary. Quest progress is stored separately.

## Tips & Tricks

Open **Tips & Tricks** from Dragon Camp, then choose **Jump to 10** or **Working with 5s and 10s**. In Jump to 10, fill the ten-frame, then check the bridge to ten, the loose Gems left and the final addition in order. In Working with 5s and 10s, change the array and check the product. Each worked example has a separate **See worked solution** control.

Try the guided questions, then practise with fresh questions. Correct submissions take you to the next answer box or to the completion summary. If you switch modes, the guided attempt keeps your place while the page is open. The lessons are optional and play separately from the Gem score. The Forge’s tables side quest is linked from the tables lesson and asks for the five-tray total before the ten-tray total.

## Moonlit Dragon Nest

Select the moon in the Dragon Camp artwork or at the top of an activity page to discover **Moonlit Dragon Nest** and take a quiet break with Ember and Echo. The nest loop starts when you open the nest, even if background music is off. Use **Pause nest music** or **Play nest music** during your visit. **Back to game** returns you to the same activity with your work and audio state restored. The nest controls leave your saved audio choices intact.

## Dragon Camp map

Follow the dirt trail past the camp signs to choose an activity. On desktop it winds across the village, and on mobile it zigzags down one column. The shoreline and the side trail are scenery. The map links and Make-ten Door button are on the illustrated stops.

## Changelog

### Unreleased

- The Gem Forge, practice, lessons, Tips & Tricks, Fraction Island and settings now share Dragon Camp’s illustrated landscapes and warmer colours. Moonlit Dragon Nest keeps its quiet night scene.
- Dragon Camp: follow the same trail past a sunset bay and brighter woodland stops. Look for a dragon bringing firewood to the forge and another gliding over the bay. With reduced motion enabled, the water and carrier stay still and the fly-by is skipped.

- The Fraction Island lesson follows Ember through one part-whole story, with Ember naming 2/3 as taking 2 of 3 slices in each shaded quarter. Collapsible explanations show why numerator and denominator products count chosen and total pieces, how to simplify even when only one cross-pair shares a factor, and why dividing the top and bottom by the same factor preserves the value. The optional practice hint still starts with the amount after “of” and supports rows or columns.
- Players can answer Fraction Island questions with whole numbers, fractions or simplified mixed numbers.
- Press Enter or use the check button to submit an answer. Correct submissions focus the next answer when it’s ready, and incorrect submissions return focus to the question for another try.
- Follow an uneven dirt trail through Dragon Camp beneath a sandy shoreline.
- Enter the Make-ten Door with 3 Gems in your balance and solve three challenges with optional ten-frame hints. The door saves your place on the way to Lantern Lookout.
- Open Settings & Feedback from the game menu to manage audio, Gem milestones, saved feedback and game restart. The Music toggle on each game page shares one saved choice.
- Dragon Camp signs sit below their illustrations and have room for two-line names. The trail winds across the village on desktop and zigzags down a single route on mobile.
- Watch Ember and Echo breathe gently in the Moonlit Dragon Nest. Echo shoos a fly with a flick of the tail tip. The scene stays still with reduced motion enabled.
- Follow a winding village trail to illustrated Dragon Camp stops, including the Gem Forge workshop, Number Bonds stone circle, Tips & Tricks stall and lantern-lit Make-ten Door. The moon is the entrance to Moonlit Dragon Nest.
- Open the Moonlit Dragon Nest from the moon to see Echo tucked under Ember’s wing, with clearer cloud drift and lake ripples, softly twinkling stars, and swaying grass.
- Ember and Echo look up with wide eyes and give a quiet yelp as the Gem drops straight down from the bowl before rolling across camp.
- Jump to 10 shows two-by-five ten-frames with a separate loose-Gem group and checks each calculation in order. Working with 5s and 10s waits for a checked product after array changes, guided attempts keep their place when switching modes, and the Gem Forge side quest checks the five-tray total before showing the ten-tray question.
- Practise with ten more questions each in Multiplication & Division, Number Bonds, Jump to 10 and Working with 5s and 10s. Tips & Tricks no longer shows stray text above independent questions.
- Explore Dragon Camp, visit existing lessons and activities, or solve the Make-ten Door to reach Lantern Lookout.
- Meet Ember and Echo. Echo has a shorter, softer roar. The Moonlit Dragon Nest starts its own music on entry and restores the game’s audio state on exit.
- The homepage shows both dragons and their greeting buttons after upgrading from an earlier version.

### 1.10.0 · Moonlit Dragon Nest

Take a quiet break with two sleeping dragons and an original lo-fi loop, then return to your activity with your progress and Gems as you left them.

### 1.9.0 · Mental maths Tips & Tricks

Move gems to bridge through tens, and build the five and ten times tables by adding, doubling and halving equal groups.

### 1.8.0 · Guided Gem Forge tray hints

Add to five trays or remove from ten on the puzzle grid. Check the gems you moved before seeing the equation, then try the strategy with less help on the next batch.

### 1.7.0 · Replay and restart

Replay the Gem Forge or reset either practice section on its own. Restart the whole game from the homepage to clear all activity progress in this browser. Both resets keep saved feedback and reward settings.

### 1.6.0 · Number Bonds and topic lessons

Practise Number Bonds at three levels and open an optional lesson from either Number Bonds or Multiplication & Division.

### 1.3.0 · Game homepage

Choose Multiplication & Division from the new Ember & Echo homepage to play the Gem Forge or answer practice questions. The homepage shows that the overall Gem score is not yet available.

### 1.1.0 · Make groups of 10

Fill rows of 10 one at a time and count the gems left in the trays as ones. The quest saves your filled rows for each batch.

### 0.2.0 · Methods iteration 1

The Gem Forge opens with **Show what you know**. Use **Try another way** to switch to **Build it in steps** or **Fill the gap** on the same batch.
