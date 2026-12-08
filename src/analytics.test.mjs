import assert from 'node:assert/strict'
import test from 'node:test'
import { trackVisit } from './analytics.js'

test('unconfigured or invalid endpoints do not send requests', async () => {
  const browser = { fetch() { assert.fail('Unexpected request') } }
  for (const endpoint of [undefined, '', 'invalid', '/api/visit', 'http://example.com/api/visit', 'https://user:secret@example.com/']) {
    await trackVisit(endpoint, browser)
  }
})

test('reports one visit without cookies, query strings, or referrer details', async () => {
  const requests = []
  await trackVisit('https://analytics.example.com/api/visit', {
    location: { pathname: '/resume/', search: '?secret=1', hash: '#projects' },
    document: { referrer: 'https://example.com/private?token=secret#fragment' },
    fetch: async (...args) => requests.push(args),
  })
  assert.equal(requests.length, 1)
  const [url, options] = requests[0]
  assert.equal(url, 'https://analytics.example.com/api/visit')
  assert.equal(options.method, 'POST')
  assert.equal(options.credentials, 'omit')
  assert.equal(options.referrerPolicy, 'no-referrer')
  assert.equal(options.keepalive, true)
  assert.deepEqual(JSON.parse(options.body), { path: '/resume/', referrer: 'https://example.com' })
})

test('network errors are contained and local HTTP is usable for development', async () => {
  let calls = 0
  await assert.doesNotReject(trackVisit('http://127.0.0.1:8787/api/visit', {
    location: { pathname: '/resume/' },
    document: { referrer: '' },
    fetch: async () => { calls += 1; throw new Error('offline') },
  }))
  assert.equal(calls, 1)
})
