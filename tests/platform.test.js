import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'
import react from '@vitejs/plugin-react'
import { detectPlatform, watchPlatform, modeKey } from '../src/usePlatform.js'
import { hashFor, readRoute } from '../src/data/routes.js'
import {
  questionBank,
  questions,
  scoreQuiz,
  swapQuestion,
  resultHash,
  firstStop,
  profiles,
  shareCopy,
} from '../src/data/beerMbti.js'
import { cellarStats, withRecord } from '../src/data/cellar.js'
import { compareBuddies } from '../src/data/beerBuddy.js'

// 仅模拟浏览器暴露的媒体查询和会话存储，不在生产代码里注入设备标识。
function viewport(width, coarse = false, search = '') {
  const media = new Map(),
    store = new Map()
  const view = Object.assign(new EventTarget(), {
    innerWidth: width,
    coarse,
    location: { search, hash: '#/mbti' },
    sessionStorage: {
      getItem: (key) => store.get(key) ?? null,
      setItem: (key, value) => store.set(key, value),
      removeItem: (key) => store.delete(key),
    },
    matchMedia(q) {
      if (!media.has(q)) {
        const query = new EventTarget()
        const limit = Number(q.match(/max-width:\s*(\d+)px/)[1])
        Object.defineProperty(query, 'matches', {
          get: () => view.innerWidth <= limit && (!q.includes('coarse') || view.coarse),
        })
        media.set(q, query)
      }
      return media.get(q)
    },
    resize(w, touch = false) {
      const previous = [...media.values()].map((q) => q.matches)
      view.innerWidth = w
      view.coarse = touch
      Array.from(media.values()).forEach((q, i) => {
        if (q.matches !== previous[i]) q.dispatchEvent(new Event('change'))
      })
      view.dispatchEvent(new Event('resize'))
    },
    visit(query) {
      view.location.search = query
      view.dispatchEvent(new Event('popstate'))
    },
  })
  return view
}

test('820px 临界宽度、横屏粗指针、输入模式改变和卸载后的订阅清理', () => {
  const view = viewport(820)
  assert.equal(detectPlatform(view), 'mobile')
  assert.equal(detectPlatform(viewport(821)), 'desktop')
  assert.equal(detectPlatform(viewport(1024, true)), 'mobile')
  assert.equal(detectPlatform(viewport(1025, true)), 'desktop')
  assert.equal(detectPlatform(null), 'desktop')
  const events = []
  const stop = watchPlatform(view, (v) => events.push(v))
  view.resize(844)
  assert.equal(events.at(-1), 'desktop')
  view.resize(844, true)
  assert.equal(events.at(-1), 'mobile')
  view.resize(1280, true)
  assert.equal(events.at(-1), 'desktop')
  stop()
  const before = events.slice()
  view.resize(390, true)
  assert.deepEqual(events, before)
})

test('调试参数优先于媒体条件，锁定仅在当前会话有效，可恢复自动，存储受限也可切换', () => {
  const view = viewport(1400, false, '?mode=mobile')
  const notify = []
  const stop = watchPlatform(view, (p) => notify.push(p))
  assert.equal(view.sessionStorage.getItem(modeKey), 'mobile')
  view.visit('')
  view.resize(390, true)
  view.resize(1400)
  assert.ok(notify.every((p) => p === 'mobile'))
  view.visit('?mode=desktop')
  view.resize(340, true)
  assert.equal(notify.at(-1), 'desktop')
  view.visit('')
  assert.equal(notify.at(-1), 'desktop')
  view.visit('?mode=auto')
  assert.equal(notify.at(-1), 'mobile')
  assert.equal(view.sessionStorage.getItem(modeKey), null)
  view.visit('?mode=bad')
  view.resize(1366)
  assert.equal(notify.at(-1), 'desktop')
  stop()
  const blocked = viewport(390, true, '?mode=desktop')
  Object.defineProperty(blocked, 'sessionStorage', {
    get() {
      throw Error('blocked')
    },
  })
  const off = watchPlatform(blocked, (p) => notify.push(p))
  assert.equal(notify.at(-1), 'desktop')
  blocked.visit('')
  assert.equal(notify.at(-1), 'mobile')
  off()
  const fallback = viewport(820)
  delete fallback.matchMedia
  const done = watchPlatform(fallback, (p) => notify.push(p))
  fallback.resize(900)
  assert.equal(notify.at(-1), 'desktop')
  done()
})

test('两种显示模式解析同一条深链接，调试参数不进入分享文案或馆藏地址', () => {
  for (const hash of [
    '#/mbti',
    '#/mbti?type=INFP&p=2413&partner=ENTJ',
    '#/flavor?beer=stout&tab=story&brand=guinness',
    '#/flavor?beer=lambic&variant=kriek',
    '#/atlas?beer=china&hop=citra&view=specimen',
    '#/brewing',
    '#/brewing?lab=containers',
    '#/brewing?vessel=glass',
    '#/tavern',
    '#/tavern?view=trends',
    '#/tavern?view=flight',
  ]) {
    for (const mode of ['mobile', 'desktop']) {
      const url = new URL('https://museum.test/?mode=' + mode + hash)
      const v = viewport(960, false, url.search)
      v.location.hash = url.hash
      assert.equal(detectPlatform(v), mode)
      assert.deepEqual(readRoute(v.location.hash), readRoute(hash))
      assert.equal(hashFor(readRoute(v.location.hash)), hash)
    }
  }
  const result = scoreQuiz(questions.map((_, i) => i % 4))
  const share = shareCopy(result, 'https://museum.test/?mode=mobile#/mbti')
  assert.ok(share.includes('https://museum.test/' + resultHash(result)))
  assert.doesNotMatch(share, /mode=|questionIds|answers/)
})

async function renderViews(run) {
  const server = await createServer({
    configFile: false,
    plugins: [react()],
    logLevel: 'error',
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true, include: [] },
    cacheDir: 'node_modules/.vite-platform-test',
  })
  const previous = globalThis.location
  globalThis.location = new URL('file:///museum.html#/mbti')
  try {
    await run((name) => server.ssrLoadModule('/src/' + name))
  } finally {
    if (previous === undefined) delete globalThis.location
    else globalThis.location = previous
    await server.close()
  }
}

test('手机实际渲染同一题库的 32 道题、128 个完整短副文与线性图标，答题没有瓶盖插图', () =>
  renderViews(async (get) => {
    const { MobileQuiz } = await get('mobile/MobileMbti.jsx')
    for (const item of questionBank) {
      const deck = questions.slice()
      const index = deck.indexOf(item) < 0 ? item.axis : deck.indexOf(item)
      deck[index] = item
      const html = renderToStaticMarkup(
        createElement(MobileQuiz, { session: { deck, index, dialog: null, answers: [] } })
      )
      assert.equal((html.match(/class="m-option m-panel"/g) || []).length, 4)
      assert.equal((html.match(/class="m-tint"/g) || []).length, 4)
      assert.ok(html.includes(item.prompt))
      assert.doesNotMatch(html, /BEER PERSONALITY|TASTING NOTES|quiz-art|medal-float/)
      for (const opt of item.options) {
        assert.ok(opt.brief && opt.brief.length <= 16 && html.includes(opt.brief))
        assert.ok(html.includes(opt.title))
      }
    }
  }))

test('双端读取同一份换题结果、合拍链接和酒柜数据，推荐、选中品牌和瓶盖状态一致', () =>
  renderViews(async (get) => {
    const { CellarContext } = await get('useCellar.js')
    const { useCellarPage } = await get('useCellarPage.js')
    const { useMbtiSession } = await get('useMbtiSession.js')
    const { default: Cellar } = await get('components/Cellar.jsx')
    const { default: MobileCellar } = await get('mobile/MobileCellar.jsx')
    const { default: BeerMbti } = await get('components/BeerMbti.jsx')
    const { default: MobileMbti } = await get('mobile/MobileMbti.jsx')
    const saved = scoreQuiz(
      questions.map((_, i) => i % 4),
      swapQuestion(questions, 0).deck
    )
    const records = withRecord(withRecord({}, 'urquell', { status: 3, rating: 4 }), 'asahi', { status: 1 })
    const cellar = { records, stats: cellarStats(records), unlocked: ['ticket'], saved }
    const poll = { votes: { brands: {}, styles: {} }, vote: () => {} }
    function View({ route, mobile }) {
      const session = useMbtiSession({ route, saved })
      const wall = useCellarPage(cellar, route.view === 'cellar')
      const museum = { route, saved, session, wall, poll, view: route.view }
      const page =
        route.page === 4
          ? mobile
            ? createElement(MobileCellar, { museum })
            : createElement(Cellar, { wall })
          : mobile
            ? createElement(MobileMbti, { museum })
            : createElement(BeerMbti, { route, saved, session, ...poll })
      return createElement(CellarContext.Provider, { value: cellar }, page)
    }
    const pair = compareBuddies('INFP', 'ENTJ')
    for (const mobile of [true, false]) {
      const render = (hash) => renderToStaticMarkup(createElement(View, { route: readRoute(hash), mobile }))
      const profile = render('#/mbti')
      assert.ok(profile.includes(profiles[saved.code].title))
      assert.ok(profile.includes(firstStop(saved.code).replaceAll('&', '&amp;')))
      for (const id of profiles[saved.code].recommendedBrands)
        assert.ok(profile.includes('data-brand-card="' + id + '"'))
      const buddy = render('#/mbti?type=INFP&p=2413&partner=ENTJ')
      assert.ok(buddy.includes(pair.title) && buddy.includes(pair.dish))
      for (const bottle of pair.bottles) assert.ok(buddy.includes('data-brand-card="' + bottle.brandId + '"'))
      const wall = render('#/tavern')
      assert.match(wall, /皮尔森欧克 · 本命回购 · 4 星/)
      assert.match(wall, /朝日超爽 · 想喝种草/)
      assert.equal((wall.match(/aria-label="[^"]* · (未启封|想喝种草|喝过打卡|本命回购)/g) || []).length, 22)
      assert.ok(wall.includes('瓶盖集邮墙'))
    }
  }))
