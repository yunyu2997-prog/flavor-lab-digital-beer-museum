import { beers } from './beers.js'
import { loadVotes } from './votes.js'

export const preferences = [
  { id: 'any', name: '不限风味' },
  { id: 'bread', name: '清爽麦香' },
  { id: 'tropical', name: '热带果香' },
  { id: 'toast', name: '深度烘焙' },
  { id: 'ester', name: '酵母辛香' },
  { id: 'berry', name: '清新果酸' },
]

// 馆内八杯的策展描述。酒体刻度和匹配权重是主观品鉴参考。
export const matches = {
  pilsner: {
    body: 24,
    short: '皮尔森',
    taste: [1, 0.16, 0.13, 0.19, 0.04],
    vessel: 'keg',
    hop: 'saaz',
    tasting: '先闻白花和草叶，再尝面包芯的麦香。酒体轻，咽下后舌根还留着清爽的苦。',
  },
  ipa: {
    body: 65,
    short: '浑浊 IPA',
    taste: [0.12, 1, 0.07, 0.25, 0.18],
    vessel: 'can',
    hop: 'citra',
    tasting: '像剥开一颗葡萄柚，果皮香先冲出来。柔软饱满的酒体会让同样的苦度显得温和。',
  },
  stout: {
    body: 43,
    short: '干世涛',
    taste: [0.073, 0.04, 1, 0.12, 0.03],
    vessel: 'keg',
    hop: 'ekg',
    tasting: '先让氮气泡沫沉静下来。入口绵密，烤大麦的苦香像黑咖啡，收口却比酒色看起来轻。',
  },
  quad: {
    body: 92,
    short: '修道院四料',
    taste: [0.14, 0.46, 0.71, 0.86, 0.31],
    vessel: 'glass',
    hop: 'fuggles',
    tasting: '熟李子和葡萄干的香气先出现，再慢慢转向焦糖和辛香。轻轻转杯，留意厚实的酒体。',
    compare: '对照英式亲缘品种',
  },
  weiss: {
    body: 46,
    short: '德式小麦',
    taste: [0.73, 0.44, 0.07, 1, 0.09],
    vessel: 'glass',
    hop: 'hallertau',
    tasting: '小麦带来柔和的面包香。香蕉和丁香来自发酵，仔细闻一闻它们与酒花香气的区别。',
  },
  japan: {
    body: 13,
    short: '日式干爽',
    taste: [0.93, 0.08, 0.025, 0.1, 0.06],
    vessel: 'can',
    hop: 'hallertau',
    compare: '对照德系酒花',
    tasting: '先感受细密的碳酸刺激。酒液咽下后，淡淡的米香和脆饼香很快散去，几乎不留甜感。',
  },
  china: {
    body: 20,
    short: '中国拉格',
    taste: [0.94, 0.12, 0.04, 0.08, 0.055],
    vessel: 'glass',
    hop: 'saaz',
    compare: '对照草本香型',
    tasting: '清淡的谷物甜香之后是柔和的草本苦味。再读读大跃与高大师的故事，看看花椒、蜂蜜如何走进啤酒。',
  },
  lambic: {
    body: 21,
    short: '兰比克',
    taste: [0.22, 0.53, 0.014, 0.41, 1],
    vessel: 'glass',
    hop: 'saaz',
    tasting: '贵兹的气泡细而活跃，青苹果般的酸香之后有一丝陈木气息。回一号馆还可以换成酸樱桃对照杯。',
    compare: '对照新鲜酒花',
  },
}

export const defaultTaste = { style: 'any', ibu: 32, body: 35, favorites: false }
export function orderFlight(taste, cheers = {}) {
  const category = preferences.findIndex((p) => p.id === taste.style) - 1
  const ranked = beers.map((beer) => {
    const desc = matches[beer.id]
    const flavor = category < 0 ? 0 : desc.taste[category]
    const bitterFit = 1 - Math.abs(taste.ibu - beer.ibu) / 45
    const bodyFit = 1 - Math.abs(taste.body - desc.body) / 100
    const thanks = taste.favorites ? 0.32 * Math.min(1, Math.log1p(cheers[beer.id] || 0) / Math.log(6)) : 0
    return { beer, desc, score: flavor * 0.52 + bitterFit * 0.275 + bodyFit * 0.205 + thanks }
  })
  return ranked.sort((a, b) => b.score - a.score).slice(0, 3)
}

// 向原有集成保留这个入口。站内展台直接使用 App 的同一份票数。
export function readCheers() {
  try {
    return loadVotes(localStorage).styles
  } catch {
    return {}
  }
}
