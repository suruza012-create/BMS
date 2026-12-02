import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { mkdtemp, rm } from 'node:fs/promises'
import http from 'node:http'
import net from 'node:net'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { once } from 'node:events'
import test from 'node:test'

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

const getAvailablePort = async () => {
  const server = net.createServer()
  await new Promise((resolve, reject) => {
    server.once('error', reject)
    server.listen(0, '127.0.0.1', resolve)
  })
  const { port } = server.address()
  await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()))
  return port
}

const request = async (baseUrl, route, { method = 'GET', body, token } = {}) => {
  const response = await fetch(`${baseUrl}${route}`, {
    method,
    headers: {
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  })
  return { status: response.status, data: await response.json() }
}

test('Steadfast courier booking and status refresh are admin-only and expose customer tracking safely', async (t) => {
  const dataDir = await mkdtemp(path.join(os.tmpdir(), 'bms-steadfast-api-'))
  const apiPort = await getAvailablePort()
  const providerPort = await getAvailablePort()
  const baseUrl = `http://127.0.0.1:${apiPort}`
  const providerBaseUrl = `http://127.0.0.1:${providerPort}/api/v1`
  const providerRequests = []
  const providerServer = http.createServer((req, res) => {
    const chunks = []
    req.on('data', (chunk) => chunks.push(chunk))
    req.on('end', () => {
      providerRequests.push({
        method: req.method,
        path: req.url,
        apiKey: req.headers['api-key'],
        secretKey: req.headers['secret-key'],
        body: chunks.length ? JSON.parse(Buffer.concat(chunks).toString()) : null,
      })
      if (req.method === 'POST' && req.url === '/api/v1/create_order') {
        res.writeHead(200, { 'Content-Type': 'application/json' })
        res.end(JSON.stringify({
          status: 200,
          consignment: { consignment_id: 12345, tracking_code: 'SF-TRACK-123', delivery_status: 'pending' },
        }))
      } else if (req.method === 'GET' && req.url === '/api/v1/status_by_cid/12345') {
        res.writeHead(200, { 'Content-Type': 'application/json' })
        res.end(JSON.stringify({ status: 200, delivery_status: 'in_transit' }))
      } else {
        res.writeHead(404)
        res.end(JSON.stringify({ message: 'Unexpected mock endpoint' }))
      }
    })
  })
  providerServer.listen(providerPort, '127.0.0.1')
  await once(providerServer, 'listening')

  const child = spawn(process.execPath, [path.join(projectRoot, 'server', 'index.js')], {
    cwd: projectRoot,
    env: {
      ...process.env,
      BMS_DATA_DIR: dataDir,
      PORT: String(apiPort),
      NODE_ENV: 'development',
      BMS_ADMIN_OTP_BYPASS: 'true',
      SMTP_USER: '',
      SMTP_APP_PASSWORD: '',
      VAPID_PUBLIC_KEY: '',
      VAPID_PRIVATE_KEY: '',
      STEADFAST_API_KEY: 'test-api-key',
      STEADFAST_SECRET_KEY: 'test-secret-key',
      STEADFAST_API_BASE_URL: providerBaseUrl,
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  })
  let logs = ''
  child.stdout.on('data', (chunk) => { logs += chunk })
  child.stderr.on('data', (chunk) => { logs += chunk })

  t.after(async () => {
    if (child.exitCode === null) {
      child.kill()
      await once(child, 'exit')
    }
    await new Promise((resolve, reject) => providerServer.close((error) => error ? reject(error) : resolve()))
    await rm(dataDir, { recursive: true, force: true })
  })

  for (let attempt = 0; attempt < 50; attempt += 1) {
    if (child.exitCode !== null) throw new Error(`API server exited early: ${logs}`)
    try {
      if ((await fetch(`${baseUrl}/api/health`)).ok) break
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 100))
    }
    if (attempt === 49) throw new Error(`API server did not start: ${logs}`)
  }

  const adminLogin = await request(baseUrl, '/api/auth/login', {
    method: 'POST',
    body: { email: 'admin@bms.com', password: 'admin123' },
  })
  assert.equal(adminLogin.status, 200)

  const order = await request(baseUrl, '/api/orders', {
    method: 'POST',
    body: {
      customer: 'Courier Customer',
      phone: '01700000999',
      address: 'House 1, Test Area, Dhaka',
      deliveryArea: 'Dhaka',
      deliveryDate: new Date(Date.now() + 4 * 86_400_000).toISOString().slice(0, 10),
      deliveryWindow: '09:00-12:00',
      items: [{ id: 1, quantity: 1 }],
    },
  })
  assert.equal(order.status, 201)
  assert.equal((await request(baseUrl, `/api/admin/orders/${order.data.id}/courier-booking`, { method: 'POST' })).status, 401)

  const booking = await request(baseUrl, `/api/admin/orders/${order.data.id}/courier-booking`, {
    method: 'POST',
    token: adminLogin.data.token,
  })
  assert.equal(booking.status, 200)
  assert.equal(booking.data.courier.provider, 'Steadfast')
  assert.equal(booking.data.courier.consignmentId, '12345')
  assert.equal(providerRequests.length, 1)
  assert.equal(providerRequests[0].apiKey, 'test-api-key')
  assert.equal(providerRequests[0].secretKey, 'test-secret-key')
  assert.equal(providerRequests[0].body.invoice, order.data.id)
  assert.equal(providerRequests[0].body.recipient_phone, '01700000999')
  assert.equal(providerRequests[0].body.cod_amount, order.data.total)

  const duplicateBooking = await request(baseUrl, `/api/admin/orders/${order.data.id}/courier-booking`, {
    method: 'POST',
    token: adminLogin.data.token,
  })
  assert.equal(duplicateBooking.status, 409)
  assert.equal(providerRequests.length, 1)

  const publicTracking = await request(
    baseUrl,
    `/api/orders/track?id=${encodeURIComponent(order.data.id)}&phone=01700000999`,
  )
  assert.equal(publicTracking.status, 200)
  assert.equal(publicTracking.data.courier.trackingCode, 'SF-TRACK-123')
  assert.equal('consignmentId' in publicTracking.data.courier, false)

  const refreshedStatus = await request(baseUrl, `/api/admin/orders/${order.data.id}/courier-status`, {
    method: 'POST',
    token: adminLogin.data.token,
  })
  assert.equal(refreshedStatus.status, 200)
  assert.equal(refreshedStatus.data.status, 'in_transit')
  assert.equal(providerRequests[1].path, `/api/v1/status_by_cid/${booking.data.courier.consignmentId}`)
})
