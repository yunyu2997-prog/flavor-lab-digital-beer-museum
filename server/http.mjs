import { createServer } from 'node:http'
import { readFileSync, readdirSync } from 'node:fs'
import { join, extname } from 'node:path'
import { gzipSync } from 'node:zlib'
import { apiFor, siteOrigin } from './api.mjs'
import { root } from './database.mjs'
export const apiMarker = '<meta name="museum-api" content="/api/v1">'
const mime = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8',
  '.woff2': 'font/woff2',
  '.json': 'application/json; charset=utf-8',
}
const policy = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "connect-src 'self' blob: data:",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'none'",
  "frame-ancestors 'none'",
  "form-action 'self'",
].join('; ')
// 只发布显式构建目录中已知格式的普通文件。数据库、源文件和环境变量不参与 URL 查找。
function assets(directory) {
  const files = new Map()
  function read(dir, prefix) {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (entry.name.startsWith('.')) continue
      const path = join(dir, entry.name),
        uri = prefix + '/' + entry.name
      if (entry.isDirectory()) {
        read(path, uri)
        continue
      }
      const type = mime[extname(entry.name)]
      if (!entry.isFile() || !type) continue
      let data = readFileSync(path)
      if (uri === '/index.html')
        data = Buffer.from(data.toString('utf8').replace('</head>', apiMarker + '</head>'))
      const zip =
        data.length > 1024 && /^(text|image\/svg|application\/json)/.test(type) ? gzipSync(data) : null
      files.set(uri, { data, zip, type })
    }
  }
  read(directory, '')
  if (!files.has('/index.html')) throw Error('找不到 dist/index.html，请先执行 npm run build。')
  return files
}
export function museumServer(db, options = {}) {
  const { directory = join(root, 'dist'), publicOrigin } = options
  const api = apiFor(db, options)
  const secure = siteOrigin(publicOrigin)?.protocol === 'https:'
  const files = assets(directory)
  const server = createServer(
    { maxHeaderSize: 16384, headersTimeout: 12000, requestTimeout: 20000, keepAliveTimeout: 5000 },
    (req, res) => {
      res.setHeader('X-Content-Type-Options', 'nosniff')
      res.setHeader('Referrer-Policy', 'no-referrer')
      res.setHeader('X-Frame-Options', 'DENY')
      res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()')
      if (secure) res.setHeader('Strict-Transport-Security', 'max-age=31536000')
      if (req.url.startsWith('/api/')) return api(req, res)
      if (!['GET', 'HEAD'].includes(req.method)) {
        res.writeHead(405, { Allow: 'GET, HEAD' })
        return res.end()
      }
      let name
      try {
        name = decodeURIComponent(req.url.split('?')[0])
      } catch {
        res.writeHead(400)
        return res.end()
      }
      const file = files.get(name === '/' ? '/index.html' : name)
      if (!file) {
        res.writeHead(404)
        return res.end('Not found')
      }
      const compressed =
        file.zip && /\bgzip\b(?!\s*;\s*q=0(?:\.0+)?(?:,|$))/.test(req.headers['accept-encoding'] || '')
      const body = compressed ? file.zip : file.data
      res.setHeader('Content-Security-Policy', policy)
      res.setHeader(
        'Cache-Control',
        name.startsWith('/assets/') ? 'public,max-age=31536000,immutable' : 'no-cache'
      )
      if (file.zip) res.setHeader('Vary', 'Accept-Encoding')
      if (compressed) res.setHeader('Content-Encoding', 'gzip')
      res.writeHead(200, { 'Content-Type': file.type, 'Content-Length': body.length })
      res.end(req.method === 'HEAD' ? undefined : body)
    }
  )
  server.maxRequestsPerSocket = 500
  return server
}
