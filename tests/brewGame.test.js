import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'
import react from '@vitejs/plugin-react'
import { byId } from '../src/data/beerMuseumData.js'
import { startingBrew } from '../src/data/brewing.js'
import { readRoute } from '../src/data/routes.js'
import {
  brewRegions,
  brewStyles,
  brewAchievements,
  brewLogKey,
  brewBeer,
  previewBrew,
  flavorPools,
  colorAtSRM,
  emptyBrewLog,
  logBrew,
  restoreBatch,
  renameBrew,
  readBrewLog,
  saveBrewLog,
  recipeSummary,
  nameLimit,
  regionById,
  styleById,
} from '../src/data/brewGame.js'

const recipe = (region, roast, mash, addition, temp, finish) => ({
  region,
  roast,
  mash,
  addition,
  temp,
  finish,
})
const recipes = {
  'bohemian-pilsner': recipe('pilsen', 96, 64, 0, 10, 0),
  'dry-lager': recipe('pilsen', 85, 62, 1, 10, 0),
  'oriental-craft': recipe('china', 103, 66, 1, 18, 1),
  hefeweizen: recipe('bavaria', 100, 66, 1, 20, 1),
  'hazy-ipa': recipe('pnw', 108, 67, 2, 19, 1),
  'west-coast-ipa': recipe('pnw', 125, 64, 0, 19, 0),
  'irish-stout': recipe('dublin', 203, 63, 0, 18, 0),
  'abbey-quad': recipe('brussels', 169, 68, 1, 21, 2),
  'wild-lambic': recipe('brussels', 99, 65, 1, 18, 2),
  'baltic-porter': recipe('bavaria', 203, 68, 1, 9, 0),
  'farmhouse-saison': recipe('pnw', 102, 62, 1, 24, 2),
  'charcoal-disaster': recipe('dublin', 215, 64, 0, 24, 0),
}
const keys = Object.keys(recipes)
const alwaysRare = () => 0
const ordinary = () => 0.6
function seeded(seed) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return seed / 4294967296
  }
}
function memoryStore() {
  const rows = new Map()
  return { getItem: (key) => rows.get(key) ?? null, setItem: (key, value) => rows.set(key, value) }
}

test('工坊的 6 个风土、12 个酒种、6 枚成就与馆藏入口完整，设备初值兼容', () => {
  assert.deepEqual(startingBrew, recipe('pilsen', 112, 65, 0, 19, 0))
  assert.deepEqual(
    brewRegions.map((r) => r.id),
    ['pilsen', 'bavaria', 'brussels', 'dublin', 'pnw', 'china']
  )
  assert.equal(new Set(brewRegions.map((r) => r.encounter)).size, 6)
  for (const r of brewRegions) {
    assert.equal(regionById[r.id], r)
    assert.ok(r.name && r.city && r.waterTag && r.terroirHint && r.encounter)
    assert.ok(new Set(r.bonusFlavorPool).size >= 2)
  }
  assert.equal(brewStyles.length, 12)
  assert.deepEqual(new Set(brewStyles.map((s) => s.id)), new Set(keys))
  assert.deepEqual(
    ['classic', 'secret', 'flop'].map((k) => brewStyles.filter((s) => s.category === k).length),
    [8, 3, 1]
  )
  const links = new Set()
  for (const s of brewStyles) {
    assert.equal(styleById[s.id], s)
    assert.match(s.color, /^#[0-9a-f]{6}$/i)
    assert.ok(s.name && s.en && s.hint && s.haze >= 0 && s.haze <= 1 && s.glass)
    assert.ok(new Set(s.flavorPool).size >= 3 && s.tastingTemplates.length >= 2)
    if (s.museumBeerId !== null) {
      assert.ok(Object.hasOwn(byId, s.museumBeerId))
      assert.equal(readRoute('#/flavor?beer=' + s.museumBeerId).page, 1)
      links.add(s.museumBeerId)
    }
  }
  assert.equal(links.size, 8)
  assert.deepEqual(
    brewAchievements.map((a) => a.id),
    ['first-brew', 'terroir-nomad', 'secret-brewer', 'rare-batch', 'happy-accident', 'master-brewer']
  )
  assert.ok(brewAchievements.every((a) => a.condition && a.title))
})

test('12 条合法配方逐一稳定命中，实时倾向和封罐一致，随机性只改变香气、批次与酒评', () => {
  for (const [id, r] of Object.entries(recipes)) {
    const preview = previewBrew(r)
    assert.equal(preview.style.id, id)
    const pool = flavorPools(preview)
    const allowed = new Set([...preview.style.flavorPool, ...pool.process, ...pool.regional])
    const mains = new Set(),
      tastes = new Set()
    for (let i = 0; i < 80; i++) {
      const batch = brewBeer(r, seeded(1703 * i + 11), i + 1)
      assert.equal(batch.styleId, id)
      assert.equal(batch.style, preview.style)
      assert.deepEqual(batch.recipe, r)
      for (const key of ['abv', 'ibu', 'srm', 'haze', 'color', 'clarityLabel', 'bodyLabel'])
        assert.equal(batch[key], preview[key])
      assert.equal(batch.color, colorAtSRM(batch.srm))
      assert.ok(
        batch.abv >= 3 &&
          batch.abv <= 12 &&
          batch.ibu >= 0 &&
          batch.ibu < 100 &&
          batch.srm > 0 &&
          batch.srm <= 52
      )
      assert.match(batch.color, /^#[0-9a-f]{6}$/i)
      assert.ok(batch.haze > 0 && batch.haze <= 1)
      assert.deepEqual(batch.flavors, [batch.mainFlavor, ...batch.secondaryFlavors])
      assert.equal(batch.secondaryFlavors.length, 2)
      assert.equal(new Set(batch.flavors).size, 3)
      for (const family of [/咖啡/, /芒果/, /白桃/, /干草/, /桂花|金桂/, /青苹果/]) {
        assert.ok(batch.flavors.filter((f) => family.test(f)).length < 2, batch.flavors.join('/'))
      }
      assert.ok(batch.flavors.every((f) => allowed.has(f) && batch.tastingNote.includes(f)))
      assert.ok(pool.main.includes(batch.mainFlavor))
      if (batch.isRare) assert.ok(batch.flavors.some((f) => pool.regional.includes(f)))
      if (id === 'oriental-craft') assert.match(batch.flavors.join('/'), /桂|花椒/)
      assert.equal(batch.rareEvent, batch.isRare ? batch.region.encounter : '')
      assert.ok(
        batch.name.includes(batch.mainFlavor) && batch.name.endsWith('#' + String(i + 1).padStart(3, '0'))
      )
      assert.doesNotMatch(batch.tastingNote, /undefined|[{}]/)
      mains.add(batch.mainFlavor)
      tastes.add(batch.flavors.join('/'))
    }
    assert.ok(mains.size >= 3 && tastes.size >= 5, id)
  }
})

test('风味筛选排除不相容的跨工艺香气，暖酵、干投、深焙和东方风土各有可重现的惊喜', () => {
  function collect(id) {
    const union = new Set()
    for (let i = 0; i < 128; i++) {
      const b = brewBeer(recipes[id], seeded(i * 521))
      for (const f of b.flavors) union.add(f)
    }
    return [...union].join('/')
  }
  for (const id of ['dry-lager', 'bohemian-pilsner'])
    assert.doesNotMatch(collect(id), /香蕉|草莓|丁香|黑巧|咖啡|焦苦|芒果|百香果|酸樱桃/)
  for (const id of ['irish-stout', 'baltic-porter', 'charcoal-disaster'])
    assert.doesNotMatch(collect(id), /芒果|香蕉|百香果|白桃|黄桃|蜜桃|丁香|酸杏|青梅|西柚/)
  const wheat = collect('hefeweizen'),
    hazy = collect('hazy-ipa'),
    stout = collect('irish-stout')
  for (const f of ['熟香蕉', '草莓果酱', '熟白桃', '丁香']) assert.ok(wheat.includes(f), f)
  for (const f of ['鲜切芒果', '红心西柚', '百香果', '湿润松针']) assert.ok(hazy.includes(f), f)
  for (const f of ['浓缩咖啡', '70%黑巧', '烤榛子', '太妃糖']) assert.ok(stout.includes(f), f)
  const china = collect('oriental-craft')
  assert.match(china, /桂花/)
  assert.match(china, /青花椒/)
  assert.doesNotMatch(collect('wild-lambic'), /黑巧|咖啡|浓缩|炭烤|焦苦/)
})

test('天选为独立的首次抽样，恰在 0.15 进入普通批次，千个分位中只有 150 个天选', () => {
  const base = recipes.hefeweizen
  for (const [roll, expected] of [
    [0, true],
    [0.15 - Number.EPSILON, true],
    [0.15, false],
    [0.15 + Number.EPSILON, false],
    [0.9999999, false],
  ]) {
    let first = true
    const b = brewBeer(base, () => {
      if (first) {
        first = false
        return roll
      }
      return expected ? 0.99 : 0
    })
    assert.equal(b.isRare, expected)
    assert.equal(!!b.rareEvent, expected)
  }
  assert.equal(
    Array.from({ length: 1000 }, (_, i) => brewBeer(base, () => i / 1000)).filter((b) => b.isRare).length,
    150
  )
})

test('酿造分界、参数趋势与错误配方处理', () => {
  const id = (r) => previewBrew(r)?.styleId
  const failure = recipes['charcoal-disaster']
  for (const patch of [{ roast: 214 }, { temp: 22 }, { addition: 1 }, { addition: 2 }])
    assert.notEqual(id({ ...failure, ...patch }), 'charcoal-disaster')
  assert.equal(id({ ...failure, roast: 225, temp: 23 }), 'charcoal-disaster')
  assert.equal(id({ ...failure, temp: 10 }), 'baltic-porter')
  assert.equal(id({ ...failure, temp: 19 }), 'irish-stout')
  for (const patch of [{ mash: 65 }, { temp: 21 }, { finish: 0 }])
    assert.notEqual(id({ ...recipes['farmhouse-saison'], ...patch }), 'farmhouse-saison')
  assert.notEqual(id({ ...recipes['wild-lambic'], region: 'bavaria' }), 'wild-lambic')
  const ipa = recipes['west-coast-ipa']
  const dry = previewBrew({ ...ipa, mash: 62 }),
    rich = previewBrew({ ...ipa, mash: 68 })
  assert.ok(dry.abv > rich.abv && dry.bodyLabel === '轻盈' && rich.bodyLabel === '醇厚')
  const ibu = [0, 1, 2].map((addition) => previewBrew({ ...ipa, addition }).ibu)
  assert.ok(ibu[0] > ibu[1] && ibu[1] > ibu[2])
  assert.ok(previewBrew({ ...ipa, roast: 85 }).srm < previewBrew({ ...ipa, roast: 128 }).srm)
  assert.ok(previewBrew(recipes['hazy-ipa']).haze > previewBrew(ipa).haze)
  const { region, ...old } = startingBrew
  assert.equal(previewBrew(old).region.id, 'pilsen')
  for (const r of [
    null,
    [],
    {},
    ...['constructor', '__proto__', 'unknown'].map((region) => ({ ...ipa, region })),
    { ...ipa, roast: 226 },
    { ...ipa, roast: 79 },
    { ...ipa, mash: 69 },
    { ...ipa, mash: 63.5 },
    { ...ipa, temp: NaN },
    { ...ipa, temp: 25 },
    { ...ipa, finish: 3 },
    { ...ipa, addition: -1 },
    { ...ipa, addition: '2' },
  ]) {
    assert.equal(previewBrew(r), null)
    assert.equal(brewBeer(r), null)
    assert.equal(logBrew(emptyBrewLog(), r), null)
  }
})

test('首锅、三次异地成功、隐藏、天选、翻车与第八个新酒种分别解锁。重酿不重复发奖', () => {
  let log = emptyBrewLog()
  function seal(id, awards, rng = ordinary) {
    const r = logBrew(log, recipes[id], rng)
    assert.deepEqual(r.awards, awards)
    assert.equal(r.isNew, !log.unlocked.includes(id))
    log = r.log
  }
  seal('bohemian-pilsner', ['first-brew'])
  seal('bohemian-pilsner', [])
  seal('dry-lager', [])
  seal('charcoal-disaster', ['happy-accident'])
  seal('hefeweizen', [])
  assert.equal(log.regions.length, 3)
  assert.equal(log.successfulRegions.length, 2)
  seal('baltic-porter', ['secret-brewer'])
  seal('oriental-craft', ['terroir-nomad'])
  seal('oriental-craft', ['rare-batch'], alwaysRare)
  seal('irish-stout', [])
  assert.equal(log.unlocked.length, 7)
  seal('hazy-ipa', ['master-brewer'])
  seal('hazy-ipa', [], alwaysRare)
  assert.deepEqual(new Set(log.achievements), new Set(brewAchievements.map((a) => a.id)))
  assert.equal(log.unlocked.length, 8)
  const jackpot = logBrew(emptyBrewLog(), recipes['charcoal-disaster'], alwaysRare)
  assert.deepEqual(jackpot.awards, ['first-brew', 'rare-batch', 'happy-accident'])
})

test('最近 12 批、最佳批次、改名、重放与本地存取均独立，不覆盖其他馆的记录', () => {
  const store = memoryStore()
  assert.equal(brewLogKey, 'beer-museum:brewlog')
  store.setItem('beer-museum:mbti', 'keep')
  assert.deepEqual(readBrewLog(store), emptyBrewLog())
  let log = emptyBrewLog()
  for (const [i, id] of keys.entries()) {
    const next = logBrew(log, recipes[id], i === 0 ? alwaysRare : ordinary)
    assert.deepEqual(restoreBatch(next.log.recent[0]), next.beer)
    assert.ok(saveBrewLog(next.log, store))
    log = readBrewLog(store)
    assert.deepEqual(log, next.log)
    assert.equal(log.batchCount, i + 1)
  }
  const label = '街角 · 麦香与海风'
  const previous = log
  log = renameBrew(log, 1, '  ' + label + '   ')
  assert.equal(previous.best[keys[0]].customName, '')
  assert.equal(restoreBatch(log.best[keys[0]]).name, label)
  assert.equal(log.recent.at(-1).customName, label)
  assert.equal(renameBrew(log, 999, '不应改名'), log)
  for (let i = 0; i < 17; i++) log = logBrew(log, recipes[keys[0]], ordinary).log
  assert.equal(log.batchCount, 29)
  assert.equal(log.recent.length, 12)
  assert.deepEqual(
    log.recent.map((b) => b.batchNumber),
    Array.from({ length: 12 }, (_, i) => 29 - i)
  )
  assert.equal(log.counts[keys[0]], 18)
  assert.equal(log.best[keys[0]].batchNumber, 1)
  assert.equal(log.best[keys[0]].customName, label)
  assert.ok(log.achievements.includes('rare-batch'))
  assert.deepEqual(restoreBatch(log.best[keys[0]]).recipe, recipes[keys[0]])
  log = renameBrew(log, 1, '  海岸\n\t珍藏版  ')
  assert.equal(log.best[keys[0]].customName, '海岸珍藏版')
  log = renameBrew(log, 29, '麦'.repeat(30))
  assert.equal(log.recent[0].customName.length, nameLimit)
  log = renameBrew(log, 29, '  ')
  assert.equal(restoreBatch(log.recent[0]).customName, '')
  assert.ok(saveBrewLog(log, store))
  assert.deepEqual(readBrewLog(store), log)
  assert.equal(store.getItem('beer-museum:mbti'), 'keep')
  const reroll = logBrew(log, log.best[keys[0]].recipe, alwaysRare)
  assert.equal(reroll.log.best[keys[0]].batchNumber, 30)
  assert.equal(reroll.log.unlocked.length, 12)
  assert.deepEqual(reroll.awards, [])
})

test('错误版本、异常结构、越界配方和伪造风味均安全兜底，写入失败不影响内存酒单', () => {
  const store = memoryStore()
  const good = logBrew(emptyBrewLog(), recipes['bohemian-pilsner'], ordinary).log
  const record = good.recent[0]
  const corrupt = [
    { version: 5 },
    { batchCount: -1 },
    { batchCount: 0 },
    { recent: {} },
    { recent: [] },
    { regions: ['???'] },
    { unlocked: ['__proto__'] },
    { successfulRegions: ['pnw'] },
    { best: null },
    { best: {} },
    { counts: { [keys[0]]: 5 } },
  ]
  for (const patch of [
    { flavors: ['芒果泥', '熟香蕉', '炭烤味'] },
    { styleId: 'fake' },
    { templateIndex: -1 },
    { batchNumber: 8 },
    { recipe: {} },
    { customName: {} },
    { isRare: 'true' },
  ])
    corrupt.push({ recent: [{ ...record, ...patch }] })
  for (const raw of [
    '',
    '{',
    'null',
    'false',
    '[]',
    '{"version":1}',
    ...corrupt.map((p) => JSON.stringify({ ...good, ...p })),
  ]) {
    store.setItem(brewLogKey, raw)
    assert.deepEqual(readBrewLog(store), emptyBrewLog())
    assert.equal(store.getItem(brewLogKey), raw)
  }
  store.setItem(brewLogKey, JSON.stringify({ ...good, achievements: ['fake', 'master-brewer'] }))
  assert.deepEqual(readBrewLog(store), good)
  const disabled = {
    getItem() {
      throw Error('denied')
    },
    setItem() {
      throw Error('quota')
    },
  }
  assert.deepEqual(readBrewLog(disabled), emptyBrewLog())
  assert.equal(saveBrewLog(good, disabled), false)
  assert.equal(saveBrewLog({ ...good, version: 2 }, store), false)
  assert.deepEqual(readBrewLog(store), good)
})

test('Vite 真实渲染全部 12 张酒标。配方、酒色、名称与天选星标随批次变化，ID 唯一且无外部资源', async () => {
  const vite = await createServer({
    configFile: false,
    plugins: [react()],
    logLevel: 'error',
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true, include: [] },
    cacheDir: 'node_modules/.vite-brew-test',
  })
  try {
    const { default: Poster } = await vite.ssrLoadModule('/src/components/BrewPoster.jsx')
    const labels = new Set()
    for (const [i, id] of keys.entries()) {
      const batch = logBrew(emptyBrewLog(), recipes[id], i % 2 ? ordinary : alwaysRare)
      const renamed = renameBrew(batch.log, 1, '夜风 & <麦芽>')
      const beer = restoreBatch(renamed.recent[0])
      const svg = renderToStaticMarkup(createElement(Poster, { beer }))
      assert.match(svg, /width="2160" height="2880" viewBox="0 0 1080 1440"/)
      assert.match(svg, /夜风 &amp; &lt;麦芽&gt;/)
      assert.ok(svg.includes(beer.style.name) && svg.includes(beer.color))
      assert.ok(svg.includes(recipeSummary(beer.recipe)) && beer.flavors.every((f) => svg.includes(f)))
      assert.equal(svg.includes('风土天选'), beer.isRare)
      assert.doesNotMatch(svg, /NaN|undefined|<image\b|<script\b|(?:href|src)="(?:https?:|\/\/)/)
      const refs = [...svg.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1])
      assert.equal(refs.length, new Set(refs).size)
      for (const [, ref] of svg.matchAll(/url\(#([^)]+)\)/g)) assert.ok(refs.includes(ref))
      labels.add(svg)
    }
    assert.equal(labels.size, 12)
  } finally {
    await vite.close()
  }
})
