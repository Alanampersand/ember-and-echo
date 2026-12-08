# Ember & Echo changelog

See the [player guide](README.md) for what you can play from the repository and the [engineering spec](docs/engineering-spec.md#documentation-and-release-maintenance) for how to maintain these notes.

## Unreleased

Entries here describe pending changes on a PR or changes on `main` awaiting a confirmed release. Check the associated PR or commit to determine merge status.

- Document the activities, saved progress, audio controls and adult feedback in a player guide.

## Deployment

Deployment status is unverified. A **deployed** entry requires a confirmed live URL, date and commit or tag. Use that evidence when moving notes out of Unreleased.

## Merged history

These milestones are present in Git history on `main`. Version names come from earlier repository notes or merged PR titles. They record development history independently of deployment.

### Dragon roars and optional audio

The Lantern Reach artwork gained interactive dragon and gem controls. Background music is optional, and the dragon controls play roars with sound effects on by default. ([#16](https://github.com/Alanampersand/ember-and-echo/pull/16), [#17](https://github.com/Alanampersand/ember-and-echo/pull/17), [#19](https://github.com/Alanampersand/ember-and-echo/pull/19))

### 1.9.0 · Mental maths Tips & Tricks

Move gems to bridge through tens, and build the five and ten times tables by adding, doubling and halving equal groups.

### Practice answer visibility and navigation

Active exercises keep answers out of hints and intermediate feedback. **Next question** stays available in practice. ([#14](https://github.com/Alanampersand/ember-and-echo/pull/14), [#15](https://github.com/Alanampersand/ember-and-echo/pull/15))

### 1.8.0 · Guided Gem Forge tray hints

Add to five trays or remove from ten on the puzzle grid. Check the gems you moved before seeing the equation, then try the strategy with less help on the next batch.

### Gem milestones

The homepage shows the overall Gem score and progress toward configurable milestones. An adult can edit reward labels and thresholds in **Help & settings**. ([#12](https://github.com/Alanampersand/ember-and-echo/pull/12), [#13](https://github.com/Alanampersand/ember-and-echo/pull/13))

### 1.7.0 · Replay and restart

Replay the Gem Forge or reset either practice section on its own. Restart the whole game from the homepage to clear all activity progress in this browser. Both resets keep saved feedback and reward settings.

### 1.6.0 · Number Bonds and topic lessons

Practise Number Bonds at three levels and open an optional lesson from either Number Bonds or Multiplication & Division.

### 1.5.0 · The Lantern Reach

The game and Forge quest took on the Lantern Reach setting. ([#8](https://github.com/Alanampersand/ember-and-echo/pull/8))

### 1.3.0 · Game homepage

Choose Multiplication & Division from the new Ember & Echo homepage to play the Gem Forge or answer practice questions. The homepage shows that the overall Gem score is not yet available.

### 1.2.0 · Multiplication & Division practice

Practise multiplication and division across three levels and compare worked methods after a correct answer. ([#5](https://github.com/Alanampersand/ember-and-echo/pull/5))

### 1.1.0 · Make groups of 10

Fill rows of 10 one at a time and count the gems left in the trays as ones. The quest saves your filled rows for each batch.

### 1.0.0 · 5 and 10 times tables side quest

Double five trays to ten, compare the two facts and try the strategy with a new set of gems. ([#2](https://github.com/Alanampersand/ember-and-echo/pull/2))

### 0.2.0 · Methods iteration 1

The Gem Forge opens with **Show what you know**. Use **Try another way** to switch to **Build it in steps** or **Fill the gap** on the same batch.
