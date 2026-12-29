// 五个相互独立的对照实验。以下量表用于比较趋势，不把单个变量换算成商品化验值。
export const startingBrew = { region: 'pilsen', roast: 112, mash: 65, addition: 0, temp: 19, finish: 0 }
export const steps = [
  {
    id: 'malt',
    short: '制麦',
    title: '制麦与烘焙',
    principle: '美拉德反应',
    en: 'Malting & kilning',
    machine: '滚筒焙麦机',
    question: '同一种大麦，为什么能闻到面包和咖啡？',
    intro:
      '大麦发芽时，谷粒中的酶开始为淀粉转化做准备。烘干让发芽停下，还原糖和氨基化合物在加热中发生美拉德反应，留下褐色物质和烤面包香。',
    caution: '温度以烘焙阶段为例。水分、时间和深色麦芽用量也会改变酒色。',
    look: '升高温度，看滚筒里的麦粒和右侧量杯中的麦芽浸出液如何变深。',
  },
  {
    id: 'mash',
    short: '糖化',
    title: '糖化与过滤',
    principle: '酶促水解',
    en: 'Mashing & lautering',
    machine: '带假底的糖化槽',
    question: '同样的麦汁浓度，酒体为何有轻重？',
    intro:
      '麦芽粉碎后遇水，淀粉吸水膨胀。α-淀粉酶从长链中间切开，β-淀粉酶从链端释放麦芽糖。前者制造更多切口，后者更怕热。',
    caution: '可发酵糖越多，潜在酒精度越高。酵母难以利用的糊精增加口感厚度，最终还受酵母品种和发酵程度影响。',
    look: '短糖和可溶的糊精随麦汁穿过滤床，麦壳留在打孔的假底上。',
  },
  {
    id: 'kettle',
    short: '投花',
    title: '煮沸与酒花投放',
    principle: 'α-酸异构化',
    en: 'Boiling & hopping',
    machine: '穹顶煮沸锅',
    question: '同一把酒花，先放和后放有什么不同？',
    intro:
      '高温使酒花中的 α-酸转成更易溶于麦汁的异 α-酸，带来苦味。另一边，柑橘和花香所依赖的挥发性精油会随蒸汽离开。',
    caution: 'IBU 是苦度指标，不能完全预测苦感。干投带入的氧化苦味物质和多酚也会改变口感。',
    look: '绿粒代表酒花，金色代表转化的苦味物质，淡青色代表芳香成分。',
  },
  {
    id: 'ferment',
    short: '发酵',
    title: '发酵转化',
    principle: '酵母代谢',
    en: 'Fermentation',
    machine: '锥底发酵罐',
    question: '果香从哪里来？',
    intro:
      '酵母利用糖，生成乙醇和二氧化碳。代谢过程中还会形成少量酯类，例如有香蕉香的乙酸异戊酯。相同麦汁交给不同菌株，香气就会分岔。',
    caution: '拉格与艾尔由酵母及工艺区分。这里配对两种常见温区，变化同时包含菌株与温度效应。',
    look: '浅蓝糖粒逐渐消耗。白色是气泡，金色是乙醇，粉色是果香酯。',
  },
  {
    id: 'mature',
    short: '熟成',
    title: '熟成与灌装',
    principle: '沉降、过滤与再发酵',
    en: 'Conditioning & filling',
    machine: '熟成与灌装机',
    question: '清亮和浑浊，能判断一杯酒的好坏吗？',
    intro:
      '熟成给酵母时间去处理部分发酵副产物，也让一些悬浮物沉降。留多少酵母与蛋白质、何时过滤、如何留住气泡，取决于想呈现的风格。',
    caution: '三种示例分别取自不同酒款。适合瓶中陈年的酒只占一部分，酒花香鲜明的啤酒往往更适合趁新鲜品尝。',
    look: '比较灌装管旁的成品杯，留意清澈度、酒色和底部沉淀。',
  },
]
export const roasts = [
  {
    at: 80,
    title: '浅色烘干',
    note: '干草、苏打饼干',
    color: '#f5c962',
    info: '热负荷较低，谷物香仍很清楚，保留较多糖化所需的酶。',
  },
  {
    at: 100,
    title: '浅烘麦芽',
    note: '烤面包、蜂蜜',
    color: '#dc9139',
    info: '烘干进入后段，热反应加快，麦香从饼干转向烤面包与蜂蜜。',
  },
  {
    at: 135,
    title: '琥珀色麦芽',
    note: '面包皮、太妃糖',
    color: '#b65b22',
    info: '烤面包皮香更明显。带水分焖糖后再升温的焦糖麦芽，还能带来太妃糖般的甜香。',
  },
  {
    at: 176,
    title: '深焙麦芽',
    note: '坚果、可可',
    color: '#6f341a',
    info: '更深的褐变带来烘烤坚果、可可的气味。深焙麦芽糖化能力低，通常只占配方的一部分。',
  },
  {
    at: 207,
    title: '黑麦芽',
    note: '咖啡、焦苦',
    color: '#2e1811',
    info: '深度焙烧中还会出现热裂解。咖啡、焦苦气息增强，少量就能把酒液染得很深。',
  },
]
export const additions = [
  {
    title: '早投',
    note: '煮沸前段',
    bitter: 92,
    aroma: 19,
    info: '在热麦汁里停留较久，异构化更充分。更多精油随蒸汽散出，留下明显的苦味骨架。',
  },
  {
    title: '晚投',
    note: '煮沸末段',
    bitter: 41,
    aroma: 68,
    info: '缩短受热时间，更多花香和柑橘调留在酒里，仍然会形成一部分异 α-酸。',
  },
  {
    title: '干投',
    note: '冷却后 · 发酵或熟成',
    bitter: 4,
    aroma: 96,
    info: '把酒花加进冷却后的酒液，避开煮沸。精油得以保留，几乎没有新的热异构化。',
  },
]
export const finishes = [
  {
    title: '过滤拉格',
    note: '清澈金黄',
    color: '#edaa29',
    haze: 0.09,
    beer: 'pilsner',
    info: '低温熟成后过滤掉部分酵母与浑浊物，视线能穿过酒杯。过滤和杀菌是两件不同的事。',
  },
  {
    title: '浑浊 IPA',
    note: '雾状橙金',
    color: '#e79429',
    haze: 0.85,
    beer: 'ipa',
    info: '酒花多酚与麦芽蛋白形成的细小复合物让光散射。减少过滤能保留雾感，单靠酵母悬浮难以解释稳定浑浊。',
  },
  {
    title: '修道院啤酒',
    note: '深褐与细泡',
    color: '#702712',
    haze: 0.48,
    beer: 'quad',
    info: '保留或补充活酵母和少量可发酵糖，密封后二次发酵产生的二氧化碳溶入酒中，瓶底常留下一层沉淀。',
  },
]
export function maltAt(temp) {
  const t = (temp - 80) / 145
  const kind = roasts.filter((b) => b.at <= temp).at(-1) || roasts[0]
  const index = Math.max(0, roasts.indexOf(kind)),
    next = roasts[index + 1]
  const f = next ? (temp - kind.at) / (next.at - kind.at) : Math.max(0, (temp - 207) / 18)
  const channels = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16))
  const a = channels(kind.color),
    b = channels(next?.color || '#170d09')
  const color =
    '#' +
    a
      .map((x, i) =>
        Math.round(x + (b[i] - x) * f)
          .toString(16)
          .padStart(2, '0')
      )
      .join('')
  return { ...kind, color, strength: t }
}
export function mashAt(temp) {
  const f = (temp - 62) / 6
  const sugar = Math.round(83 - 25 * f)
  const title = temp <= 63 ? '偏干爽' : temp >= 67 ? '偏饱满' : '均衡酒体'
  const info =
    temp <= 63
      ? '偏低的温度给 β-淀粉酶更长的作用时间，更有利于产生麦芽糖。'
      : temp >= 67
        ? 'β-淀粉酶失活更快，留下较多的糊精和较饱满的口感。'
        : '两种酶在这一带共同作用，短糖与较长糊精都留下来。'
  return { sugar, dextrin: 100 - sugar, title, info }
}
export function yeastAt(temp) {
  const ale = temp >= 16,
    f = (temp - 7) / 17
  return {
    ale,
    speed: 0.34 + 0.66 * f,
    ester: Math.round(12 + f * f * 79),
    gas: Math.round(28 + f * 65),
    ethanol: Math.round(27 + f * 63),
    title: temp < 14 ? '拉格 · 冷发酵' : temp < 16 ? '温区交界' : temp < 22 ? '艾尔 · 温暖发酵' : '艾尔 · 偏暖',
    info:
      temp < 14
        ? '以低温拉格酵母为例，同一观察时间内气泡较少，果香酯通常较克制。低温发酵需要更长时间。'
        : temp < 16
          ? '这里接近两类传统温区的边缘。有些菌株仍然很活跃，不能只看温度判断发酵类型。'
          : '以产酯较明显的艾尔酵母为例，相同观察时间内糖消耗加快，果香酯的存在感更强。较高温度也可能带来不想要的杂味。',
  }
}
export function currentDemo(step, state) {
  const all = [
    maltAt(state.roast),
    mashAt(state.mash),
    additions[state.addition],
    yeastAt(state.temp),
    finishes[state.finish],
  ]
  return all[step]
}
