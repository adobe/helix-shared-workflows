import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));

test('review passes on an approval of the same diff, and says approved only when every agent approved', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'verdict-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const verdict = (env, findings = {}) => {
    for (const [agent, verdictOf] of Object.entries(findings)) {
      mkdirSync(join(dir, 'findings', `findings-${agent}`), { recursive: true });
      writeFileSync(join(dir, 'findings', `findings-${agent}`, 'findings.json'), JSON.stringify({ verdict: verdictOf }));
    }
    const output = join(dir, 'output');
    writeFileSync(output, '');
    const run = spawnSync('bash', [join(HERE, 'verdict.sh')], {
      cwd: dir, encoding: 'utf8', env: { ...process.env, EVENT: 'pull_request', REVIEW: 'true', BEDROCK: 'true', FORK: 'false', AGENTS: '["claude","codex"]', APPROVED_SHA: '', GITHUB_OUTPUT: output, ...env },
    });
    return { code: run.status, output: readFileSync(output, 'utf8') };
  };
  assert.deepEqual(verdict({ REVIEW: 'false', APPROVED_SHA: 'a'.repeat(40) }), { code: 0, output: '' });
  assert.deepEqual(verdict({}, { claude: 'approved', codex: 'denied' }), { code: 1, output: '' });
  assert.deepEqual(verdict({}, { claude: 'approved', codex: 'approved' }), { code: 0, output: 'approved=true\n' });
  assert.deepEqual(verdict({ REVIEW: 'true', BEDROCK: 'false', FORK: 'true' }), { code: 0, output: '' });
});
