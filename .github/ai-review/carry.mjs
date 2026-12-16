// carry: the head (SHA) has the same diff, reviewed the same way, as APPROVED_SHA, which
// every agent approved (prepare found the approval in the cache). Posts each agent's
// `review / <agent>` status on the head, linking to the run that reviewed APPROVED_SHA,
// and notes the head in the agent's sticky summary comment if that comment is still
// about APPROVED_SHA. It runs no code from the pull request.

const { GITHUB_API_URL: api, GITHUB_REPOSITORY: repo, GH_TOKEN, AGENTS, PR, SHA, APPROVED_SHA, RUN_URL } = process.env;
const call = async (method, path, body) => {
  const res = await fetch(`${api}/${path}`, {
    method,
    headers: { authorization: `Bearer ${GH_TOKEN}`, accept: 'application/vnd.github+json', 'content-type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`${method} ${path}: ${res.status} ${await res.text()}`);
  return res.json();
};
const pages = async (path) => {
  const items = [];
  for (let page = 1; ; page += 1) {
    const batch = await call('GET', `${path}${path.includes('?') ? '&' : '?'}per_page=100&page=${page}`);
    items.push(...batch);
    if (batch.length < 100) return items;
  }
};

const before = APPROVED_SHA.slice(0, 7);
const now = SHA.slice(0, 7);
// newest first: the first status of a context is its current one
const statuses = await pages(`repos/${repo}/commits/${APPROVED_SHA}/statuses`).catch((error) => {
  console.log(`::warning title=Review::the statuses of ${before}: ${error.message}`);
  return [];
});
const said = await pages(`repos/${repo}/issues/${PR}/comments`);
for (const agent of JSON.parse(AGENTS)) {
  const context = `review / ${agent}`;
  const earlier = statuses.find((status) => status.context === context);
  await call('POST', `repos/${repo}/statuses/${SHA}`, {
    state: 'success',
    context,
    description: `approved on ${before}, which has the same diff`,
    target_url: earlier?.target_url || RUN_URL,
  });
  console.log(`${agent}: approved on ${before}, carried to ${now}`);
  const marker = `<!-- ai-review:${agent} -->`;
  const sticky = said.find((comment) => comment.body.startsWith(marker));
  const header = new RegExp(`^(\\*\\*${agent}: approved\\*\\* on ${before})(?:, and on [0-9a-f]{7} with the same diff)?$`, 'm');
  if (sticky && header.test(sticky.body)) {
    await call('PATCH', `repos/${repo}/issues/comments/${sticky.id}`, { body: sticky.body.replace(header, `$1, and on ${now} with the same diff`) });
  }
}
