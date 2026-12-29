import assert from 'node:assert/strict'
import { siteOrigin } from '../server/api.mjs'
import { scoreQuiz } from '../src/data/beerMbti.js'
import '../server/environment.mjs'

// 检查自己的站点，不创建账号、不记录投票，也不传送私人资料。
async function check() {
  const site = siteOrigin(
    process.argv[2] || process.env.PUBLIC_ORIGIN || 'http://127.0.0.1:' + (process.env.PORT || 8787)
  )
  if (!site) throw Error('请给出网站根地址。')
  async function call(path, body) {
    const r = await fetch(site.origin + path, {
      signal: AbortSignal.timeout(10000),
      redirect: 'manual',
      credentials: 'omit',
      headers: {
        Origin: site.origin,
        ...(body ? { 'Content-Type': 'application/json', 'X-Museum-Request': '1' } : {}),
      },
      method: body ? 'POST' : 'GET',
      body: body ? JSON.stringify(body) : undefined,
    })
    if (!r.ok) throw Error(path + ' 返回 ' + r.status + '，请核对域名、服务端口和反向代理。')
    const raw = await r.text()
    if (path === '/') return raw
    if (!r.headers.get('content-type')?.includes('application/json'))
      throw Error(path + ' 未返回 JSON，请检查面板是否将 API 转发给 Node 服务。')
    return JSON.parse(raw)
  }
  const html = await call('/')
  assert.ok(html.includes('name="museum-api"'), '首页缺少后端标记，请将站点根路径代理到 Node 端口。')
  assert.equal((await call('/api/health')).ok, true)
  assert.equal((await call('/api/v1/session')).archive, null, '无凭据不应返回个人存档')
  const catalog = await call('/api/v1/catalog')
  assert.equal(catalog.beers.flatMap((b) => b.iconicBrands).length, 22)
  const quiz = await call('/api/v1/quiz')
  assert.equal(quiz.questions.length, 32)
  const answers = quiz.defaultDeck.map((_, i) => i % 4)
  const scored = await call('/api/v1/quiz/score', { answers, questionIds: quiz.defaultDeck })
  assert.deepEqual(scored, scoreQuiz(answers, quiz.defaultDeck))
  assert.ok((await call('/api/v1/votes')).styles)
  console.log('站点自检通过', site.origin, '· 首页、数据库、游客隔离、馆藏、测评与公开榜单可用。')
}
check().catch((e) => {
  console.error('站点自检失败', e.message, e.cause?.message || '')
  process.exitCode = 1
})
