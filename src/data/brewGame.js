import { startingBrew, additions, mashAt, yeastAt } from './brewing.js'

// 风土以馆内的地区意象举例，风味词表示感官联想，并非水里含有对应原料。
export const brewRegions = [
  {
    id: 'pilsen',
    name: '捷克 · 皮尔森',
    city: '皮尔森',
    waterTag: '极软泉水',
    terroirHint: '草本酒花配低温慢酵，麦香会更清楚。',
    bonusFlavorPool: ['草甸干草', '萨兹草本', '椴花蜜'],
    encounter: '皮尔森清晨的薄雾散了，草甸的气息恰好停在最后一口。',
  },
  {
    id: 'bavaria',
    name: '德国 · 巴伐利亚',
    city: '巴伐利亚',
    waterTag: '碳酸泉水',
    terroirHint: '让传统小麦酵母在温暖的麦汁里舒展。',
    bonusFlavorPool: ['小麦面包', '麦田花蜜', '丁香'],
    encounter: '赶上巴伐利亚的面包市集，杯口多了一层刚出炉的暖香。',
  },
  {
    id: 'brussels',
    name: '比利时 · 布鲁塞尔',
    city: '布鲁塞尔',
    waterTag: '森纳河谷井水',
    terroirHint: '野生菌群与老木桶，给浅焙麦汁留点时间。',
    bonusFlavorPool: ['橡木纹香', '青苹果皮', '酸樱桃'],
    encounter: '老酒窖敞开了河谷一侧的窗，木桶留下了一缕特别悠长的尾韵。',
  },
  {
    id: 'dublin',
    name: '爱尔兰 · 都柏林',
    city: '都柏林',
    waterTag: '高碳酸盐硬水',
    terroirHint: '试试当地的烘烤大麦传统，把焙度推深。',
    bonusFlavorPool: ['苏打面包', '烤燕麦', '咖啡豆'],
    encounter: '雨刚停，都柏林街角的烘焙坊开炉了。麦香带着难得的层次感。',
  },
  {
    id: 'pnw',
    name: '美国 · 太平洋西北',
    city: '太平洋西北',
    compact: '美西北',
    waterTag: '山地融雪水',
    terroirHint: '新世界酒花带，干投更容易闻见松林与柑橘。',
    bonusFlavorPool: ['雪松木', '柚皮油', '冷杉嫩芽'],
    encounter: '穿过喀斯喀特山脉的晚风赶上封罐，林间的清香像被锁进了杯里。',
  },
  {
    id: 'china',
    name: '中国 · 青岛与江南',
    city: '青岛与江南',
    compact: '青岛',
    waterTag: '清冽山泉',
    terroirHint: '浅焙留白，给桂花或青花椒一点出场机会。',
    bonusFlavorPool: ['桂花蜜', '青花椒', '龙井茶香'],
    encounter: '海风捎来一封江南的秋信。花与香料的余味比平常多停了片刻。',
  },
]

// 指标锚点是游戏中的代表配方。投花指主投时机，已经包含底苦，干投本身不产生煮沸异构化。
export const brewStyles = [
  {
    id: 'bohemian-pilsner',
    name: '波希米亚皮尔森',
    en: 'Bohemian Pilsner',
    category: 'classic',
    color: '#ffb32d',
    haze: 0.07,
    glass: 'flute',
    label: '皮尔森',
    museumBeerId: 'pilsner',
    hint: '回到捷克的软水泉边，浅焙、冷酵，让酒花早一点下锅。',
    flavorPool: ['苏打饼干', '新鲜麦芯', '白花', '干草清香'],
    tastingTemplates: [
      '第一口像掰开一片薄脆，先闻到{主}。{次}一闪而过，{尾}衬出清晰的苦韵。',
      '先闻到{主}，咽下去才有{次}。杯子放回桌上，嘴里还留着一点{尾}。',
    ],
    baseAbv: 4.6,
    ibuByAddition: [39, 32, 28],
    srmRange: [3.5, 7],
    body: 1,
  },
  {
    id: 'dry-lager',
    name: '极干爽口拉格',
    en: 'Extra Dry Lager',
    category: 'classic',
    color: '#f8cd57',
    haze: 0.035,
    glass: 'flute',
    label: '清爽拉格',
    museumBeerId: 'japan',
    hint: '烘得浅一点，糖化往低处拨。酒花晚投，低温发酵后过滤。',
    flavorPool: ['米饼', '谷壳清香', '脆梨', '柠檬皮'],
    tastingTemplates: [
      '{主}打头阵，细泡托起{次}和{尾}。刚好赶在下一串烤肉上桌前，把口腔清了个干净。',
      '像给味蕾开了扇窗。{主}和{次}都很轻，最后的{尾}收得干净利落。',
    ],
    baseAbv: 4.9,
    ibuByAddition: [23, 17, 14],
    srmRange: [2, 5],
    body: 0,
  },
  {
    id: 'oriental-craft',
    name: '东方桂花/花椒精酿',
    en: 'Osmanthus & Pepper Craft',
    category: 'classic',
    color: '#eba137',
    haze: 0.25,
    glass: 'tulip',
    label: '东方精酿',
    museumBeerId: 'china',
    hint: '选青岛与江南，别把麦芽烤黑，让细巧的花香和辛香站上前排。',
    flavorPool: ['金桂', '青花椒', '白桃', '桂花蜜'],
    tastingTemplates: [
      '从{主}开始，{次}在舌尖拐了个弯，留下一缕{尾}。配一碟盐水鸭刚好。',
      '先别急着入口，杯沿的{主}最有意思。再尝到{次}和{尾}，像把秋天的巷子装进了杯里。',
    ],
    baseAbv: 5.1,
    ibuByAddition: [31, 23, 18],
    srmRange: [3, 10],
    body: 1,
  },
  {
    id: 'hefeweizen',
    name: '巴伐利亚小麦白啤',
    en: 'Bavarian Hefeweizen',
    category: 'classic',
    color: '#f2b142',
    haze: 0.62,
    glass: 'wheat',
    label: '奶泡小麦',
    museumBeerId: 'weiss',
    hint: '去巴伐利亚，给小麦酵母一点暖意，把绵密的雾感留下来。',
    flavorPool: ['熟香蕉', '丁香', '小麦面团', '熟白桃'],
    tastingTemplates: [
      '厚泡沫像打发的奶油，先送来{主}，再慢慢露出{次}和{尾}。像咬了一口松软的面包。',
      '杯口是{主}，入口却是圆润的小麦香。等泡沫退下一指，{次}与{尾}才跟上来。',
    ],
    baseAbv: 5.2,
    ibuByAddition: [16, 12, 9],
    srmRange: [3, 8],
    body: 1,
  },
  {
    id: 'hazy-ipa',
    name: '浑浊果汁 IPA',
    en: 'Hazy IPA',
    category: 'classic',
    color: '#f5a131',
    haze: 0.87,
    glass: 'tulip',
    label: '云雾 IPA',
    museumBeerId: 'ipa',
    hint: '到太平洋西北，把酒花留到冷端，温暖发酵，不要滤走那团金雾。',
    flavorPool: ['黄桃果肉', '熟菠萝', '芒果泥', '蜜橘'],
    tastingTemplates: [
      '{主}闻起来格外鲜明。{次}藏在细泡里，{尾}把这杯果汁感拉回了啤酒。',
      '把杯子举到灯下，光也被揉软了。{主}、{次}、{尾}，三层香气挤在一口里。',
    ],
    baseAbv: 6.6,
    ibuByAddition: [49, 40, 34],
    srmRange: [4, 8],
    body: 2,
  },
  {
    id: 'west-coast-ipa',
    name: '西海岸清澈 IPA',
    en: 'West Coast IPA',
    category: 'classic',
    color: '#e78922',
    haze: 0.09,
    glass: 'pint',
    label: '西岸 IPA',
    museumBeerId: 'ipa',
    hint: '给浅焙艾尔一副酒花骨架，过滤澄清，让苦韵露出棱角。',
    flavorPool: ['葡萄柚皮', '松脂', '青橙', '柑橘白瓤'],
    tastingTemplates: [
      '{主}先撞上鼻尖，接着是{次}。咽下后，{尾}和一条利落的苦线留在舌边。',
      '第一口就很有主见。{主}带着{次}铺开，{尾}把尾段收得又干又脆。',
    ],
    baseAbv: 6.7,
    ibuByAddition: [67, 57, 49],
    srmRange: [5, 12],
    body: 1,
  },
  {
    id: 'irish-stout',
    name: '爱尔兰干世涛',
    en: 'Irish Dry Stout',
    category: 'classic',
    color: '#25120c',
    haze: 0.94,
    glass: 'pint',
    label: '干世涛',
    museumBeerId: 'stout',
    hint: '把麦芽烤到咖啡色，让艾尔酵母接手。都柏林的水会给你灵感。',
    flavorPool: ['烘烤大麦', '可可粉', '黑咖啡', '黑麦面包'],
    tastingTemplates: [
      '看着像一杯浓咖啡，入口先是{主}，然后是{次}。{尾}散开后，收口比想象中干爽。',
      '泡头像一层浅色的云。底下是{主}和{次}，回味里的{尾}很适合配一小块黑巧。',
    ],
    baseAbv: 4.3,
    ibuByAddition: [43, 35, 30],
    srmRange: [28, 42],
    body: 1,
  },
  {
    id: 'abbey-quad',
    name: '修道院深色四料',
    en: 'Abbey Quadrupel',
    category: 'classic',
    color: '#77250d',
    haze: 0.36,
    glass: 'chalice',
    label: '修道院四料',
    museumBeerId: 'quad',
    hint: '挑一批琥珀到深褐色的麦芽，温暖发酵，再让酵母在瓶中工作一次。',
    flavorPool: ['黑樱桃干', '无花果干', '红糖', '葡萄干'],
    tastingTemplates: [
      '像切开一块刚回温的果干蛋糕。{主}打底，{次}和{尾}在暖意里一层层打开。',
      '倒进大肚杯里等一会儿。先来的{主}渐渐让位给{次}，尾段是一点绵长的{尾}。',
    ],
    baseAbv: 10.1,
    ibuByAddition: [32, 26, 21],
    srmRange: [13, 28],
    body: 2,
  },
  {
    id: 'wild-lambic',
    name: '布鲁塞尔野生酸啤',
    en: 'Wild Lambic',
    category: 'secret',
    color: '#e8a43b',
    haze: 0.28,
    glass: 'flute',
    label: '野酿酸啤',
    museumBeerId: 'lambic',
    hint: '布鲁塞尔的老木桶偏爱浅色麦汁。避开干投，留给菌群一次瓶中接力。',
    flavorPool: ['青苹果', '酸杏', '未熟青梅', '柠檬酸香'],
    tastingTemplates: [
      '第一口的{主}让人眯起眼睛。等酸意过去，{次}与{尾}才从老木桶里探出头。',
      '酸得很有节奏。{主}在前，{次}在中段转柔，{尾}像一小段安静的尾奏。',
    ],
    baseAbv: 5.7,
    ibuByAddition: [9, 6, 4],
    srmRange: [3, 7],
    body: 0,
  },
  {
    id: 'baltic-porter',
    name: '波罗的海黑拉格',
    en: 'Baltic Porter',
    category: 'secret',
    color: '#441f14',
    haze: 0.63,
    glass: 'chalice',
    label: '波罗的海波特',
    museumBeerId: null,
    hint: '把烘焙推到深焙一侧，再把发酵罐降到拉格的温区。一热一冷。',
    flavorPool: ['黑李子', '可可脂', '黑面包皮', '烤核桃'],
    tastingTemplates: [
      '像在冬夜掰开一块黑面包。{主}很深，{次}和{尾}却很柔和，冷酵让边缘格外干净。',
      '深色麦芽带来{主}，低温给它留出空间。抿完一小口，还有{次}和{尾}慢慢回来。',
    ],
    baseAbv: 8.1,
    ibuByAddition: [37, 29, 23],
    srmRange: [18, 34],
    body: 2,
  },
  {
    id: 'farmhouse-saison',
    name: '农舍干爽赛松',
    en: 'Farmhouse Saison',
    category: 'secret',
    color: '#efb340',
    haze: 0.31,
    glass: 'tulip',
    label: '农舍赛松',
    museumBeerId: null,
    hint: '浅色麦汁，糖化往低处拨，发酵往高处推，再到瓶中养出细泡。',
    flavorPool: ['白胡椒', '柠檬草', '橙花', '梨皮'],
    tastingTemplates: [
      '像走过晒热的麦田。{主}和{次}随气泡往上跑，最后只剩{尾}与干爽的收口。',
      '第一口的{主}很轻快，接着是{次}。{尾}藏在一串细小的瓶酵气泡后面。',
    ],
    baseAbv: 6.2,
    ibuByAddition: [33, 26, 21],
    srmRange: [4, 10],
    body: 0,
  },
  {
    id: 'charcoal-disaster',
    name: '炭炉苦汁',
    en: 'Charcoal Catastrophe',
    category: 'flop',
    color: '#140c09',
    haze: 0.98,
    glass: 'pint',
    label: '炭炉苦汁',
    museumBeerId: null,
    hint: '让滚筒接近上限，早早扔进酒花，再让发酵罐过一个最热的夏天。',
    flavorPool: ['焦面包边', '过火咖啡豆', '糊锅巴', '烤焦的核桃'],
    tastingTemplates: [
      '开罐是{主}，再闻是{次}，最后还有{尾}。烤箱说这锅它很熟。下次把发酵温度往回拧。',
      '你把{主}、{次}和{尾}酿成了液体烧烤架。图鉴照收，下一锅试试晚投酒花。',
    ],
    baseAbv: 5.5,
    ibuByAddition: [84, 69, 55],
    srmRange: [44, 52],
    body: 2,
  },
]

export const brewAchievements = [
  { id: 'first-brew', title: '初出茅庐', condition: '完成第一锅自酿' },
  { id: 'terroir-nomad', title: '风土漫游者', condition: '在 3 个不同产区成功出酒' },
  { id: 'secret-brewer', title: '隐藏配方猎手', condition: '酿出任意一款隐藏实验酒' },
  { id: 'rare-batch', title: '风味天选', condition: '遇见一次风土天选批次' },
  { id: 'happy-accident', title: '翻车也是科学', condition: '解锁炭炉苦汁' },
  { id: 'master-brewer', title: '酿造大满贯', condition: '累计解锁 8 种不同的酒' },
]
export const regionById = Object.fromEntries(brewRegions.map((r) => [r.id, r]))
export const styleById = Object.fromEntries(brewStyles.map((s) => [s.id, s]))
export const finishNames = ['过滤澄清', '保留浑浊', '瓶中再发酵']
export const brewLogKey = 'beer-museum:brewlog'
export const brewRanges = {
  roast: [80, 225],
  mash: [62, 68],
  addition: [0, 2],
  temp: [7, 24],
  finish: [0, 2],
}
export const batchTag = (n) => '#' + String(n).padStart(3, '0')

export function recipeSummary({ region, roast, mash, addition, temp, finish }) {
  return [
    regionById[region].city,
    '焙 ' + roast + '°C',
    '糖化 ' + mash + '°C',
    additions[addition].title,
    '发酵 ' + temp + '°C',
    finishNames[finish],
  ].join(' · ')
}

function recipeOf(input) {
  if (!input || Array.isArray(input) || typeof input !== 'object') return null
  const { region = startingBrew.region } = input
  if (typeof region !== 'string' || !Object.hasOwn(regionById, region)) return null
  const recipe = { region }
  for (const [key, [min, max]] of Object.entries(brewRanges)) {
    const v = input[key]
    if (!Number.isInteger(v) || v < min || v > max) return null
    recipe[key] = v
  }
  return recipe
}

// 先识别极端组合，再按麦芽、发酵、熟成与产地分流。没有随机掷骰决定酒种。
// 酒种代表馆内最接近的示例，发酵温区沿用设备上配对的菌株。
function styleFor({ region, roast, mash, addition, temp, finish }) {
  const cold = !yeastAt(temp).ale
  const bottle = finish === 2
  if (roast >= 215 && addition === 0 && temp >= 23) return 'charcoal-disaster'
  if (cold && roast >= 176) return 'baltic-porter'
  if (!cold && bottle && roast >= 135 && roast < 200) return 'abbey-quad'
  if (roast >= 176 || (!cold && region === 'dublin' && roast >= 155)) return 'irish-stout'
  if (temp >= 22 && mash <= 64 && bottle) return 'farmhouse-saison'
  if (region === 'brussels' && roast < 135 && temp >= 12 && bottle && addition !== 2) return 'wild-lambic'
  if (region === 'china' && roast < 155) return 'oriental-craft'
  if (cold) {
    const soft = region === 'pilsen' && addition !== 2 && (addition === 0 || mash > 63)
    return soft ? 'bohemian-pilsner' : 'dry-lager'
  }
  if (region === 'bavaria' && addition !== 2) return 'hefeweizen'
  if (finish === 1 && (addition === 2 || region === 'pnw')) return 'hazy-ipa'
  if (finish !== 0 && addition !== 2 && region !== 'pnw') return 'hefeweizen'
  return 'west-coast-ipa'
}

// SRM 色卡。按两个相邻色标做通道插值，海报、图鉴和揭晓杯共用。
const palette = [
  [1, '#ffe382'],
  [3, '#fbc345'],
  [5, '#f7a61c'],
  [8, '#e8871c'],
  [12, '#b55517'],
  [17, '#913811'],
  [22, '#69210e'],
  [28, '#45190c'],
  [35, '#29120a'],
  [42, '#170c08'],
  [52, '#0e0908'],
]
const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n))
export function colorAtSRM(value) {
  const s = clamp(value, 1, 52)
  const upper = Math.max(
    1,
    palette.findIndex(([at]) => at >= s)
  )
  const [a, from] = palette[upper - 1],
    [b, to] = palette[upper]
  const channel = (hex, i) => parseInt(hex.slice(i, i + 2), 16)
  return (
    '#' +
    [1, 3, 5]
      .map((i) =>
        Math.round(channel(from, i) + ((channel(to, i) - channel(from, i)) * (s - a)) / (b - a))
          .toString(16)
          .padStart(2, '0')
      )
      .join('')
  )
}

export function previewBrew(input = startingBrew) {
  const recipe = recipeOf(input)
  if (!recipe) return null
  const { roast, mash, finish, addition } = recipe
  const region = regionById[recipe.region]
  const style = styleById[styleFor(recipe)]
  const [min, max] = style.srmRange
  const [low, high] =
    style.category === 'flop'
      ? [215, 225]
      : style.id === 'abbey-quad'
        ? [135, 199]
        : min >= 18
          ? [176, 225]
          : [80, 175]
  const srm = Math.round((min + (max - min) * clamp((roast - low) / (high - low), 0, 1)) * 10) / 10
  // 发酵罐显示的是同一时刻的生成速度。终点酒精度在风格基准上按可发酵糖比例微调。
  const abv =
    Math.round(
      10 * (style.baseAbv + (mashAt(mash).sugar - mashAt(65).sugar) * 0.035 + (finish === 2 ? 0.1 : 0))
    ) / 10
  const ibu = style.ibuByAddition[addition]
  const bodyIndex = clamp(style.body + (mash <= 63 ? -1 : mash >= 67 ? 1 : 0), 0, 2)
  const bodyLabel = ['轻盈', '中等', '醇厚'][bodyIndex]
  const haze = Math.round(100 * clamp(style.haze + [-0.04, 0.17, 0.05][finish], 0.02, 0.99)) / 100
  const clarityLabel = srm >= 26 ? '丝绒深褐' : haze >= 0.55 ? '云雾朦胧' : haze >= 0.16 ? '微雾' : '清亮'
  return {
    recipe,
    style,
    styleId: style.id,
    region,
    abv,
    ibu,
    srm,
    color: colorAtSRM(srm),
    haze,
    bodyLabel,
    clarityLabel,
  }
}

const esters = ['熟香蕉', '草莓果酱', '熟白桃', '丁香']
const lateHops = ['鲜切芒果', '红心西柚', '百香果', '湿润松针']
const darkMalt = ['浓缩咖啡', '70%黑巧', '烤榛子', '太妃糖']

// 先做风格相容性筛选，避免把世涛的咖啡香分给浅色拉格，也不让翻车酒出现鲜果果汁。
export function flavorPools({ style, styleId, region, recipe }) {
  const { roast, mash, addition, temp, finish } = recipe
  const wild = styleId === 'wild-lambic',
    dark = style.srmRange[0] >= 13
  const ale = yeastAt(temp).ale
  const ipa = styleId === 'hazy-ipa' || styleId === 'west-coast-ipa'
  const wheat = styleId === 'hefeweizen'
  const local = region.bonusFlavorPool
  let regional = local
  if (region.id === 'brussels' && !wild) regional = dark ? [local[0]] : local.slice(0, 2)
  if (region.id === 'bavaria' && !wheat) regional = local.slice(0, 2)
  if (region.id === 'dublin' && !dark) regional = local.slice(0, 2)
  if (region.id === 'pilsen' && dark) regional = [local[2]]
  if (region.id === 'pnw' && (dark || (!ipa && addition !== 2))) regional = [local[0]]
  if (region.id === 'china' && dark) regional = [local[0]]
  const process = []
  if (style.category === 'flop') {
    regional = [regional[0]]
    process.push('炭烤味', '焦苦麦皮', '烟熏可可')
  } else if (dark) {
    if (roast >= 176) process.push(...darkMalt)
    else process.push('太妃糖', '焦糖布丁', '烤坚果')
    if (styleId === 'abbey-quad') process.push('蜜枣', '熟李子')
  } else if (wild) {
    process.push('青葡萄', '酸面包', '柠檬皮', '陈年木桶')
  } else {
    if (wheat || (styleId === 'oriental-craft' && ale)) process.push(...esters)
    if (addition === 2 && (ipa || styleId === 'oriental-craft')) process.push(...lateHops)
    else if (addition === 2) process.push('鲜柠檬皮', '青柚')
    if (styleId === 'farmhouse-saison') process.push('白桃', '丁香', '新鲜香橙')
    if (roast >= 135) process.push('烤榛子', '太妃糖')
    if (addition === 1) process.push('橙花', '青柠皮')
    process.push(roast >= 100 ? '烤面包' : '淡麦香', mash <= 63 ? '脆麦饼' : '谷物甜香')
    if (finish === 2) process.push('面包酵母')
  }
  const main = [...style.flavorPool]
  if (wheat || (styleId === 'oriental-craft' && ale)) main.push(...esters)
  if (ipa && addition === 2) main.push(...lateHops)
  if (dark && roast >= 176 && style.category !== 'flop') main.push(...darkMalt)
  if (styleId === 'oriental-craft') main.push(...regional)
  return { main: [...new Set(main)], regional, process: [...new Set(process)] }
}

// 词池来自不同环节，同一种香气有几种描述。避免一杯抽到黑咖啡、咖啡豆和浓缩咖啡。
const aromaAliases = new Map([
  ['黑咖啡', '咖啡'],
  ['浓缩咖啡', '咖啡'],
  ['咖啡豆', '咖啡'],
  ['过火咖啡豆', '咖啡'],
  ['鲜切芒果', '芒果泥'],
  ['熟白桃', '白桃'],
  ['桂花蜜', '金桂'],
  ['青苹果皮', '青苹果'],
  ['草甸干草', '干草清香'],
  ['鲜柠檬皮', '柠檬皮'],
  ['柠檬酸香', '柠檬皮'],
  ['70%黑巧', '可可粉'],
  ['苏打面包', '烤面包'],
  ['小麦面包', '烤面包'],
  ['黑麦面包', '烤面包'],
])
const aromaOf = (word) => aromaAliases.get(word) ?? word

// 取样和读档共用同一套约束。第一味区分酒种，最后一味解释工艺。
function candidates(preview, pools, selected, isRare) {
  if (!selected.length) return pools.main
  const used = selected.map(aromaOf)
  const available = (words) => words.filter((word) => !used.includes(aromaOf(word)))
  if (selected.length === 2) return available(pools.process)
  const regional = available(pools.regional)
  // 即使主调抽到酯香，也要让东方配方至少留下一缕桂花或花椒。
  if (preview.styleId === 'oriental-craft' && !/桂|花椒/.test(selected[0]))
    return regional.filter((f) => /桂|花椒/.test(f))
  if (isRare && regional.length) return regional
  return available([...new Set([...pools.process, ...regional, ...preview.style.flavorPool])])
}

function describeBatch(preview, { batchNumber, flavors, isRare, templateIndex, customName = '' }) {
  const { region, style } = preview
  const [mainFlavor, ...secondaryFlavors] = flavors
  const tastingNote = style.tastingTemplates[templateIndex]
    .replace('{主}', mainFlavor)
    .replace('{次}', flavors[1])
    .replace('{尾}', flavors[2])
  const name = customName || region.city + ' · ' + mainFlavor + style.label + ' ' + batchTag(batchNumber)
  return {
    ...preview,
    batchNumber,
    name,
    customName,
    flavors,
    mainFlavor,
    secondaryFlavors,
    templateIndex,
    tastingNote,
    isRare,
    rareEvent: isRare ? region.encounter : '',
  }
}

export function brewBeer(recipe = startingBrew, rng = Math.random, batchNumber = 1) {
  const preview = previewBrew(recipe)
  if (!preview || !Number.isSafeInteger(batchNumber) || batchNumber < 1) return null
  // 第一次取样只决定天选。区间 [0, 0.15)，不受词池长度或抽取顺序影响。
  const isRare = rng() < 0.15
  const pools = flavorPools(preview)
  const pick = (pool) => pool[clamp(Math.floor(rng() * pool.length), 0, pool.length - 1)]
  const flavors = []
  while (flavors.length < 3) flavors.push(pick(candidates(preview, pools, flavors, isRare)))
  const templateIndex = pick(preview.style.tastingTemplates.map((_, i) => i))
  return describeBatch(preview, { batchNumber, flavors, isRare, templateIndex })
}

// 长期保存每种酒的次数与代表批次，最近酒单只保留 12 条。
// 由内部配方和已核验的风味词重建名称、酒评和颜色。
export function emptyBrewLog() {
  return {
    version: 1,
    batchCount: 0,
    unlocked: [],
    regions: [],
    successfulRegions: [],
    counts: {},
    best: {},
    recent: [],
    achievements: [],
  }
}

export function earnedBrewAchievements(log) {
  const conditions = {
    'first-brew': log.batchCount > 0,
    'terroir-nomad': log.successfulRegions.length >= 3,
    'secret-brewer': log.unlocked.some((id) => styleById[id].category === 'secret'),
    'rare-batch': Object.values(log.best).some((batch) => batch.isRare),
    'happy-accident': log.unlocked.includes('charcoal-disaster'),
    'master-brewer': log.unlocked.length >= 8,
  }
  return brewAchievements.filter((a) => conditions[a.id]).map((a) => a.id)
}

function compact({ batchNumber, recipe, styleId, flavors, isRare, templateIndex, customName }) {
  return {
    batchNumber,
    recipe: { ...recipe },
    styleId,
    flavors: [...flavors],
    isRare,
    templateIndex,
    customName,
  }
}

export function logBrew(log, recipe, rng = Math.random) {
  const beer = brewBeer(recipe, rng, log.batchCount + 1)
  if (!beer) return null
  const { styleId, region, style } = beer
  const record = compact(beer)
  const add = (ids, id) => (ids.includes(id) ? ids : [...ids, id])
  const old = log.best[styleId]
  // 天选优先，同等级保留最近一锅。酒精度与酿造数量不参与最佳记录的比较。
  const best = old?.isRare && !beer.isRare ? old : record
  const next = {
    ...log,
    batchCount: beer.batchNumber,
    unlocked: add(log.unlocked, styleId),
    regions: add(log.regions, region.id),
    successfulRegions:
      style.category === 'flop' ? log.successfulRegions : add(log.successfulRegions, region.id),
    counts: { ...log.counts, [styleId]: (log.counts[styleId] ?? 0) + 1 },
    best: { ...log.best, [styleId]: best },
    recent: [record, ...log.recent.slice(0, 11)],
  }
  next.achievements = earnedBrewAchievements(next)
  const awards = next.achievements.filter((id) => !log.achievements.includes(id))
  return { log: next, beer, isNew: !old, awards }
}

export const nameLimit = 18
function cleanName(raw) {
  if (typeof raw !== 'string') return ''
  const text = raw
    .replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/gu, '')
    .replace(/\s+/gu, ' ')
    .trim()
  return Array.from(text).slice(0, nameLimit).join('').trim()
}

export function renameBrew(log, batchNumber, name) {
  const customName = cleanName(name)
  const records = [...log.recent, ...Object.values(log.best)]
  const batch = records.find((b) => b.batchNumber === batchNumber)
  if (!batch || batch.customName === customName) return log
  const update = (entry) => (entry.batchNumber === batchNumber ? { ...entry, customName } : entry)
  return {
    ...log,
    recent: log.recent.map(update),
    best: { ...log.best, [batch.styleId]: update(log.best[batch.styleId]) },
  }
}

export function restoreBatch(record) {
  if (
    !record ||
    !Number.isSafeInteger(record.batchNumber) ||
    record.batchNumber < 1 ||
    !record.recipe?.region
  )
    return null
  const p = previewBrew(record.recipe)
  if (!p || p.styleId !== record.styleId || typeof record.isRare !== 'boolean') return null
  const { flavors, templateIndex, customName } = record
  if (!Array.isArray(flavors) || flavors.length !== 3 || new Set(flavors).size !== 3) return null
  if (!Number.isInteger(templateIndex) || !p.style.tastingTemplates[templateIndex]) return null
  if (typeof customName !== 'string' || cleanName(customName) !== customName) return null
  const pools = flavorPools(p)
  for (const [i, word] of flavors.entries()) {
    if (!candidates(p, pools, flavors.slice(0, i), record.isRare).includes(word)) return null
  }
  return describeBatch(p, record)
}

function validIds(list, known) {
  return (
    Array.isArray(list) &&
    list.length <= known.length &&
    list.length === new Set(list).size &&
    list.every((id) => known.includes(id))
  )
}

function decodeLog(data) {
  if (
    data?.version !== 1 ||
    !Number.isSafeInteger(data.batchCount) ||
    data.batchCount < 0 ||
    data.batchCount >= Number.MAX_SAFE_INTEGER
  )
    return null
  const { unlocked, regions, successfulRegions, counts, best, recent, batchCount } = data
  if (
    !validIds(unlocked, Object.keys(styleById)) ||
    !validIds(regions, Object.keys(regionById)) ||
    !validIds(successfulRegions, regions)
  )
    return null
  if (
    !Array.isArray(recent) ||
    recent.length !== Math.min(12, batchCount) ||
    !best ||
    !counts ||
    Array.isArray(counts) ||
    Array.isArray(best)
  )
    return null
  const log = { ...emptyBrewLog(), batchCount, regions, successfulRegions, unlocked }
  const validRecord = (raw) => {
    const beer = restoreBatch(raw)
    if (
      !beer ||
      beer.batchNumber > batchCount ||
      !regions.includes(beer.region.id) ||
      !unlocked.includes(beer.styleId)
    )
      return null
    if (beer.style.category !== 'flop' && !successfulRegions.includes(beer.region.id)) return null
    return compact(beer)
  }
  let total = 0
  const seen = new Set()
  for (const id of unlocked) {
    const record = validRecord(best[id])
    const n = counts[id]
    if (!record || record.styleId !== id || seen.has(record.batchNumber) || !Number.isSafeInteger(n) || n < 1)
      return null
    log.counts[id] = n
    log.best[id] = record
    total += n
    seen.add(record.batchNumber)
  }
  if (
    total !== batchCount ||
    regions.length > batchCount ||
    successfulRegions.length > batchCount - (counts['charcoal-disaster'] ?? 0)
  )
    return null
  const remaining = { ...log.counts }
  for (const [i, r] of recent.entries()) {
    const rec = validRecord(r)
    if (!rec || rec.batchNumber !== batchCount - i || --remaining[rec.styleId] < 0) return null
    const top = log.best[rec.styleId]
    if ((rec.isRare && !top.isRare) || (rec.isRare === top.isRare && rec.batchNumber > top.batchNumber))
      return null
    if (seen.has(rec.batchNumber) && JSON.stringify(rec) !== JSON.stringify(top)) return null
    log.recent.push(rec)
  }
  // 只依赖已核验的批次和累计统计还原成就，损坏的徽章列表不会误解锁。
  log.achievements = earnedBrewAchievements(log)
  return log
}

export function readBrewLog(storage) {
  try {
    const raw = (storage ?? globalThis.localStorage).getItem(brewLogKey)
    return (raw && raw.length < 128 * 1024 && decodeLog(JSON.parse(raw))) || emptyBrewLog()
  } catch {
    return emptyBrewLog()
  }
}

export function saveBrewLog(log, storage) {
  try {
    const clean = decodeLog(log)
    if (!clean) return false
    const target = storage ?? globalThis.localStorage
    target.setItem(brewLogKey, JSON.stringify(clean))
    return true
  } catch {
    return false
  }
}
