import test from 'node:test'
import assert from 'node:assert/strict'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'
import react from '@vitejs/plugin-react'
import { beers, brandById } from '../src/data/beerMuseumData.js'
import { priceTiers } from '../src/data/brandGuide.js'
import {
  axes,
  questions,
  questionBank,
  questionById,
  resolveDeck,
  drawDeck,
  swapQuestion,
  personalities,
  profiles,
  scoreQuiz,
  typeResult,
  resultHash,
  shareCopy,
  rememberPersonality,
  readPersonality,
  readProfileState,
  storageKey,
  levels,
  tasteKeys,
  barsFor,
  entered,
  entryKey,
  firstStop,
  parseShare,
  groups,
  occasions,
} from '../src/data/beerMbti.js'
import { hashFor, readRoute } from '../src/data/routes.js'
import { castVote, emptyVotes, passport } from '../src/data/votes.js'

const idsOf = (deck) => deck.map((q) => q.id)
const defaultIds = idsOf(questions)
const artIds = [
  'invite',
  'grill',
  'menu',
  'fridge',
  'record',
  'bakery',
  'first',
  'finish',
  'picnic',
  'journey',
  'gift',
  'night',
]
const countByAxis = (deck) => axes.map((_, i) => deck.filter((q) => q.axis === i).length)

test('32 题四维各八题，首发次序兼容，128 个选项的文字、图标、插画和权重有效', () => {
  assert.equal(questionBank.length, 32)
  assert.deepEqual(countByAxis(questionBank), [8, 8, 8, 8])
  assert.equal(new Set(idsOf(questionBank)).size, 32)
  assert.equal(new Set(questionBank.map((q) => q.prompt)).size, 32)
  assert.deepEqual(Object.keys(questionById), idsOf(questionBank))
  assert.deepEqual(questions, questionBank.slice(0, 12))
  assert.deepEqual(defaultIds, artIds)
  assert.deepEqual(
    questions.map((q) => q.axis),
    [0, 1, 2, 3, 0, 1, 2, 3, 0, 1, 2, 3]
  )
  const icons = new Set(
    'book bubble chart check cheers cloud compass flame flower headphones heart lemon moon sandwich shuffle smile sun toast users wheat wind'.split(
      ' '
    )
  )
  const orders = new Set()
  const titles = new Set(),
    details = new Set()
  for (const q of questionBank) {
    assert.equal(questionById[q.id], q)
    assert.ok(artIds.includes(q.art), q.art)
    assert.ok(q.prompt && q.scene)
    assert.equal(q.options.length, 4)
    const weights = q.options.map((option) => option.weight)
    orders.add(weights.join(','))
    assert.deepEqual(
      weights.sort((a, b) => a - b),
      [-3, -1, 1, 3]
    )
    for (const o of q.options) {
      assert.ok(icons.has(o.icon), o.icon)
      assert.ok(o.title.trim() && o.detail.trim())
      titles.add(o.title)
      details.add(o.detail)
      assert.deepEqual(Object.values(o.taste).sort(), [1, 2])
      assert.ok(Object.keys(o.taste).every((key) => tasteKeys.includes(key)))
    }
  }
  assert.ok(orders.size >= 12)
  assert.equal(titles.size, 128)
  assert.equal(details.size, 128)
})

test('题组可由题号或对象还原，始终用原题计分，拒绝缺维、偏科、重复和未知题号', () => {
  assert.deepEqual(resolveDeck(), questions)
  assert.deepEqual(resolveDeck(defaultIds), questions)
  const reversed = [...questions].reverse()
  assert.deepEqual(resolveDeck(idsOf(reversed)), reversed)
  assert.deepEqual(resolveDeck(questions.map((q) => ({ id: q.id, axis: -1, options: [] }))), questions)
  const picks = Array(12).fill(0)
  const invalid = [
    null,
    {},
    'invite',
    [],
    new Array(12),
    questions.slice(1),
    [...questions, questions[0]],
    defaultIds.map((id, i) => (i === 0 ? 'constructor' : id)),
    defaultIds.map((id, i) => (i === 5 ? 'unknown' : id)),
    defaultIds.map((id, i) => (i === 1 ? '__proto__' : id)),
    defaultIds.map((id, i) => (i === 4 ? 'invite' : id)),
    defaultIds.map((id, i) => (i === 3 ? 'hotpot' : id)),
    questionBank.filter((q) => q.axis !== 3).slice(0, 12),
    questions.map((q, i) => (i === 1 ? null : q)),
  ]
  for (const deck of invalid) {
    assert.equal(resolveDeck(deck), null)
    assert.equal(scoreQuiz(picks, deck), null)
  }
  assert.equal(swapQuestion(['invite'], 0), null)
  for (const index of [-1, 0.25, 12, NaN, '2']) assert.equal(swapQuestion(questions, index), null)
})

test('同维换题轮播，连续三轮不撞题，保留原题组、其他位置和其他维度的队列', () => {
  for (const [index, q] of questions.entries()) {
    let deck = Object.freeze([...questions]),
      skipped = Object.freeze([])
    const seen = []
    for (let turn = 0; turn < 18; turn++) {
      const previous = idsOf(deck)
      const next = swapQuestion(turn % 2 ? deck : previous, index, skipped)
      assert.equal(next.nextQuestion.axis, q.axis)
      assert.ok(!previous.includes(next.nextQuestion.id))
      assert.equal(next.deck[index], next.nextQuestion)
      assert.deepEqual(countByAxis(next.deck), [3, 3, 3, 3])
      assert.equal(new Set(idsOf(next.deck)).size, 12)
      for (const [j, item] of deck.entries()) if (index !== j) assert.equal(next.deck[j], item)
      assert.ok(next.skippedIds.includes(previous[index]))
      assert.ok(next.skippedIds.length <= 5)
      assert.ok(next.skippedIds.every((id) => !idsOf(next.deck).includes(id)))
      seen.push(next.nextQuestion.id)
      deck = Object.freeze(next.deck)
      skipped = Object.freeze(next.skippedIds)
    }
    assert.equal(new Set(seen.slice(0, 6)).size, 6)
    assert.equal(seen[5], q.id)
    assert.deepEqual(seen.slice(6, 12), seen.slice(0, 6))
    assert.deepEqual(seen.slice(12), seen.slice(0, 6))
  }
  const one = swapQuestion(questions, 0, ['hotpot'])
  assert.notEqual(one.nextQuestion.id, 'hotpot')
  const two = swapQuestion(one.deck, 1, one.skippedIds)
  assert.ok(two.skippedIds.includes('invite'))
  assert.equal(two.deck[0], one.nextQuestion)
  const three = swapQuestion(two.deck, 4, two.skippedIds)
  assert.ok(!two.skippedIds.includes(three.nextQuestion.id))
  assert.equal(three.nextQuestion.axis, 0)
  assert.deepEqual(idsOf(questions), defaultIds)
})

test('重测按 0、1、2、3 交错，无放回优先抽上轮之外的题，按维度独立补足', () => {
  const first = drawDeck(defaultIds, () => 0)
  assert.deepEqual(
    first,
    drawDeck(defaultIds, () => 0)
  )
  assert.notDeepEqual(
    first,
    drawDeck(defaultIds, () => 0.9999)
  )
  let earlier = questions
  for (let round = 0; round < 32; round++) {
    const previous = idsOf(earlier)
    const deck = drawDeck(previous, () => ((round * 7) % 32) / 32)
    assert.deepEqual(resolveDeck(deck), deck)
    assert.deepEqual(
      deck.map((q) => q.axis),
      questions.map((q) => q.axis)
    )
    assert.ok(deck.every((q) => !previous.includes(q.id)))
    earlier = deck
  }
  const fresh = ['ktv', 'milktea', 'fruit', 'recommend', 'review', 'vibe']
  const excluded = idsOf(questionBank).filter((id) => !fresh.includes(id))
  const partial = drawDeck(excluded, () => 0.48)
  assert.deepEqual(countByAxis(partial), [3, 3, 3, 3])
  assert.deepEqual(resolveDeck(partial), partial)
  assert.ok(fresh.every((id) => idsOf(partial).includes(id)))
  assert.ok(resolveDeck(drawDeck(idsOf(questionBank), () => 0.72)))
  assert.ok(resolveDeck(drawDeck([], () => 0.32)))
})

test('味觉指纹只使用当前题组的分母，各风味独立计分，取尽每题上限可达 100%', () => {
  const decks = [questions, questionBank.slice(12, 24), questionBank.slice(20, 32), [...questions].reverse()]
  let deck = questions,
    skipped = []
  for (let i = 0; i < 48; i++) {
    const change = swapQuestion(deck, i % 12, skipped)
    deck = change.deck
    skipped = change.skippedIds
    decks.push(deck)
  }
  const ceilings = new Set()
  for (const active of decks) {
    const ids = idsOf(active)
    for (const key of tasteKeys) {
      const values = active.map((q) => q.options.map((o) => o.taste[key] ?? 0))
      const maximum = values.reduce((sum, v) => sum + Math.max(...v), 0)
      ceilings.add(key + maximum)
      const top = values.map((v) => v.indexOf(Math.max(...v)))
      assert.equal(scoreQuiz(top, ids).fingerprint[key], maximum ? 100 : 0)
      const picks = active.map((_, i) => i % 4)
      const score = scoreQuiz(picks, active)
      assert.deepEqual(score.questionIds, ids)
      assert.deepEqual(score, scoreQuiz(picks, ids))
      assert.ok(Object.hasOwn(profiles, score.code))
      const actual = values.reduce((sum, v, i) => sum + v[picks[i]], 0)
      assert.equal(score.fingerprint[key], maximum ? Math.round((actual * 100) / maximum) : 0)
      assert.ok(Object.values(score.fingerprint).every((v) => Number.isInteger(v) && v >= 0 && v <= 100))
    }
  }
  assert.ok(ceilings.size > tasteKeys.length)
})

test('十二题四选项，逐轴穷举 64 种答案，四个维度合计覆盖 4 的 12 次方种路径', () => {
  assert.equal(questions.length, 12)
  assert.equal(new Set(questions.map((q) => q.id)).size, 12)
  assert.deepEqual(
    axes.map((a) => a.letters),
    ['EI', 'SN', 'TF', 'JP']
  )
  assert.deepEqual(levels, [55, 66, 77, 87, 98])
  assert.equal(new Set(questions.flatMap((q) => q.options.map((o) => o.title))).size, 48)
  assert.equal(new Set(questions.flatMap((q) => q.options.map((o) => o.detail))).size, 48)
  const order = new Set()
  const representatives = []
  for (const [axis, a] of axes.entries()) {
    const indexes = questions
      .map((q, i) => [q, i])
      .filter(([q]) => q.axis === axis)
      .map(([, i]) => i)
    assert.equal(indexes.length, 3)
    for (const i of indexes) {
      const q = questions[i]
      assert.ok(q.prompt && q.scene)
      assert.equal(q.options.length, 4)
      const weights = q.options.map((o) => o.weight)
      order.add(weights.join(','))
      assert.deepEqual(
        [...weights].sort((a, b) => a - b),
        [-3, -1, 1, 3]
      )
      for (const o of q.options) {
        assert.ok(o.icon && o.title && o.detail)
        assert.deepEqual(Object.values(o.taste).sort(), [1, 2])
        assert.ok(Object.keys(o.taste).every((k) => tasteKeys.includes(k)))
      }
    }
    const states = new Map()
    for (let counter = 0; counter < 64; counter++) {
      const answers = Array(12).fill(0)
      let sum = 0
      for (const [i, idx] of indexes.entries()) {
        const choice = (counter >> (i * 2)) & 3
        answers[idx] = choice
        sum += questions[idx].options[choice].weight
      }
      assert.notEqual(sum, 0)
      const result = scoreQuiz(answers)
      assert.equal(result.totals[axis], sum)
      assert.equal(result.code[axis], a.letters[sum > 0 ? 0 : 1])
      assert.equal(result.percentages[axis], { 1: 55, 3: 66, 5: 77, 7: 87, 9: 98 }[Math.abs(sum)])
      assert.deepEqual(result.answers, answers)
      const key = String(sum)
      if (!states.has(key)) states.set(key, { answers: indexes.map((i) => [i, answers[i]]), count: 0 })
      states.get(key).count++
    }
    assert.equal(states.size, 10)
    representatives.push([...states.values()])
  }
  assert.ok(order.size >= 9)
  // 分数是独立的四个和。组合所有可能分值并用出现次数作为权重，无须分配 1677 万个结果对象。
  const histogram = {}
  for (const a of representatives[0])
    for (const b of representatives[1])
      for (const c of representatives[2])
        for (const d of representatives[3]) {
          const paths = [a, b, c, d],
            answers = []
          for (const v of paths) for (const [idx, value] of v.answers) answers[idx] = value
          const r = scoreQuiz(answers)
          assert.ok(Object.hasOwn(profiles, r.code))
          histogram[r.code] = (histogram[r.code] || 0) + paths.reduce((n, v) => n * v.count, 1)
          const route = readRoute(resultHash(r))
          assert.equal(route.page, 0)
          assert.equal(route.type, r.code)
          assert.equal(hashFor(route), resultHash(r))
          assert.deepEqual(typeResult(route.type, route.bars).percentages, r.percentages)
        }
  assert.equal(Object.keys(histogram).length, 16)
  assert.deepEqual(Object.values(histogram), Array(16).fill(4 ** 12 / 16))
  for (const bad of [
    null,
    {},
    [],
    new Array(12),
    Array(12).fill(4),
    Array(12).fill(-1),
    Array(12).fill('1'),
    Array(8).fill(1),
  ])
    assert.equal(scoreQuiz(bad), null)
})

test('指纹按每个标签独立累计，五档分享参数精确往返，未知路径回首页', () => {
  for (const hash of [undefined, '', '#', '#/', '#/museum', '#/fake?type=INTJ'])
    assert.equal(hashFor(readRoute(hash)), '#/mbti')
  for (const t of ['trends', 'flight'])
    assert.equal(hashFor(readRoute('#/tavern?view=' + t)), '#/tavern?view=' + t)
  assert.equal(readRoute('#/tavern').view, 'cellar')
  const r = typeResult('infp', '2413')
  assert.deepEqual(r.percentages, [77, 98, 66, 87])
  assert.equal(barsFor(r), '2413')
  assert.equal(hashFor(readRoute('#/mbti?type=INFP&p=2413')), '#/mbti?type=INFP&p=2413')
  for (let i = 0; i < 4; i++) {
    const answers = Array(12).fill(i)
    const { fingerprint } = scoreQuiz(answers)
    assert.equal(Object.keys(fingerprint).length, 6)
    for (const k of tasteKeys) {
      const values = questions.map((q) => q.options.map((o) => o.taste[k] || 0))
      const upper = values.reduce((s, v) => s + Math.max(...v), 0)
      const scored = values.reduce((s, v) => s + v[i], 0)
      assert.equal(fingerprint[k], Math.round((100 * scored) / upper))
      assert.ok(fingerprint[k] >= 0 && fingerprint[k] <= 100)
    }
  }
})
test('选酒展签完整，48 个推荐位置、场景与一号馆链接均可定位并点亮护照', () => {
  const ids = beers.flatMap((b) => b.iconicBrands.map((t) => t.id))
  assert.equal(ids.length, 22)
  assert.deepEqual(Object.keys(brandById), ids)
  const covered = new Set()
  assert.equal(personalities.length, 16)
  assert.equal(new Set(personalities.map((p) => p.title)).size, 16)
  assert.equal(new Set(personalities.map((p) => p.motif)).size, 16)
  for (const b of ids) {
    const { beer, brand } = brandById[b]
    assert.ok(priceTiers.includes(brand.priceTier))
    assert.ok(brand.whereToBuy && brand.buyingTip.length > 16)
    assert.match(brand.servingTemp, /^\d+–\d+°C .+/)
    assert.equal(new Set(brand.foodPairings).size, 3)
    const hash = '#/flavor?beer=' + beer.id + '&brand=' + brand.id
    assert.equal(hashFor(readRoute(hash)), hash)
    const v = castVote(emptyVotes(), beer.id, brand.id)
    assert.equal(v.brands[b], 1)
    assert.equal(passport(v).total, 1)
    assert.equal(passport(v).brand.id, b)
  }
  for (const p of personalities) {
    assert.match(p.code, /^[EI][SN][TF][JP]$/)
    assert.equal(p.group, groups.find((g) => g.id === p.groupId).name)
    assert.equal(p.groupId, p.code[1] === 'N' ? p.code.slice(1, 3) : p.code[1] + p.code[3])
    assert.equal(readRoute(firstStop(p.code)).brand, p.recommendedBrands[0])
    assert.ok(p.tagline && p.drinkingPersona && p.avoidStyle && p.bestMatch.reason)
    assert.notEqual(p.bestMatch.code, p.code)
    assert.ok(profiles[p.bestMatch.code])
    assert.equal(new Set(p.recommendedBrands).size, 3)
    assert.equal(p.recommendedBrands.length, 3)
    assert.equal(p.reasons.length, 3)
    for (const b of p.recommendedBrands) {
      assert.ok(brandById[b])
      covered.add(b)
    }
  }
  assert.deepEqual(covered, new Set(ids))
  assert.equal(occasions.length, 4)
  for (const o of occasions)
    for (const set of o.sets) {
      assert.equal(new Set(set).size, 3)
      assert.ok(set.every((id) => Object.hasOwn(brandById, id)))
    }
})

test('无效参数和旧类型安全回退，分享不会泄露文件路径或具体选择', () => {
  for (const c of ['', 'CSMP', 'FSBP', 'INTT', '__proto__', 'constructor', 'INFJ!', 'null', '<script>']) {
    const r = readRoute('#/mbti?type=' + encodeURIComponent(c) + '&partner=ENFP&p=2222')
    assert.equal(hashFor(r), '#/mbti')
    assert.equal(typeResult(c), null)
  }
  for (const code of Object.keys(profiles)) {
    const url = '#/mbti?type=' + code
    assert.equal(hashFor(readRoute(url.toLowerCase() + '&p=5555')), url)
    assert.equal(typeResult(code, 'oops').sample, true)
  }
  const result = scoreQuiz(Array(12).fill(3))
  const offline = shareCopy(result, 'file:///C:/私人目录/博物馆.html#/flavor')
  assert.ok(offline.includes('#/mbti?type=' + result.code))
  assert.equal(parseShare(offline).code, result.code)
  assert.doesNotMatch(offline, /file:|私人目录|C:\//)
  const web = shareCopy(result, 'https://museum.example/beer/?private=hello#/atlas')
  assert.ok(web.endsWith('https://museum.example/beer/' + resultHash(result)))
  assert.doesNotMatch(web, /hello|private|answers/)
})
test('旧版清理仅限人格键，版本 2 结果和入馆标志独立保存，拒绝非法选择及损坏记录', () => {
  const data = new Map([
    [storageKey, JSON.stringify({ version: 1, code: 'FSBP', answers: Array(8).fill(0) })],
    ['beer-museum:cheers:ipa', '2'],
  ])
  const store = {
    getItem: (k) => data.get(k),
    setItem: (k, v) => data.set(k, v),
    removeItem: (k) => data.delete(k),
  }
  assert.equal(readProfileState({ getItem: (key) => data.get(key) }).legacy, true)
  assert.equal(readPersonality(store), null)
  assert.equal(data.has(storageKey), false)
  assert.equal(data.get('beer-museum:cheers:ipa'), '2')
  assert.equal(entered(store), false)
  const own = scoreQuiz(Array(12).fill(0))
  assert.equal(rememberPersonality(own, store), true)
  assert.equal(entered(store), true)
  assert.equal(data.get(entryKey), '1')
  assert.deepEqual(JSON.parse(data.get(storageKey)), {
    version: 2,
    answers: own.answers,
    code: own.code,
    questionIds: defaultIds,
  })
  typeResult(readRoute('#/mbti?type=ENTJ').type)
  assert.deepEqual(readPersonality(store), own)
  for (const bad of [
    '[]',
    '?',
    'null',
    JSON.stringify({ ...own, version: 2, code: 'CSMP' }),
    JSON.stringify({ answers: [], version: 2 }),
  ]) {
    data.set(storageKey, bad)
    assert.equal(readPersonality(store), null)
  }
  const disabled = {
    getItem() {
      throw Error('denied')
    },
    setItem() {
      throw Error('denied')
    },
  }
  assert.equal(readPersonality(disabled), null)
  assert.equal(rememberPersonality(own, disabled), false)
  assert.equal(entered(disabled), false)
})
test('v2 存档还原抽换后的真实题序和答案，旧 v2 使用默认题序，损坏题号绝不按默认题误读', () => {
  const entries = new Map()
  const storage = {
    getItem: (key) => entries.get(key) ?? null,
    setItem: (key, value) => entries.set(key, value),
  }
  const answers = Array.from({ length: 12 }, (_, i) => i % 4)
  const legacy = { version: 2, code: scoreQuiz(answers).code, answers }
  entries.set(storageKey, JSON.stringify(legacy))
  assert.deepEqual(readPersonality(storage), scoreQuiz(answers))
  assert.deepEqual(JSON.parse(entries.get(storageKey)), legacy)
  const deck = swapQuestion(
    drawDeck(defaultIds, () => 0.52),
    6
  ).deck
  const custom = scoreQuiz(answers, deck)
  assert.ok(rememberPersonality(custom, storage))
  assert.deepEqual(JSON.parse(entries.get(storageKey)), {
    version: 2,
    code: custom.code,
    answers,
    questionIds: idsOf(deck),
  })
  assert.deepEqual(readProfileState(storage), { result: custom, legacy: false })
  assert.equal(entered(storage), true)
  assert.doesNotMatch(shareCopy(custom, 'file:///demo.html'), /questionIds|answers|invite|hotpot/)
  const valid = entries.get(storageKey)
  for (const bad of [
    [],
    null,
    defaultIds.slice(1),
    questions,
    defaultIds.map((id, i) => (i === 0 ? 'fake' : id)),
    [...defaultIds.slice(0, 11), 'invite'],
  ]) {
    assert.equal(rememberPersonality({ ...custom, questionIds: bad }, storage), false)
    assert.equal(entries.get(storageKey), valid)
    entries.set(storageKey, JSON.stringify({ ...legacy, questionIds: bad }))
    assert.equal(readPersonality(storage), null)
    entries.set(storageKey, valid)
  }
})

async function renderWithVite(examine) {
  // 由现有 Vite JSX 管线转换组件，避免靠匹配源码判断是否有图。
  const vite = await createServer({
    configFile: false,
    plugins: [react()],
    logLevel: 'error',
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true, include: [] },
    cacheDir: 'node_modules/.vite-mbti-test',
  })
  try {
    await examine(vite)
  } finally {
    await vite.close()
  }
}

test('Vite 逐题渲染 32 题与 128 个图标选项，按 art 复用 12 枚场景瓶盖，保留 16 型徽章', async () =>
  renderWithVite(async (vite) => {
    const { Quiz } = await vite.ssrLoadModule('/src/components/BeerMbti.jsx')
    const { default: BeerMedal } = await vite.ssrLoadModule('/src/components/BeerMedal.jsx')
    const shape = (html) => [...html.matchAll(/<path [^>]*?\bd="([^"]+)"/g)].map((x) => x[1]).join('|')
    const scenes = new Set()
    for (const [i, q] of questionBank.entries()) {
      const index = i % questions.length
      const deck = [...questions]
      deck[index] = q
      assert.ok(resolveDeck(deck))
      const html = renderToStaticMarkup(createElement(Quiz, { deck, index, answers: [] }))
      assert.ok(html.includes(q.prompt) && html.includes(q.scene))
      assert.equal((html.match(/class="answer-choice"/g) || []).length, 4)
      assert.equal((html.match(/class="answer-icon"><svg/g) || []).length, 4)
      for (const o of q.options) assert.ok(html.includes(o.title) && html.includes(o.detail))
      const art = renderToStaticMarkup(createElement(BeerMedal, { scene: q.art, step: index }))
      const shown = html.slice(html.indexOf('class="medal-float"'), html.indexOf('class="quiz-right"'))
      assert.ok(shown.includes('TASTING NOTES  ·  ' + String(index + 1).padStart(2, '0')))
      assert.equal(shape(shown), shape(art), q.id)
      scenes.add(shape(shown))
    }
    assert.equal(scenes.size, 12)
    for (const type of personalities) {
      const art = renderToStaticMarkup(createElement(BeerMedal, { type }))
      assert.ok(art.includes(type.code) && art.includes(type.color) && art.includes(type.ink))
    }
  }))

test('真实渲染 22 套独立徽标，去掉文字后仍有不同几何，允许本地图覆盖而拒绝外链', async () =>
  renderWithVite(async (vite) => {
    const { BrandLogo } = await vite.ssrLoadModule('/src/components/BrandLogo.jsx')
    const { emblems } = await vite.ssrLoadModule('/src/components/BrandArt.jsx')
    const ids = Object.keys(brandById)
    assert.deepEqual(new Set(Object.keys(emblems)), new Set(ids))
    const builtIn = new Set()
    const local = 'data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%2F%3E'
    for (const id of ids) {
      const render = (map) =>
        renderToStaticMarkup(createElement(BrandLogo, { brand: brandById[id].brand, customLogoMap: map }))
      // 直接渲染图形也可在用户放入覆盖文件后验证全部内置后备图。
      const art = renderToStaticMarkup(
        createElement('svg', null, createElement(emblems[id], { uid: 'stamp' }))
      )
      const paths = Array.from(art.matchAll(/<path [^>]*?\bd="([^"]+)"/g), (m) => m[1])
      assert.ok(paths.length, id)
      builtIn.add(paths.join('|'))
      assert.match(render(null), /<svg|<img/)
      assert.match(render({ [id]: local }), /<img /)
      assert.match(render({ ['../assets/logos/' + id + '.webp']: './local.webp' }), /src="\.\/local.webp"/)
      assert.doesNotMatch(render({ [id]: 'https://remote.example/logo.png' }), /remote\.example/)
    }
    assert.equal(builtIn.size, 22)
  }))

test('分别生成双人和集邮 SVG，隐藏笔记时导出正文不含笔记、星级场景或原始答案', async () =>
  renderWithVite(async (vite) => {
    const { default: CellarPoster } = await vite.ssrLoadModule('/src/components/CellarPoster.jsx')
    const { default: BuddyPoster } = await vite.ssrLoadModule('/src/components/BuddyPoster.jsx')
    const { compareBuddies } = await import('../src/data/beerBuddy.js')
    const { cellarStats } = await import('../src/data/cellar.js')
    const saved = scoreQuiz(Array(12).fill(1))
    const records = {
      guinness: { status: 3, note: '咖啡 & <巧克力>', scene: '精酿吧', rating: 5 },
      tsingtao: { status: 1, note: '想喝备注不可分享' },
    }
    const draw = (notesOn) =>
      renderToStaticMarkup(
        createElement(CellarPoster, {
          saved,
          records,
          stats: cellarStats(records),
          unlocked: ['ticket', 'buddy'],
          notesOn,
        })
      )
    const visible = draw(true)
    const hidden = draw(false)
    assert.ok(visible.includes('咖啡 &amp; &lt;巧克力&gt;'))
    assert.doesNotMatch(visible, /想喝备注不可分享|精酿吧/)
    assert.doesNotMatch(hidden, /咖啡|巧克力|精酿吧|想喝备注不可分享/)
    for (const art of [visible, hidden]) {
      assert.ok(art.includes(profiles[saved.code].title))
      assert.deepEqual(
        [...art.matchAll(/data-brand="([^"]+)"/g)].map((m) => m[1]),
        Object.keys(brandById)
      )
      assert.ok(!art.includes(saved.answers.join(',')))
    }
    const pair = compareBuddies('INFP', 'ENTJ')
    const duo = renderToStaticMarkup(createElement(BuddyPoster, { pair }))
    assert.ok(duo.includes(pair.title) && duo.includes(pair.dish))
    assert.deepEqual(
      [...duo.matchAll(/data-brand="([^"]+)"/g)].map((m) => m[1]),
      pair.bottles.map((t) => t.brandId)
    )
    for (const art of [visible, hidden, duo]) {
      assert.match(art, /width="2160" height="2880" viewBox="0 0 1080 1440"/)
      assert.doesNotMatch(art, /(?:href|src)="https?:/)
      const ids = [...art.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])
      assert.equal(ids.length, new Set(ids).size)
      for (const [, id] of art.matchAll(/(?:url\(#|href="#)([\w:-]+)/g)) assert.ok(ids.includes(id), id)
    }
  }))
