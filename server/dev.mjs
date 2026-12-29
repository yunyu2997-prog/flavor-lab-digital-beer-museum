import { createServer } from 'vite'
import { parseArgs } from 'node:util'
import { openDatabase, databasePath } from './database.mjs'
import { apiFor } from './api.mjs'
import { apiMarker } from './http.mjs'

// 开发库始终独立，避免本机调试误连线上。Vite 不允许通过静态 URL 读取数据库及备份。
const { values } = parseArgs({
  options: {
    port: { type: 'string' },
    host: { type: 'string', default: '127.0.0.1' },
    strictPort: { type: 'boolean' },
    open: { type: 'boolean' },
    ui: { type: 'boolean' },
  },
})
const port = Number(values.port ?? 5173)
if (!Number.isInteger(port) || port < 1 || port > 65535) throw Error('请提供有效的端口号。')
if (!['localhost', '127.0.0.1', '::1'].includes(values.host))
  throw Error('开发服务仅限本机。对外发布请使用 npm start 和 HTTPS 反向代理。')
const db = values.ui ? null : openDatabase(databasePath({}, true))
const api = db && apiFor(db)
const vite = await createServer({
  server: { host: values.host, port, strictPort: values.strictPort, open: values.open },
  plugins: values.ui
    ? []
    : [
        {
          name: 'museum-local-api',
          transformIndexHtml(html) {
            return html.replace('</head>', apiMarker + '</head>')
          },
          configureServer(server) {
            server.middlewares.use((req, res, next) =>
              req.url.startsWith('/api/') ? api(req, res) : next()
            )
          },
        },
      ],
})
await vite.listen()
vite.printUrls()
vite.bindCLIShortcuts({ print: true })
let closing = false
async function close() {
  if (closing) return
  closing = true
  await vite.close()
  db?.close()
}
process.once('SIGINT', close)
process.once('SIGTERM', close)
