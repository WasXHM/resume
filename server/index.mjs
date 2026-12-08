import { createServer } from 'node:http'
import { createReadStream } from 'node:fs'
import { appendFile, mkdir, open } from 'node:fs/promises'
import { createInterface } from 'node:readline'
import { timingSafeEqual } from 'node:crypto'
import { isIP } from 'node:net'
import { dirname, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const serverDir = dirname(fileURLToPath(import.meta.url))
const maxBodyBytes = 4096
const maxRecentVisits = 100
const httpError = (status, message) => Object.assign(new Error(message), { status })

export function readConfig(env = process.env) {
  const port = Number(env.PORT || 8787)
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Invalid PORT')
  if (env.TRUST_PROXY && !['true', 'false'].includes(env.TRUST_PROXY)) {
    throw new Error('TRUST_PROXY must be true or false')
  }
  return {
    host: env.HOST || '127.0.0.1',
    port,
    adminToken: env.ADMIN_TOKEN || '',
    allowedOrigins: (env.ALLOWED_ORIGINS || 'https://wasxhm.github.io').split(',').map((s) => s.trim()),
    dataDir: resolve(env.DATA_DIR || resolve(serverDir, 'data')),
    trustProxy: env.TRUST_PROXY === 'true',
  }
}

function normalizeIp(ip = '') {
  return ip.startsWith('::ffff:') ? ip.slice(7) : ip
}

export function clientIp(request, trustProxy) {
  const peer = normalizeIp(request.socket.remoteAddress)
  // Only a local proxy is trusted. Use its last forwarded hop, not client input.
  if (trustProxy && ['127.0.0.1', '::1'].includes(peer)) {
    const forwarded = request.headers['x-forwarded-for']?.split(',').at(-1)?.trim()
    if (forwarded && isIP(forwarded)) return normalizeIp(forwarded)
  }
  return peer
}

function referrerOrigin(value) {
  try {
    const url = new URL(value)
    return ['http:', 'https:'].includes(url.protocol) ? url.origin : ''
  } catch {
    return ''
  }
}

function readBody(request) {
  return new Promise((resolveBody, reject) => {
    let size = 0
    const chunks = []
    request.on('data', (chunk) => {
      size += chunk.length
      if (size > maxBodyBytes) {
        reject(httpError(413, 'Request body too large'))
        return
      }
      chunks.push(chunk)
    })
    request.on('end', () => {
      if (size > maxBodyBytes) return
      try {
        resolveBody(JSON.parse(Buffer.concat(chunks).toString('utf8')))
      } catch {
        reject(httpError(400, 'Invalid JSON'))
      }
    })
    request.on('error', reject)
  })
}

export async function createAnalyticsServer(config) {
  if (typeof config.adminToken !== 'string' || config.adminToken.length < 32) {
    throw new Error('ADMIN_TOKEN must contain at least 32 characters; see server/.env.example')
  }
  const origins = new Set(config.allowedOrigins)
  if (!origins.size || [...origins].some((origin) => {
    try {
      const url = new URL(origin)
      return !['http:', 'https:'].includes(url.protocol) || url.origin !== origin
    } catch {
      return true
    }
  })) throw new Error('ALLOWED_ORIGINS must contain exact HTTP(S) origins without paths')

  await mkdir(config.dataDir, { recursive: true, mode: 0o700 })
  const logFile = resolve(config.dataDir, 'visits.jsonl')
  // Separate a crash-truncated final line from future records without deleting it.
  const file = await open(logFile, 'a+', 0o600)
  try {
    const { size } = await file.stat()
    if (size) {
      const lastByte = Buffer.alloc(1)
      await file.read(lastByte, 0, 1, size - 1)
      if (lastByte[0] !== 10) await file.write('\n')
    }
  } finally {
    await file.close()
  }

  let totalVisits = 0
  const dailyCounts = new Map()
  const recent = []
  function remember(visit) {
    totalVisits += 1
    const day = visit.timestamp.slice(0, 10)
    dailyCounts.set(day, (dailyCounts.get(day) || 0) + 1)
    recent.push(visit)
    if (recent.length > maxRecentVisits) recent.shift()
  }

  let invalidLines = 0
  const lines = createInterface({ input: createReadStream(logFile), crlfDelay: Infinity })
  for await (const line of lines) {
    if (!line.trim()) continue
    try {
      const visit = JSON.parse(line)
      if (typeof visit.timestamp !== 'string' || !Number.isFinite(Date.parse(visit.timestamp)) ||
          typeof visit.path !== 'string' || typeof visit.ip !== 'string') throw new Error('Invalid record')
      remember(visit)
    } catch {
      invalidLines += 1
    }
  }
  if (invalidLines) console.warn(`Skipped ${invalidLines} invalid analytics log line(s) in ${logFile}`)

  let writeQueue = Promise.resolve()
  const expectedAuth = Buffer.from(`Bearer ${config.adminToken}`)
  const server = createServer(async (request, response) => {
    response.setHeader('Cache-Control', 'no-store')
    response.setHeader('X-Content-Type-Options', 'nosniff')
    response.setHeader('Vary', 'Origin')
    const send = (status, body) => {
      response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' })
      response.end(body === undefined ? undefined : JSON.stringify(body))
    }

    try {
      const url = new URL(request.url, 'http://localhost')
      const origin = request.headers.origin
      if (origin && !origins.has(origin)) throw httpError(403, 'Origin not allowed')
      if (origin) response.setHeader('Access-Control-Allow-Origin', origin)

      if (request.method === 'GET' && url.pathname === '/health') return send(200, { ok: true })

      if (url.pathname === '/api/visit' && ['POST', 'OPTIONS'].includes(request.method)) {
        if (!origin || !origins.has(origin)) throw httpError(403, 'Origin required')
        if (request.method === 'OPTIONS') {
          response.setHeader('Access-Control-Allow-Methods', 'POST')
          response.setHeader('Access-Control-Allow-Headers', 'Content-Type')
          response.setHeader('Access-Control-Max-Age', '86400')
          return send(204)
        }
        const contentType = request.headers['content-type']?.split(';')[0].trim().toLowerCase()
        if (!['application/json', 'text/plain'].includes(contentType)) throw httpError(415, 'Unsupported content type')
        const body = await readBody(request)
        if (!body || typeof body.path !== 'string' || !body.path.startsWith('/') ||
            body.path.startsWith('//') || body.path.length > 1024 || /[\u0000-\u001f]/.test(body.path)) {
          throw httpError(400, 'Invalid page path')
        }
        const visit = {
          timestamp: new Date().toISOString(),
          ip: clientIp(request, config.trustProxy),
          origin,
          path: body.path.split(/[?#]/)[0],
          referrer: referrerOrigin(body.referrer),
          userAgent: (request.headers['user-agent'] || '').slice(0, 512),
        }
        const write = writeQueue.then(async () => {
          await appendFile(logFile, `${JSON.stringify(visit)}\n`, { encoding: 'utf8', mode: 0o600 })
          remember(visit)
        })
        writeQueue = write.catch(() => {})
        await write
        return send(204)
      }

      if (request.method === 'GET' && ['/api/stats', '/api/visits'].includes(url.pathname)) {
        const auth = Buffer.from(request.headers.authorization || '')
        if (auth.length !== expectedAuth.length || !timingSafeEqual(auth, expectedAuth)) {
          response.setHeader('WWW-Authenticate', 'Bearer')
          throw httpError(401, 'Unauthorized')
        }
        await writeQueue
        if (url.pathname === '/api/stats') {
          return send(200, {
            totalVisits,
            todayVisits: dailyCounts.get(new Date().toISOString().slice(0, 10)) || 0,
            timeZone: 'UTC',
            lastVisitAt: recent.at(-1)?.timestamp || null,
          })
        }
        const limit = Number(url.searchParams.get('limit') ?? 20)
        if (!Number.isInteger(limit) || limit < 1 || limit > maxRecentVisits) {
          throw httpError(400, 'limit must be an integer between 1 and 100')
        }
        return send(200, { totalVisits, visits: recent.slice(-limit).reverse() })
      }
      return send(404, { error: 'Not found' })
    } catch (error) {
      if (!error.status) console.error('Analytics request failed:', error.message)
      if (!response.headersSent) send(error.status || 500, { error: error.status ? error.message : 'Internal server error' })
    }
  })
  server.requestTimeout = 10_000
  server.headersTimeout = 10_000
  return server
}

console.log(!!(process.argv[1]), import.meta.url, pathToFileURL(resolve(process.argv[1])).href)

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try {
    const config = readConfig()
    console.log(config);
    const server = await createAnalyticsServer(config)
    server.on('error', (error) => {
      console.error('Analytics server failed:', error.message)
      process.exitCode = 1
    })
    server.listen(config.port, config.host, () => {
      console.log(`Analytics listening on http://${config.host}:${config.port}`)
    })
    for (const signal of ['SIGINT', 'SIGTERM']) {
      process.once(signal, () => server.close())
    }
  } catch (error) {
    console.error(error.message)
    process.exitCode = 1
  }
}
