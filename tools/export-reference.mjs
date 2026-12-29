import { mkdir, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import {
  axes,
  groups,
  levels,
  roles,
  tasteLabels,
  tasteKeys,
  flavorVectors,
  questionBank,
  questions,
  personalities,
  occasions,
  scoreQuiz,
  rememberPersonality,
  readPersonality,
} from '../src/data/beerMbti.js'
import { compareBuddies } from '../src/data/beerBuddy.js'
import { beers, brandById, cherryLambic } from '../src/data/beerMuseumData.js'
import {
  dimensions,
  emptyVotes,
  rankings,
  passport,
  castVote,
  loadVotes,
  styleKey,
  brandKey,
} from '../src/data/votes.js'
import {
  allIds,
  scenes,
  points,
  statuses,
  achievements,
  cellarKey,
  milestoneKey,
  withRecord,
  parseBackup,
  exportCellar,
  earnedMilestones,
  cellarStats,
  readMilestones,
} from '../src/data/cellar.js'
import {
  brewAchievements,
  brewStyles,
  brewRegions,
  brewRanges,
  finishNames,
  emptyBrewLog,
  logBrew,
  saveBrewLog,
  readBrewLog,
} from '../src/data/brewGame.js'
import { startingBrew, additions } from '../src/data/brewing.js'
const dest = new URL('../docs/data/', import.meta.url)
await mkdir(dest, { recursive: true })
const output = (name, data) =>
  writeFile(new URL(name + '.json', dest), JSON.stringify(data, null, 2) + '\n', 'utf8')
const short = (q) => q.map((v) => v.id)
assert.equal(beers.length, 8)
assert.equal(Object.keys(brandById).length, 22)
assert.equal(questionBank.length, 32)
assert.equal(questions.length, 12)
assert.equal(personalities.length, 16)
const sample = {}
const storage = {
  setItem: (k, v) => {
    sample[k] = String(v)
  },
  getItem: (k) => sample[k] ?? null,
}
const quiz = scoreQuiz(questions.map((_, i) => i % 4))
assert(rememberPersonality(quiz, storage))
assert.deepEqual(readPersonality(storage), quiz)
await output('quiz', {
  axes,
  levels,
  groups,
  roles,
  tasteLabels,
  tasteKeys,
  defaultDeck: short(questions),
  questionBank,
  personalities,
  flavorVectors,
  occasions,
})
const pairs = personalities.flatMap(({ code: a }) =>
  personalities.map(({ code: b }) => {
    const { score, common, bonus, archetype, title, bottles, dish } = compareBuddies(a, b)
    const picks = bottles.map((v) => v.brandId)
    assert.equal(new Set(picks).size, 3)
    assert(picks.every((k) => Object.hasOwn(brandById, k)))
    assert.equal(score, compareBuddies(b, a).score)
    return { a, b, score, common, bonus, archetype, title, picks, dish }
  })
)
assert.equal(pairs.length, 256)
await output('pairs', pairs)
const baseline = {
  note: '策展示例基准，仅供项目内比较。全部基准均未叠加个人干杯。',
  dimensions,
  regions: beers.map((beer) => ({
    id: beer.id,
    name: beer.name,
    origin: beer.origin,
    brandIds: short(beer.iconicBrands),
    benchmark: dimensions.map(
      (_, i) => rankings(emptyVotes(), i, 'region').find((r) => r.id === beer.id).base
    ),
  })),
  brands: beers.flatMap((beer) =>
    beer.iconicBrands.map(({ id, name, englishName, flagship, benchmark }) => ({
      id,
      beerId: beer.id,
      name,
      englishName,
      flagship,
      benchmark,
    }))
  ),
}
await output('benchmarks', baseline)
await output('catalog', { beers, cherryLambic })
await output('collection', {
  cellar: { allIds, scenes, points, statuses, achievements },
  brewing: {
    startingBrew,
    brewRanges,
    additions: additions.map((row) => row.title),
    finishNames,
    brewRegions,
    brewStyles,
    brewAchievements,
  },
})
const records = withRecord(
  withRecord(
    {},
    'urquell',
    { status: 2, rating: 4, scene: '烧烤局', note: '示例笔记，麦香清爽。' },
    '2026-01-15'
  ),
  'asahi',
  { status: 1 },
  '2026-01-16'
)
storage.setItem(cellarKey, exportCellar(records))
assert.deepEqual(parseBackup(sample[cellarKey]), records)
const unlocked = earnedMilestones(records, ['ticket'])
storage.setItem(milestoneKey, JSON.stringify({ version: 1, unlocked }))
assert.deepEqual(readMilestones(storage), unlocked)
const log = logBrew(emptyBrewLog(), startingBrew, () => 0.6).log
assert(saveBrewLog(log, storage))
const restored = readBrewLog(storage)
assert.deepEqual(restored.log ?? restored, log)
const votes = castVote(emptyVotes(), 'pilsner', 'urquell')
storage.setItem(styleKey('pilsner'), votes.styles.pilsner)
storage.setItem(brandKey('urquell'), votes.brands.urquell)
storage.setItem('beer-museum:muted', '0')
const loaded = loadVotes(storage)
assert.equal(passport(loaded).total, 1)
const demo = {
  note: '合成示例。键值已解析便于阅读，不含真实浏览器记录。请勿用整份文件导入酒柜。',
  decodedLocalStorage: Object.fromEntries(
    Object.entries(sample).map(([k, v]) => [k, v.startsWith('{') ? JSON.parse(v) : v])
  ),
  derived: { quiz, cellar: cellarStats(records), passport: passport(loaded).summary },
}
await output('example', demo)
console.log('已导出题库、双人组合、馆藏、基准、成就与合成示例到 docs/data。')
