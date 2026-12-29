import { brandById } from './beerMuseumData.js'
import { priceTiers } from './brandGuide.js'
import {
  axes,
  groups,
  profiles,
  flavorVectors,
  tasteLabels,
  tasteKeys,
  validType,
  resultHash,
  shareAddress,
} from './beerMbti.js'

// 这是博物馆的配餐游戏。只用类型和展签风味，不读取两个人的私人记录。
// 按族群顺序查无向组合，交换两人时共识不变，主场瓶随视角改变。
const tables = {
  'NT-NT': ['盲品课题组', '先把酒标遮起来，各写三个关键词，揭晓时再对照工艺。'],
  'NT-NF': ['参数与诗的同桌会', '一人看酿法，一人讲联想，看看同一杯能不能同时闻出酒花和夏天。'],
  'NT-SJ': ['经典复刻实验室', '用一款熟悉的酒作参照，再一起找出新配方改变了哪一口。'],
  'NT-SP': ['即兴风味试验场', '一人选变量，一人当场配菜，把菜单变成两个人的实验台。'],
  'NF-NF': ['果园里的秘密放映会', '挑一款香气绵长的酒，交换它让你们想起的地方。'],
  'NF-SJ': ['老街晚风小馆', '一人记得家常搭法，一人带来新香气，熟悉的晚饭也有新剧情。'],
  'NF-SP': ['落日露台电台', '从喜欢的歌开始点单，试试哪种果香能跟上此刻的节拍。'],
  'SJ-SJ': ['老地方固定席', '把两人的常用搭配摆在一起，挑出下一次都愿意保留的组合。'],
  'SJ-SP': ['熟客与隐藏菜单', '先点熟悉的小菜，再从当日酒单选一个没试过的搭法。'],
  'SP-SP': ['巷口风味游击队', '跟着刚出锅的香味走，先挑下酒菜，再凭第一印象选一款。'],
}
const detail = [
  [
    '社交节奏',
    '你们都能把邻座聊成朋友，留一点空隙听彼此说话。',
    '角落双人桌就够了，安静地闻香也不会冷场。',
    '外向的一位开场，内向的一位挑个能聊下去的话题。',
  ],
  [
    '味觉频道',
    '从气泡、苦尾和配菜聊起，两个人都有明确的参照。',
    '给同一种香气各起一个名字，看看想象力在哪儿相遇。',
    '一个报口感，一个讲联想，先闻后尝更容易找到共同点。',
  ],
  [
    '点单分工',
    '一起读工艺和参数，选一款能验证你们猜想的代表作。',
    '先确认今晚想要什么感觉，再按喜欢的气味挑。',
    '一人圈出合适的风格，一人决定哪瓶更适合今晚的心情。',
  ],
  [
    '酒局风格',
    '可以先商量顺序，把清淡菜和浓郁菜分开搭配。',
    '跟着临时端上来的菜走，不预设顺序也自在。',
    '先约好一款不会出错的，再给临场的灵感留个空位。',
  ],
]
const names = ['极性碰撞局', '反差探险家', '黄金镜像互补', '同频不同调', '全同频双子星']
const weights = [5, 10, 6, 7]
const flavorProfile = (code) =>
  tasteKeys.map(
    (_, i) => profiles[code].recommendedBrands.reduce((sum, id) => sum + flavorVectors[id][i], 0) / 3
  )
function distance(a, b) {
  return a.reduce((s, v, i) => s + Math.abs(v - b[i]), 0)
}
function strongest(v) {
  return tasteLabels[tasteKeys[v.indexOf(Math.max(...v))]]
}
function bottleList(a, b) {
  const A = profiles[a],
    B = profiles[b],
    va = flavorProfile(a),
    vb = flavorProfile(b)
  const ids = Object.keys(brandById)
  // 共识瓶尽量缩小较不匹配一方的差距，兼顾入手价位和各自已推荐的品牌，完全同分时遵循原馆藏顺序。
  const cost = (id) => {
    const v = flavorVectors[id],
      da = distance(va, v),
      db = distance(vb, v)
    const bonus = Number(A.recommendedBrands.includes(id)) + Number(B.recommendedBrands.includes(id))
    const tier = priceTiers.indexOf(brandById[id].brand.priceTier)
    const rarity = [0, 0.75, 6][tier] ?? 0
    return 2 * Math.max(da, db) + da + db - bonus * 2.5 + rarity
  }
  const shared = ids.reduce((best, id) => (cost(id) < cost(best) - 1e-8 ? id : best))
  // 主场安利留给 A 的代表款，B 从自己的另一款中挑风味差异更明显的。相同人格也能得到三款。
  const mine = A.recommendedBrands.find((id) => id !== shared)
  const others = B.recommendedBrands.filter((id) => id !== mine && id !== shared)
  const contrast = (id) =>
    distance(flavorVectors[id], flavorVectors[mine]) + distance(flavorVectors[id], flavorVectors[shared])
  const surprise = others.reduce((top, id) => (contrast(id) > contrast(top) ? id : top))
  const why = (profile, id) => profile.reasons[profile.recommendedBrands.indexOf(id)]
  const food = brandById[surprise].brand.foodPairings
  const dish = food.find((f) => brandById[shared].brand.foodPairings.includes(f)) || food[0]
  return [
    {
      brandId: shared,
      role: '破冰共识瓶',
      reason:
        '先一起找找这款酒的' + strongest(flavorVectors[shared]) + '风味。' + brandById[shared].brand.flavor,
    },
    { brandId: mine, role: a + ' 的主场安利', reason: why(A, mine) },
    {
      brandId: surprise,
      role: b + ' 的反差惊喜',
      reason: why(B, surprise) + ' 两人分一份' + dish + '。',
      dish,
    },
  ]
}

export function compareBuddies(codeA, codeB) {
  const a = validType(codeA),
    b = validType(codeB)
  if (!a || !b) return null
  const dimensions = axes.map((axis, i) => {
    const same = a[i] === b[i]
    const side = axis.letters.indexOf(a[i])
    return {
      label: detail[i][0],
      letters: axis.letters,
      left: a[i],
      right: b[i],
      same,
      title: same ? '同频共振' : '互补绝配',
      reason: detail[i][same ? side + 1 : 3],
      points: same ? weights[i] : 0,
    }
  })
  const common = dimensions.filter((item) => item.same).length
  const match = profiles[a].bestMatch.code === b || profiles[b].bestMatch.code === a
  const bonus = common === 4 || match ? 3 : common > 0 && !dimensions[2].same ? 2 : 0
  const score = 68 + dimensions.reduce((sum, d) => sum + d.points, 0) + bonus
  const pair = [a, b]
    .map((code) => groups.findIndex((g) => g.id === profiles[code].groupId))
    .sort((x, y) => x - y)
  const [title, comment] = tables[pair.map((i) => groups[i].id).join('-')]
  const bottles = bottleList(a, b)
  return {
    codeA: a,
    codeB: b,
    score,
    archetype: names[common],
    title,
    comment,
    dimensions,
    common,
    bonus,
    bottles,
    dish: bottles[2].dish,
  }
}
export function buddyShare(comparison, result, href) {
  const { codeA, codeB, title, score, bottles } = comparison
  const hash = resultHash(result?.code === codeA ? result : { code: codeA }, codeB)
  return [
    '数字啤酒博物馆 · ' + codeA + ' × ' + codeB + '「' + title + '」',
    '合拍指数 ' + score + '% · ' + comparison.archetype,
    '我们的备选酒单有 ' + bottles.map((t) => brandById[t.brandId].brand.name).join('、') + '。',
    shareAddress(href, hash),
  ].join('\n')
}
