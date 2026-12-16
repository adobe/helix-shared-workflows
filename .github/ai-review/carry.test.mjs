import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const APPROVED = 'a'.repeat(40);
const HEAD = 'b'.repeat(40);
const OLD_RUN = 'https://github.com/o/r/actions/runs/1';
const RUN = 'https://github.com/o/r/actions/runs/2';

// A stand-in for the GitHub API with the statuses of APPROVED and the pull request's comments.
async function github(t, { statuses, comments }) {
  const requests = [];
  const server = createServer(async (request, response) => {
    let body = '';
    for await (const chunk of request) body += chunk;
    const { pathname } = new URL(request.url, 'http://localhost');
    requests.push({ method: request.method, path: pathname, body: body ? JSON.parse(body) : undefined });
    let answer = {};
    if (request.method === 'GET' && pathname === `/repos/o/r/commits/${APPROVED}/statuses`) answer = statuses;
    else if (request.method === 'GET' && pathname === '/repos/o/r/issues/7/comments') answer = comments;
    response.writeHead(200, { 'content-type': 'application/json' });
    response.end(JSON.stringify(answer));
  });
  await new Promise((resolve) => { server.listen(0, '127.0.0.1', resolve); });
  t.after(() => server.close());
  return { api: `http://127.0.0.1:${server.address().port}`, requests };
}

const carry = (api) => new Promise((resolve) => {
  const child = spawn('node', [join(HERE, 'carry.mjs')], {
    env: { ...process.env, GITHUB_API_URL: api, GITHUB_REPOSITORY: 'o/r', GH_TOKEN: 't', AGENTS: '["claude","codex"]', PR: '7', SHA: HEAD, APPROVED_SHA: APPROVED, RUN_URL: RUN },
  });
  let stderr = '';
  child.stderr.on('data', (chunk) => { stderr += chunk; });
  child.on('close', (code) => resolve({ code, stderr }));
});

test('each agent gets a success status on the head, linked to the review of the approved commit', async (t) => {
  const { api, requests } = await github(t, {
    statuses: [{ context: 'review / claude', state: 'success', target_url: OLD_RUN }, { context: 'review / claude', state: 'pending', target_url: 'older' }],
    comments: [],
  });
  const { code, stderr } = await carry(api);
  assert.equal(code, 0, stderr);
  const posted = requests.filter((request) => request.method === 'POST');
  assert.deepEqual(posted.map((request) => request.path), [`/repos/o/r/statuses/${HEAD}`, `/repos/o/r/statuses/${HEAD}`]);
  assert.deepEqual(posted.map((request) => request.body), [
    { state: 'success', context: 'review / claude', description: 'approved on aaaaaaa, which has the same diff', target_url: OLD_RUN },
    // no status on the approved commit to link to: this run
    { state: 'success', context: 'review / codex', description: 'approved on aaaaaaa, which has the same diff', target_url: RUN },
  ]);
});

test('a sticky summary of the approved commit names the head too, once', async (t) => {
  const claude = '<!-- ai-review:claude -->\n**claude: approved** on aaaaaaa, and on ccccccc with the same diff\n\nLooks good.';
  const codex = '<!-- ai-review:codex -->\n**codex: denied** on ddddddd\n\nNo.';
  const { api, requests } = await github(t, { statuses: [], comments: [{ id: 1, body: claude }, { id: 2, body: codex }] });
  const { code, stderr } = await carry(api);
  assert.equal(code, 0, stderr);
  const patched = requests.filter((request) => request.method === 'PATCH');
  assert.deepEqual(patched, [{
    method: 'PATCH',
    path: '/repos/o/r/issues/comments/1',
    body: { body: '<!-- ai-review:claude -->\n**claude: approved** on aaaaaaa, and on bbbbbbb with the same diff\n\nLooks good.' },
  }]);
});
