import { beers, byId } from './beerMuseumData.js'

export const dimensions = ['总喜爱度', '新手友好度', '精酿老饕最爱', '聚会畅饮']
export const votePrefix = 'beer-museum:'
export const styleKey = (id) => votePrefix + 'cheers:' + id
export const brandKey = (id) => votePrefix + 'brand:' + id
export const brands = beers.flatMap((beer) => beer.iconicBrands.map((brand) => ({ beer, brand })))
export const emptyVotes = () => ({ styles: {}, brands: {}, temporary: false })

export function safeCount(v) {
  const n = Number(v)
  return Number.isSafeInteger(n) && n > 0 && n < Number.MAX_SAFE_INTEGER - 10000 ? n : 0
}
export function loadVotes(storage) {
  const votes = emptyVotes()
  for (const beer of beers) {
    votes.styles[beer.id] = safeCount(storage.getItem(styleKey(beer.id)))
    for (const brand of beer.iconicBrands) {
      votes.brands[brand.id] = safeCount(storage.getItem(brandKey(brand.id)))
    }
  }
  return votes
}

// 一次品牌投票也计入所属展杯一次。往年仅有展杯记录，永远不将它们分摊给某家酒厂。
export function castVote(votes, id, brandId) {
  if (!Object.hasOwn(byId, id)) return votes
  const match = byId[id].iconicBrands.find((b) => b.id === brandId)
  if (brandId && !match) return votes
  return {
    ...votes,
    styles: { ...votes.styles, [id]: safeCount(votes.styles[id]) + 1 },
    brands: match ? { ...votes.brands, [brandId]: safeCount(votes.brands[brandId]) + 1 } : votes.brands,
  }
}

// 基准为馆内策展示例。产区取各品牌均值，避免收录品牌较多的地区天然占优。
export function rankings(votes, dimension = 0, scope = 'brand') {
  const column = dimensions[dimension] ? dimension : 0
  const rows =
    scope === 'brand'
      ? brands.map(({ beer, brand }) => ({
          id: brand.id,
          name: brand.name,
          beer,
          brand,
          base: brand.benchmark[column],
          own: votes.brands[brand.id] || 0,
        }))
      : beers.map((beer) => ({
          id: beer.id,
          name: beer.origin,
          beer,
          brand: null,
          base: Math.round(
            beer.iconicBrands.reduce((s, b) => s + b.benchmark[column], 0) / beer.iconicBrands.length
          ),
          own: votes.styles[beer.id] || 0,
        }))
  return rows.map((r) => ({ ...r, score: r.base + r.own })).sort((a, b) => b.score - a.score || b.own - a.own)
}

export function passport(votes) {
  const processes = new Map()
  const touched = []
  let total = 0,
    featured = null
  const add = (key, points) => {
    if (points > 0) processes.set(key, (processes.get(key) || 0) + points)
  }
  for (const beer of beers) {
    const n = safeCount(votes.styles[beer.id])
    if (!n) continue
    total += n
    touched.push({ beer, count: n })
    let remaining = n
    for (const brand of beer.iconicBrands) {
      const chosen = Math.min(remaining, safeCount(votes.brands[brand.id]))
      if (chosen && (!featured || featured.count < chosen)) featured = { brand, beer, count: chosen }
      add(brand.fermentationType || beer.fermentationType, chosen)
      remaining -= chosen
    }
    add(beer.fermentationType, remaining)
  }
  if (!total) return null
  touched.sort((a, b) => b.count - a.count)
  const preferred = touched[0].beer
  const process = [...processes].sort((a, b) => b[1] - a[1])[0][0]
  const brand = featured?.brand || preferred.iconicBrands[0]
  const summary = [
    '我的数字啤酒博物馆观展护照',
    '到访 ' + touched.length + ' 个风味产区 · 干杯 ' + total + ' 次',
    '本命发酵工艺 · ' + process,
    '偏爱产区 · ' + preferred.origin,
    '代表展杯 · ' + preferred.name,
    '推荐打卡 · ' + brand.name + '（' + brand.englishName + '）',
    '代表作 · ' + brand.flagship,
  ].join('\n')
  return { total, touched, preferred, process, brand, summary }
}
