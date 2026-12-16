import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const CONFIG = {
  PR: '7', WORKFLOW_SHA: 'a'.repeat(40), STRICT: 'false', INPUTS: '{"agents":"[\\"claude\\",\\"codex\\"]"}',
  CLAUDE_MODEL: '', CODEX_MODEL: '', BASELINE_CLAUDE_MODEL: '', BASELINE_CODEX_MODEL: '',
};

// A repository with a main branch and a pull request branch that changes line 5 of a.txt.
function repo(t) {
  const dir = mkdtempSync(join(tmpdir(), 'fingerprint-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const git = (...args) => {
    const run = spawnSync('git', args, { cwd: dir, encoding: 'utf8', env: { ...process.env, GIT_AUTHOR_NAME: 't', GIT_AUTHOR_EMAIL: 't@t', GIT_COMMITTER_NAME: 't', GIT_COMMITTER_EMAIL: 't@t' } });
    assert.equal(run.status, 0, run.stderr);
    return run.stdout.trim();
  };
  const lines = (change = {}) => Array.from({ length: 40 }, (_, i) => change[i + 1] ?? `line ${i + 1}`).join('\n');
  const write = (name, text) => writeFileSync(join(dir, name), `${text}\n`);
  git('init', '-q', '-b', 'main');
  write('a.txt', lines());
  write('b.txt', 'b');
  git('add', 'a.txt', 'b.txt');
  git('commit', '-qm', 'base');
  git('checkout', '-qb', 'pr');
  write('a.txt', lines({ 5: 'changed by the pull request' }));
  git('commit', '-qam', 'the change');
  const commit = (branch, name, text) => {
    git('checkout', '-q', branch);
    write(name, text);
    git('commit', '-qam', `${branch}: ${name}`);
    git('checkout', '-q', 'pr');
  };
  const key = (env = {}) => {
    const run = spawnSync('bash', [join(HERE, 'fingerprint.sh')], { cwd: dir, encoding: 'utf8', env: { ...process.env, ...CONFIG, BASE: git('rev-parse', 'main'), ...env } });
    assert.equal(run.status, 0, run.stderr);
    return run.stdout.trim();
  };
  return { git, lines, write, commit, key };
}

test('the key names the pull request, its diff and the configuration', (t) => {
  assert.match(repo(t).key(), /^key=ai-review-7-[0-9a-f]{32}-[0-9a-f]{16}$/);
});

test('merging main into the branch keeps the key, when main changed other lines or files', (t) => {
  const { git, lines, commit, key } = repo(t);
  const before = key();
  commit('main', 'b.txt', 'b, changed on main');
  commit('main', 'a.txt', lines({ 30: 'changed on main, far from the pull request' }));
  git('merge', '-q', '--no-edit', 'main');
  assert.equal(key(), before);
});

test('a change to the pull request changes the key', (t) => {
  const { commit, lines, key } = repo(t);
  const before = key();
  commit('pr', 'a.txt', lines({ 5: 'changed by the pull request, again' }));
  assert.notEqual(key(), before);
});

test('main changing lines next to the pull request changes the key', (t) => {
  const { git, lines, commit, key } = repo(t);
  const before = key();
  commit('main', 'a.txt', lines({ 8: 'changed on main, next to the pull request' }));
  git('merge', '-q', '--no-edit', 'main');
  assert.notEqual(key(), before);
});

test('another configuration changes the key', (t) => {
  const { key } = repo(t);
  const before = key();
  assert.notEqual(key({ WORKFLOW_SHA: 'b'.repeat(40) }), before);
  assert.notEqual(key({ INPUTS: '{"agents":"[\\"claude\\"]"}' }), before);
  assert.notEqual(key({ CLAUDE_MODEL: 'global.anthropic.claude-sonnet-5' }), before);
  assert.notEqual(key({ STRICT: 'true' }), before);
});

test('without a merge base there is no key, and no failure', (t) => {
  const { git, key } = repo(t);
  git('checkout', '-q', '--orphan', 'other');
  git('commit', '-qm', 'unrelated');
  git('checkout', '-q', 'pr');
  assert.equal(key({ BASE: git('rev-parse', 'other') }), '');
});
