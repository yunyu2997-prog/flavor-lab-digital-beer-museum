import { isDeepStrictEqual } from 'node:util'
import { beers, byId, brandById } from '../src/data/beerMuseumData.js'
import { scoreQuiz } from '../src/data/beerMbti.js'
import { achievements, parseBackup, earnedMilestones } from '../src/data/cellar.js'
import { saveBrewLog } from '../src/data/brewGame.js'

export class ApiError extends Error {
  constructor(status, code, message) {
    super(message)
    this.status = status
    this.code = code
  }
}
export function check(ok, message = '提交的数据格式不正确。') {
  if (!ok) throw new ApiError(400, 'invalid', message)
}
export function shape(obj, keys) {
  check(
    obj !== null &&
      typeof obj === 'object' &&
      !Array.isArray(obj) &&
      Object.getPrototypeOf(obj) === Object.prototype
  )
  if (keys) check(Object.keys(obj).length === keys.length && keys.every((k) => Object.hasOwn(obj, k)))
  return obj
}
export const revisionOf = (n) => {
  check(Number.isSafeInteger(n) && n > 0)
  return n
}
export function score(body) {
  shape(body, ['questionIds', 'answers'])
  check(Array.isArray(body.questionIds) && body.questionIds.every((id) => typeof id === 'string'))
  const result = scoreQuiz(body.answers, body.questionIds)
  check(result, '需要同一轮的 12 个不同题号和答案，每个维度三题。')
  return result
}
function validateCounts(counts, known) {
  shape(counts)
  const positive = {}
  for (const [id, n] of Object.entries(counts)) {
    check(
      Object.hasOwn(known, id) && Number.isSafeInteger(n) && n >= 0 && n < Number.MAX_SAFE_INTEGER - 10000,
      '个人投票记录不正确。'
    )
    if (n) positive[id] = n
  }
  return positive
}
export function validateArchive(data) {
  shape(data, ['version', 'entered', 'mbti', 'cellar', 'milestones', 'brewlog', 'votes'])
  check(data.version === 1 && typeof data.entered === 'boolean', '存档版本不兼容。')
  const { mbti, cellar, milestones, brewlog, votes } = data
  let result = null
  if (mbti !== null) {
    shape(mbti, ['version', 'code', 'questionIds', 'answers'])
    const { questionIds, answers } = mbti
    result = score({ questionIds, answers })
    check(mbti.version === 2 && mbti.code === result.code, '人格代码与答题结果不一致。')
  }
  let records
  try {
    records = parseBackup(JSON.stringify(cellar))
  } catch {
    check(false, '瓶盖、星级、场景或笔记格式不正确。')
  }
  shape(milestones, ['version', 'unlocked'])
  const awards = milestones.unlocked
  check(
    milestones.version === 1 &&
      Array.isArray(awards) &&
      awards.length <= achievements.length &&
      new Set(awards).size === awards.length &&
      awards.every((id) => achievements.some((a) => a.id === id)),
    '探索成就格式不正确。'
  )
  // 已获徽章长期保留，再由服务端补齐当前可确认的条件。
  const earned = earnedMilestones(records, result ? ['ticket'] : [])
  const unlocked = [...new Set([...awards, ...earned])]
  let log
  const valid = saveBrewLog(brewlog, {
    setItem: (_, text) => {
      log = JSON.parse(text)
    },
  })
  check(valid && isDeepStrictEqual(log, brewlog), '酿造日志未通过配方、批次及成就校验。')
  shape(votes, ['styles', 'brands'])
  const styles = validateCounts(votes.styles, byId)
  const brands = validateCounts(votes.brands, brandById)
  for (const b of beers) {
    const n = b.iconicBrands.reduce((total, v) => total + (brands[v.id] || 0), 0)
    check(n <= (styles[b.id] || 0), '品牌干杯次数与展杯记录不一致。')
  }
  return { entered: data.entered || !!result, result, records, unlocked, log, styles, brands }
}
export function validateVote(body) {
  shape(body, ['eventId', 'beerId', 'brandId'])
  const { eventId, beerId, brandId } = body
  check(typeof eventId === 'string' && /^[a-zA-Z0-9_-]{20,64}$/.test(eventId))
  check(typeof beerId === 'string' && Object.hasOwn(byId, beerId), '展杯不存在。')
  check(
    brandId === null ||
      (typeof brandId === 'string' &&
        Object.hasOwn(brandById, brandId) &&
        brandById[brandId].beer.id === beerId),
    '品牌和展杯不匹配。'
  )
  return body
}
