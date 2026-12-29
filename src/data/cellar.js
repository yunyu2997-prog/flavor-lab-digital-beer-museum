import { beers, brandById } from './beerMuseumData.js'
import { priceTiers } from './brandGuide.js'
export const cellarKey = 'beer-museum:cellar'
export const milestoneKey = 'beer-museum:milestones'
export const statuses = ['未启封', '想喝种草', '喝过打卡', '本命回购']
export const scenes = ['便利店', '烧烤局', '精酿吧', '在家独酌']
export const points = [0, 1, 3, 5]
export const allIds = Object.keys(brandById)
export const countries = [...new Set(beers.map((b) => b.country))]
export const maxScore = allIds.length * points[3]
export const maxNoteLength = 88
export const backupLimit = 64 * 1024
export const continentOf = (beer) =>
  ['japan', 'china'].includes(beer.id) ? '亚洲' : beer.id === 'ipa' ? '美洲' : '欧洲'
export const achievements = [
  { id: 'ticket', title: '入馆持票人', hint: '完成 12 题啤酒 MBTI' },
  { id: 'buddy', title: '酒局撮合师', hint: '体验一次双人合拍对比' },
  { id: 'foam', title: '泡沫魔术师', hint: '在风味实验室摇出溢杯' },
  { id: 'hop', title: '闻香识酒花', hint: '在世界星图揉搓酒花' },
  { id: 'bargain', title: '便利店淘金客', hint: '种草或打卡 3 款平价品牌' },
  { id: 'abbey', title: '修道院巡礼', hint: '记录 2 款修道院品牌的品鉴' },
  { id: 'global', title: '跨洲品鉴家', hint: '亚洲、欧洲、美洲各点亮 1 枚' },
  { id: 'half', title: '半壁江山', hint: '点亮 11 枚不同品牌的瓶盖' },
]
export const interactions = achievements.slice(0, 4).map((b) => b.id)
export function localDate(date = new Date()) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-')
}
export function cellarStats(records = {}) {
  const regions = new Set(),
    continents = new Set()
  let score = 0,
    lit = 0,
    wanted = 0,
    repeat = 0,
    bargain = 0,
    abbey = 0
  for (const id of allIds) {
    const status = records[id]?.status
    if (!Number.isInteger(status) || status < 1 || status > 3) continue
    const { beer, brand } = brandById[id]
    score += points[status]
    if (brand.priceTier === priceTiers[0]) bargain++
    if (status === 1) {
      wanted++
      continue
    }
    lit++
    if (status === 3) repeat++
    if (beer.id === 'quad') abbey++
    regions.add(beer.id)
    continents.add(continentOf(beer))
  }
  return { score, lit, wanted, repeat, regions: [...regions], continents: [...continents], bargain, abbey }
}
export function earnedMilestones(records, events = []) {
  const stats = cellarStats(records)
  const eligible = new Set(events.filter((id) => interactions.includes(id)))
  if (stats.bargain >= 3) eligible.add('bargain')
  if (stats.abbey >= 2) eligible.add('abbey')
  if (stats.continents.length === 3) eligible.add('global')
  if (stats.lit >= 11) eligible.add('half')
  return achievements.filter((b) => eligible.has(b.id)).map((b) => b.id)
}
const plain = (x) =>
  x !== null && typeof x === 'object' && !Array.isArray(x) && Object.getPrototypeOf(x) === Object.prototype
const fields = (x, allowed) => plain(x) && Object.keys(x).every((k) => allowed.includes(k))
const fail = (message) => {
  throw new Error(message)
}
const validDate = (value) => {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const d = new Date(value + 'T00:00:00Z')
  return Number.isFinite(d.getTime()) && d.toISOString().slice(0, 10) === value
}
export function validateRecord(id, r) {
  if (!Object.hasOwn(brandById, id)) fail('发现馆藏之外的品牌，请选择本馆导出的备份。')
  const label = brandById[id].brand.name + '的'
  if (!fields(r, ['status', 'rating', 'note', 'scene', 'updatedAt'])) fail(label + '记录存在无法识别的字段。')
  if (!Number.isInteger(r.status) || r.status < 0 || r.status > 3) fail(label + '瓶盖状态必须在 0–3 之间。')
  if ('rating' in r && (!Number.isInteger(r.rating) || r.rating < 1 || r.rating > 5))
    fail(label + '评分需为 1–5 星。')
  if ('scene' in r && !scenes.includes(r.scene)) fail(label + '品鉴场景不在列表中。')
  if ('updatedAt' in r && !validDate(r.updatedAt)) fail(label + '日期需要是真实的 YYYY-MM-DD。')
  if (
    'note' in r &&
    (typeof r.note !== 'string' ||
      r.note.length > maxNoteLength ||
      /[\u0000-\u001f\u007f-\u009f\ud800-\udfff\ufffe\uffff]/u.test(r.note))
  )
    fail(label + '笔记只能写一行，最多 ' + maxNoteLength + ' 个字符。')
  return { ...r }
}
export function withRecord(records, id, patch, date = localDate()) {
  const r = { ...records[id], ...patch, updatedAt: date }
  if (typeof r.note === 'string') r.note = r.note.trim()
  for (const key of ['rating', 'scene', 'note']) if (r[key] === undefined || r[key] === '') delete r[key]
  // 日期只记录到天。同日多次编辑时，最后保存的品牌排在最后，JSON 往返也保留顺序。
  const next = { ...records }
  delete next[id]
  next[id] = validateRecord(id, r)
  return next
}
export function featuredNotes(records) {
  return Object.entries(records)
    .reverse()
    .filter(([, row]) => row.note?.trim() && row.status >= 2)
    .sort(([, a], [, b]) => (b.updatedAt || '').localeCompare(a.updatedAt || ''))
    .slice(0, 2)
}
function decode(raw) {
  if (typeof raw !== 'string' || raw.length > backupLimit) fail('请使用 64 KB 以内的酒柜 JSON 备份。')
  let data
  try {
    data = JSON.parse(raw.replace(/^\uFEFF/, ''))
  } catch {
    fail('文件不是有效的 JSON，请重新选择酒柜备份。')
  }
  if (!fields(data, ['version', 'records']) || !plain(data.records))
    fail('备份缺少有效的酒柜记录，或包含额外字段。')
  if (data.version !== 1) fail('此备份版本暂不支持，请选择版本 1 的酒柜备份。')
  if (Object.keys(data.records).length > allIds.length) fail('备份中的品牌数量超过本馆馆藏。')
  return data.records
}
// 文件导入必须整份通过才能应用。本机读盘则隔离损坏条目，尽量保住其余笔记。
export function parseBackup(raw) {
  return Object.fromEntries(Object.entries(decode(raw)).map(([id, r]) => [id, validateRecord(id, r)]))
}
export function exportCellar(records) {
  const json = JSON.stringify({ version: 1, records }, null, 2)
  parseBackup(json)
  return json
}
export function readCellar(storage) {
  try {
    const raw = (storage ?? window.localStorage).getItem(cellarKey)
    if (raw === null) return { records: {}, damaged: false }
    const records = {}
    let damaged = false
    try {
      for (const [id, record] of Object.entries(decode(raw))) {
        try {
          records[id] = validateRecord(id, record)
        } catch {
          damaged = true
        }
      }
    } catch {
      damaged = true
    }
    return { records, damaged }
  } catch {
    return { records: {}, temporary: true }
  }
}
export function readMilestones(storage) {
  try {
    const row = JSON.parse((storage ?? window.localStorage).getItem(milestoneKey))
    return row?.version === 1 && Array.isArray(row.unlocked)
      ? achievements.filter((a) => row.unlocked.includes(a.id)).map((a) => a.id)
      : []
  } catch {
    return []
  }
}
export function writeLocal(key, text, storage) {
  try {
    ;(storage ?? window.localStorage).setItem(key, text)
    return true
  } catch {
    return false
  }
}
