import assert from 'node:assert/strict'
import test from 'node:test'
import { once } from 'node:events'
import { appendFile, mkdir, mkdtemp, readFile, rename, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { clientIp, createAnalyticsServer, readConfig } from './index.mjs'

const origin = 'https://wasxhm.github.io'
const token = 'test-token-only-0123456789-abcdefghijklmnopqrstuvwxyz'
const auth = { Authorization: `Bearer ${token}` }
const reportHeaders = { Origin: origin, 'Content-Type': 'text/plain' }

async function fixture(t, overrides = {}) {
  const dataDir = await mkdtemp(join(tmpdir(), 'resume-analytics-test-'))
  const config = { dataDir, adminToken: token, allowedOrigins: [origin], trustProxy: false, ...overrides }
  let server
  let base
  async function stop() {
    if (server?.listening) {
      const closed = once(server, 'close')
      server.close()
      await closed
    }
  }
  async function start() {
    server = await createAnalyticsServer(config)
    server.listen(0, '127.0.0.1')
    await once(server, 'listening')
    base = `http://127.0.0.1:${server.address().port}`
  }
  t.after(async () => { await stop(); await rm(dataDir, { recursive: true, force: true }) })
  await start()
  return {
    dataDir, stop, start,
    request: (path, options) => fetch(`${base}${path}`, options),
    visit: (body = { path: '/resume/' }, headers = {}) => fetch(`${base}/api/visit`, {
      method: 'POST', headers: { ...reportHeaders, ...headers }, body: JSON.stringify(body),
    }),
    stats: async () => (await fetch(`${base}/api/stats`, { headers: auth })).json(),
  }
}

test('records server time and socket IP, protects queries, and persists across restart', async (t) => {
  const app = await fixture(t)
  assert.equal((await app.request('/health')).status, 200)
  for (const path of ['/api/stats', '/api/visits']) {
    assert.equal((await app.request(path)).status, 401)
    assert.equal((await app.request(path, { headers: { Authorization: `Bearer ${'x'.repeat(token.length)}` } })).status, 401)
  }
  const before = Date.now()
  const result = await app.visit({
    path: '/resume/?secret=1#about', referrer: 'https://example.com/private?secret=2',
    timestamp: '2000-01-01T00:00:00Z', ip: '192.0.2.99',
  }, { 'X-Forwarded-For': '192.0.2.99', 'User-Agent': 'Analytics integration test' })
  assert.equal(result.status, 204)
  assert.equal(result.headers.get('access-control-allow-origin'), origin)
  const stats = await app.stats()
  assert.equal(stats.totalVisits, 1)
  assert.equal(stats.todayVisits, 1)
  assert.equal(stats.timeZone, 'UTC')
  const logs = await (await app.request('/api/visits?limit=1', { headers: auth })).json()
  assert.equal(logs.visits.length, 1)
  const visit = logs.visits[0]
  assert.equal(visit.ip, '127.0.0.1')
  assert.equal(visit.path, '/resume/')
  assert.equal(visit.referrer, 'https://example.com')
  assert.equal(visit.userAgent, 'Analytics integration test')
  assert.ok(Date.parse(visit.timestamp) >= before)
  assert.ok(Date.parse(visit.timestamp) <= Date.now())
  const diskRecord = JSON.parse((await readFile(join(app.dataDir, 'visits.jsonl'), 'utf8')).trim())
  assert.deepEqual(diskRecord, visit)
  await app.stop()
  await app.start()
  assert.deepEqual(await app.stats(), stats)
})

test('concurrent writes retain every visit and recent-log queries are bounded', async (t) => {
  const app = await fixture(t)
  const responses = await Promise.all(Array.from({ length: 110 }, (_, i) => app.visit({ path: `/resume/${i}` })))
  assert.ok(responses.every((response) => response.status === 204))
  assert.equal((await app.stats()).totalVisits, 110)
  const logs = await (await app.request('/api/visits?limit=100', { headers: auth })).json()
  assert.equal(logs.visits.length, 100)
  assert.equal(new Set(logs.visits.map((visit) => visit.path)).size, 100)
  const lines = (await readFile(join(app.dataDir, 'visits.jsonl'), 'utf8')).trim().split('\n')
  assert.equal(lines.length, 110)
  assert.equal(new Set(lines.map((line) => JSON.parse(line).path)).size, 110)
  for (const limit of ['0', '101', '1.5', 'bad']) {
    assert.equal((await app.request(`/api/visits?limit=${limit}`, { headers: auth })).status, 400)
  }
  await app.stop()
  await app.start()
  assert.equal((await app.stats()).totalVisits, 110)
})

test('rejects untrusted origins and malformed or oversized bodies without counting them', async (t) => {
  const app = await fixture(t)
  assert.equal((await app.visit({ path: '/' }, { Origin: 'https://untrusted.example' })).status, 403)
  assert.equal((await app.request('/api/visit', {
    method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: '{"path":"/"}',
  })).status, 403)
  assert.equal((await app.visit({}, { 'Content-Type': 'application/xml' })).status, 415)
  for (const body of [null, {}, { path: 'https://example.com' }, { path: '//example.com' }, { path: '/\n' }]) {
    assert.equal((await app.visit(body)).status, 400)
  }
  assert.equal((await app.request('/api/visit', { method: 'POST', headers: reportHeaders, body: '{' })).status, 400)
  assert.equal((await app.visit({ path: '/', padding: 'x'.repeat(5000) })).status, 413)
  const preflight = await app.request('/api/visit', {
    method: 'OPTIONS', headers: { Origin: origin, 'Access-Control-Request-Method': 'POST' },
  })
  assert.equal(preflight.status, 204)
  assert.equal(preflight.headers.get('access-control-allow-origin'), origin)
  assert.equal((await app.stats()).totalVisits, 0)
})

test('only trusts the last forwarded hop from a local proxy when explicitly enabled', async (t) => {
  const app = await fixture(t, { trustProxy: true })
  assert.equal((await app.visit({ path: '/' }, { 'X-Forwarded-For': '192.0.2.1, 198.51.100.10' })).status, 204)
  const logs = await (await app.request('/api/visits', { headers: auth })).json()
  assert.equal(logs.visits[0].ip, '198.51.100.10')
  assert.equal(clientIp({ socket: { remoteAddress: '203.0.113.5' }, headers: { 'x-forwarded-for': '192.0.2.1' } }, true), '203.0.113.5')
  assert.equal(clientIp({ socket: { remoteAddress: '::ffff:127.0.0.1' }, headers: { 'x-forwarded-for': 'invalid' } }, true), '127.0.0.1')
})

test('a truncated final record does not corrupt subsequent records or counts', async (t) => {
  const app = await fixture(t)
  await app.visit()
  await app.stop()
  await appendFile(join(app.dataDir, 'visits.jsonl'), '{"timestamp":')
  await app.start()
  assert.equal((await app.stats()).totalVisits, 1)
  assert.equal((await app.visit()).status, 204)
  await app.stop()
  await app.start()
  assert.equal((await app.stats()).totalVisits, 2)
})

test('failed disk writes do not increase counts and later writes can recover', async (t) => {
  const app = await fixture(t)
  const logFile = join(app.dataDir, 'visits.jsonl')
  await rename(logFile, `${logFile}.backup`)
  await mkdir(logFile)
  assert.equal((await app.visit()).status, 500)
  assert.equal((await app.stats()).totalVisits, 0)
  await rm(logFile, { recursive: true })
  await rename(`${logFile}.backup`, logFile)
  assert.equal((await app.visit()).status, 204)
  assert.equal((await app.stats()).totalVisits, 1)
})

test('rejects insecure startup configuration before opening a listener', async () => {
  assert.throws(() => readConfig({ PORT: 'invalid' }), /PORT/)
  assert.throws(() => readConfig({ TRUST_PROXY: 'yes' }), /TRUST_PROXY/)
  await assert.rejects(createAnalyticsServer({ adminToken: '' }), /ADMIN_TOKEN/)
  await assert.rejects(createAnalyticsServer({ adminToken: token, allowedOrigins: ['*'] }), /ALLOWED_ORIGINS/)
  await assert.rejects(createAnalyticsServer({ adminToken: token, allowedOrigins: [`${origin}/resume/`] }), /ALLOWED_ORIGINS/)
})
