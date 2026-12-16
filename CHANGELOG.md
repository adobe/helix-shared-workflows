# [1.4.0](https://github.com/adobe/helix-shared-workflows/compare/v1.3.2...v1.4.0) (2026-12-16)


### Features

* don't review a push again when every agent approved its diff ([287f9a3](https://github.com/adobe/helix-shared-workflows/commit/287f9a36d594c3a71aa9c024b6fa73b13651d11f))

## [1.3.2](https://github.com/adobe/helix-shared-workflows/compare/v1.3.1...v1.3.2) (2026-12-03)


### Bug Fixes

* upgrade node 24 > 26 ([#11](https://github.com/adobe/helix-shared-workflows/issues/11)) ([c16eaeb](https://github.com/adobe/helix-shared-workflows/commit/c16eaebce1411af36287477ee55f45dd93f83321))

## [1.3.1](https://github.com/adobe/helix-shared-workflows/compare/v1.3.0...v1.3.1) (2026-11-14)


### Bug Fixes

* let a strict review check out the fork's commit ([c318f3a](https://github.com/adobe/helix-shared-workflows/commit/c318f3ab839eb8faf446695256fcf0b071e7308f))

# [1.3.0](https://github.com/adobe/helix-shared-workflows/compare/v1.2.1...v1.3.0) (2026-11-14)


### Bug Fixes

* give the baseline room to reason, and say why an answer has no text ([5751129](https://github.com/adobe/helix-shared-workflows/commit/5751129511874357a7c09dc917807f614f3f71a2)), closes [adobe/skills#621](https://github.com/adobe/skills/issues/621)


### Features

* give each reviewer a baseline model to ask ([25ead25](https://github.com/adobe/helix-shared-workflows/commit/25ead252d304ea7cbe63517cd6a60823f06bc9ce))

## [1.2.1](https://github.com/adobe/helix-shared-workflows/compare/v1.2.0...v1.2.1) (2026-11-14)


### Bug Fixes

* start a strict review in the base tree, so a fork's agent configuration is not loaded ([496fa7b](https://github.com/adobe/helix-shared-workflows/commit/496fa7b2692d60b8011f128549409474c60b81b2))

# [1.2.0](https://github.com/adobe/helix-shared-workflows/compare/v1.1.1...v1.2.0) (2026-11-14)


### Features

* review pull requests from forks, strictly, when the caller opts in ([edc095e](https://github.com/adobe/helix-shared-workflows/commit/edc095ecb2de100c6b6662fa31d3c7961a62a683))

## [1.1.1](https://github.com/adobe/helix-shared-workflows/compare/v1.1.0...v1.1.1) (2026-11-09)


### Bug Fixes

* let Chrome for Testing start its sandbox on Ubuntu 23.10 and later ([#5](https://github.com/adobe/helix-shared-workflows/issues/5)) ([b849e3c](https://github.com/adobe/helix-shared-workflows/commit/b849e3c17e6128e01e5465cf69ce43fb65db969f)), closes [adobe/helix-website#1142](https://github.com/adobe/helix-website/issues/1142)

# [1.1.0](https://github.com/adobe/helix-shared-workflows/compare/v1.0.0...v1.1.0) (2026-11-09)


### Bug Fixes

* load the AI review's scripts from job.workflow_sha, so the release doesn't rewrite ai-review.yml ([1afe720](https://github.com/adobe/helix-shared-workflows/commit/1afe72048e2eefc0902b4e0972f0b8260aa51fd1))
* pin lambda-setup to [@v1](https://github.com/v1), so releases don't rewrite lambda.yaml ([#4](https://github.com/adobe/helix-shared-workflows/issues/4)) ([5fef327](https://github.com/adobe/helix-shared-workflows/commit/5fef327a16ba663203acc2d17583665a95f52bfc))


### Features

* add reusable AI review workflow ([b0ba2b6](https://github.com/adobe/helix-shared-workflows/commit/b0ba2b661ebf580d88dab101bd149b0e603316f1))

# 1.0.0 (2026-10-16)


### Features

* add reusable lambda workflow and setup action ([cc6a2ba](https://github.com/adobe/helix-shared-workflows/commit/cc6a2ba1dda619034dac7a6b60853807c85d3b23))
