/* eslint-env node */
import { promises as fs } from 'node:fs'
import path from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const chatDbPath = path.resolve(process.cwd(), 'community-chat.db')
const liveViewersDbPath = path.resolve(process.cwd(), 'live-viewers.db')
const liveViewerTtlMs = 30000

const sendJson = (res, statusCode, payload) => {
  res.statusCode = statusCode
  res.setHeader('Content-Type', 'application/json')
  res.end(JSON.stringify(payload))
}

const readRequestBody = (req) =>
  new Promise((resolve, reject) => {
    let body = ''

    req.on('data', (chunk) => {
      body += chunk
    })

    req.on('end', () => resolve(body))
    req.on('error', reject)
  })

const readMessages = async () => {
  try {
    const raw = await fs.readFile(chatDbPath, 'utf8')
    const parsed = JSON.parse(raw)

    return Array.isArray(parsed) ? parsed : []
  } catch (error) {
    if (error.code === 'ENOENT') return []
    throw error
  }
}

const writeMessages = async (messages) => {
  await fs.writeFile(chatDbPath, `${JSON.stringify(messages, null, 2)}\n`, 'utf8')
}

const readLiveViewers = async () => {
  try {
    const raw = await fs.readFile(liveViewersDbPath, 'utf8')
    const parsed = JSON.parse(raw)

    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {}
  } catch (error) {
    if (error.code === 'ENOENT') return {}
    if (error instanceof SyntaxError) return {}
    throw error
  }
}

const writeLiveViewers = async (viewers) => {
  await fs.writeFile(liveViewersDbPath, `${JSON.stringify(viewers, null, 2)}\n`, 'utf8')
}

const pruneLiveViewers = (viewers) => {
  const now = Date.now()

  return Object.fromEntries(
    Object.entries(viewers).filter(([, lastSeen]) => now - Number(lastSeen) < liveViewerTtlMs)
  )
}

const communityChatApi = () => ({
  name: 'community-chat-api',
  configureServer(server) {
    server.middlewares.use(async (req, res, next) => {
      if (!req.url?.startsWith('/api/community-chat')) {
        next()
        return
      }

      try {
        if (req.method === 'GET') {
          const messages = await readMessages()
          sendJson(res, 200, { messages })
          return
        }

        if (req.method === 'POST') {
          const rawBody = await readRequestBody(req)
          const body = JSON.parse(rawBody || '{}')
          const name = String(body.name || '').trim().slice(0, 40)
          const message = String(body.message || '').trim().slice(0, 240)

          if (!name || !message) {
            sendJson(res, 400, { error: 'Name and message are required.' })
            return
          }

          const messages = await readMessages()
          const nextMessage = {
            id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
            name,
            message,
            createdAt: new Date().toISOString(),
          }

          messages.push(nextMessage)
          await writeMessages(messages)
          sendJson(res, 201, { message: nextMessage, messages })
          return
        }

        sendJson(res, 405, { error: 'Method not allowed.' })
      } catch (error) {
        sendJson(res, 500, { error: error.message || 'Chat API failed.' })
      }
    })
  },
})

const liveViewersApi = () => ({
  name: 'live-viewers-api',
  configureServer(server) {
    server.middlewares.use(async (req, res, next) => {
      if (!req.url?.startsWith('/api/live-viewers')) {
        next()
        return
      }

      try {
        const viewers = pruneLiveViewers(await readLiveViewers())

        if (req.method === 'GET') {
          await writeLiveViewers(viewers)
          sendJson(res, 200, { count: Object.keys(viewers).length })
          return
        }

        if (req.method === 'POST') {
          const rawBody = await readRequestBody(req)
          const body = JSON.parse(rawBody || '{}')
          const viewerId = String(body.viewerId || '').trim().slice(0, 100)

          if (!viewerId) {
            sendJson(res, 400, { error: 'Viewer id is required.' })
            return
          }

          const nextViewers = {
            ...viewers,
            [viewerId]: Date.now(),
          }

          await writeLiveViewers(nextViewers)
          sendJson(res, 200, { count: Object.keys(nextViewers).length })
          return
        }

        if (req.method === 'DELETE') {
          const rawBody = await readRequestBody(req)
          const body = JSON.parse(rawBody || '{}')
          const viewerId = String(body.viewerId || '').trim().slice(0, 100)

          if (viewerId) {
            delete viewers[viewerId]
            await writeLiveViewers(viewers)
          }

          sendJson(res, 200, { count: Object.keys(viewers).length })
          return
        }

        sendJson(res, 405, { error: 'Method not allowed.' })
      } catch (error) {
        sendJson(res, 500, { error: error.message || 'Live viewers API failed.' })
      }
    })
  },
})

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), communityChatApi(), liveViewersApi()],
})
