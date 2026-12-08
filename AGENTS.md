# Contributing to Ember & Echo

- Check current behavior against the PR base. Update the [player guide](README.md) and [engineering spec](docs/engineering-spec.md) when relevant in the same PR as the code. Add a player-facing bullet under [Unreleased](CHANGELOG.md#unreleased) for changes players or adults can observe. Use the [documented internal-only exception](docs/engineering-spec.md#documentation-and-release-maintenance) when appropriate.
- Follow the [question authoring guidance](docs/engineering-spec.md#review-questions-before-adding-them). When a shared teaching, interaction or visual problem is found, crosscheck sibling activities that reuse the pattern and record the scope in the PR. Review changed teaching flows on desktop and mobile, including the states before answers are checked.
- Keep private learner details out of code, docs, examples, screenshots and recordings. Use fictional data when an example needs data.
- Use the [PR checklist](.github/pull_request_template.md). Keep merged history, unreleased changes and verified deployments distinct. Route AI-assisted prose through human review. Leave publishing and branch rule changes to an explicit maintainer decision.
