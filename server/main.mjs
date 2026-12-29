import './environment.mjs'
import { openDatabase } from './database.mjs'
import { museumServer } from './http.mjs'
const port = Number(process.env.PORT || 8787)
if (!Number.isInteger(port) || port < 1 || port > 65535) throw Error('端口号应在 1–65535 范围内。')
const host = process.env.HOST || '127.0.0.1'
const publicOrigin = process.env.PUBLIC_ORIGIN || ''
const db = openDatabase()
const server = museumServer(db, { publicOrigin, trustProxy: process.env.TRUST_PROXY === '1' })
server.once('close', () => db.close())
server.once('error', (error) => {
  console.error('启动失败', error.message)
  process.exitCode = 1
  server.close()
})
server.listen(port, host, () =>
  console.log('数字啤酒博物馆已就绪', publicOrigin || 'http://localhost:' + port)
)
function shutdown() {
  server.close()
  server.closeIdleConnections()
}
process.once('SIGINT', shutdown)
process.once('SIGTERM', shutdown)
