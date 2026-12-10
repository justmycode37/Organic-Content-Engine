import {createHmac,pbkdf2Sync} from 'node:crypto';
// Runs the built Worker in workerd with a real D1 and a mock provider. Makes no external network calls.
import assert from 'node:assert/strict';
import { mkdtemp, readFile, readdir, rm } from 'node:fs/promises';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { test, after } from 'node:test';
import { fileURLToPath } from 'node:url';
import { Miniflare } from 'miniflare';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const scriptPath = join(root, 'dist/server/index.js');
const migration=[];for(const file of (await readdir(join(root,'drizzle'))).filter(n=>n.endsWith('.sql')).sort())migration.push(...(await readFile(join(root,'drizzle',file),'utf8')).split('--> statement-breakpoint').map(s=>s.trim()).filter(Boolean));
const SESSION_SECRET='test-session-secret-for-tests-only';
const TEST_HASH='test-salt:'+pbkdf2Sync('test-password','test-salt',100000,32,'sha256').toString('hex');
const cookiePayload=`${Math.floor(Date.now()/1000)+3600}.test-nonce`;
const COOKIE=`oce_access=${cookiePayload}.${createHmac('sha256',SESSION_SECRET).update(`user_owner:${cookiePayload}`).digest('hex')}`;
const JOB_TOKEN = 'job-token-job-token-job-token-job-token';
const OWNER = { 'oai-authenticated-user-id': 'user_owner', 'oai-authenticated-user-email': 'owner@example.com' };
const STRANGER = { 'oai-authenticated-user-id': 'user_other', 'oai-authenticated-user-email': 'other@example.com' };
const persistRoot = await mkdtemp(join(tmpdir(), 'oce-smoke-'));
const running = new Set();

async function start(bindings = {}, { migrate = true, persist = 'default', outboundService } = {}) {
  const mf = new Miniflare({
    scriptPath,
    modules: true,
    compatibilityDate: '2026-05-01',
    d1Databases: { DB: 'db' },
    d1Persist: join(persistRoot, persist),
    r2Buckets:['BUCKET'],
    bindings:{CONTENT_GENERATOR:'template',SESSION_SECRET,APP_PASSWORD_HASH:TEST_HASH,TOKEN_ENCRYPTION_KEY:Buffer.alloc(32,1).toString('base64'),PUBLIC_BASE_URL:'https://site.example',...bindings},
    ...(outboundService ? { outboundService } : {}),
  });
  await mf.ready;
  running.add(mf);
  const db = await mf.getD1Database('DB');
  if (migrate) await db.batch(migration.map((sql) => db.prepare(sql)));
  const call = async (method, path, { headers = OWNER, json } = {}) => {
    const response = await mf.dispatchFetch(`https://site.example${path}`, {
      method,
      headers: { ...headers, ...(headers['oai-authenticated-user-id']==='user_owner'&&!('cookie' in headers)?{cookie:COOKIE}:{}), ...(json !== undefined ? { 'content-type': 'application/json' } : {}) },
      body: json !== undefined ? JSON.stringify(json) : undefined,
    });
    const text = await response.text();
    let body = null;
    try { body = text ? JSON.parse(text) : null; } catch { body = text; }
    return { status: response.status, body, headers: response.headers };
  };
  return { mf, db, call, stop: async () => { running.delete(mf); await mf.dispose(); } };
}

after(async () => {
  await Promise.all([...running].map((mf) => mf.dispose()));
  await rm(persistRoot, { recursive: true, force: true });
});

const future = (hours = 24) => new Date(Date.now() + hours * 3_600_000).toISOString();
const past = (minutes) => new Date(Date.now() - minutes * 60_000).toISOString();

test('Quriozity rebrand migrates the saved account, schedule, connections and history once', async () => {
 const {db,call,stop}=await start({}, {persist:'quriozity-rebrand'});
 const at=new Date().toISOString(),week=Array.from({length:7},(_,day)=>({day,times:['07:15','19:30']}));
 const legacy={id:'acryllex',name:'acryllex',platform:'instagram',topic:'Owner topic',postsPerDay:2,postingTime:'07:15',timezone:'Europe/Zurich',enabled:true,enabledSince:at,schedulerVersion:2,week,postizIntegrationId:'owner-instagram',notifyResults:false};
 await db.batch([
  db.prepare('INSERT INTO accounts(id,value,created_at,updated_at) VALUES(?,?,?,?)').bind('acryllex',JSON.stringify(legacy),at,at),
  db.prepare("INSERT INTO account_automation_jobs(id,account_id,scheduled_at,status,created_at,updated_at) VALUES('retained-job','acryllex',?,'published',?,?)").bind(at,at,at),
  db.prepare("INSERT INTO account_runs(id,account_id,scheduled_at,status) VALUES('retained-run','acryllex',?,'completed')").bind(at),
  db.prepare("INSERT INTO account_social_credentials(workspace_account_id,platform,account_id,name,credentials,updated_at) VALUES('acryllex','instagram','instagram-id','Owner profile','encrypted-credential',?)").bind(at),
  db.prepare("INSERT INTO oauth_pending(state,platform,verifier,expires,browser_hash,workspace_account_id) VALUES('retained-state','instagram','verifier',9999999999999,'browser','acryllex')"),
  db.prepare("INSERT INTO job_state(name,last_run_at,last_result) VALUES('account_schedule:acryllex',?,'{}')").bind(at),
  db.prepare("INSERT INTO job_state(name,last_run_at,last_result) VALUES('account_notice:retained-job:published',?,?)").bind(at,JSON.stringify({accountId:'acryllex',accountName:'acryllex',status:'published',acknowledged:false})),
 ]);
 const result=await call('GET','/api/accounts');assert.equal(result.status,200);
 const account=result.body.accounts.find(a=>a.id==='quriozity');
 assert.ok(account);assert.equal(account.name,'Quriozity');assert.equal(account.enabled,true);
 assert.equal(account.enabledSince,at);assert.equal(account.postizIntegrationId,'owner-instagram');assert.equal(account.notifyResults,false);
 assert.deepEqual(account.week,week);assert.equal(account.topic,'Owner topic');assert.equal(account.brand.account,'quriozity');assert.equal(account.brand.series,'QURIOZITY');
 assert.equal(await db.prepare("SELECT id FROM accounts WHERE id='acryllex'").first(),null);
 for(const table of ['account_automation_jobs','account_runs'])assert.equal((await db.prepare(`SELECT account_id FROM ${table}`).first()).account_id,'quriozity');
 assert.equal((await db.prepare('SELECT workspace_account_id,credentials FROM account_social_credentials').first()).credentials,'encrypted-credential');
 for(const table of ['account_social_credentials','oauth_pending'])assert.equal((await db.prepare(`SELECT workspace_account_id FROM ${table}`).first()).workspace_account_id,'quriozity');
 assert.equal((await db.prepare("SELECT last_run_at FROM job_state WHERE name='account_schedule:quriozity'").first()).last_run_at,at);
 const notice=JSON.parse((await db.prepare("SELECT last_result FROM job_state WHERE name='account_notice:retained-job:published'").first()).last_result);
 assert.deepEqual(notice,{accountId:'quriozity',accountName:'Quriozity',status:'published',acknowledged:false});
 await call('PATCH','/api/accounts/quriozity',{json:{name:'Quriozity',notifyResults:true}});
 const again=await call('GET','/api/accounts');assert.equal(again.body.accounts.filter(a=>a.id==='quriozity').length,1);
 assert.equal(again.body.accounts.find(a=>a.id==='quriozity').notifyResults,true);
 assert.equal((await db.prepare('SELECT count(*) AS n FROM account_automation_jobs').first()).n,1);
 await stop();
});

test('anonymous callers and the frontend', async () => {
  const { call, stop } = await start({}, { persist: 'anon' });
  assert.deepEqual((await call('GET', '/api/health', { headers: {} })).body, { ok: true });
  const session = await call('GET', '/api/session', { headers: {} });
  assert.deepEqual([session.body.authRequired, session.body.authenticated, session.body.user], [true, false, null]);
  for (const path of ['/api/status', '/api/posts', '/api/brand']) assert.equal((await call('GET', path, { headers: {} })).status, 401);

  const page = await call('GET', '/', { headers: {} });
  assert.equal(page.status, 200);
  assert.match(page.body, /<div id="root">/);
  assert.match(page.headers.get('content-security-policy'), /script-src 'self'/);
  const script = page.body.match(/src="(\/assets\/[^"]+\.js)"/)[1];
  const js = await call('GET', script, { headers: {} });
  assert.equal(js.status, 200);
  assert.match(js.headers.get('content-type'), /javascript/);
  assert.match(js.headers.get('cache-control'), /immutable/);
  assert.equal((await call('GET', '/signin-with-chatgpt', { headers: {} })).status, 404);
  assert.equal((await call('GET', '/missing', { headers: {} })).status, 404);
  assert.equal((await call('GET', '/api/missing')).body.error.code, 'not_found');
  await stop();
});

test('owner boundary and origin checks', async () => {
  const { call, stop } = await start({}, { persist: 'owner' });
  const first = await call('GET', '/api/session');
  assert.equal(first.body.authenticated, true);
  assert.equal(first.body.user.email, 'owner@example.com');
  const other = await call('GET', '/api/session', { headers: STRANGER });
  assert.deepEqual([other.body.authenticated, other.body.forbidden], [false, true]);
  assert.equal((await call('GET', '/api/posts', { headers: STRANGER })).body.error.code, 'forbidden_user');
  assert.equal((await call('PUT', '/api/brand', { headers: STRANGER, json: { name: 'x' } })).status, 403);
  assert.equal((await call('POST', '/api/jobs/tick', { headers: STRANGER })).status, 403);

  for (const site of ['cross-site', 'same-site']) {
    assert.equal((await call('POST', '/api/autopilot/start', { headers: { ...OWNER, 'sec-fetch-site': site } })).body.error.code, 'forbidden_origin');
  }
  assert.equal((await call('POST', '/api/autopilot/start', { headers: { ...OWNER, origin: 'https://evil.example' } })).status, 403);
  assert.equal((await call('POST', '/api/autopilot/pause', { headers: { ...OWNER, 'sec-fetch-site': 'same-origin' } })).status, 200);
  assert.equal((await call('POST', '/api/session', { json: { token: 'x' } })).status, 401);
  await stop();
});

test('OWNER_USER_ID pins the owner and spoofed local identity stays off hosted names', async () => {
  const pinned = await start({ OWNER_USER_ID: 'user_owner', LOCAL_DEV_USER_ID: 'user_owner' }, { persist: 'pinned' });
  assert.equal((await pinned.call('GET', '/api/posts', { headers: STRANGER })).status, 403);
  assert.equal((await pinned.call('GET', '/api/posts')).status, 200);
  assert.equal((await pinned.call('GET', '/api/posts', { headers: {} })).status, 401, 'local identity must not apply to a non-loopback host');
  await pinned.stop();
});

test('shared-password visitors can log in without claiming ownership or bypassing protected jobs', async () => {
  const { call, db, stop } = await start({ WORKSPACE_ACCESS: 'password', SITES_SERVICE_ACCESS_TRUSTED: 'true', JOB_TOKEN }, { persist: 'shared-password' });
  const session = await call('GET', '/api/session', { headers: {} });
  assert.deepEqual([session.body.authenticated, session.body.passwordRequired, session.body.forbidden], [false, true, false]);
  for (const headers of [{}, STRANGER]) {
    for (const path of ['/api/status', '/api/posts', '/api/materials', '/api/accounts']) {
      assert.equal((await call('GET', path, { headers })).status, 401);
    }
    assert.equal((await call('POST', '/api/session', { headers, json: { token: 'wrong' } })).status, 401);
    const login = await call('POST', '/api/session', { headers, json: { token: 'test-password' } });
    assert.equal(login.status, 200);
    const setCookie = login.headers.get('set-cookie');
    assert.match(setCookie, /HttpOnly/i);
    assert.match(setCookie, /Secure/i);
    const cookie = setCookie.split(';', 1)[0];
    const visitor = { ...headers, cookie };
    assert.equal((await call('GET', '/api/session', { headers: visitor })).body.authenticated, true);
    assert.equal((await call('GET', '/api/accounts', { headers: visitor })).status, 200);
    const brand = { name: 'Shared workspace', handle: '@shared', description: '', audience: '', voice: '', avoid: '' };
    assert.equal((await call('PUT', '/api/brand', { headers: visitor, json: brand })).status, 200);
    assert.equal((await call('POST', '/api/jobs/tick', { headers: visitor })).status, 401);
    assert.equal((await call('POST', '/api/jobs/render/claim', { headers: visitor })).status, 401);
    assert.equal((await call('POST', '/api/jobs/accounts/claim', { headers: visitor })).status, 401);
    assert.equal((await call('POST', '/mcp', { headers: visitor, json: { jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'list_generation_requests', arguments: {} } } })).status, 403);
    assert.equal((await call('GET', '/api/posts', { headers: { ...visitor, cookie: `${cookie}tampered` } })).status, 401);
    assert.equal((await call('POST', '/api/session', { headers: { ...headers, 'sec-fetch-site': 'cross-site' }, json: { token: 'test-password' } })).status, 403);
    assert.equal((await call('DELETE', '/api/session', { headers: visitor })).status, 204);
  }
  assert.equal((await call('POST', '/api/jobs/tick', { headers: {} })).status, 401, 'private-Site service trust cannot bypass password sharing');
  assert.equal((await call('POST', '/api/jobs/tick', { headers: { authorization: `Bearer ${JOB_TOKEN}` } })).status, 200);
  assert.equal(await db.prepare('SELECT user_id FROM workspace_owner WHERE id = 1').first(), null, 'no visitor, even with identity headers, can claim ownership');
  await stop();
});

test('password sharing preserves the stored owner and fails closed without its signing secret', async () => {
  const first = await start({}, { persist: 'shared-owner' });
  assert.equal((await first.call('GET', '/api/session')).body.authenticated, true);
  await first.stop();
  const shared = await start({ WORKSPACE_ACCESS: 'password' }, { persist: 'shared-owner', migrate: false });
  assert.equal((await shared.call('GET', '/api/session')).body.authenticated, true);
  assert.equal((await shared.call('POST', '/api/jobs/tick')).status, 200);
  await shared.stop();
  const missing = await start({ WORKSPACE_ACCESS: 'password', SESSION_SECRET: '' }, { persist: 'shared-no-secret' });
  assert.equal((await missing.call('POST', '/api/session', { headers: {}, json: { token: 'test-password' } })).status, 503);
  assert.equal((await missing.call('GET', '/api/posts', { headers: { cookie: COOKIE } })).status, 401);
  await missing.stop();
});

test('shared-password login rate limits are per visitor address', async () => {
  const { call, stop } = await start({ WORKSPACE_ACCESS: 'password' }, { persist: 'shared-limit' });
  const blocked = { 'cf-connecting-ip': '192.0.2.1' };
  for (let i = 0; i < 10; i++) assert.equal((await call('POST', '/api/session', { headers: blocked, json: { token: 'wrong' } })).status, 401);
  assert.equal((await call('POST', '/api/session', { headers: blocked, json: { token: 'test-password' } })).status, 429);
  assert.equal((await call('POST', '/api/session', { headers: { ...STRANGER, ...blocked }, json: { token: 'test-password' } })).status, 429, 'changing signed-in identity does not reset the address limit');
  assert.equal((await call('POST', '/api/session', { headers: { 'cf-connecting-ip': '192.0.2.2' }, json: { token: 'test-password' } })).status, 200);
  await stop();
});

test('workspace data is durable across restarts', async () => {
  const first = await start({}, { persist: 'durable' });
  const { call } = first;
  const brand = { name: 'Acme', handle: '@acme', description: 'd', audience: 'a', voice: 'v', avoid: '' };
  assert.deepEqual((await call('PUT', '/api/brand', { json: brand })).body, brand);

  await call('PATCH', '/api/settings', { json: { timezone: 'Europe/Berlin' } });
  const settings = await call('PATCH', '/api/settings', { json: { maxPostsPerCycle: 2 } });
  assert.deepEqual([settings.body.timezone, settings.body.maxPostsPerCycle], ['Europe/Berlin', 2]);
  assert.equal((await call('PATCH', '/api/settings', { json: { unknown: true } })).body.error.code, 'validation_error');
  assert.equal((await call('PATCH', '/api/settings', { json: { timezone: 'Mars/Base' } })).status, 400);

  const pillar = (await call('POST', '/api/pillars', { json: { name: 'Craft', keywords: ['design'], platforms: ['x'] } }));
  assert.equal(pillar.status, 201);
  const generated = await call('POST', '/api/ideas/generate', { json: { pillarId: pillar.body.id, count: 3 } });
  assert.equal(generated.status, 201);
  assert.equal(generated.body.items.length, 3);
  assert.equal(generated.body.items[0].source, 'template');

  const manual = await call('POST', '/api/ideas', { json: { pillarId: pillar.body.id, title: 'One idea' } });
  assert.equal(manual.status, 201);
  assert.equal((await call('POST', '/api/ideas', { json: { pillarId: pillar.body.id, title: 'ONE idea!' } })).body.error.code, 'duplicate_idea');
  assert.equal((await call('POST', '/api/ideas', { json: { pillarId: 'nope', title: 'x' } })).status, 404);

  const draft = await call('POST', `/api/ideas/${manual.body.id}/draft`, { json: { platform: 'x' } });
  assert.equal(draft.status, 201);
  assert.equal(draft.body.status, 'draft');
  assert.deepEqual(draft.body.issues, []);
  assert.equal((await call('GET', `/api/ideas/${manual.body.id}`)).body.status, 'drafted');
  await first.stop();

  const second = await start({}, { persist: 'durable', migrate: false });
  assert.equal((await second.call('GET', '/api/brand')).body.name, 'Acme');
  assert.equal((await second.call('GET', '/api/settings')).body.maxPostsPerCycle, 2);
  assert.equal((await second.call('GET', '/api/pillars')).body.items.length, 1);
  const ideas = await second.call('GET', '/api/ideas?limit=2');
  assert.deepEqual([ideas.body.total, ideas.body.items.length, ideas.body.limit, ideas.body.offset], [4, 2, 2, 0]);
  assert.equal((await second.call('GET', '/api/posts')).body.total, 1);

  assert.equal((await second.call('DELETE', `/api/pillars/${pillar.body.id}`)).status, 204);
  assert.equal((await second.call('GET', '/api/ideas')).body.total, 0, 'pillar delete cascades to ideas');
  const kept = await second.call('GET', `/api/posts/${draft.body.id}`);
  assert.deepEqual([kept.status, kept.body.pillarId, kept.body.ideaId], [200, null, null]);
  await second.stop();
});

test('dry run is honest and post state rules hold', async () => {
  const { call, stop } = await start({}, { persist: 'dryrun' });
  assert.equal((await call('POST', '/api/posts', { json: { platform: 'x', body: 'x', scheduledAt: past(5) } })).body.error.code, 'scheduled_in_past');
  assert.equal((await call('POST', '/api/posts', { json: { platform: 'x', body: 'x'.repeat(301), scheduledAt: future() } })).body.error.code, 'content_invalid');
  assert.equal((await call('POST', '/api/posts', { json: { platform: 'threads', body: 'x', scheduledAt: future() } })).body.error.code, 'validation_error');

  const post = (await call('POST', '/api/posts', { json: { platform: 'x', body: 'hello' } })).body;
  assert.equal(post.status, 'draft');
  const scheduled = (await call('POST', `/api/posts/${post.id}/schedule`, { json: { scheduledAt: future() } })).body;
  assert.equal(scheduled.status, 'scheduled');
  assert.equal((await call('PATCH', `/api/posts/${post.id}`, { json: { scheduledAt: future() } })).status, 400);
  assert.equal((await call('POST', `/api/posts/${post.id}/resolve`, { json: { outcome: 'published' } })).body.error.code, 'invalid_state');

  const done = await call('POST', `/api/posts/${post.id}/publish-now`);
  assert.equal(done.status, 200);
  assert.deepEqual([done.body.status, done.body.externalId, done.body.publishedAt], ['simulated', null, null]);
  const detail = (await call('GET', `/api/posts/${post.id}`)).body;
  assert.deepEqual([detail.attempts.length, detail.attempts[0].mode, detail.attempts[0].outcome], [1, 'dry_run', 'simulated']);

  assert.equal((await call('POST','/api/posts',{json:{platform:'threads',body:'disabled'}})).status,400);

  const platforms = (await call('GET', '/api/platforms')).body;
  assert.equal(platforms.publishMode, 'dry_run');
  assert.equal(platforms.items.length, 5);
  assert.ok(platforms.items.every((p) => p.canPublishLive === false && p.state !== 'ready'));
  assert.deepEqual(platforms.items.find((p) => p.id === 'x').missingEnv, ['X_USER_ACCESS_TOKEN']);
  assert.equal(platforms.items.find((p) => p.id === 'tiktok').state, 'missing_credentials');

  await call('PATCH', '/api/settings', { json: { publishingPaused: true } });
  const paused = (await call('POST', '/api/posts', { json: { platform: 'x', body: 'wait' } })).body;
  assert.equal((await call('POST', `/api/posts/${paused.id}/publish-now`)).body.error.code, 'publishing_paused');
  await stop();
});

test('background work runs only through the authenticated job endpoint', async () => {
  const { call, db, stop } = await start({ JOB_TOKEN }, { persist: 'jobs' });
  const none = (await call('GET', '/api/status')).body.scheduler;
  assert.deepEqual([none.enabled, none.running, none.tickSeconds, none.lastTickAt, none.jobPath], [false, false, 0, null, '/api/jobs/tick']);
  assert.equal(none.jobCredentialConfigured, true);

  assert.equal((await call('POST', '/api/jobs/tick', { headers: {} })).status, 401);
  assert.equal((await call('POST', '/api/jobs/tick', { headers: { authorization: 'Bearer wrong' } })).status, 401);

  const due = (await call('POST', '/api/posts', { json: { platform: 'linkedin', body: 'due', scheduledAt: future() } })).body;
  const late = (await call('POST', '/api/posts', { json: { platform: 'linkedin', body: 'late', scheduledAt: future() } })).body;
  await db.prepare('UPDATE posts SET scheduled_at = ? WHERE id = ?').bind(past(1), due.id).run();
  await db.prepare('UPDATE posts SET scheduled_at = ? WHERE id = ?').bind(past(600), late.id).run();
  assert.equal((await call('GET', `/api/posts/${due.id}`)).body.status, 'scheduled', 'nothing advances without a call');

  const off = (await call('POST', '/api/jobs/tick', { headers: { authorization: `Bearer ${JOB_TOKEN}` } })).body;
  assert.equal(off.paused, true);
  assert.equal((await call('GET', `/api/posts/${due.id}`)).body.status, 'scheduled');
  assert.equal((await call('GET', '/api/status')).body.scheduler.lastTickAt, null);
  await call('PATCH', '/api/settings', { json: { autonomyEnabled: true, publishingPaused: true } });
  const held = (await call('POST', '/api/jobs/tick', { headers: { authorization: `Bearer ${JOB_TOKEN}` } })).body;
  assert.deepEqual([held.publish.skippedPaused, held.publish.processed], [true, 0]);
  await call('PATCH', '/api/settings', { json: { publishingPaused: false } });

  const tick = await call('POST', '/api/jobs/tick', { headers: { authorization: `Bearer ${JOB_TOKEN}` } });
  assert.equal(tick.status, 200);
  assert.deepEqual([tick.body.ok, tick.body.publish.processed, tick.body.publish.missed, tick.body.autonomy], [true, 1, 1, null]);
  assert.equal((await call('GET', `/api/posts/${due.id}`)).body.status, 'simulated');
  const missed = (await call('GET', `/api/posts/${late.id}`)).body;
  assert.deepEqual([missed.status, missed.lastErrorCode], ['failed', 'missed_window']);
  assert.ok((await call('GET', '/api/status')).body.scheduler.lastTickAt);

  // A publish that died mid-request may be live, so it needs a person.
  const stuck = (await call('POST', '/api/posts', { json: { platform: 'linkedin', body: 'stuck' } })).body;
  await db.prepare(`UPDATE posts SET status = 'publishing', lease_at = ?, attempt_count = 1 WHERE id = ?`).bind(past(10), stuck.id).run();
  assert.equal((await call('POST', '/api/scheduler/run', { json: { job: 'publish' } })).body.result.recovered, 1);
  const attention = (await call('GET', `/api/posts/${stuck.id}`)).body;
  assert.deepEqual([attention.status, attention.lastErrorCode], ['needs_attention', 'interrupted']);
  const resolved = await call('POST', `/api/posts/${stuck.id}/resolve`, { json: { outcome: 'not_published' } });
  assert.deepEqual([resolved.body.status, resolved.body.lastErrorCode], ['failed', 'confirmed_not_published']);
  await stop();
});

test('autopilot fills review, never auto-approves template copy, and is lock protected', async () => {
  const { call, db, stop } = await start({ JOB_TOKEN }, { persist: 'autopilot' });
  await call('POST', '/api/pillars', { json: { name: 'Craft', keywords: ['design', 'type'], platforms: ['x', 'tiktok'] } });
  await call('PATCH', '/api/settings', { json: { autoApprove: true, maxPostsPerCycle: 2, postingSlots: [{ days: [0, 1, 2, 3, 4, 5, 6], time: '09:00' }] } });
  assert.equal((await call('POST', '/api/jobs/tick', { headers: { authorization: `Bearer ${JOB_TOKEN}` } })).body.autonomy, null, 'off until started');

  const started = (await call('POST', '/api/autopilot/start')).body;
  assert.deepEqual([started.running, started.status], [true, 'running']);
  const { autonomy } = (await call('POST', '/api/jobs/tick', { headers: { authorization: `Bearer ${JOB_TOKEN}` } })).body;
  assert.deepEqual([autonomy.createdPostIds.length, autonomy.stoppedReason, autonomy.skippedPlatforms], [2, 'budget_reached', []]);
  const review = (await call('GET', '/api/posts?status=needs_review')).body;
  assert.equal(review.total, 2);
  assert.ok(review.items.every((p) => p.origin === 'autonomous' && p.generator === 'template'));
  assert.equal((await call('GET', '/api/status')).body.autonomy.effectiveAutoApprove, false);
  assert.equal((await call('POST', '/api/jobs/tick', { headers: { authorization: `Bearer ${JOB_TOKEN}` } })).body.autonomy, null, 'not due again yet');

  const approved = (await call('POST', `/api/posts/${review.items.find(p=>p.platform==='x').id}/approve`)).body;
  assert.equal(approved.status, 'scheduled');

  await db.prepare('INSERT INTO job_locks (name, locked_until) VALUES (?, ?)').bind('autonomy_cycle', future(1)).run();
  assert.equal((await call('GET', '/api/status')).body.autonomy.running, true);
  assert.equal((await call('POST', '/api/scheduler/run', { json: { job: 'autonomy' } })).body.error.code, 'cycle_running');
  await stop();
});

test('service access is rejected unless explicitly trusted', async () => {
  const closed = await start({}, { persist: 'svc-closed' });
  assert.equal((await closed.call('GET', '/api/status')).body.scheduler.jobCredentialConfigured, false);
  assert.equal((await closed.call('POST', '/api/jobs/tick', { headers: {} })).status, 401);
  await closed.stop();
  const open = await start({ SITES_SERVICE_ACCESS_TRUSTED: 'true' }, { persist: 'svc-open' });
  assert.equal((await open.call('POST', '/api/jobs/tick', { headers: {} })).status, 200);
  assert.equal((await open.call('GET', '/api/posts', { headers: {} })).status, 401, 'trust covers only the job route');
  await open.stop();
});

test('live gateway honors provider outcomes and never leaks secrets',async()=>{
 const secret='gateway-secret-value';let response={status:200,body:{id:'delivered'}};let calls=0;
 const {call,stop}=await start({PUBLISH_MODE:'live',PUBLISHING_GATEWAY_URL:'https://gateway.example/publish',PUBLISHING_GATEWAY_TOKEN:secret,PUBLISHING_GATEWAY_PLATFORMS:'linkedin,tiktok'},{persist:'gateway-live',outboundService:async request=>{calls++;assert.equal(request.headers.get('authorization'),`Bearer ${secret}`);return new Response(JSON.stringify(response.body),{status:response.status,headers:{'content-type':'application/json'}});}});
 const send=async(platform,body,extra={})=>{const p=(await call('POST','/api/posts',{json:{platform,body,...extra}})).body;return (await call('POST',`/api/posts/${p.id}/publish-now`)).body;};
 const blocked=await send('x','missing credentials');assert.equal(blocked.status,'blocked');assert.equal(calls,0);
 const ok=await send('linkedin','A reviewed post');assert.equal(ok.status,'published');assert.equal(ok.externalId,'delivered');
 response={status:400,body:{error:`Invalid ${secret}`}};const failed=await send('linkedin','Rejected');assert.equal(failed.status,'failed');assert.ok(!failed.lastErrorMessage.includes(secret));
 response={status:503,body:{error:'temporarily unavailable'}};const retry=await send('linkedin','Retry');assert.equal(retry.status,'scheduled');
 response={status:200,body:{id:'video-1'}};const video=await send('tiktok','A video',{mediaUrls:['https://cdn.example/video.mp4']});assert.equal(video.status,'published');
 await stop();
});

test('misconfiguration fails closed with a named reason', async () => {
  const badToken = 'short-secret';
  const invalid = await start({ JOB_TOKEN: badToken }, { persist: 'bad-config' });
  const config = await invalid.call('GET', '/api/session');
  assert.deepEqual([config.status, config.body.error.code], [500, 'config_invalid']);
  assert.match(config.body.message, /JOB_TOKEN/);
  assert.equal(JSON.stringify(config.body).includes(badToken), false);
  await invalid.stop();

  const empty = await start({}, { persist: 'no-schema', migrate: false });
  assert.equal((await empty.call('GET', '/api/session')).body.error.code, 'database_not_migrated');
  await empty.stop();

  const noKey = await start({ CONTENT_GENERATOR: 'anthropic' }, { persist: 'no-key' });
  const pillar = (await noKey.call('POST', '/api/pillars', { json: { name: 'P', platforms: ['x'] } })).body;
  const generated = await noKey.call('POST', '/api/ideas/generate', { json: { pillarId: pillar.id } });
  assert.deepEqual([generated.status, generated.body.error.code, generated.body.message], [502, 'generation_failed', 'ANTHROPIC_API_KEY is not set']);
  assert.equal((await noKey.call('GET', '/api/health')).body.aiConfigured, false);
  await noKey.stop();
});

test('the Anthropic generator works in workerd against a mocked API', async () => {
  const calls = [];
  let text = JSON.stringify({ ideas: [{ title: 'A written idea', angle: 'An angle' }] });
  let stopReason = 'end_turn';
  const { call, stop } = await start({ CONTENT_GENERATOR: 'anthropic', ANTHROPIC_API_KEY: 'test-key-value' }, {
    persist: 'anthropic',
    outboundService: async (request) => {
      calls.push({ url: request.url, headers: Object.fromEntries(request.headers), body: await request.json() });
      return Response.json({
        id: 'msg_1', type: 'message', role: 'assistant', model: 'claude-opus-5-5', stop_reason: stopReason, stop_sequence: null,
        content: stopReason === 'refusal' ? [] : [{ type: 'text', text }], usage: { input_tokens: 1, output_tokens: 1 },
      });
    },
  });
  const pillar = (await call('POST', '/api/pillars', { json: { name: 'P', platforms: ['x'] } })).body;
  const ideas = await call('POST', '/api/ideas/generate', { json: { pillarId: pillar.id, count: 1 } });
  assert.equal(ideas.status, 201);
  assert.deepEqual([ideas.body.items[0].title, ideas.body.items[0].source], ['A written idea', 'anthropic']);
  assert.match(calls[0].url, /^https:\/\/api\.anthropic\.com\/v1\/messages/);
  assert.equal(calls[0].headers.authorization, 'Bearer test-key-value');
  assert.match(calls[0].headers['anthropic-beta'], /server-side-fallback-2026-07-01/);
  assert.deepEqual([calls[0].body.model, calls[0].body.fallbacks, calls[0].body.output_config.format.type], ['claude-opus-5-5', 'default', 'json_schema']);

  text = JSON.stringify({ body: 'A finished post' });
  const draft = await call('POST', `/api/ideas/${ideas.body.items[0].id}/draft`, { json: { platform: 'x' } });
  assert.deepEqual([draft.status, draft.body.body, draft.body.generator], [201, 'A finished post', 'anthropic']);

  stopReason = 'refusal';
  const refused = await call('POST', '/api/ideas/generate', { json: { pillarId: pillar.id, count: 1 } });
  assert.deepEqual([refused.status, refused.body.message], [502, 'The model declined this request']);
  await stop();
});

test('feedback persists idempotently, scopes learning by platform, rejects simulated metrics, and revises without changing the published post', async () => {
  const prompts = [];
  let modelOutput = JSON.stringify({ body: 'Original published copy' });
  const { call, db, stop } = await start({ CONTENT_GENERATOR: 'anthropic', ANTHROPIC_API_KEY: 'feedback-test-key' }, {
    persist: 'feedback-loop',
    outboundService: async (request) => {
      const body = await request.json();
      prompts.push(body.messages[0].content);
      return Response.json({
        id: 'msg_feedback', type: 'message', role: 'assistant', model: 'claude-opus-5-5', stop_reason: 'end_turn', stop_sequence: null,
        content: [{ type: 'text', text: modelOutput }], usage: { input_tokens: 1, output_tokens: 1 },
      });
    },
  });

  const pillar = (await call('POST', '/api/pillars', { json: { name: 'Craft', platforms: ['x'] } })).body;
  const idea = (await call('POST', '/api/ideas', { json: { pillarId: pillar.id, title: 'A useful lesson' } })).body;
  const original = (await call('POST', `/api/ideas/${idea.id}/draft`, { json: { platform: 'x' } })).body;
  assert.equal(original.body, 'Original published copy');
  await db.prepare("UPDATE posts SET status='published', published_at=?, external_id=?, external_url=? WHERE id=?")
    .bind(new Date().toISOString(), 'x-original-1', 'https://x.com/i/status/x-original-1', original.id).run();

  const firstFeedback = { format: 'Original story', verdict: 'iterate', notes: 'Tighten the hook', impressions: 100, engagements: 10, conversions: 2 };
  assert.equal((await call('PUT', `/api/posts/${original.id}/feedback`, { json: firstFeedback })).status, 200);
  const saved = await call('PUT', `/api/posts/${original.id}/feedback`, {
    json: { format: 'Case study', verdict: 'successful', notes: 'Clear payoff', impressions: 0, engagements: 0, conversions: 0 },
  });
  assert.deepEqual([saved.status, saved.body.format, saved.body.verdict, saved.body.impressions, saved.body.engagements, saved.body.conversions], [200, 'Case study', 'successful', 0, 0, 0]);
  let feedback = (await call('GET', '/api/feedback')).body;
  assert.equal(feedback.entries.filter((entry) => entry.postId === original.id).length, 1, 'resaving replaces one post entry');
  assert.deepEqual(feedback.formats.map((entry) => [entry.format, entry.platform, entry.samples, entry.successes, entry.iterations]), [['Case study', 'x', 1, 1, 0]], 'old format/verdict are no longer counted');

  const linkedinPillar = (await call('POST', '/api/pillars', { json: { name: 'LinkedIn craft', platforms: ['linkedin'] } })).body;
  const linkedin = (await call('POST', '/api/posts', { json: { platform: 'linkedin', body: 'LinkedIn copy', pillarId: linkedinPillar.id } })).body;
  await db.prepare("UPDATE posts SET status='published', published_at=?, external_id=?, external_url=? WHERE id=?")
    .bind(new Date().toISOString(), 'linkedin-original-1', 'https://www.linkedin.com/feed/update/linkedin-original-1', linkedin.id).run();
  assert.equal((await call('PUT', `/api/posts/${linkedin.id}/feedback`, { json: { format: 'Case study', verdict: 'discard', notes: 'Different platform', impressions: 100, engagements: 5 } })).status, 200);
  feedback = (await call('GET', '/api/feedback')).body;
  assert.deepEqual(feedback.formats.map((entry) => entry.platform).sort(), ['linkedin', 'x'], 'same format remains partitioned by platform');

  modelOutput = JSON.stringify({ ideas: [{ title: 'Another useful lesson', angle: 'Use a specific payoff' }] });
  const generated = await call('POST', '/api/ideas/generate', { json: { pillarId: pillar.id, count: 1 } });
  assert.equal(generated.status, 201);
  assert.match(prompts.at(-1), /Case study/);
  assert.match(prompts.at(-1), /"successes":1/);
  assert.doesNotMatch(prompts.at(-1), /Different platform|"platform":"linkedin"/);

  const simulated = (await call('POST', '/api/posts', { json: { platform: 'x', body: 'Dry-run only' } })).body;
  assert.equal((await call('POST', `/api/posts/${simulated.id}/publish-now`)).body.status, 'simulated');
  const rejected = await call('PUT', `/api/posts/${simulated.id}/feedback`, {
    json: { format: 'Dry-run format', verdict: 'successful', notes: 'No real reach data', impressions: 42 },
  });
  assert.deepEqual([rejected.status, rejected.body.error.code], [422, 'metrics_require_published_post']);
  assert.equal((await call('GET', '/api/feedback')).body.entries.some((entry) => entry.postId === simulated.id), false);

  modelOutput = JSON.stringify({ body: 'Revised copy for review' });
  const revision = await call('POST', `/api/posts/${original.id}/revise`);
  assert.equal(revision.status, 201);
  assert.deepEqual([revision.body.status, revision.body.body, revision.body.platform, revision.body.ideaId, revision.body.pillarId], ['needs_review', 'Revised copy for review', 'x', idea.id, pillar.id]);
  assert.match(prompts.at(-1), /Original published copy/);
  assert.match(prompts.at(-1), /Tighten the hook|Clear payoff/);
  const originalAfter = (await call('GET', `/api/posts/${original.id}`)).body;
  assert.deepEqual([originalAfter.status, originalAfter.body, originalAfter.externalId, originalAfter.externalUrl, originalAfter.feedback.format], ['published', 'Original published copy', 'x-original-1', 'https://x.com/i/status/x-original-1', 'Case study']);
  await stop();
});

test('password gate verifies server-side and protects private APIs',async()=>{
 const {call,stop}=await start({}, {persist:'password'});
 const locked={...OWNER,cookie:''};
 assert.equal((await call('GET','/api/session',{headers:locked})).body.passwordRequired,true);
 assert.equal((await call('GET','/api/session',{headers:locked})).body.authenticated,false);
 assert.equal((await call('GET','/api/posts',{headers:locked})).status,401);
 assert.equal((await call('POST','/api/session',{headers:locked,json:{token:'wrong'}})).status,401);
 const good=await call('POST','/api/session',{headers:locked,json:{token:'test-password'}});assert.equal(good.status,200);
 const cookie=good.headers.get('set-cookie');assert.match(cookie,/HttpOnly/);assert.match(cookie,/Secure/);
 assert.equal((await call('GET','/api/posts',{headers:{...OWNER,cookie}})).status,200);
 assert.equal((await call('GET','/api/posts',{headers:{...OWNER,cookie:'oce_access=9999999999.fake.forged'}})).status,401);
 assert.equal((await call('GET','/api/posts',{headers:{...STRANGER,cookie}})).status,403);
 await stop();
});

test('only the requested five platforms are exposed and unsupported requests fail',async()=>{
 const {call,stop}=await start({}, {persist:'five-platforms'});
 assert.deepEqual((await call('GET','/api/platforms')).body.items.map(p=>p.id),['instagram','tiktok','x','youtube','linkedin']);
 assert.equal((await call('POST','/api/posts',{json:{platform:'bluesky',body:'not enabled'}})).status,400);
 assert.equal((await call('POST','/api/generation',{json:{kind:'draft',ideaId:'x',platform:'facebook'}})).status,400);
 await stop();
});

async function storeFile(instance,{name='clip.mp4',mime='video/mp4',bytes=Buffer.from('test-video-content'),kind}={}){
 const item=(await instance.call('POST','/api/materials',{json:{name,mime,size:bytes.length,...(kind?{kind}:{})}})).body;
 const response=await instance.mf.dispatchFetch(`https://site.example/api/materials/${item.id}/content`,{method:'PUT',headers:{...OWNER,cookie:COOKIE,'content-length':String(bytes.length)},body:bytes});
 assert.equal(response.status,200,await response.clone().text());return await response.json();
}
const mcp=async(instance,name,args={})=>{
 const response=await instance.mf.dispatchFetch('https://site.example/mcp',{method:'POST',headers:{...OWNER,'content-type':'application/json'},body:JSON.stringify({jsonrpc:'2.0',id:1,method:'tools/call',params:{name,arguments:args}})});
 return await response.json();
};

test('private R2 files upload, preview, exclude from AI, and survive across requests',async()=>{
 const instance=await start({}, {persist:'storage'});const {call,stop}=instance;
 const material=await storeFile(instance,{name:'brief.txt',mime:'text/plain',bytes:Buffer.from('Verified product detail')});
 assert.equal((await call('GET','/api/materials')).body.items.length,1);
 assert.equal((await call('GET',`/api/materials/${material.id}/file`)).body,'Verified product detail');
 assert.equal((await call('GET',`/api/materials/${material.id}/file`,{headers:{...OWNER,cookie:''}})).status,401);
 await call('PATCH',`/api/materials/${material.id}`,{json:{notes:'A real product source',enabled:false}});
 const pillar=(await call('POST','/api/pillars',{json:{name:'Product',platforms:['x']}})).body;
 const job=(await call('POST','/api/generation',{json:{kind:'ideas',pillarId:pillar.id,count:2}})).body;
 const context=await mcp(instance,'get_generation_context',{jobId:job.id});assert.doesNotMatch(JSON.stringify(context),/Verified product detail/);
 await call('DELETE',`/api/materials/${material.id}`);assert.equal((await call('GET','/api/materials')).body.items.length,0);
 await stop();
});

test('ChatGPT saves actual ideas and drafts through owner-authenticated tools without API keys',async()=>{
 const instance=await start({CONTENT_GENERATOR:'chatgpt-plan'}, {persist:'plan'});const {call,stop}=instance;
 const pillar=(await call('POST','/api/pillars',{json:{name:'Craft',platforms:['x']}})).body;
 const job=(await call('POST','/api/generation',{json:{kind:'ideas',pillarId:pillar.id,count:1}})).body;
 let saved=await mcp(instance,'save_generation',{jobId:job.id,result:{ideas:[{title:'A specific idea',angle:'An honest angle'}]}});assert.ok(!saved.result.isError,JSON.stringify(saved));
 saved=await mcp(instance,'save_generation',{jobId:job.id,result:{ideas:[{title:'Ignored duplicate submission',angle:'ignored'}]}});assert.ok(!saved.result.isError);
 const ideas=(await call('GET','/api/ideas')).body.items;assert.equal(ideas.length,1);
 const draft=(await call('POST','/api/generation',{json:{kind:'draft',ideaId:ideas[0].id,platform:'x'}})).body;
 saved=await mcp(instance,'save_generation',{jobId:draft.id,result:{body:'A thoughtful draft based on the supplied brief.'}});assert.ok(!saved.result.isError,JSON.stringify(saved));
 const posts=(await call('GET','/api/posts')).body.items;assert.equal(posts.length,1);assert.equal(posts[0].status,'needs_review');assert.equal(posts[0].generator,'chatgpt-plan');
 assert.equal((await call('GET','/api/status')).body.generator.id,'chatgpt-plan');
 const stranger=await instance.mf.dispatchFetch('https://site.example/mcp',{method:'POST',headers:{...STRANGER,'content-type':'application/json'},body:JSON.stringify({jsonrpc:'2.0',id:1,method:'tools/call',params:{name:'list_generation_requests',arguments:{}}})});assert.equal(stranger.status,403);
 await stop();
});

test('Monid video requests carry a spending limit and reject unsafe result imports',async()=>{
 const instance=await start({}, {persist:'monid'});const {call,stop}=instance;
 assert.equal((await call('POST','/api/generation',{json:{kind:'video',prompt:'A product shot',duration:6,budget:0}})).status,400);
 const job=(await call('POST','/api/generation',{json:{kind:'video',prompt:'A product shot',duration:6,budget:1}})).body;
 const context=await mcp(instance,'get_generation_context',{jobId:job.id});assert.match(JSON.stringify(context),/mcp.monid.ai/);assert.equal(JSON.parse(context.result.content[0].text).request.budget,1);
 const blocked=await mcp(instance,'save_video_result',{jobId:job.id,url:'https://127.0.0.1/secret',runId:'run-1'});assert.equal(blocked.result.isError,true);
 assert.equal((await call('GET','/api/generation')).body.items[0].status,'pending');
 await stop();
});

test('generated footage needs an edit plan and a finished render before it can be scheduled',async()=>{
 let downloads=0;
 const instance=await start({PUBLISH_MODE:'live'}, {persist:'studio',outboundService:async request=>{
  const url=new URL(request.url);
  if(url.hostname==='cdn.monid.ai'){downloads++;return new Response('raw-footage-bytes',{headers:{'content-type':'video/mp4','content-length':'17'}});}
  throw new Error(`Unexpected request ${request.url}`);
 }});
 const {call,stop}=instance;const read=tool=>JSON.parse(tool.result.content[0].text);
 const job=(await call('POST','/api/generation',{json:{kind:'video',prompt:'A product story',duration:12,budget:5}})).body;
 let context=read(await mcp(instance,'get_generation_context',{jobId:job.id}));
 assert.match(context.contentPolicy,/edit plan/);assert.match(context.contentPolicy,/no on-screen text/);assert.deepEqual(context.source.savedRunIds,[]);
 const edit={hook:'Nobody tells you this',cta:'Follow for part two',shots:[{runId:'run-1',start:0.4,end:3},{runId:'run-2',start:0,end:2.5}],captions:[{text:'It failed in public',start:2.6,end:4.2}]};
 const early=await mcp(instance,'save_video_result',{jobId:job.id,url:'https://cdn.monid.ai/1.mp4',runId:'run-1',edit});
 assert.equal(early.result.isError,true);assert.match(early.result.content[0].text,/run-2/);assert.equal(downloads,0);
 let saved=await mcp(instance,'save_video_result',{jobId:job.id,url:'https://cdn.monid.ai/1.mp4',runId:'run-1'});assert.ok(!saved.result.isError,JSON.stringify(saved));
 saved=await mcp(instance,'save_video_result',{jobId:job.id,url:'https://cdn.monid.ai/1.mp4',runId:'run-1'});assert.equal(read(saved).clips,1);assert.equal(downloads,1);
 saved=await mcp(instance,'save_video_result',{jobId:job.id,url:'https://cdn.monid.ai/2.mp4',runId:'run-2',edit});assert.equal(read(saved).editSaved,true);assert.equal(downloads,2);
 context=read(await mcp(instance,'get_generation_context',{jobId:job.id}));assert.deepEqual(context.source.savedRunIds,['run-1','run-2']);
 assert.deepEqual(read(await mcp(instance,'list_generation_requests')),{paused:true,requests:[],reason:'Automation is off. Do not generate content or invoke Monid.'});
 let listed=(await call('GET','/api/generation')).body.items[0];assert.equal(listed.status,'render_queued');
 let result=JSON.parse(listed.result);assert.equal(result.clips.length,2);assert.equal(result.edit.hook,'Nobody tells you this');assert.equal(result.edit.musicMaterialId,null);
 const materials=(await call('GET','/api/materials')).body.items;assert.deepEqual(materials.map(m=>m.kind),['raw_clip','raw_clip']);
 const raw=result.clips[0].materialId;
 await connectFixture(instance,'instagram');
 const post=(await call('POST','/api/posts',{json:{platform:'instagram',body:'Caption',mediaUrls:[`storage:${raw}`],publishOptions:{accountId:'account-1'}}})).body;
 const refused=await call('POST',`/api/posts/${post.id}/publish-now`);assert.equal(refused.status,422);assert.equal(refused.body.error.code,'finish_required');
 assert.equal((await call('POST',`/api/generation/${job.id}/finish`,{json:{materialId:raw}})).status,422);
 assert.equal((await call('PUT',`/api/generation/${job.id}/edit`,{json:{edit:{...edit,shots:[{runId:'missing',start:0,end:2}]}}})).status,422);
 assert.equal((await call('PUT',`/api/generation/${job.id}/edit`,{json:{edit:{...edit,hook:'A sharper hook'}}})).body.edit.hook,'A sharper hook');
 const finished=await storeFile(instance,{name:'video-finished.mp4',kind:'finished'});assert.equal(finished.kind,'finished');
 result=(await call('POST',`/api/generation/${job.id}/finish`,{json:{materialId:finished.id,edit}})).body;assert.equal(result.finishedMaterialId,finished.id);
 listed=(await call('GET','/api/generation')).body.items[0];assert.equal(listed.status,'completed');
 assert.equal((await call('POST','/api/materials',{json:{name:'x.mp4',mime:'video/mp4',size:4,kind:'raw_clip'}})).status,400);
 await stop();
});

test('Studio stays usable without an ElevenLabs key and voice routes require the owner',async()=>{
 const {call,stop}=await start({}, {persist:'voiceover-off'});
 assert.deepEqual((await call('GET','/api/voiceover/voices')).body,{configured:false,voices:[],defaultVoiceId:null});
 assert.equal((await call('POST','/api/voiceover',{json:{text:'Hello',voiceId:'FemaleSocial123'}})).body.error.code,'voiceover_not_configured');
 for(const route of ['/api/voiceover/voices','/api/voiceover']){
  const method=route.endsWith('/voices')?'GET':'POST';
  assert.equal((await call(method,route,{headers:{}})).status,401);
  assert.equal((await call(method,route,{headers:STRANGER})).status,403);
 }
 await stop();
});

test('ElevenLabs paginated voices, timestamped narration, private audio and edit persistence',async()=>{
 const key='eleven-test-key-must-stay-private';let generated=0;let pages=0;
 const raw='123',spoken='one two three';
 const alignment=text=>({characters:[...text],character_start_times_seconds:[...text].map((_,i)=>i/10),character_end_times_seconds:[...text].map((_,i)=>(i+1)/10)});
 const bytes=Buffer.from('test-mp3-audio');
 const instance=await start({ELEVENLABS_API_KEY:key}, {persist:'voiceover-on',outboundService:async request=>{
  assert.equal(request.headers.get('xi-api-key'),key);
  const url=new URL(request.url);assert.equal(url.origin,'https://api.elevenlabs.io');
  if(url.pathname==='/v2/voices'){
   pages++;
   if(!url.searchParams.has('next_page_token'))return Response.json({voices:[{voice_id:'MaleVoice123',name:'Narrator',labels:{gender:'male',use_case:'narration'}}],has_more:true,next_page_token:'page-two'});
   assert.equal(url.searchParams.get('next_page_token'),'page-two');
   return Response.json({voices:[{voice_id:'FemaleSocial123',name:'Bright creator',labels:{gender:'female',use_case:'social_media'},description:'Upbeat and conversational'}],has_more:false});
  }
  assert.equal(url.pathname,'/v1/text-to-speech/FemaleSocial123/with-timestamps');
  assert.equal(url.searchParams.get('output_format'),'mp3_44100_128');
  const input=await request.json();assert.equal(input.text,raw);assert.equal(input.model_id,'eleven_multilingual_v2');assert.equal(input.voice_settings.speed,1.08);generated++;
  return Response.json({audio_base64:bytes.toString('base64'),alignment:alignment(raw),normalized_alignment:alignment(spoken)});
 }});
 const {call,stop,mf,db}=instance;
 const voices=await call('GET','/api/voiceover/voices');assert.equal(voices.status,200);assert.equal(pages,2);assert.equal(voices.body.defaultVoiceId,'FemaleSocial123');assert.doesNotMatch(JSON.stringify(voices.body),new RegExp(key));
 for(const json of [{text:'',voiceId:'FemaleSocial123'},{text:'a'.repeat(1501),voiceId:'FemaleSocial123'},{text:raw,voiceId:'../bad'}])assert.equal((await call('POST','/api/voiceover',{json})).status,400);
 assert.equal(generated,0);
 const response=await call('POST','/api/voiceover',{json:{text:raw,voiceId:voices.body.defaultVoiceId}});assert.equal(response.status,201,JSON.stringify(response.body));
 const take=response.body;assert.deepEqual(take.words,[{text:'one',start:0,end:.3},{text:'two',start:.4,end:.7},{text:'three',start:.8,end:1.3}]);assert.equal(take.duration,1.3);assert.equal(generated,1);
 const material=(await call('GET','/api/materials')).body.items.find(item=>item.id===take.materialId);assert.equal(material.kind,'voiceover');assert.equal(material.enabled,false);assert.equal(material.mime,'audio/mpeg');
 const preview=await mf.dispatchFetch(`https://site.example/api/materials/${take.materialId}/preview`,{headers:{...OWNER,cookie:COOKIE}});assert.equal(preview.status,200);assert.equal(preview.headers.get('content-type'),'audio/mpeg');assert.deepEqual(Buffer.from(await preview.arrayBuffer()),bytes);
 const partial=await mf.dispatchFetch(`https://site.example/api/materials/${take.materialId}/preview`,{headers:{...OWNER,cookie:COOKIE,range:'bytes=0-3'}});assert.equal(partial.status,206);assert.equal(await partial.text(),'test');
 assert.equal((await call('GET',`/api/materials/${take.materialId}/preview`,{headers:{}})).status,401);
 const footage=await storeFile(instance);const job=(await call('POST','/api/generation',{json:{kind:'video',prompt:'A story',duration:6,budget:1}})).body;
 await db.prepare('UPDATE generation_jobs SET status=?,result=? WHERE id=?').bind('ready_to_finish',JSON.stringify({clips:[{materialId:footage.id,runId:'run-voice'}],edit:null,finishedMaterialId:null}),job.id).run();
 const edit={hook:'A story',voiceover:raw,voice:take};const saved=await call('PUT',`/api/generation/${job.id}/edit`,{json:{edit}});assert.equal(saved.status,200,JSON.stringify(saved.body));assert.deepEqual(saved.body.edit.voice,take);
 const context=await mcp(instance,'get_generation_context',{jobId:job.id});assert.doesNotMatch(JSON.stringify(context),/Synthetic voiceover from ElevenLabs/);
 const lockedUntil=new Date(Date.now()+60000).toISOString();await db.prepare('INSERT INTO job_locks (name,locked_until) VALUES (?,?)').bind('studio:voiceover',lockedUntil).run();
 assert.equal((await call('POST','/api/voiceover',{json:{text:raw,voiceId:'FemaleSocial123'}})).body.error.code,'voiceover_busy');assert.equal(generated,1);
 await stop();
});

test('ElevenLabs failures preserve credits on validation errors and never expose provider bodies',async()=>{
 let status=401;let invalidAudio=false;let calls=0;
 const instance=await start({ELEVENLABS_API_KEY:'eleven-test-private-key'}, {persist:'voiceover-errors',outboundService:async()=>{
  calls++;if(status!==200)return Response.json({detail:'PRIVATE_PROVIDER_BODY eleven-test-private-key'},{status});
  return invalidAudio?Response.json({audio_base64:'bad%base64'}):Response.json({audio_base64:Buffer.from('audio').toString('base64'),alignment:{characters:['x'],character_start_times_seconds:[2],character_end_times_seconds:[1]}});
 }});
 const {call,db,stop}=instance;
 for(const [httpStatus,code] of [[401,'voiceover_auth'],[403,'voiceover_auth'],[429,'voiceover_quota'],[404,'voice_missing'],[500,'voiceover_failed'],[200,'voiceover_failed']]){
  status=httpStatus;const result=await call('POST','/api/voiceover',{json:{text:'Hello',voiceId:'FemaleSocial123'}});
  assert.equal(result.body.error.code,code);assert.doesNotMatch(JSON.stringify(result.body),/PRIVATE_PROVIDER_BODY|eleven-test-private-key/);
  assert.equal(await db.prepare("SELECT * FROM job_locks WHERE name='studio:voiceover'").first(),null,'a failed generation releases its lock');
 }
 invalidAudio=true;assert.equal((await call('POST','/api/voiceover',{json:{text:'Hello',voiceId:'FemaleSocial123'}})).body.error.code,'voiceover_failed');
 assert.equal((await call('GET','/api/materials')).body.items.length,0);assert.equal(calls,7);
 await stop();
});

test('the dedicated Mac credential only authorizes rendering, with legacy plans recovered on connection',async()=>{
 const token='render-worker-only-secret-render-worker-only';
 const instance=await start({RENDER_WORKER_TOKEN:token}, {persist:'mac-render-auth'});
 const {call,db,stop}=instance,headers={authorization:`Bearer ${token}`};
 assert.equal((await call('POST','/api/jobs/render/claim',{headers})).status,200);
 assert.equal((await call('POST','/api/jobs/tick',{headers})).status,401);
 assert.equal((await call('GET','/api/posts',{headers})).status,401);
 const footage=await storeFile(instance,{name:'generated-old.mp4'});
 await call('PATCH',`/api/materials/${footage.id}`,{json:{notes:'Generated through Monid. Run old.'}});
 assert.equal((await call('GET','/api/materials')).body.items.find(item=>item.id===footage.id).kind,'raw_clip');
 const job=(await call('POST','/api/generation',{json:{kind:'video',prompt:'Saved before automatic editing',duration:6,budget:1}})).body;
 await db.prepare('UPDATE generation_jobs SET status=?,result=? WHERE id=?').bind('ready_to_finish',JSON.stringify({clips:[{materialId:footage.id,runId:'old'}],edit:{hook:'Old plan',cta:'Follow',shots:[{runId:'old',start:0,end:5}]},finishedMaterialId:null}),job.id).run();
 const claimed=await call('POST','/api/jobs/render/claim',{headers});assert.equal(claimed.body.job.id,job.id);
 assert.equal((await call('GET','/api/generation')).body.items[0].status,'rendering');
 await stop();
});

test('a saved AI edit finishes unattended with exclusive leases and idempotent private output',async()=>{
 const instance=await start({JOB_TOKEN}, {persist:'auto-render',outboundService:async()=>new Response('footage',{headers:{'content-type':'video/mp4','content-length':'7'}})});
 const {call,db,mf,stop}=instance,headers={authorization:`Bearer ${JOB_TOKEN}`};
 const draft=(await call('POST','/api/posts',{json:{platform:'instagram',body:'An automatically finished video'}})).body;
 const [requested,parallel]=await Promise.all([mcp(instance,'request_video_for_post',{postId:draft.id,prompt:'Automatic story',duration:6,budget:1}),mcp(instance,'request_video_for_post',{postId:draft.id,prompt:'Automatic story',duration:6,budget:1})]);assert.ok(!requested.result.isError,JSON.stringify(requested));assert.equal(JSON.parse(parallel.result.content[0].text).id,JSON.parse(requested.result.content[0].text).id);
 const job=JSON.parse(requested.result.content[0].text);
 const reused=await mcp(instance,'request_video_for_post',{postId:draft.id,prompt:'Automatic story',duration:6,budget:1});assert.equal(JSON.parse(reused.result.content[0].text).id,job.id);
 const edit={hook:'An automatic edit',cta:'Follow along',shots:[{runId:'run-auto',start:0,end:5}],captions:[{text:'A useful point',start:2.7,end:3.8}]};
 assert.ok(!(await mcp(instance,'save_video_result',{jobId:job.id,url:'https://cdn.monid.ai/auto.mp4',runId:'run-auto',edit})).result.isError);
 assert.equal((await call('POST','/api/jobs/render/claim',{headers:{}})).status,401);
 assert.equal((await call('POST','/api/jobs/render/claim',{headers:STRANGER})).status,403);
 const [a,b]=await Promise.all([call('POST','/api/jobs/render/claim',{headers}),call('POST','/api/jobs/render/claim',{headers})]);
 const claim=a.body.job??b.body.job;assert.ok(claim,JSON.stringify([a,b]));assert.ok(!a.body.job||!b.body.job,'only one worker owns the render');
 const prefix=`/api/jobs/render/${job.id}/${claim.lease}`;
 assert.equal((await call('POST',`${prefix}/heartbeat`,{headers})).status,200);
 assert.equal((await call('GET','/api/status')).body.rendering.online,true);
 assert.equal((await call('GET',`${prefix}/media/${claim.clips[0].materialId}`,{headers})).body,'footage');
 const unrelated=await storeFile(instance);assert.equal((await call('GET',`${prefix}/media/${unrelated.id}`,{headers})).status,403);
 const duplicate=await mcp(instance,'save_video_result',{jobId:job.id,url:'https://cdn.monid.ai/auto.mp4',runId:'run-auto',edit});assert.ok(!duplicate.result.isError);
 assert.equal((await db.prepare('SELECT lease_id FROM video_renders WHERE job_id=?').bind(job.id).first()).lease_id,claim.lease,'duplicate AI saves preserve the in-flight lease');
 const bytes=Buffer.from('finished-output');
 const upload=()=>mf.dispatchFetch(`https://site.example${prefix}/output`,{method:'PUT',headers:{...headers,'content-length':String(bytes.length),'content-type':'video/mp4'},body:bytes});
 const first=await upload();assert.equal(first.status,200,await first.clone().text());const saved=await first.json();assert.ok(saved.finishedMaterialId);
 const again=await upload();assert.equal(again.status,200);assert.equal((await again.json()).finishedMaterialId,saved.finishedMaterialId);
 const material=(await call('GET','/api/materials')).body.items.find(item=>item.id===saved.finishedMaterialId);assert.equal(material.kind,'finished');assert.equal(material.enabled,false);
 assert.equal((await call('GET','/api/generation')).body.items[0].status,'completed');
 const attached=(await call('GET',`/api/posts/${draft.id}`)).body;assert.deepEqual(attached.mediaUrls,[`storage:${saved.finishedMaterialId}`]);assert.equal(attached.status,'draft');
 assert.equal((await call('POST','/api/jobs/render/claim',{headers})).body.job,null);
 await stop();
});

test('automatic narration is cached across retries, and stale or failed renders return to the AI',async()=>{
 let tts=0;
 const instance=await start({JOB_TOKEN,ELEVENLABS_API_KEY:'eleven-key-test'}, {persist:'auto-render-retry',outboundService:async request=>{
  const url=new URL(request.url);
  if(url.hostname==='cdn.monid.ai')return new Response('footage',{headers:{'content-type':'video/mp4','content-length':'7'}});
  if(url.pathname==='/v2/voices')return Response.json({voices:[{voice_id:'FemaleSocial123',name:'Creator',labels:{gender:'female',use_case:'social_media'}}],has_more:false});
  tts++;return Response.json({audio_base64:Buffer.from('fake-audio').toString('base64'),normalized_alignment:{characters:[...'Hi'],character_start_times_seconds:[0,.1],character_end_times_seconds:[.1,.2]}});
 }});
 const {call,db,stop}=instance,headers={authorization:`Bearer ${JOB_TOKEN}`};
 const job=(await call('POST','/api/generation',{json:{kind:'video',prompt:'A narrated edit',duration:6,budget:1}})).body;
 const edit={hook:'Hello',cta:'Follow',shots:[{runId:'run-retry',start:0,end:5}],voiceover:'Hi'};
 await mcp(instance,'save_video_result',{jobId:job.id,url:'https://cdn.monid.ai/auto.mp4',runId:'run-retry',edit});
 let claim=(await call('POST','/api/jobs/render/claim',{headers})).body.job;assert.ok(claim);assert.equal(tts,1);const take=claim.plan.voice.materialId;
 await call('POST',`/api/jobs/render/${job.id}/${claim.lease}/fail`,{headers,json:{code:'render_failed',message:'Transient encoder failure'}});
 await db.prepare("UPDATE video_renders SET next_attempt_at=? WHERE job_id=?").bind(past(1),job.id).run();
 const stale=claim.lease;claim=(await call('POST','/api/jobs/render/claim',{headers})).body.job;
 assert.equal(tts,1);assert.equal(claim.plan.voice.materialId,take);
 assert.equal((await call('POST',`/api/jobs/render/${job.id}/${stale}/fail`,{headers,json:{code:'late',message:'old'}})).status,409);
 assert.equal((await call('POST',`/api/jobs/render/${job.id}/${stale}/heartbeat`,{headers})).status,409);
 await call('POST',`/api/jobs/render/${job.id}/${claim.lease}/fail`,{headers,json:{code:'narration_too_long',message:'Shorten the script'}});
 const context=JSON.parse((await mcp(instance,'get_generation_context',{jobId:job.id})).result.content[0].text);assert.equal(context.source.render.errorCode,'narration_too_long');assert.equal(context.source.edit.voice.materialId,take);
 await call('POST','/api/autopilot/start');
 const pending=JSON.parse((await mcp(instance,'list_generation_requests')).result.content[0].text);assert.ok(pending.some(request=>request.id===job.id));
 const repaired=await mcp(instance,'save_video_edit',{jobId:job.id,edit:{...edit,voiceover:'A shorter script'}});assert.ok(!repaired.result.isError,JSON.stringify(repaired));
 assert.equal((await db.prepare('SELECT repairs FROM video_renders WHERE job_id=?').bind(job.id).first()).repairs,1);
 claim=(await call('POST','/api/jobs/render/claim',{headers})).body.job;assert.equal(tts,2);
 await call('PUT',`/api/generation/${job.id}/edit`,{json:{edit:{...edit,hook:'Manual override'}}});
 assert.equal((await call('GET',`/api/jobs/render/${job.id}/${claim.lease}/media/${claim.clips[0].materialId}`,{headers})).status,409,'changing the edit invalidates the older lease');
 await db.prepare("UPDATE video_renders SET repairs=2,status='failed' WHERE job_id=?").bind(job.id).run();await db.prepare("UPDATE generation_jobs SET status='render_failed' WHERE id=?").bind(job.id).run();
 const bounded=await mcp(instance,'save_video_edit',{jobId:job.id,edit});assert.equal(bounded.result.isError,true);assert.match(bounded.result.content[0].text,/repairs are exhausted/);
 await stop();
});

test('missing narration credentials wait without exhausting retries and expired workers stop after three attempts',async()=>{
 const instance=await start({JOB_TOKEN}, {persist:'auto-render-wait'});const {call,db,stop}=instance,headers={authorization:`Bearer ${JOB_TOKEN}`};
 const footage=await storeFile(instance);const job=(await call('POST','/api/generation',{json:{kind:'video',prompt:'Wait for key',duration:6,budget:1}})).body;
 await db.prepare('UPDATE generation_jobs SET result=? WHERE id=?').bind(JSON.stringify({clips:[{materialId:footage.id,runId:'wait'}],edit:null,finishedMaterialId:null}),job.id).run();
 await mcp(instance,'save_video_edit',{jobId:job.id,edit:{hook:'Hello',cta:'Follow',shots:[{runId:'wait',start:0,end:5}],voiceover:'Hello'}});
 assert.equal((await call('POST','/api/jobs/render/claim',{headers})).body.job,null);
 const waiting=await db.prepare('SELECT attempts,error_code FROM video_renders WHERE job_id=?').bind(job.id).first();assert.deepEqual(waiting,{attempts:0,error_code:'voiceover_not_configured'});
 assert.equal((await call('GET','/api/generation')).body.items[0].status,'waiting_for_voice');
 await db.prepare("UPDATE video_renders SET status='rendering',attempts=3,lease_id=?,lease_until=? WHERE job_id=?").bind(crypto.randomUUID(),past(1),job.id).run();await db.prepare("UPDATE generation_jobs SET status='rendering' WHERE id=?").bind(job.id).run();
 assert.equal((await call('POST','/api/jobs/render/claim',{headers})).body.job,null);
 assert.equal((await call('GET','/api/generation')).body.items[0].status,'render_failed');
 await stop();
});

test('OAuth requests require password, use browser-bound state and reject replay',async()=>{
 const {call,mf,db,stop}=await start({TIKTOK_CLIENT_ID:'test-app',TIKTOK_CLIENT_SECRET:'test-secret'}, {persist:'oauth'});
 assert.equal((await call('POST','/api/social/tiktok/connect',{headers:{...OWNER,cookie:''}})).status,401);
 const begin=await call('POST','/api/social/tiktok/connect');assert.equal(begin.status,200);const url=new URL(begin.body.url);
 assert.equal(url.origin,'https://www.tiktok.com');assert.match(url.searchParams.get('scope'),/video.publish/);
 const state=url.searchParams.get('state');const nonce=begin.headers.getSetCookie().map(c=>c.split(';')[0]).find(c=>!c.startsWith('oce_access='));
 const response=await mf.dispatchFetch(`https://site.example/api/social/tiktok/callback?state=${state}&error=access_denied`,{headers:{...OWNER,cookie:`${COOKIE}; ${nonce}`,'sec-fetch-site':'cross-site'},redirect:'manual'});
 assert.equal(response.status,302);assert.match(response.headers.get('location'),/connectionError/);
 assert.equal(await db.prepare('SELECT state FROM oauth_pending WHERE state=?').bind(state).first(),null);
 await stop();
});

async function connectFixture(instance,platform,accountId='account-1'){
 const {encrypt}=await import('../worker/lib/crypto.ts');
 const credentials=await encrypt({access_token:`${platform}-access`,refresh_token:'test-refresh',expires_at:Date.now()+3600000},Buffer.alloc(32,1).toString('base64'));
 await instance.db.prepare('INSERT INTO social_accounts (platform,account_id,name,credentials,updated_at) VALUES (?,?,?,?,?)').bind(platform,accountId,'Test creator',credentials,new Date().toISOString()).run();
}
async function processAgain(instance,id){await instance.db.prepare('UPDATE posts SET next_attempt_at=? WHERE id=?').bind(past(1),id).run();return await instance.call('POST','/api/scheduler/run',{json:{job:'publish'}});}

test('TikTok uploads bytes privately, honors creator controls, and confirms delivery before reporting publication',async()=>{
 let initCount=0,uploads=0,confirmed=false;
 const instance=await start({PUBLISH_MODE:'live'}, {persist:'tiktok-direct',outboundService:async request=>{
  const url=new URL(request.url);
  if(url.pathname.endsWith('/creator_info/query/'))return Response.json({data:{creator_username:'tester',creator_nickname:'Test creator',privacy_level_options:['SELF_ONLY'],comment_disabled:true,duet_disabled:true,stitch_disabled:true,max_video_post_duration_sec:60},error:{code:'ok'}});
  if(url.pathname.endsWith('/video/init/')){initCount++;const body=await request.json();assert.equal(body.source_info.source,'FILE_UPLOAD');assert.equal(body.post_info.disable_comment,true);assert.equal(body.post_info.disable_duet,true);return Response.json({data:{publish_id:'publish-1',upload_url:'https://upload.tiktokapis.com/video'},error:{code:'ok'}});}
  if(url.hostname==='upload.tiktokapis.com'){uploads++;assert.equal(await request.text(),'test-video-content');return new Response('',{status:201});}
  if(url.pathname.endsWith('/status/fetch/'))return Response.json({data:{status:confirmed?'PUBLISH_COMPLETE':'PROCESSING_UPLOAD',publicaly_available_post_id:confirmed?['post-1']:[]},error:{code:'ok'}});
  throw new Error(`Unexpected request ${request.url}`);
 }});
 await connectFixture(instance,'tiktok');const file=await storeFile(instance);
 const post=(await instance.call('POST','/api/posts',{json:{platform:'tiktok',body:'A reviewed caption',mediaUrls:[`storage:${file.id}`],publishOptions:{accountId:'account-1',privacy:'SELF_ONLY',duration:6,consent:true,allowComment:true}}})).body;
 const initial=await instance.call('POST',`/api/posts/${post.id}/publish-now`);assert.equal(initial.body.status,'processing',JSON.stringify(initial.body));assert.equal(initial.body.publishedAt,null);
 assert.equal((await instance.call('DELETE',`/api/materials/${file.id}`)).status,409);
 await processAgain(instance,post.id);assert.equal((await instance.call('GET',`/api/posts/${post.id}`)).body.status,'processing');
 confirmed=true;await processAgain(instance,post.id);assert.equal((await instance.call('GET',`/api/posts/${post.id}`)).body.status,'published');assert.equal(initCount,1);assert.equal(uploads,1);
 await processAgain(instance,post.id);assert.equal(initCount,1);await instance.stop();
});

test('YouTube resumable upload persists its video ID and waits for processing',async()=>{
 let initialized=0,uploaded=false,processed=false;
 const instance=await start({PUBLISH_MODE:'live'}, {persist:'youtube-direct',outboundService:async request=>{
  const url=new URL(request.url);
  if(url.pathname==='/upload/youtube/v3/videos'){initialized++;const body=await request.json();assert.equal(body.status.privacyStatus,'unlisted');assert.equal(body.status.selfDeclaredMadeForKids,false);return new Response('',{headers:{location:'https://upload.googleapis.com/session'}});}
  if(url.hostname==='upload.googleapis.com'){
   if(request.headers.get('content-range').startsWith('bytes */'))return uploaded?Response.json({id:'youtube-1'}):new Response(null,{status:308});
   assert.equal(await request.text(),'test-video-content');uploaded=true;return Response.json({id:'youtube-1'});
  }
  if(url.pathname==='/youtube/v3/videos')return Response.json({items:[{id:'youtube-1',status:{uploadStatus:processed?'processed':'uploaded'},processingDetails:{processingStatus:processed?'succeeded':'processing'}}]});
  throw new Error(`Unexpected request ${request.url}`);
 }});
 await connectFixture(instance,'youtube');const file=await storeFile(instance);
 const post=(await instance.call('POST','/api/posts',{json:{platform:'youtube',body:'Description',mediaUrls:[`storage:${file.id}`],publishOptions:{accountId:'account-1',title:'Reviewed title',privacy:'unlisted',madeForKids:false}}})).body;
 let result=await instance.call('POST',`/api/posts/${post.id}/publish-now`);assert.equal(result.body.status,'processing',JSON.stringify(result.body));
 await processAgain(instance,post.id);assert.equal((await instance.call('GET',`/api/posts/${post.id}`)).body.status,'processing');
 processed=true;await processAgain(instance,post.id);result=await instance.call('GET',`/api/posts/${post.id}`);assert.equal(result.body.status,'published');assert.equal(result.body.externalUrl,'https://youtu.be/youtube-1');assert.equal(initialized,1);await instance.stop();
});

test('Instagram uploads a private Reel directly and publishes its container exactly once',async()=>{
 let containers=0,uploads=0,publications=0;
 const instance=await start({PUBLISH_MODE:'live'}, {persist:'instagram-direct',outboundService:async request=>{
  const url=new URL(request.url);
  if(url.pathname==='/v25.0/account-1/media'){containers++;const body=await request.text();assert.match(body,/upload_type=resumable/);assert.doesNotMatch(body,/video_url/);return Response.json({id:'container-1',uri:'https://rupload.facebook.com/ig-api-upload/container-1'});}
  if(url.hostname==='rupload.facebook.com'){uploads++;assert.equal(await request.text(),'test-video-content');return Response.json({success:true});}
  if(url.pathname==='/v25.0/container-1')return Response.json({status_code:'FINISHED'});
  if(url.pathname==='/v25.0/account-1/media_publish'){publications++;return Response.json({id:'ig-post-1'});}
  if(url.pathname==='/v25.0/ig-post-1')return Response.json({permalink:'https://www.instagram.com/reel/test/'});
  throw new Error(`Unexpected request ${request.url}`);
 }});
 await connectFixture(instance,'instagram');const file=await storeFile(instance);
 const post=(await instance.call('POST','/api/posts',{json:{platform:'instagram',body:'Caption',mediaUrls:[`storage:${file.id}`],publishOptions:{accountId:'account-1'}}})).body;
 const started=await instance.call('POST',`/api/posts/${post.id}/publish-now`);assert.equal(started.body.status,'processing',JSON.stringify(started.body));
 await processAgain(instance,post.id);const result=(await instance.call('GET',`/api/posts/${post.id}`)).body;assert.equal(result.status,'published');assert.equal(result.externalId,'ig-post-1');
 await processAgain(instance,post.id);assert.deepEqual([containers,uploads,publications],[1,1,1]);await instance.stop();
});

test('connected X and LinkedIn accounts publish text with their own tokens and reviewed identity',async()=>{
 const sent=[];
 const instance=await start({PUBLISH_MODE:'live',LINKEDIN_API_VERSION:'202611'}, {persist:'text-oauth',outboundService:async request=>{
  sent.push({url:request.url,authorization:request.headers.get('authorization'),body:await request.json()});
  return request.url.includes('api.x.com')?Response.json({data:{id:'tweet-1'}}):new Response('{}',{headers:{'content-type':'application/json','x-restli-id':'urn:li:share:1'}});
 }});
 await connectFixture(instance,'x','x-account');await connectFixture(instance,'linkedin','urn:li:person:member1');
 for(const [platform,accountId] of [['x','x-account'],['linkedin','urn:li:person:member1']]){
  const post=(await instance.call('POST','/api/posts',{json:{platform,body:'Reviewed text',publishOptions:{accountId}}})).body;
  const done=(await instance.call('POST',`/api/posts/${post.id}/publish-now`)).body;assert.equal(done.status,'published',JSON.stringify(done));
 }
 assert.equal(sent[0].authorization,'Bearer x-access');assert.equal(sent[1].authorization,'Bearer linkedin-access');assert.equal(sent[1].body.author,'urn:li:person:member1');await instance.stop();
});

test('renewable TikTok credentials rotate before a creator request',async()=>{
 const {encrypt,decrypt}=await import('../worker/lib/crypto.ts');let refreshes=0;
 const instance=await start({TIKTOK_CLIENT_ID:'app',TIKTOK_CLIENT_SECRET:'secret'}, {persist:'refresh',outboundService:async request=>{
  if(request.url.includes('/oauth/token/')){refreshes++;assert.match(await request.text(),/refresh_token=test-refresh/);return Response.json({access_token:'rotated-access',refresh_token:'rotated-refresh',expires_in:3600,scope:'video.publish'});}
  assert.equal(request.headers.get('authorization'),'Bearer rotated-access');return Response.json({data:{privacy_level_options:['SELF_ONLY']},error:{code:'ok'}});
 }});
 const key=Buffer.alloc(32,1).toString('base64');await connectFixture(instance,'tiktok');await instance.db.prepare('UPDATE social_accounts SET credentials=? WHERE platform=?').bind(await encrypt({access_token:'expired',refresh_token:'test-refresh',expires_at:0},key),'tiktok').run();
 assert.equal((await instance.call('GET','/api/social/tiktok/creator')).status,200);
 const saved=await instance.db.prepare('SELECT credentials FROM social_accounts WHERE platform=?').bind('tiktok').first();assert.doesNotMatch(saved.credentials,/rotated-access/);assert.equal((await decrypt(saved.credentials,key)).refresh_token,'rotated-refresh');assert.equal(refreshes,1);await instance.stop();
});

test('ChatGPT autopilot queues bounded work once per configured cycle',async()=>{
 const instance=await start({CONTENT_GENERATOR:'chatgpt-plan'}, {persist:'plan-cadence'});
 await instance.call('POST','/api/pillars',{json:{name:'Useful lessons',platforms:['x']}});
 await instance.call('PATCH','/api/settings',{json:{autonomyEnabled:true,maxPostsPerCycle:2,cycleIntervalMinutes:360}});
 let result=await mcp(instance,'prepare_autopilot');assert.ok(!result.result.isError,JSON.stringify(result));
 let jobs=(await instance.call('GET','/api/generation')).body.items;assert.equal(jobs.length,1);
 result=await mcp(instance,'prepare_autopilot');assert.equal(JSON.parse(result.result.content[0].text).paused,true);
 jobs=(await instance.call('GET','/api/generation')).body.items;assert.equal(jobs.length,1);await instance.stop();
});

test('the scheduled MCP writer records its tick and honors the publishing pause',async()=>{
 const instance=await start({}, {persist:'mcp-writer'});
 await instance.call('PATCH','/api/settings',{json:{autonomyEnabled:true,publishingPaused:true}});
 const result=await mcp(instance,'process_due_posts');assert.ok(!result.result.isError);
 const tick=await instance.db.prepare('SELECT last_run_at,last_result FROM job_state WHERE name=?').bind('external_tick').first();assert.ok(tick.last_run_at);assert.equal(JSON.parse(tick.last_result).error,null);
 await instance.stop();
});

 test('paused automation blocks scheduled MCP publishing and generation discovery',async()=>{
 const instance=await start({CONTENT_GENERATOR:'chatgpt-plan'}, {persist:'paused-mcp'});
 await instance.call('POST','/api/pillars',{json:{name:'Lessons',platforms:['x']}});
 await instance.call('PATCH','/api/settings',{json:{autonomyEnabled:true}});
 await mcp(instance,'prepare_autopilot');
 assert.ok(JSON.parse((await mcp(instance,'list_generation_requests')).result.content[0].text).length>0);
 await instance.call('POST','/api/autopilot/pause');
 for(const tool of ['prepare_autopilot','process_due_posts','list_generation_requests']){
 const result=JSON.parse((await mcp(instance,tool)).result.content[0].text);assert.equal(result.paused,true,tool);
 }
 assert.equal(await instance.db.prepare("SELECT * FROM job_state WHERE name='external_tick'").first(),null);
 await instance.call('POST','/api/autopilot/start');
 assert.ok(JSON.parse((await mcp(instance,'list_generation_requests')).result.content[0].text).length>0);
 await instance.stop();
});

test('account automation scopes connections, waits for Meta setup and enforces a dedicated machine token',async()=>{
 const token='account-worker-token-account-worker-token';const s=await start({ACCOUNT_WORKER_TOKEN:token,OPENAI_API_KEY:'test-key',ELEVENLABS_API_KEY:'test-audio'},{persist:'account-scope'});
 try{
 const a=await s.call('GET','/api/accounts');assert.equal(a.status,200);assert.equal(a.body.accounts[0].id,'hedgy');assert.ok(a.body.accounts[0].connectionStatus.setupRequired.includes('POSTIZ_API_KEY'));
 const conn=await s.call('POST','/api/accounts/hedgy/connect');assert.equal(conn.status,409);assert.equal(conn.body.error.code,'provider_setup_required');
 assert.equal((await s.call('POST','/api/jobs/accounts/claim',{headers:{}})).status,401);
 const result=await s.call('POST','/api/jobs/accounts/claim',{headers:{authorization:`Bearer ${token}`}});assert.equal(result.status,200);assert.equal(result.body.job,null);
 const n=await s.db.prepare('SELECT COUNT(*) n FROM account_automation_jobs').first();assert.equal(n.n,0);
 const next=await s.call('GET','/api/accounts');assert.ok(!next.body.accounts[0].health.issues.includes('Automation worker offline'));
 await s.db.prepare("INSERT INTO account_social_credentials(platform,workspace_account_id,account_id,name,credentials,updated_at) VALUES('instagram','hedgy','ig1','Hedgy','encrypted','now'),('instagram','second','ig2','Second','encrypted','now')").run();
 assert.equal((await s.db.prepare("SELECT COUNT(*) n FROM account_social_credentials WHERE platform='instagram'").first()).n,2);
 }finally{await s.stop()}
});

test('account worker leases exclusively, persists one finished output and completes idempotently',async()=>{
 const token='account-worker-token-account-worker-token';const s=await start({ACCOUNT_WORKER_TOKEN:token},{persist:'account-leases'});const headers={authorization:`Bearer ${token}`};
 try{await s.call('GET','/api/accounts');await s.db.prepare("UPDATE accounts SET value=json_set(value,'$.enabled',json('true'),'$.topic','Simple finance and market explainers') WHERE id='hedgy'").run();const id=crypto.randomUUID(),date=new Date(Date.now()-1000).toISOString();await s.db.prepare("INSERT INTO account_automation_jobs(id,account_id,scheduled_at,created_at,updated_at) VALUES(?,'hedgy',?,?,?)").bind(id,date,date,date).run();
 const nextId=crypto.randomUUID(),nextDate=new Date(Date.now()-500).toISOString();
 await s.db.prepare("INSERT INTO account_automation_jobs(id,account_id,scheduled_at,created_at,updated_at) VALUES(?,'hedgy',?,?,?)").bind(nextId,nextDate,nextDate,nextDate).run();
 const first=await s.call('POST','/api/jobs/accounts/claim',{headers});assert.equal(first.status,200);const job=first.body.job;assert.equal(job.id,id);assert.match(job.account.topic,/everyday mysteries.*animal behavior.*hidden journeys/);assert.equal((await s.call('POST','/api/jobs/accounts/claim',{headers})).body.job,null);
 assert.equal((await s.call('POST',`/api/jobs/accounts/${id}/wrong/heartbeat`,{headers})).status,409);
 assert.equal((await s.call('POST',`/api/jobs/accounts/${id}/${job.lease}/heartbeat`,{headers})).status,200);
 const bytes=new Uint8Array(256);const response=await s.mf.dispatchFetch(`https://site.example/api/jobs/accounts/${id}/${job.lease}/output`,{method:'PUT',headers:{...headers,'content-type':'video/mp4','content-length':String(bytes.length)},body:bytes});assert.equal(response.status,200);const {materialId}=await response.json();
 const provenance={idea:{topic:'phantom traffic jam',topicKey:'phantom-traffic-jam'}};
 const completed=await s.call('POST',`/api/jobs/accounts/${id}/${job.lease}/complete`,{headers,json:{materialId,spec:{title:'Test'},provenance}});assert.equal(completed.status,200);
 const twice=await s.call('POST',`/api/jobs/accounts/${id}/${job.lease}/complete`,{headers,json:{materialId,spec:{title:'Test'},provenance}});assert.equal(twice.status,200);
 const row=await s.db.prepare('SELECT status,output_material_id FROM account_automation_jobs WHERE id=?').bind(id).first();assert.equal(row.status,'completed');assert.equal(row.output_material_id,materialId);assert.equal(JSON.parse((await mcp(s,'list_reel_notifications')).result.content[0].text).events.length,0);
 const next=await s.call('POST','/api/jobs/accounts/claim',{headers});
 assert.equal(next.body.job.id,nextId);assert.equal(next.body.job.history[0].topicKey,'phantom-traffic-jam');
 assert.equal((await s.call('GET','/api/jobs/accounts/hedgy/history',{headers:{}})).status,401);
 const history=await s.call('GET','/api/jobs/accounts/hedgy/history',{headers});
 assert.equal(history.body.history[0].topic,'phantom traffic jam');
 }finally{await s.stop()}
});

const postizTarget={id:'ig-postiz-1',name:'Test brand',identifier:'instagram-standalone',profile:'test_brand',disabled:false};
const accountToken='account-worker-token-account-worker-token';
const accountHeaders={authorization:`Bearer ${accountToken}`};
test('reviewed Hedgy rounds use the hosted Postiz key once and skip the generation queue',async()=>{
 let creates=0;
 const s=await start({POSTIZ_API_KEY:'test',ACCOUNT_WORKER_TOKEN:accountToken,PUBLISH_MODE:'live'},{persist:'hedgy-evaluation-publish',outboundService:async request=>{
  const path=new URL(request.url).pathname;
  if(path.endsWith('/integrations'))return Response.json([postizTarget]);
  if(path.endsWith('/upload')){await request.arrayBuffer();return Response.json({id:'evaluation-media',path:'https://uploads.postiz.com/evaluation.mp4'});}
  if(request.method==='POST'){creates++;return Response.json([{postId:'evaluation-post',integration:postizTarget.id}]);}
  return Response.json({posts:[{id:'evaluation-post',state:'PUBLISHED',releaseURL:'https://www.instagram.com/reel/abc/',integration:{id:postizTarget.id}}]});
 }});
 const route='/api/jobs/accounts/hedgy/evaluation/13',input={digest:'a'.repeat(64),integrationId:postizTarget.id};
 const request={headers:accountHeaders,json:input};
 try{
  await s.call('GET','/api/accounts');
  assert.equal((await s.call('PATCH','/api/accounts/hedgy',{json:{postizIntegrationId:postizTarget.id}})).status,200);
  assert.equal((await s.call('GET',route,{headers:{}})).status,401);
  assert.equal((await s.call('POST',route.replace(/13$/,'11'),request)).status,400);
  assert.equal((await s.call('GET',route.replace(/13$/,'12'),{headers:accountHeaders})).body.destination.id,postizTarget.id);
  assert.equal((await s.call('GET',route,{headers:accountHeaders})).body.destination.id,postizTarget.id);
  const reserved=await s.call('POST',route,request);assert.equal(reserved.status,200,JSON.stringify(reserved.body));
  const {id,lease}=reserved.body;
  assert.equal((await s.call('POST',route,request)).body.lease,lease);
  assert.equal((await s.call('POST',route,{...request,json:{...input,digest:'b'.repeat(64)}})).status,409);
  assert.equal((await s.call('POST','/api/jobs/accounts/claim',{headers:accountHeaders})).body.job,null);
  const bytes=new Uint8Array(1024*1024+1),job=`/api/jobs/accounts/${id}/${lease}`;
  const uploaded=await s.mf.dispatchFetch(`https://site.example${job}/output`,{method:'PUT',headers:{...accountHeaders,'content-type':'video/mp4','content-length':String(bytes.length)},body:bytes});
  assert.equal(uploaded.status,200);
  const {materialId}=await uploaded.json();
  const postCaption='Why does the cheapest deal cost more?\n\nHedgy needs apples for a busy market day. The lowest price is for a full crate, but he sells only part of it before closing and the rest goes to waste.\n\nThe price per apple sounds like a bargain. The price for the apples he actually uses tells a different story. Compare how much you will use before buying in bulk.\n\n#Finance #Shopping #EverydayMoney';
  assert.equal((await s.call('POST',`${job}/complete`,{headers:accountHeaders,json:{materialId,spec:{series:'HEDGY / STORIES',postCaption},provenance:{}}})).status,200);
  await s.call('POST','/api/jobs/accounts/tick',{headers:accountHeaders});
  assert.equal(creates,1,JSON.stringify(await s.db.prepare('SELECT status,error FROM account_automation_jobs WHERE id=?').bind(id).first()));
  await s.db.prepare('UPDATE account_automation_jobs SET publish_until=NULL WHERE id=?').bind(id).run();
  await s.call('POST','/api/jobs/accounts/tick',{headers:accountHeaders});
  assert.equal((await s.call('GET',route,{headers:accountHeaders})).body.status,'published');
  assert.equal((await s.call('POST',route,request)).body.status,'published');
  assert.equal(creates,1);
 }finally{await s.stop();}
});
test('weekly account schedules validate, bind a Postiz account, and require an explicit start',async()=>{
 const s=await start({POSTIZ_API_KEY:'postiz-private-key',ACCOUNT_WORKER_TOKEN:accountToken,PUBLISH_MODE:'live'},{persist:'postiz-settings',outboundService:async()=>Response.json([postizTarget])});
 try{
  const accounts=(await s.call('GET','/api/accounts')).body.accounts;assert.equal(accounts[0].enabled,false);assert.equal(accounts[0].week.length,7);
  assert.equal((await s.call('PATCH','/api/accounts/hedgy',{json:{enabled:true}})).body.error.code,'account_missing');
  const week=Array.from({length:7},(_,day)=>({day,times:day===0?['09:00','15:30']:[]}));
  const saved=await s.call('PATCH','/api/accounts/hedgy',{json:{week,postizIntegrationId:postizTarget.id,timezone:'UTC'}});assert.equal(saved.status,200);assert.deepEqual(saved.body.week,week);assert.equal(saved.body.enabled,false);
  week[0].times=['09:00','09:00'];assert.equal((await s.call('PATCH','/api/accounts/hedgy',{json:{week}})).status,400);
  assert.equal((await s.call('PATCH','/api/accounts/hedgy',{json:{enabled:true}})).status,200);
  const api=(await s.call('GET','/api/accounts')).body;assert.ok(!JSON.stringify(api).includes('postiz-private-key'));
 }finally{await s.stop();}
});

test('account ticks queue only due starts, deduplicate overlapping ticks and cancel unstarted work on Stop',async()=>{
 const s=await start({POSTIZ_API_KEY:'test',ACCOUNT_WORKER_TOKEN:accountToken,PUBLISH_MODE:'live'},{persist:'postiz-tick',outboundService:async()=>Response.json([postizTarget])});
 try{
  await s.call('GET','/api/accounts');const due=new Date(Date.now()-60000),future=new Date(Date.now()+120000),week=Array.from({length:7},(_,day)=>({day,times:[]}));
  for(const at of [due,future])week[(at.getUTCDay()+6)%7].times.push(at.toISOString().slice(11,16));
  const value={id:'hedgy',name:'hedgy',platform:'instagram',topic:'finance',timezone:'UTC',postingTime:'18:00',postsPerDay:1,week,enabled:true,schedulerVersion:2,enabledSince:past(10),postizIntegrationId:postizTarget.id};
  await s.db.prepare("UPDATE accounts SET value=? WHERE id='hedgy'").bind(JSON.stringify(value)).run();
  assert.equal((await s.call('POST','/api/jobs/accounts/tick',{headers:accountHeaders})).body.queued,1);
  assert.equal((await s.call('POST','/api/jobs/accounts/tick',{headers:accountHeaders})).body.queued,0);
  const jobs=await s.db.prepare('SELECT * FROM account_automation_jobs').all();assert.equal(jobs.results.length,1);assert.equal(JSON.parse(jobs.results[0].provenance).delivery.id,postizTarget.id);
  await s.call('PATCH','/api/accounts/hedgy',{json:{enabled:false}});
  assert.equal((await s.db.prepare('SELECT status FROM account_automation_jobs').first()).status,'cancelled');
  assert.equal((await s.call('POST','/api/jobs/accounts/claim',{headers:accountHeaders})).body.job,null);
 }finally{await s.stop();}
});

test('Postiz acceptance stays processing until confirmed, with durable deduplicated ChatGPT result events',async()=>{
 let created=0,state='QUEUE';
 const postCaption='Extra stock has a price. Running out does too.\n\nHedgy keeps a few extra lemons for his stand because a busy afternoon can empty the basket faster than expected. Those spare lemons tie up money and might go to waste, but without them he could lose sales. The useful comparison is between the cost of holding a buffer and the cost of having nothing left to sell.\n\nThe right buffer depends on how unpredictable demand is and how quickly he can restock. More protection is not automatically better; it has to solve a problem worth paying for.\n\n#InventoryRisk #RiskManagement #FinanceExplained';
 const s=await start({POSTIZ_API_KEY:'test',ACCOUNT_WORKER_TOKEN:accountToken,PUBLISH_MODE:'live'},{persist:'postiz-publish',outboundService:async request=>{
  const u=new URL(request.url);if(u.pathname.endsWith('/integrations'))return Response.json([postizTarget]);
  if(u.pathname.endsWith('/upload'))return Response.json({id:'upload-1',path:'https://uploads.postiz.com/finished.mp4'});
  if(request.method==='POST'){created++;const body=await request.json();assert.equal(body.posts[0].integration.id,postizTarget.id);assert.equal(body.posts[0].value[0].content,postCaption,'publish the complete post caption, including paragraph breaks and hashtags');return Response.json([{postId:'postiz-1',integration:postizTarget.id}]);}
  return Response.json({posts:[{id:'postiz-1',state,releaseURL:state==='PUBLISHED'?'https://www.instagram.com/reel/abc/':undefined,integration:{id:postizTarget.id}}]});
 }});
 try{
  await s.call('GET','/api/accounts');const started=await s.call('PATCH','/api/accounts/hedgy',{json:{postizIntegrationId:postizTarget.id,enabled:true}});assert.equal(started.status,200,JSON.stringify(started.body));
  const m=await storeFile(s,{kind:'finished'}),id=crypto.randomUUID(),at=past(2);
  await s.db.prepare("INSERT INTO account_automation_jobs(id,account_id,scheduled_at,status,output_material_id,spec,provenance,created_at,updated_at) VALUES(?,'hedgy',?,'completed',?,?,?,?,?)").bind(id,at,m.id,JSON.stringify({title:'A finished reel',postCaption}),JSON.stringify({delivery:postizTarget}),at,at).run();
  await s.call('POST','/api/jobs/accounts/tick',{headers:accountHeaders});assert.equal(created,1,JSON.stringify(await s.db.prepare('SELECT status,error FROM account_automation_jobs WHERE id=?').bind(id).first()));
  let row=await s.db.prepare('SELECT * FROM account_automation_jobs WHERE id=?').bind(id).first();assert.equal(row.status,'publishing');assert.equal(row.post_id,'postiz-1');assert.equal(JSON.parse(row.spec).postCaption,postCaption);
  assert.equal(JSON.parse((await mcp(s,'list_reel_notifications')).result.content[0].text).events.length,0);
  await s.db.prepare('UPDATE account_automation_jobs SET publish_until=NULL WHERE id=?').bind(id).run();
  await s.call('POST','/api/jobs/accounts/tick',{headers:accountHeaders});assert.equal(created,1,JSON.stringify(await s.db.prepare('SELECT status,error FROM account_automation_jobs WHERE id=?').bind(id).first()));
  state='PUBLISHED';await s.db.prepare('UPDATE account_automation_jobs SET publish_until=NULL WHERE id=?').bind(id).run();
  await s.call('POST','/api/jobs/accounts/tick',{headers:accountHeaders});assert.equal(created,1,JSON.stringify(await s.db.prepare('SELECT status,error FROM account_automation_jobs WHERE id=?').bind(id).first()));
  row=await s.db.prepare('SELECT * FROM account_automation_jobs WHERE id=?').bind(id).first();assert.equal(row.status,'published');
  const {events}=JSON.parse((await mcp(s,'list_reel_notifications')).result.content[0].text);assert.equal(events.length,1);assert.equal(events[0].status,'published');assert.match(events[0].url,/instagram/);
  await mcp(s,'acknowledge_reel_notifications',{ids:[events[0].id]});assert.equal(JSON.parse((await mcp(s,'list_reel_notifications')).result.content[0].text).events.length,0);
 }finally{await s.stop();}
});

test('an uncertain Postiz create request stops with needs_attention and never creates a duplicate',async()=>{
 let creates=0;
 const s=await start({POSTIZ_API_KEY:'test',ACCOUNT_WORKER_TOKEN:accountToken,PUBLISH_MODE:'live'},{persist:'postiz-uncertain',outboundService:async request=>{
  if(new URL(request.url).pathname.endsWith('/integrations'))return Response.json([postizTarget]);
  if(new URL(request.url).pathname.endsWith('/upload'))return Response.json({id:'m1',path:'https://uploads.postiz.com/file.mp4'});
  creates++;assert.equal((await request.json()).posts[0].value[0].content,'An earlier reel','legacy specs still publish their title');return new Response('upstream error',{status:502});
 }});
 try{
  await s.call('GET','/api/accounts');const started=await s.call('PATCH','/api/accounts/hedgy',{json:{postizIntegrationId:postizTarget.id,enabled:true}});assert.equal(started.status,200,JSON.stringify(started.body));
  const m=await storeFile(s,{kind:'finished'}),id=crypto.randomUUID(),at=past(1);
  await s.db.prepare("INSERT INTO account_automation_jobs(id,account_id,scheduled_at,status,output_material_id,spec,provenance,created_at,updated_at) VALUES(?,'hedgy',?,'completed',?,?,?,?,?)").bind(id,at,m.id,JSON.stringify({title:'An earlier reel'}),JSON.stringify({delivery:postizTarget}),at,at).run();
  await s.call('POST','/api/jobs/accounts/tick',{headers:accountHeaders});await s.call('POST','/api/jobs/accounts/tick',{headers:accountHeaders});
  assert.equal(creates,1,JSON.stringify(await s.db.prepare('SELECT status,error FROM account_automation_jobs WHERE id=?').bind(id).first()));assert.equal((await s.db.prepare('SELECT status FROM account_automation_jobs WHERE id=?').bind(id).first()).status,'needs_attention');
  assert.equal(JSON.parse((await mcp(s,'list_reel_notifications')).result.content[0].text).events[0].status,'needs_attention');
 }finally{await s.stop();}
});

test('Quriozity completion requires every stage and can publish a documented best reviewed selection',async()=>{
 const s=await start({ACCOUNT_WORKER_TOKEN:accountToken},{persist:'quriozity-completion-gate'});
 try{
  await s.call('GET','/api/accounts');await s.db.prepare("UPDATE accounts SET value=json_set(value,'$.enabled',json('true')) WHERE id='quriozity'").run();
  const id=crypto.randomUUID(),at=past(1);await s.db.prepare("INSERT INTO account_automation_jobs(id,account_id,scheduled_at,created_at,updated_at) VALUES(?,'quriozity',?,?,?)").bind(id,at,at,at).run();
  const {job}= (await s.call('POST','/api/jobs/accounts/claim',{headers:accountHeaders})).body;
  const bytes=new Uint8Array(256),response=await s.mf.dispatchFetch(`https://site.example/api/jobs/accounts/${id}/${job.lease}/output`,{method:'PUT',headers:{...accountHeaders,'content-type':'video/mp4','content-length':String(bytes.length)},body:bytes});const {materialId}=await response.json();
  const result=await s.call('POST',`/api/jobs/accounts/${id}/${job.lease}/complete`,{headers:accountHeaders,json:{materialId,spec:{title:'Unreviewed'},provenance:{reviewsDisabled:true}}});assert.equal(result.status,409);assert.equal(result.body.error.code,'reviews_required');
  assert.equal((await s.db.prepare('SELECT status FROM account_automation_jobs WHERE id=?').bind(id).first()).status,'leased');
  const stages=['visual-subject-review','visual-composition-review','visual-continuity-review','visual-style-reference-review','visual-final-review'];
  const provenance={model:'gpt-6.2-sol',effort:'medium',visualModel:'claude-opus-5-5',reviewModel:'gpt-6.2-sol',reviewEffort:'medium',styleReference:{hash:'pinned-owner-reference'},voiceReview:{passed:true},mixStatsFinal:'Measured mix',steps:['fact-check+coherence','storyboard-review','sound-review'],...Object.fromEntries(stages.map(stage=>[stage,{passed:true}]))};
  const warning=await s.call('POST',`/api/jobs/accounts/${id}/${job.lease}/complete`,{headers:accountHeaders,json:{materialId,spec:{title:'Retained test'},provenance:{...provenance,'visual-final-review':{passed:false,selectedBest:true}}}});
  assert.equal(warning.status,409,'Retaining a useful candidate does not approve it for publication');
  const best={...provenance,publicationPolicy:'best-reviewed-after-limits','visual-final-review':{passed:false,selectedBest:true,attempts:[{attempt:1,verdict:{passed:false}}],selectionReason:'Fewest remaining must-fix findings after the stage repair limit'}};
  const selected=await s.call('POST',`/api/jobs/accounts/${id}/${job.lease}/complete`,{headers:accountHeaders,json:{materialId,spec:{title:'Best reviewed reel'},provenance:best}});
  assert.equal(selected.status,200,JSON.stringify(selected.body));
  const saved=await s.db.prepare('SELECT status,provenance FROM account_automation_jobs WHERE id=?').bind(id).first();
  assert.equal(saved.status,'completed');assert.equal(JSON.parse(saved.provenance)['visual-final-review'].passed,false,'Publication must not rewrite a failed verdict as a pass');
 }finally{await s.stop();}
});

test('one-off Quriozity scheduling is authenticated, idempotent and leaves the weekly schedule unchanged',async()=>{
 const s=await start({POSTIZ_API_KEY:'test',ACCOUNT_WORKER_TOKEN:accountToken,PUBLISH_MODE:'live'},{persist:'quriozity-oneoff',outboundService:async()=>Response.json([postizTarget])});
 try{
  await s.call('GET','/api/accounts');
  await s.call('PATCH','/api/accounts/quriozity',{json:{postizIntegrationId:postizTarget.id,enabled:true}});
  const before=(await s.db.prepare("SELECT value FROM accounts WHERE id='quriozity'").first()).value;
  const scheduledAt=new Date(Date.now()+3600000).toISOString(),path='/api/jobs/accounts/quriozity/schedule';
  assert.equal((await s.call('POST',path,{headers:{},json:{scheduledAt}})).status,401);
  const first=await s.call('POST',path,{headers:accountHeaders,json:{scheduledAt}});
  assert.equal(first.status,200,JSON.stringify(first.body));assert.equal(first.body.job.status,'pending');
  const again=await s.call('POST',path,{headers:accountHeaders,json:{scheduledAt}});assert.equal(again.body.job.id,first.body.job.id);
  assert.equal((await s.db.prepare("SELECT value FROM accounts WHERE id='quriozity'").first()).value,before);
  assert.equal((await s.call('POST',path,{headers:accountHeaders,json:{scheduledAt:past(1)}})).status,400);
 }finally{await s.stop();}
});

test('Stop holds finished reels and changing destinations cannot redirect their publication',async()=>{
 let creates=0;const another={...postizTarget,id:'other-integration'};
 const s=await start({POSTIZ_API_KEY:'test',ACCOUNT_WORKER_TOKEN:accountToken,PUBLISH_MODE:'live'},{persist:'postiz-stop-binding',outboundService:async request=>{if(request.method==='POST')creates++;return Response.json([postizTarget,another]);}});
 try{
  await s.call('GET','/api/accounts');await s.call('PATCH','/api/accounts/hedgy',{json:{postizIntegrationId:postizTarget.id}});
  const m=await storeFile(s,{kind:'finished'}),id=crypto.randomUUID(),at=past(1);
  await s.db.prepare("INSERT INTO account_automation_jobs(id,account_id,scheduled_at,status,output_material_id,spec,provenance,created_at,updated_at) VALUES(?,'hedgy',?,'completed',?,?,?,?,?)").bind(id,at,m.id,'{}',JSON.stringify({delivery:postizTarget}),at,at).run();
  await s.call('POST','/api/jobs/accounts/tick',{headers:accountHeaders});assert.equal(creates,0);assert.equal((await s.db.prepare('SELECT status FROM account_automation_jobs WHERE id=?').bind(id).first()).status,'completed');
  await s.call('PATCH','/api/accounts/hedgy',{json:{postizIntegrationId:another.id,enabled:true}});
  await s.call('POST','/api/jobs/accounts/tick',{headers:accountHeaders});assert.equal(creates,0);const row=await s.db.prepare('SELECT status,error FROM account_automation_jobs WHERE id=?').bind(id).first();assert.equal(row.status,'failed');assert.match(row.error,/Destination changed/);
 }finally{await s.stop();}
});


test('reel notifications exclude old intermediate events and only report unacknowledged final outcomes',async()=>{
 const s=await start({}, {persist:'final-outcomes-only'});
 try{
  for(const status of ['generated','published','failed','needs_attention']){
   const id=`account_notice:fixture:${status}`;await s.db.prepare('INSERT INTO job_state(name,last_run_at,last_result) VALUES(?,?,?)').bind(id,new Date().toISOString(),JSON.stringify({id,status,acknowledged:false})).run();
  }
  const read=()=>mcp(s,'list_reel_notifications').then(r=>JSON.parse(r.result.content[0].text).events);
  const events=await read();assert.deepEqual(events.map(e=>e.status).sort(),['failed','needs_attention','published']);
  await mcp(s,'acknowledge_reel_notifications',{ids:events.map(e=>e.id)});assert.deepEqual(await read(),[]);
  assert.equal(JSON.parse((await s.db.prepare("SELECT last_result FROM job_state WHERE name='account_notice:fixture:generated'").first()).last_result).acknowledged,false);
 }finally{await s.stop();}
});

test('Silicon Footnote binds only YouTube and delivers an on-demand private episode',async()=>{
 const yt={id:'silicon-yt',name:'The Silicon Footnote',identifier:'youtube'};
 const s=await start({ACCOUNT_WORKER_TOKEN:accountToken,POSTIZ_API_KEY:'test'},{persist:'silicon',outboundService:async()=>Response.json([yt,{...yt,id:'other',identifier:'instagram'}])});
 const root='/api/jobs/accounts/silicon',machine={headers:accountHeaders};
 const list=await s.call('GET','/api/accounts');
 assert.equal(list.body.accounts.find(a=>a.id==='silicon-footnote').postizIntegrationId,yt.id);
 assert.equal((await s.call('PATCH','/api/accounts/hedgy',{json:{postizIntegrationId:yt.id}})).status,409);
 const q=await s.call('POST','/api/silicon/episodes',{json:{topic:'Mars'}});
 assert.equal(q.status,201);assert.equal((await s.call('POST','/api/silicon/episodes',{json:{topic:'Duplicate'}})).status,409);
 const claimed=await s.call('POST',root+'/claim',machine);assert.equal(claimed.body.job.id,q.body.id);
 assert.equal((await s.call('POST',root+'/claim',machine)).body.job,null);
 const path=root+'/'+q.body.id;
 const init=await s.call('POST',path+'/upload',machine);assert.equal(init.status,200);
 const uploadId=init.body.uploadId;
 const part=await s.mf.dispatchFetch('https://site.example'+path+'/part/1',{method:'PUT',headers:{...accountHeaders,'x-upload-id':uploadId},body:new Uint8Array(200)});
 assert.equal(part.status,200);
 const thumbnails=[{id:'subject',line:'AI ON MARS',title:'NASA Let Claude Plan a Drive on Mars'},{id:'evidence',line:'NO JOYSTICK',title:'How Claude Helped NASA Drive a Rover on Mars'}];
 const body={title:'Episode',seconds:700,sources:[],uploadId,parts:[await part.json()],thumbnails};
 const cover='/api/silicon/episodes/'+q.body.id+'/thumbnail/subject';
 const request=(variant,body)=>s.mf.dispatchFetch('https://site.example'+path+'/thumbnail/'+variant,{
  method:'PUT',headers:{...accountHeaders,'content-type':'image/jpeg'},body,
 });
 assert.equal((await s.call('POST',path+'/complete',{...machine,json:body})).status,409);
 assert.equal((await request('subject',new Uint8Array(20))).status,400);
 const jpeg=Uint8Array.from(Buffer.from('/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/wAALCAABAAEBAREA/8QAFAABAAAAAAAAAAAAAAAAAAAAA//EABQQAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQEAAD8AJ//Z','base64'));
 for(const {id} of thumbnails)assert.equal((await request(id,jpeg)).status,200);
 assert.equal((await s.call('GET',cover)).status,404);
 const done=await s.call('POST',path+'/complete',{...machine,json:body});
 assert.equal(done.status,200);
 const episode=(await s.call('GET','/api/silicon/episodes')).body.episodes[0];
 assert.equal(episode.status,'ready');
 assert.deepEqual(episode.thumbnails,thumbnails);
 const privateCover=await s.mf.dispatchFetch('https://site.example'+cover,{headers:{...OWNER,cookie:COOKIE}});
 assert.equal(privateCover.status,200);
 assert.equal(privateCover.headers.get('content-type'),'image/jpeg');
 assert.deepEqual(new Uint8Array(await privateCover.arrayBuffer()),jpeg);
 assert.notEqual((await s.mf.dispatchFetch('https://site.example'+cover)).status,200);
 assert.equal((await request('subject',jpeg)).status,409);
 const video=await s.call('GET','/api/silicon/episodes/'+q.body.id+'/video',{headers:{...OWNER,range:'bytes=0-9'}});
 assert.equal(video.status,206);assert.equal(video.headers.get('content-range'),'bytes 0-9/200');
 await s.stop();
});

test('a finished episode can be revised in place while its previous cut remains available',async()=>{
 const s=await start({ACCOUNT_WORKER_TOKEN:accountToken},{persist:'silicon-revision'});
 try{
  const id=crypto.randomUUID(),created=new Date().toISOString(),base='/api/jobs/accounts/silicon',video='/api/silicon/episodes/'+id+'/video';
  const episode={id,title:'Original',topic:'Mars',status:'ready',created};
  await s.db.prepare('INSERT INTO job_state VALUES(?,?,?)').bind('silicon-episode:'+id,created,JSON.stringify(episode)).run();
  const bucket=await s.mf.getR2Bucket('BUCKET');
  await bucket.put('silicon/'+id+'.mp4','original');
  const begin=await s.call('POST',base+'/import',{headers:accountHeaders,json:{id,title:'Mars',replace:true}});
  assert.equal(begin.status,200);const path=base+'/'+begin.body.job.id;
  assert.equal((await s.call('GET',video)).body,'original');
  assert.equal((await s.call('GET','/api/silicon/episodes')).body.episodes.length,1);
  const init=await s.call('POST',path+'/upload',{headers:accountHeaders}),uploadId=init.body.uploadId;
  const part=await s.mf.dispatchFetch('https://site.example'+path+'/part/1',{method:'PUT',headers:{...accountHeaders,'x-upload-id':uploadId},body:'revised'});
  const finish=await s.call('POST',path+'/complete',{headers:accountHeaders,json:{title:'Mars',seconds:670,sources:[],uploadId,parts:[await part.json()]}});
  assert.equal(finish.status,200);assert.equal((await s.call('GET',video)).body,'revised');
  const list=(await s.call('GET','/api/silicon/episodes')).body.episodes;
  assert.equal(list.length,1);assert.equal(list[0].id,id);assert.equal(list[0].title,'Mars');
 }finally{await s.stop();}
});


test('Silicon Footnote schedules subscription starts exclusively and stops queued weekly work',async()=>{
 const s=await start({ACCOUNT_WORKER_TOKEN:accountToken},{persist:'silicon-schedule'});
 const path='/api/accounts/silicon-footnote',episodes='/api/silicon/episodes',root='/api/jobs/accounts/silicon';
 const machine=(subscription)=>({headers:accountHeaders,json:{subscription}});
 const status=async()=>(await s.call('GET','/api/accounts')).body.accounts.find(a=>a.id==='silicon-footnote');
 try{
  assert.equal((await status()).schedule.length,0);
  assert.equal((await s.call('PATCH',path,{json:{enabled:true}})).status,409);
  const now=Date.now(),times=[now-120000,now-60000,now+60000];
  const week=Array.from({length:7},(_,day)=>({day,times:times.map(t=>new Date(t))
   .filter(d=>(d.getUTCDay()+6)%7===day).map(d=>d.toISOString().slice(11,16))}));
  assert.equal((await s.call('PATCH',path,{json:{week,timezone:'UTC'}})).status,200);
  assert.equal((await s.call('PATCH',path,{json:{enabled:true}})).status,200);
  assert.equal((await status()).health.state,'blocked');
  await s.db.prepare("UPDATE accounts SET value=json_set(value,'$.enabledSince',?) WHERE id='silicon-footnote'")
   .bind(new Date(now-300000).toISOString()).run();
  assert.equal((await s.call('POST',root+'/claim',machine('login_required'))).body.job,null);
  assert.match((await status()).health.issues[0],/ChatGPT/);
  assert.equal((await s.call('POST',root+'/claim',{headers:accountHeaders})).body.job,null);
  const claimed=await Promise.all([0,1].map(()=>s.call('POST',root+'/claim',machine('ready'))));
  const active=claimed.map(r=>r.body.job).filter(Boolean);
  assert.equal(active.length,1);
  assert.equal(active[0].topic,'');
  assert.equal((await status()).health.state,'running');
  const initial=(await s.call('GET',episodes)).body.episodes;
  assert.deepEqual(initial.map(e=>e.status).sort(),['producing','queued']);
  assert.equal(new Set(initial.map(e=>e.scheduledAt)).size,2);
  assert.equal((await s.call('POST',root+'/'+active[0].id+'/heartbeat',{headers:accountHeaders})).status,200);
  assert.equal((await s.call('PATCH',path,{json:{enabled:false}})).status,200);
  const stopped=(await s.call('GET',episodes)).body.episodes;
  assert.deepEqual(stopped.map(e=>e.status).sort(),['cancelled','producing']);
  assert.equal((await s.call('POST',root+'/'+active[0].id+'/fail',{headers:accountHeaders,json:{error:'Test completion'}})).status,200);
  assert.equal((await s.call('POST',root+'/claim',machine('ready'))).body.job,null);
  const manual=await s.call('POST',episodes,{json:{topic:'A manual topic'}});
  assert.equal(manual.status,201);
  const next=await s.call('POST',root+'/claim',machine('ready'));
  assert.equal(next.body.job.id,manual.body.id);
  assert.equal(next.body.job.topic,'A manual topic');
 }finally{await s.stop();}
});
