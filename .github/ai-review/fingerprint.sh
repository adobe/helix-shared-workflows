#!/usr/bin/env bash
# prepare: the cache key of an approved review of this pull request, as this workflow
# reviews it. Run in a checkout of the head with full history. The key is made of
# - the diff from the merge base to the head, without `index` lines: merging the base
#   branch into the head leaves it as it was, unless the base changed lines next to the
#   pull request's own; binary files are in it with their content (--binary);
# - the configuration: the commit of this workflow (WORKFLOW_SHA), whether the review is
#   strict, the caller's inputs (INPUTS, as JSON) and the AI_REVIEW_* model variables.
# Prints key=ai-review-<PR>-<diff>-<configuration> for $GITHUB_OUTPUT, or nothing (with a
# warning on stderr) if git can't tell, so the pull request is reviewed as usual.
set -eo pipefail
if ! merge_base=$(git merge-base "$BASE" HEAD); then
  echo "::warning title=Review::no merge base of $BASE and the head, so this push is reviewed even if its diff was approved before" >&2
  exit 0
fi
diff=$(git diff --binary --no-color --no-ext-diff "$merge_base" HEAD | { grep -v '^index ' || true; } | sha256sum | cut -c1-32)
config=$(printf '%s\n' "$WORKFLOW_SHA" "$STRICT" "$INPUTS" "$CLAUDE_MODEL" "$CODEX_MODEL" "$BASELINE_CLAUDE_MODEL" "$BASELINE_CODEX_MODEL" | sha256sum | cut -c1-16)
echo "key=ai-review-$PR-$diff-$config"
