# Ember & Echo

Ember & Echo is a browser maths adventure for Sixth Class. Help Cinder the dragon relight the Gem Forge, practise at your own pace, and compare different ways to solve a problem. The activities support the NCCA *Primary Mathematics Curriculum*, Stage 4 Number → Sets and operations.

## Play locally

From a copy of this repository, start a local server with Python 3 and open [http://localhost:8000](http://localhost:8000) in a browser. The game runs directly in the browser with no build step.

```sh
python3 -m http.server 8000
```

This guide describes the game on `main`. See the [changelog](CHANGELOG.md) for merged history, unreleased changes and deployment status.

## Choose an activity

- **[Multiplication & Division](multiplication-division.html)** includes the Gem Forge and a separate practice bank. In the Forge, count equal groups of gems using facts you know, smaller groups, a known fact plus the gap, or rows of ten. Try the optional **5 and 10 times tables** side quest or open the **5 and 10 trays · Visual hint** during a batch. You can ask for hints or choose to see a worked explanation.
- **[Number Bonds](number-bonds.html)** covers missing parts, bridging through tens, money and measures.
- **[Tips & Tricks](tips-and-tricks.html)** takes you from worked examples to guided and independent practice in **Jump to 10** and **Working with 5s and 10s**. The tables lesson also links to the Forge side quest. Tips & Tricks starts fresh when reloaded and plays separately from the Gem score.

Both subject practice banks have 18 questions per level. **Build the idea** starts with models and familiar facts. **Make connections** uses related facts and strategies. **Sixth Class** applies them to more involved problems.

**View lesson** opens optional worked examples and **Back to questions** returns to the same question and any answer you were typing. Use **Try again** for another attempt or **Next question** to move on. After a correct answer, **Explore another way** compares two worked methods. Questions with gem arrays let you split and turn the array.

## Gems, saves and settings

Earn one Gem the first time you correctly answer each Forge batch, side quest question or subject practice question. The homepage shows your **Overall Gem score**. In **Help & settings**, an adult can set the milestone thresholds and in-game reward labels.

The Forge and both practice banks save progress separately in this browser profile for this site. Return in the same browser to continue. Typed answers and retry messages are temporary. **Replay the Gem Forge** and **Reset practice** reset just that activity and keep earned Gems. **Restart game** on the homepage clears all activity saves and earned Gems while keeping milestone settings, audio preferences and feedback.

Under **Help & settings → Audio**, background music starts off and sound effects start on. Greet Cinder or Tern on the homepage to hear a roar when effects are enabled. If you switch music on, it starts when you interact with the page. The browser saves both choices.

## Feedback and help

Under **Help & settings → Feedback & help**, choose **Easy**, **Okay** or **Hard** for a topic or open **Help with this topic** for a hint and worked example. The ratings and help requests stay in this browser. Use **Clear saved feedback** to remove them.

An adult can open **For an adult · Review anonymous summary**, review the preset summary and choose to copy it. To share it, paste just that summary into a [new GitHub issue](https://github.com/Alanampersand/ember-and-echo/issues/new). Leave out names and other personal details.

For code, storage and question authoring, see the [engineering spec](docs/engineering-spec.md).
