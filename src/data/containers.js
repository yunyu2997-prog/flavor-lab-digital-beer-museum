// 三个变量是相互独立的演示。储存指开封前，点击开封只回放机构动作。
// 冰水换热与光照系数是为比较趋势设置的参数，不能当作商品的实测值。
export const vessels = [
  {
    id: 'keg',
    name: '桶装现打',
    short: '钢桶',
    size: '2 L',
    tau: 32,
    color: '#b0c5d4',
    title: '不锈钢鲜啤桶',
    english: 'Steel Growler',
    seal: '酒头拉杆',
    isolation: '桶壁避光，分装会引入空气',
    thermal: '单层钢壁导热快，整桶酒量大，中心降温慢。',
    note: '现打后分装的鲜啤，冷藏并尽量在 24 至 72 小时内享用。密闭供气的商用整桶另有保鲜条件。',
    tip: '先冷却整桶，再接上酒头，减少出酒时的泡沫。',
    beer: 'pilsner',
  },
  {
    id: 'glass',
    name: '玻璃瓶装',
    short: '玻璃瓶',
    size: '330 mL',
    tau: 16,
    color: '#eeb561',
    title: '长颈玻璃瓶',
    english: 'Glass Bottle',
    seal: '皇冠瓶盖',
    isolation: '玻璃阻气，密封取决于瓶盖',
    thermal: '厚玻璃传热较慢，离开冰水后也能缓冲温度变化。',
    note: '若配方留有活酵母和可发酵糖，酒可在瓶中二次发酵。适合陈年的深色强艾尔还会逐渐发展出干果香。',
    tip: '避光直立存放。倒酒时将酵母沉淀留在瓶底，或按风格轻摇混匀。',
    beer: 'quad',
  },
  {
    id: 'can',
    name: '铝制听装',
    short: '铝罐',
    size: '330 mL',
    tau: 10,
    color: '#7bc5b2',
    title: '铝制易拉罐',
    english: 'Aluminium Can',
    seal: '内留式拉环',
    isolation: '双重卷封，完整罐壁阻隔氧气',
    thermal: '罐壁薄，铝的导热率高。相同容量在冰水中降温快，回温也快。',
    note: '封口良好时，外界氧气很难进入。灌装时残留的氧仍会影响风味，酒花的果香也会随时间变淡。',
    tip: '香气鲜明的 IPA 适合低温保存，趁新鲜感受挥发性香气。',
    beer: 'ipa',
  },
]

export const glassTypes = [
  { id: 'brown', name: '棕色', swatch: '#9a531e', sensitivity: 0.072, filter: [1, 0.39, 0.095] },
  { id: 'green', name: '绿色', swatch: '#568349', sensitivity: 0.68, filter: [0.32, 0.82, 0.21] },
  { id: 'clear', name: '透明', swatch: '#bac8ce', sensitivity: 1, filter: [1, 0.94, 0.78] },
]

export const defaultLab = { light: 25, minutes: 15, days: 2, glass: 0 }
export const cooling = (vessel, minutes) => 1 + 21 * Math.exp(-minutes / vessel.tau)
export const formatAge = (days) => {
  const months = Math.floor(days / 30)
  if (!months) return days + ' 天'
  return months + ' 个月' + (days % 30 ? ' ' + (days % 30) + ' 天' : '')
}

export function storage(id, days) {
  if (id === 'keg') {
    if (days <= 3) return ['黄金 72 小时', days === 3 ? '已到建议鲜饮窗口的上限' : '分装后冷藏，尽早享用']
    return ['已过鲜饮期', '分装时混入的氧会加快风味流失']
  }
  if (id === 'glass') {
    if (days <= 7) return ['瓶中二次发酵', '含活酵母的配方可继续产气']
    if (days <= 30) return ['瓶中熟成', '酵母逐渐沉降，气泡融入酒液']
    if (days <= 180) return ['风味演化', '适合陈年的酒款开始变得圆润']
    return ['陈年演化', '深色强艾尔可发展出干果香']
  }
  if (days <= 30) return ['密封隔氧', '低氧灌装能更好地留住花果香']
  if (days <= 120) return ['隔氧保鲜', '良好卷封限制外界氧气进入']
  if (days <= 365) return ['酒花香减弱', '即使密封，挥发性香气也会变化']
  return ['香气衰减', '避光隔氧也无法阻止风味老化']
}

export function simulate({ light, minutes, days, glass }) {
  return vessels.map((vessel) => {
    const risk = vessel.id === 'glass' ? light * 0.01 * glassTypes[glass].sensitivity : 0
    const t = cooling(vessel, minutes)
    return {
      ...vessel,
      t,
      risk,
      dew: Math.min(1, Math.max(0, (14 - t) / 10)),
      lightStatus:
        vessel.id !== 'glass'
          ? '100% 遮光'
          : risk < 0.001
            ? '未受光照'
            : risk < 0.08
              ? '光解轻微'
              : risk < 0.35
                ? '日光臭风险'
                : '日光臭高风险',
      age: storage(vessel.id, days),
    }
  })
}
