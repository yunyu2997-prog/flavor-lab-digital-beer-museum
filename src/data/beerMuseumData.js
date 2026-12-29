import { brandGuide } from './brandGuide.js'

// 馆藏配方是风格示例。地点表示叙事锚点，各品牌另列酿造地和年份的口径。
// 四个数依次是总喜爱、新手、老饕、聚会维度的策展示例票。与真实干杯分开存储。
function brand(id, name, englishName, foundedYear, yearNote, place, flagship, flavor, benchmark) {
  return {
    id,
    name,
    englishName,
    foundedYear,
    yearNote,
    place,
    flagship,
    flavor,
    benchmark,
    ...brandGuide[id],
  }
}
function frame(year, title, story, illustration) {
  return { year, title, story, illustration }
}
function water(place, hardness, level, note, source) {
  return { place, hardness, level, note, source }
}
export const fermentationGroups = ['下发酵拉格', '上发酵艾尔', '自然野生发酵']
const [lager, ale, wild] = fermentationGroups

const collection = [
  {
    id: 'pilsner',
    name: '捷克皮尔森',
    englishName: 'Czech Pilsner',
    country: '捷克',
    city: '皮尔森',
    cityEn: 'Plzeň',
    coordinates: [49.74, 13.37],
    fermentationType: lager,
    fermentationTemp: '7–12°C 低温慢酵',
    temperatureBand: [7, 12],
    abv: 4.4,
    ibu: 35,
    ogPlato: 11.8,
    srm: 4,
    srmColor: '#FFA605',
    turbidity: 0.04,
    iconicBrands: [
      brand(
        'urquell',
        '皮尔森欧克',
        'Pilsner Urquell',
        1842,
        '首酿',
        '皮尔森',
        'Pilsner Urquell',
        '先是面包芯的甜香，萨兹的草本苦韵收在舌根。',
        [884, 834, 852, 866]
      ),
      brand(
        'budvar',
        '百威布杰约维采',
        'Budweiser Budvar',
        1895,
        '酒厂创立',
        '捷克布杰约维采',
        'Budvar Original',
        '麦芽像新鲜面包，酒体圆润，尾段有一点干草香。',
        [674, 781, 660, 806]
      ),
    ],
    foamTitle: '一串白色气泡从哪里来',
    foamProfile: {
      type: 'pilsner-crisp',
      color: '#FFFCF4',
      baseHeight: 0.12,
      maxShakeHeight: 0.27,
      decayRate: 0.48,
      bubbleDirection: 'vertical-streams',
      lacing: true,
      scienceNote:
        '杯底微小凹点留住气体，二氧化碳在同一处连续成核，排成向上的细链。麦芽蛋白和酒花苦味物质帮助泡膜保持挺度。',
    },
    scienceDeepDive: {
      yeastMechanism:
        '拉格酵母在较低温度下缓慢消耗麦芽糖，果香酯的存在感较弱。主发酵结束后，酵母还能把带黄油气味的双乙酰还原成气味更弱的物质。',
      colorAndMalt:
        '浅色皮尔森麦芽烘干时褐变有限。部分醪液经煮沸再回混，局部加热促进糖与氨基化合物发生美拉德反应，金色酒体中多了烤面包香。',
      waterChemistry:
        '当地软水的碱度也低，浅色麦芽更容易把糖化醪带到合适的酸度。硫酸根较少，苦味边缘较为柔和，仍能感到清晰的收口。',
      hopsProfile:
        '萨兹 Saaz 的油中有法呢烯和葎草烯。前者常与青绿草本联想相连，后者提供木质辛香，少量芳樟醇带出柔和花香。',
    },
    water: water(
      '皮尔森',
      '极软水',
      1,
      '低碱度与低硫酸根让浅色麦芽和细致苦味同时显现。',
      'https://www.prazdroj.cz/en/our-story/history'
    ),
    aromaNotes: ['烤面包', '麦芽', '白花', '青草'],
    hopsOrigin: '捷克 · 萨兹',
    bestContainer: '桶装现打 · 皮尔森高脚杯',
    containerReason: '酒头控制泡层，窄底高杯能看清杯底泡链，杯口保留细密白沫。',
    storyChapters: [
      frame(
        1839,
        '市民合建一座酒厂',
        '皮尔森的市民决定共同建造酒厂。城外的砂岩地层便于开凿冰窖，一条通往低温酿造的路由此打开。',
        'city'
      ),
      frame(
        1842,
        '金色第一次透过玻璃',
        '10 月 5 日，巴伐利亚酿酒师约瑟夫·格罗尔酿下首批新酒。浅色麦芽、当地软水和低温发酵带来明亮金黄，透明玻璃杯让色泽也成了卖点。',
        'glass'
      ),
      frame(
        1895,
        '另一座捷克城市的金色',
        '南波希米亚的捷克布杰约维采成立捷克股份酿酒厂，后来发展为 Budvar。两座城市用同一类原料，呈现了不同的麦芽厚度与苦味。',
        'barrels'
      ),
    ],
    source: 'https://www.bjcp.org/style/2021/3/3B/czech-premium-pale-lager/',
    references: [
      [
        '皮尔森欧克 · 1842 年的变化',
        'https://live.pilsnerurquell.com/stories/how-pilsner-urquell-changed-beer-forever/',
      ],
      ['Budvar · 酒厂与城市', 'https://budweiserbudvar.com/brewery/'],
    ],
  },
  {
    id: 'japan',
    name: '日式干爽拉格',
    englishName: 'Japanese Rice Lager',
    country: '日本',
    city: '东京',
    cityEn: 'Tokyo',
    coordinates: [35.67, 139.65],
    fermentationType: lager,
    fermentationTemp: '8–12°C 低温发酵',
    temperatureBand: [8, 12],
    abv: 5.0,
    ibu: 18,
    ogPlato: 11.4,
    srm: 3,
    srmColor: '#F4B731',
    turbidity: 0.026,
    iconicBrands: [
      brand(
        'asahi',
        '朝日超爽',
        'Asahi Super Dry',
        1889,
        '大阪麦酒创立',
        '大阪',
        'Asahi Super Dry',
        '谷物香轻，气泡感鲜明，一口咽下很快收干。',
        [931, 939, 561, 981]
      ),
      brand(
        'sapporo',
        '札幌',
        'Sapporo',
        1876,
        '开拓使麦酒酿造所设立',
        '札幌',
        'Sapporo Premium',
        '淡淡的谷物甜感和轻盈的苦味在末段相遇。',
        [817, 874, 577, 910]
      ),
      brand(
        'kirin',
        '麒麟一番榨',
        'Kirin Ichiban',
        1907,
        '麒麟麦酒公司成立',
        '横滨',
        'Kirin Ichiban',
        '日本版以全麦芽和头道麦汁见长，麦香比干爽型更饱满。',
        [856, 891, 696, 908]
      ),
    ],
    foamTitle: '轻盈酒体上的细白泡冠',
    foamProfile: {
      type: 'pilsner-crisp',
      color: '#FFFEF6',
      baseHeight: 0.1,
      maxShakeHeight: 0.23,
      decayRate: 0.64,
      bubbleDirection: 'vertical-streams',
      lacing: false,
      scienceNote:
        '这杯含米配方碳酸感较强，细泡上行很快。米替代部分大麦芽时，能稳定泡膜的麦源蛋白也可能减少，薄白泡层回落较快。',
    },
    scienceDeepDive: {
      yeastMechanism:
        '干爽感与较高的发酵度有关。酵母把更多可利用糖转为乙醇与二氧化碳，残余甜感低，碳酸的刺激更突出。用米与否并不能单独决定干爽度。',
      colorAndMalt:
        '浅焙麦芽负责谷物底香，米贡献淀粉，带入的深色美拉德产物很少。麦汁呈稻草金，烘烤气息轻。日本版一番榨是同场对照的全麦芽拉格。',
      waterChemistry:
        '东京自来水平均硬度约 60 mg/L。低到中等硬度的水能给轻盈酒体留出空间，酒厂还会按目标风味调整钙、氯离子和硫酸根。',
      hopsProfile:
        '以德系哈拉道酒花作配方示例。少量芳樟醇贡献白花香，葎草烯带来木香，较低投量让米和麦芽的清甜留在前景。',
    },
    water: water(
      '东京供水',
      '偏软水',
      2,
      '东京水道局报告的龙头水平均硬度约 60 mg/L，水源与地区间有差别。',
      'https://www.waterworks.metro.tokyo.lg.jp/faq/qa-21/'
    ),
    aromaNotes: ['米香', '脆饼', '淡花香', '清冽'],
    hopsOrigin: '哈拉道传统香花 · 对照',
    bestContainer: '冷藏听装 · 直身品脱杯',
    containerReason: '薄壁铝罐在冰水中降温快，避光密封，倒入直身杯可以观察持续上升的细泡。',
    storyChapters: [
      frame(
        1876,
        '北海道的冷窖',
        '开拓使麦酒酿造所在札幌开业。从德国带回来的酿造技术与北海道的冷凉气候相遇，拉格在日本有了本地生产的起点。',
        'city'
      ),
      frame(
        1987,
        '「辛口」成为选择',
        '朝日推出 Super Dry，把咽下后的利落感放在风味中心。这个日语中的「辛」指干爽收口，和辣椒的刺激并没有关系。',
        'can'
      ),
      frame(
        1990,
        '头道麦汁的另一条路',
        '麒麟推出一番榨，以过滤得到的第一道麦汁为卖点。将它与米辅料干爽拉格并排，可以辨别原料与麦汁选择对麦香的不同影响。',
        'kettle'
      ),
    ],
    source: 'https://www.bjcp.org/style/2021/2/2A/international-pale-lager/',
    references: [
      ['札幌 · 品牌沿革', 'https://www.sapporobeer.com/our-history'],
      ['朝日 · Super Dry 的诞生', 'https://www.asahigroup-holdings.com/en/rd/product/superdry.html'],
      ['朝日 · 企业史', 'https://www.asahigroup-holdings.com/en/company/history/'],
      ['麒麟 · 公司沿革', 'https://www.kirinholdings.com/en/company/history/1885_1949/'],
      ['麒麟 · 全麦芽头道麦汁', 'https://www.kirinichiban.com/product/'],
      ['麒麟 · 一番榨', 'https://www.kirinholdings.com/en/investors/files/pdf/kirinreport2015e.pdf#page=16'],
    ],
  },
  {
    id: 'china',
    name: '中国经典拉格与精酿演进',
    shortName: '中国拉格与精酿',
    englishName: 'Chinese Lager & Craft',
    country: '中国',
    city: '青岛',
    cityEn: 'Qingdao',
    coordinates: [36.06, 120.38],
    fermentationType: lager,
    fermentationTemp: '8–13°C 低温主酵',
    temperatureBand: [8, 13],
    abv: 4.3,
    ibu: 16,
    ogPlato: 10.0,
    srm: 3,
    srmColor: '#FBB129',
    turbidity: 0.052,
    iconicBrands: [
      brand(
        'tsingtao',
        '青岛啤酒',
        'Tsingtao',
        1903,
        '酒厂创立',
        '青岛',
        '青岛啤酒经典',
        '清淡麦香带一点谷物甜感，余味干净，苦度克制。',
        [928, 925, 555, 978]
      ),
      {
        ...brand(
          'great-leap',
          '大跃啤酒',
          'Great Leap Brewing',
          2010,
          '北京创立',
          '北京',
          '蜂蜜麻金艾尔 · Honey Ma Gold',
          '花椒的柑橘辛香托起蜜香，收口微麻，是本土原料的艾尔对照。',
          [594, 593, 887, 684]
        ),
        fermentationType: ale,
      },
      {
        ...brand(
          'master-gao',
          '高大师',
          'Master Gao',
          2008,
          '品牌前身创立',
          '南京',
          '婴儿肥 IPA',
          '柑橘皮与树脂感跟着酒花苦味到来，麦香托住余韵。',
          [569, 464, 841, 562]
        ),
        fermentationType: ale,
      },
    ],
    foamTitle: '清亮酒体上的薄白层',
    foamProfile: {
      type: 'pilsner-crisp',
      color: '#FFF9ED',
      baseHeight: 0.11,
      maxShakeHeight: 0.235,
      decayRate: 0.52,
      bubbleDirection: 'vertical-streams',
      lacing: true,
      scienceNote:
        '展杯选用过滤型浅色拉格。澄清后悬浮颗粒少，杯底微孔形成的气泡链格外清晰。泡膜排液后，少量泡沫仍会黏在杯壁。',
    },
    scienceDeepDive: {
      yeastMechanism:
        '这杯以青岛式淡色拉格为例。低温发酵使部分果香酯的生成较少，熟成时酵母继续清理双乙酰。大跃和高大师在此展示中国精酿的艾尔支线。',
      colorAndMalt:
        '浅色麦芽在干燥时形成少量美拉德产物，贡献谷壳与面包香。搭配浅色辅料，酒色不会因重焙麦芽而变深。清亮程度还受澄清和过滤影响。',
      waterChemistry:
        '青岛市区供水有多种来源，公开问答曾给出约 220–300 mg/L 的硬度范围。城市自来水和酒厂处理后的酿造水要分开看，后者会依配方调整碱度和矿物盐。',
      hopsProfile:
        '国产青岛大花可带出朴素的草本与木质底香。酒花油中月桂烯偏青绿，葎草烯偏木质。对照大跃的花椒香，注意辛香也可以来自酒花以外的植物。',
    },
    water: water(
      '青岛市区供水',
      '偏硬水',
      4,
      '市区供水公开案例约 220–300 mg/L。酒厂可处理原水，展杯不套用这个数值。',
      'https://www.qingdaonews.com/wap/2021-04/13/content_22665222.htm'
    ),
    aromaNotes: ['谷物', '淡麦芽', '草本', '清爽'],
    hopsOrigin: '中国 · 青岛大花',
    bestContainer: '避光瓶装或听装 · 拉格杯',
    containerReason: '金属罐能阻挡光照。玻璃瓶宜避光，倒入收口稍窄的杯中可以集中轻柔麦香。',
    storyChapters: [
      frame(
        1903,
        '海港里的德式酒厂',
        '8 月，德国和英国商人在青岛创立日耳曼啤酒公司青岛股份公司。德式酿造设备与工艺随海运进入港城，次年酒厂投产。',
        'harbor'
      ),
      frame(
        2008,
        '南京的家庭酿造者',
        '高大师的创业起点在南京。2011 年，高岩出版《喝自己酿的啤酒》，把个人摸索的经历带给更多中文读者。',
        'book'
      ),
      frame(
        2010,
        '胡同里的花椒与蜂蜜',
        '大跃在北京起步，把花椒、蜂蜜等本地原料带进艾尔。把这条支线与清亮拉格放在一起，能看到中国精酿如何拓宽风味边界。',
        'hops'
      ),
    ],
    source: 'https://www.bjcp.org/style/2021/2/2A/international-pale-lager/',
    references: [
      [
        '商务部 · 青岛啤酒',
        'https://lzhbwg.mofcom.gov.cn/edi_ecms_web_front/thb/detail/fb9a950898c448769de8e61172df6e17',
      ],
      ['青岛日报 · 1903 年建厂', 'https://www.dailyqd.com/arc/2014-08/14/content_109373.htm'],
      ['北京精酿展 · 大跃', 'https://www.bjbrew.com/en/exDetail.aspx?exid=194'],
      ['北京精酿展 · 高大师', 'https://www.bjbrew.com/exDetail.aspx?exid=304'],
    ],
  },
  {
    id: 'stout',
    name: '爱尔兰氮气干世涛',
    englishName: 'Irish Dry Stout',
    country: '爱尔兰',
    city: '都柏林',
    cityEn: 'Dublin',
    coordinates: [53.34, -6.26],
    fermentationType: ale,
    fermentationTemp: '17–21°C 温和发酵',
    temperatureBand: [17, 21],
    abv: 4.2,
    ibu: 45,
    ogPlato: 10.4,
    srm: 38,
    srmColor: '#140A05',
    turbidity: 0.98,
    iconicBrands: [
      brand(
        'guinness',
        '健力士',
        'Guinness',
        1759,
        '签下酒厂租约',
        '都柏林',
        'Guinness Draught',
        '氮气带来绵密口感，细泡之下是烤大麦、黑咖啡和干爽尾韵。',
        [972, 696, 911, 873]
      ),
      brand(
        'murphy',
        '墨菲',
        "Murphy's",
        1856,
        '酒厂创立',
        '科克',
        'Murphy’s Irish Stout',
        '可可和焦糖香柔和，焦苦感较轻，泡层像奶油。',
        [607, 697, 754, 643]
      ),
    ],
    foamTitle: '气泡为什么向下走',
    foamProfile: {
      type: 'nitro-cascade',
      color: '#E8D8C3',
      baseHeight: 0.22,
      maxShakeHeight: 0.38,
      decayRate: 0.08,
      bubbleDirection: 'downward-wall',
      lacing: true,
      scienceNote:
        '氮气难溶，释压时形成大量细泡。宽口品脱杯中央的气泡带着酒液上升，沿壁回流的液体拖着微泡下沉，最后留下米黄色的绵密泡冠。',
    },
    scienceDeepDive: {
      yeastMechanism:
        '艾尔酵母代谢可发酵糖，生成乙醇、二氧化碳与少量酯。烤大麦的焦苦与较低残糖让收口显干。氮气主要在包装和出酒时引入。',
      colorAndMalt:
        '未发芽大麦重度烘烤后，美拉德褐变与更高温的热解共同加深颜色。吡嗪等挥发物带来坚果与烤谷物联想，迎光看还能发现暗红边缘。',
      waterChemistry:
        '都柏林不同水源的矿物组成有差异。传统深色配方中，水的碱度能缓冲烘烤谷物的酸性。健力士标明取水自威克洛山区，不能直接套用全市供水的平均值。',
      hopsProfile:
        '东肯特戈尔丁 EKG 是英式花香的对照样本。葎草烯与石竹烯带出木质、辛香，煮沸异构化的 α-酸提供与烘烤苦味不同的苦韵。',
    },
    water: water(
      '都柏林 · 莱克斯利普水源',
      '中等硬度',
      3,
      '具体读数随供水区而变。健力士取水自威克洛山区，烘焙谷物的酸度更要结合碱度看。',
      'https://www.guinness-storehouse.com/en/guinness-ingredients-experience/water'
    ),
    aromaNotes: ['烘焙咖啡', '黑巧克力', '烤大麦', '焦糖微苦'],
    hopsOrigin: '东肯特戈尔丁 · 对照',
    bestContainer: '氮气桶装或内置氮气球听装 · 品脱杯',
    containerReason: '酒头限流片或罐内小球在释压时促成细泡。宽口杯让贴壁下沉的瀑布更易观察。',
    storyChapters: [
      frame(
        1759,
        '九千年的一纸租约',
        '12 月 31 日，亚瑟·健力士在都柏林圣詹姆斯门签下长达 9,000 年的酒厂租约。今天的氮气生啤，当时还要再等整整两个世纪。',
        'book'
      ),
      frame(
        1959,
        '换一种气体倒酒',
        '为了让桶中的世涛稳定地倒出绵密泡沫，迈克尔·阿什和团队发展了混合气体出酒技术。健力士生啤在酒厂两百周年亮相。',
        'glass'
      ),
      frame(
        1988,
        '把酒头藏进铝罐',
        '罐内的氮气装置随开罐压差释放细流，激起大量微泡。酒吧里由酒头完成的动作，在家打开铝罐也能重现。',
        'can'
      ),
    ],
    source: 'https://www.bjcp.org/style/2021/15/15B/irish-stout/',
    references: [
      [
        '都柏林 · 莱克斯利普供水区',
        'https://www.echo.ie/calls-for-water-filtration-at-source-of-water-supply/',
      ],
      ['健力士 · 生啤与九千年租约', 'https://www.guinness.com/en/beers/guinness-draught'],
      [
        '健力士 · 罐内氮气装置',
        'https://www.guinness.com/en/our-craft/guinness-innovation/guinness-microdraught',
      ],
      [
        '科克市 · 墨菲酒厂',
        'https://www.corkcity.ie/en/cork-heritage-open-day/buildings/commercial-buildings/heineken-ireland-murphy-s-brewery/',
      ],
      ['品脱杯中的气泡回流', 'https://pure.hud.ac.uk/en/publications/why-do-bubbles-in-guinness-sink/'],
    ],
  },
  {
    id: 'ipa',
    name: '美式浑浊 IPA',
    englishName: 'Hazy / New England IPA',
    country: '美国',
    city: '佛蒙特',
    cityEn: 'Vermont',
    coordinates: [44.55, -72.57],
    fermentationType: ale,
    fermentationTemp: '18–22°C 上发酵',
    temperatureBand: [18, 22],
    abv: 6.8,
    ibu: 45,
    ogPlato: 16.4,
    srm: 6,
    srmColor: '#F39B23',
    turbidity: 0.89,
    iconicBrands: [
      brand(
        'tree-house',
        '树屋',
        'Tree House',
        2011,
        '酒厂创立',
        '马萨诸塞州',
        'Julius',
        '像新剥的甜橙，芒果和桃子香藏在柔软酒体里。',
        [899, 672, 987, 777]
      ),
      brand(
        'sierra',
        '内华达山脉',
        'Sierra Nevada',
        1980,
        '酒厂创立',
        '加利福尼亚州',
        'Hazy Little Thing',
        '热带果汁和橘皮的香气里透出一点松针感。',
        [836, 704, 869, 803]
      ),
      brand(
        'goose',
        '鹅岛',
        'Goose Island',
        1988,
        '酒馆开业',
        '芝加哥',
        'Hazy Beer Hug',
        '桃、芒果和柑橘香气叠在轻柔的苦味之上。',
        [772, 749, 692, 813]
      ),
    ],
    foamTitle: '混浊与泡沫有何关系',
    foamProfile: {
      type: 'pilsner-crisp',
      color: '#FFF1D6',
      baseHeight: 0.105,
      maxShakeHeight: 0.245,
      decayRate: 0.37,
      bubbleDirection: 'vertical-streams',
      lacing: true,
      scienceNote:
        '小麦、燕麦等带来的蛋白质和酒花多酚会形成悬浮复合物，散射光线，遮住深处的泡链。泡膜里的部分蛋白又能延缓泡层破裂。',
    },
    scienceDeepDive: {
      yeastMechanism:
        '部分艾尔酵母在发酵中产生带梨、桃联想的酯，还能把酒花中的香叶醇转化为香茅醇。两条路径叠加，使香气有果汁般的层次。',
      colorAndMalt:
        '浅焙麦芽只有温和的美拉德褐变。麦汁本身偏金色，蛋白与多酚形成的微粒让光线多次散射，视觉上更接近不透明的橙汁。',
      waterChemistry:
        '以佛蒙特州伯灵顿供水报告为例，硬度约 64 mg/L。酿造时可调整氯离子和硫酸根的平衡，用较圆润的口感衬托酒花果香。',
      hopsProfile:
        '西楚 Citra 和马赛克 Mosaic 常用于晚投或干投。芳樟醇和香叶醇带来柑橘花香，极低浓度的挥发性硫醇也能贡献葡萄柚或百香果气息。',
    },
    water: water(
      '佛蒙特 · 伯灵顿',
      '中等偏软',
      2,
      '供水报告约 64 mg/L。配方中调整氯离子与硫酸根，可改变果汁感和苦感的平衡。',
      'https://burlingtonvt.gov/DocumentCenter/View/2728/2023-Consumer-Confidence-Report-PDF#page=6'
    ),
    aromaNotes: ['葡萄柚', '芒果', '百香果', '甜橙'],
    hopsOrigin: '西楚与马赛克',
    bestContainer: '低氧冷藏听装 · 郁金香杯',
    containerReason: '完整铝罐阻光，低氧灌装减少新鲜酒花香的损失。郁金香杯内收的杯沿能聚拢香气。',
    storyChapters: [
      frame(
        1822,
        '驶向印度的淡色艾尔',
        '东印度公司的贸易让伯顿的酿酒人看到了新市场。英国已经向印度运送多种啤酒，较强的投花只是远洋运输故事的一部分。',
        'harbor'
      ),
      frame(
        2003,
        '佛蒙特州的一间酒馆',
        '约翰和珍·金米奇在沃特伯里开办 The Alchemist。后来，Heady Topper 让人记住厚实的酒花果香和未经过滤的酒体。',
        'city'
      ),
      frame(
        2011,
        '装进罐里的新英格兰',
        'The Alchemist 启用生产型酒厂，树屋也在马萨诸塞州起步。新英格兰的酒厂把酒花香推到前台，浑浊逐渐成为可辨认的风格特征。',
        'can'
      ),
    ],
    source: 'https://www.bjcp.org/style/2021/21/21C/hazy-ipa/',
    references: [
      ['牛津啤酒词典 · IPA 的航路', 'https://www.beerandbrewing.com/dictionary/MPYebz08UV'],
      ['The Alchemist · 佛蒙特州', 'https://alchemistbeer.com/story/'],
      ['树屋 · Julius', 'https://treehousebrew.com/julius-ipa'],
      ['内华达山脉 · Hazy Little Thing', 'https://sierranevada.com/brews/hazy-little-thing'],
      ['鹅岛 · 1988 年的酒馆', 'https://www.gooseisland.com/about'],
      ['鹅岛 · Hazy Beer Hug', 'https://www.gooseisland.com/beers/hazy-beer-hug'],
    ],
  },
  {
    id: 'quad',
    name: '比利时修道院四料',
    englishName: 'Trappist Quadrupel',
    country: '比利时',
    city: '奇美',
    cityEn: 'Chimay',
    coordinates: [50.04, 4.31],
    fermentationType: ale,
    fermentationTemp: '18–26°C 酵母升温发酵',
    temperatureBand: [18, 26],
    abv: 10.5,
    ibu: 26,
    ogPlato: 22,
    srm: 20,
    srmColor: '#77250D',
    turbidity: 0.53,
    iconicBrands: [
      brand(
        'rochefort',
        '罗什福尔 10 号',
        'Rochefort 10',
        1595,
        '修道院酿造见于文献',
        '罗什福尔',
        'Trappistes Rochefort 10',
        '深棕色酒液带巧克力与香辛料气息，酒精提供温热尾韵。',
        [784, 421, 962, 432]
      ),
      brand(
        'chimay',
        '智美蓝帽',
        'Chimay Blue',
        1862,
        '修士开始酿酒',
        '奇美',
        'Chimay Grande Réserve',
        '干果、焦糖和酵母的微辛香气层次分明。',
        [817, 482, 918, 540]
      ),
      brand(
        'westvleteren',
        '西弗莱特伦',
        'Westvleteren',
        1839,
        '取得酿造许可',
        '西弗莱特伦',
        'Westvleteren 12',
        '无花果、葡萄干与烤面包边交织，余味比闻起来更干。',
        [676, 346, 998, 308]
      ),
    ],
    foamTitle: '圣杯上的米色云顶',
    foamProfile: {
      type: 'belgian-dome',
      color: '#F8DCB4',
      baseHeight: 0.14,
      maxShakeHeight: 0.36,
      decayRate: 0.18,
      bubbleDirection: 'turbulent-rise',
      lacing: true,
      scienceNote:
        '瓶内再发酵产生的二氧化碳溶入酒液。倒酒或摇晃时，大量气泡托起泡沫，在宽口圣杯上堆起柔软的云顶。高酒精度本身并不利于持泡。',
    },
    scienceDeepDive: {
      yeastMechanism:
        '比利时艾尔酵母在高浓度麦汁中会形成果香酯和香辛料般的酚。简单糖提高可发酵比例，让高酒精度的酒也能有相对干爽的尾韵。',
      colorAndMalt:
        '深色糖浆、深色麦芽都可能贡献褐色。糖和氨基化合物参与美拉德反应，糖本身高温分解也能形成焦糖香。四料这个名字并不指定麦芽数量。',
      waterChemistry:
        '奇美一处供水区报告为 26.7 法国度，折合约 267 mg/L。深色原料能增加醪液酸度，碳酸氢根提供缓冲，实际配方还需考虑原水碱度。',
      hopsProfile:
        '以施蒂利亚戈尔丁为例，葎草烯和石竹烯带出温和木香与辛香。低调的酒花苦韵平衡糖浆甜感，让果干与酵母香留在中心。',
    },
    water: water(
      '奇美 · Saint-Remy 供水区',
      '硬水',
      4,
      '瓦隆大区 2024 年样本为 26.7 法国度，约 267 mg/L。它代表一个供水区。',
      'https://cartodoc.wallonie.be/documents/Edition/ZDE/Fiche_ZDE/rapport_qualite_ZRECH1_2024.html'
    ),
    aromaNotes: ['葡萄干', '熟李子', '焦糖', '香辛料'],
    hopsOrigin: '施蒂利亚戈尔丁',
    bestContainer: '瓶中二次发酵 · 宽口圣杯',
    containerReason: '适合瓶中发酵的耐压包装保留二氧化碳和酵母。宽杯腹方便感受酒液回温后渐次释放的深色果香。',
    storyChapters: [
      frame(
        1839,
        '修道院收到酿酒许可',
        '西弗莱特伦圣西克斯图斯修道院收到国王利奥波德一世签署的酿酒许可。后来被称作十二号的深色强艾尔，出自这座修道院。',
        'book'
      ),
      frame(
        1948,
        '从圣诞酒到蓝帽',
        '奇美的修士为节庆酿了一款深色啤酒。自 1956 年起，人们用蓝色瓶盖认出它。节日限定由此成了日后熟悉的智美蓝帽。',
        'abbey'
      ),
      frame(
        1950,
        '十号与麦汁的重量',
        '20 世纪 50 年代初，罗什福尔推出十号。瓶上的数字源自旧时的麦汁密度单位，同酒精体积百分比是两种不同的量。',
        'barrels'
      ),
    ],
    source: 'https://www.bjcp.org/style/2021/26/26D/belgian-dark-strong-ale/',
    references: [
      ['罗什福尔 · 酿造史', 'https://www.trappistes-rochefort.com/en/the-brewery/'],
      ['罗什福尔 · 十号', 'https://www.trappistes-rochefort.com/en/beer/rochefort-10/'],
      ['奇美 · 修道院沿革', 'https://chimay.com/en/discover/'],
      ['西弗莱特伦 · 许可档案', 'https://www.trappistwestvleteren.be/en/history'],
    ],
  },
  {
    id: 'weiss',
    name: '德式小麦白啤',
    englishName: 'Hefeweizen',
    country: '德国',
    city: '慕尼黑',
    cityEn: 'Munich',
    coordinates: [48.13, 11.58],
    fermentationType: ale,
    fermentationTemp: '17–22°C 上发酵',
    temperatureBand: [17, 22],
    abv: 5.2,
    ibu: 12,
    ogPlato: 12.4,
    srm: 3,
    srmColor: '#FFC348',
    turbidity: 0.57,
    iconicBrands: [
      brand(
        'paulaner',
        '柏龙',
        'Paulaner',
        1634,
        '酿酒活动见于文献',
        '慕尼黑',
        'Hefe-Weißbier Naturtrüb',
        '熟香蕉的甜香与丁香辛香相接，小麦口感柔和。',
        [886, 927, 789, 901]
      ),
      brand(
        'franziskaner',
        '教士',
        'Franziskaner',
        1363,
        '酒厂最早记载',
        '慕尼黑',
        'Hefe-Weissbier Naturtrüb',
        '柑橘、香蕉和酵母香交织，泡头蓬松。',
        [785, 884, 744, 879]
      ),
      brand(
        'weihenstephan',
        '维恩施蒂芬',
        'Weihenstephaner',
        1040,
        '酒厂纪年',
        '弗赖辛',
        'Hefeweissbier',
        '细致的丁香和香蕉香气下有清新的面包味。',
        [802, 861, 920, 805]
      ),
    ],
    foamTitle: '麦香上方的白色高帽',
    foamProfile: {
      type: 'belgian-dome',
      color: '#FFF9E8',
      baseHeight: 0.17,
      maxShakeHeight: 0.33,
      decayRate: 0.23,
      bubbleDirection: 'turbulent-rise',
      lacing: true,
      scienceNote:
        '小麦和大麦中的泡沫活性蛋白在气液交界处形成薄膜。较高的碳酸化水平提供源源不断的气泡，消退时常能看到一圈圈挂杯痕迹。',
    },
    scienceDeepDive: {
      yeastMechanism:
        '小麦啤酒酵母能产生带香蕉香的乙酸异戊酯，还能把麦芽中的阿魏酸转化为闻起来像丁香的 4-乙烯基愈创木酚。两种香气可以同时来自发酵。',
      colorAndMalt:
        '浅焙小麦芽与大麦芽的美拉德褐变程度有限，保留面包芯般的谷物甜香。酵母和胶体散射光线，给金黄酒体覆上一层朦胧的白。',
      waterChemistry:
        '慕尼黑的供水富含钙镁。酿浅色麦汁时还要留意碳酸氢根造成的碱度，酒厂可以调整用水，让面包甜香和酵母的辛香互不遮盖。',
      hopsProfile:
        '哈拉道传统香花 Hallertauer Mittelfrüh 中的葎草烯与芳樟醇有木质和花香联想。投量克制，给酵母生成的香蕉、丁香香气让出空间。',
    },
    water: water(
      '慕尼黑市政供水',
      '硬水',
      4,
      '来自阿尔卑斯山前地区的原水富含钙镁，浅色酒还要单独考虑碱度。',
      'https://www.swm.de/wasser/wasserqualitaet'
    ),
    aromaNotes: ['香蕉', '丁香', '小麦', '白面包'],
    hopsOrigin: '德国 · 哈拉道传统香花',
    bestContainer: '未过滤瓶装 · 高身小麦杯',
    containerReason: '高挑杯身给泡冠留出空间。品鉴时可比较瓶底酵母沉淀加入前后的香气和浑浊程度。',
    storyChapters: [
      frame(
        1516,
        '法令中没有小麦',
        '巴伐利亚颁布酿酒原料法令，所列的是大麦、酒花与水。小麦本是重要的面包原料，能酿白啤逐渐成为少数人手中的特权。',
        'book'
      ),
      frame(
        1607,
        '慕尼黑建起白啤酒厂',
        '在原有棕啤酒厂之外，公爵开始兴建专门酿白啤的宫廷酒厂。它所在的地方，后来成了慕尼黑著名的宫廷啤酒屋。',
        'city'
      ),
      frame(
        1634,
        '修士的啤酒被写进档案',
        '慕尼黑酿酒人对修士售酒提出异议，给柏龙留下了早期文字记录。那时引起争议的是强啤酒，如今柏龙也以小麦白啤闻名。',
        'abbey'
      ),
    ],
    source: 'https://www.bjcp.org/style/2021/10/10A/weissbier/',
    references: [
      [
        '巴伐利亚酿酒协会 · 白啤史',
        'https://www.bayerisches-bier.de/bier-wissen/geschichte-des-weissbieres/',
      ],
      ['维恩施蒂芬 · 酒厂纪年', 'https://www.weihenstephaner.de/en/our-brewery/history'],
      ['柏龙 · 酿酒传统', 'https://www.paulaner.com/munichs-art-of-brewing'],
      ['教士 · 1363 年的记录', 'https://www.franziskaner-weissbier.de/franziskaner-brauerei'],
      ['牛津啤酒词典 · 小麦啤酒的香气', 'https://www.beerandbrewing.com/dictionary/9Al9LHtPlN'],
    ],
  },
  {
    id: 'lambic',
    name: '比利时传统兰比克',
    englishName: 'Lambic / Gueuze',
    country: '比利时',
    city: '布鲁塞尔',
    cityEn: 'Brussels',
    coordinates: [50.85, 4.35],
    fermentationType: wild,
    fermentationTemp: '12–22°C 酒窖季节示例',
    temperatureBand: [12, 22],
    abv: 6.0,
    ibu: 8,
    ogPlato: 13.6,
    srm: 5,
    srmColor: '#D98E31',
    turbidity: 0.27,
    iconicBrands: [
      brand(
        'cantillon',
        '康帝',
        'Cantillon',
        1900,
        '酒厂成立',
        '布鲁塞尔',
        'Gueuze 100% Lambic Bio',
        '柠檬皮和青苹果酸香之后，能闻到干草与木桶气息。',
        [737, 335, 993, 392]
      ),
      brand(
        'fonteinen',
        '三泉',
        '3 Fonteinen',
        1864,
        '最早可溯的客栈',
        '贝尔瑟尔',
        'Oude Geuze',
        '细泡紧密，酸苹果、谷物与陈木香一层层展开。',
        [688, 309, 976, 353]
      ),
      brand(
        'lindemans',
        '林德曼',
        'Lindemans',
        1822,
        '家族酿造起点',
        '弗莱岑贝克',
        'Oude Gueuze Cuvée René',
        '干爽酸感伴着熟苹果和酒窖香气，有别于甜型果啤。',
        [764, 539, 787, 599]
      ),
    ],
    foamTitle: '静止的原酒与跃动的贵兹',
    foamProfile: {
      type: 'lambic-fleeting',
      color: '#FFF2D9',
      baseHeight: 0.044,
      maxShakeHeight: 0.19,
      decayRate: 1.8,
      bubbleDirection: 'burst-rise',
      lacing: false,
      scienceNote:
        '原桶兰比克往往少气。年轻原酒与老酒混合后在瓶中继续发酵，便有贵兹的香槟般细泡。展杯模拟泡头快速回落的一例，实际贵兹也可持泡很久。',
    },
    scienceDeepDive: {
      yeastMechanism:
        '冷却中的麦汁接触环境微生物，随后由不同酵母和细菌相继作用。乳酸菌带来柔和的酸，布雷特酵母利用部分残余碳源，缓慢发展出干草与果香。',
      colorAndMalt:
        '传统配方常用未发芽小麦与浅色大麦芽。烘焙阶段的美拉德褐变较轻，酒色偏金黄。桶中陈放、氧化与调配也会影响最后的色泽。',
      waterChemistry:
        '布鲁塞尔不少供水区的原水偏硬。碳酸氢根对酸有缓冲作用，酒中鲜明的酸感主要由微生物产生的有机酸构成，不能从水的硬度推算酸度。',
      hopsProfile:
        '传统配方重视陈年酒花。存放时月桂烯等挥发物逐渐逸散，α-酸发生氧化，鲜明果香和苦味减弱。可去香气台用新鲜萨兹作嗅觉对照。',
    },
    water: water(
      '布鲁塞尔供水案例',
      '偏硬水',
      4,
      '当地水质因供水区而异。发酵产生的有机酸主导酸感，硬度本身不是酸度计。',
      'https://www.vivaqua.be/fr/durete-de-leau/'
    ),
    aromaNotes: ['青苹果', '柠檬皮', '干草', '陈木'],
    hopsOrigin: '比利时 · 陈年酒花',
    bestContainer: '耐压玻璃瓶 · 兰比克杯',
    containerReason: '年轻和陈年的原酒混合后仍有发酵潜力。耐压瓶保留二次发酵产生的气体，倒杯时可观察细泡。',
    storyChapters: [
      frame(
        1900,
        '一家调配商在布鲁塞尔落脚',
        '保罗·康帝在布鲁塞尔创立家族事业。把不同酒龄的兰比克调在一起，需要判断酸度、风味与还能发酵的糖分。',
        'barrels'
      ),
      frame(
        1978,
        '在工作的酒厂里开博物馆',
        '布鲁塞尔贵兹博物馆成立。参观者走过冷却槽、木桶和装瓶线，能在生产现场读懂一座城市的自然发酵传统。',
        'kettle'
      ),
      frame(
        1997,
        '一张关于传统的名片',
        '欧洲对传统兰比克相关名称的保护推进，HORAL 同年成立。酒标上的 Oude Geuze 指向传统调配与瓶中再发酵。',
        'book'
      ),
    ],
    source: 'https://www.bjcp.org/style/2021/23/23E/gueuze/',
    references: [
      ['康帝 · 贵兹博物馆', 'https://cantillon.be/visites?lang=en'],
      ['三泉 · 客栈的起源', 'https://www.3fonteinen.be/our-story/history/1864-1953'],
      [
        '林德曼 · 家族调配传统',
        'https://lindemans.be/en-be/blogs/news/lindemans-takes-gold-with-oude-gueuze-cuvee-rene-at-european-beer-star-2022',
      ],
      ['HORAL · 传统兰比克', 'https://horal.be/en/traditional-lambic-beers/'],
    ],
  },
]

// 数据只在这里定义一次，保留旧展台和测试使用的别名。
export const beerMuseumData = collection.map((entry) => ({
  ...entry,
  english: entry.englishName,
  origin: entry.country + ' · ' + entry.city,
  foamScience: entry.foamProfile.scienceNote,
  story: entry.storyChapters.map((part) => part.year + ' 年 · ' + part.story).join(' '),
}))
export const beers = beerMuseumData
export const byId = Object.fromEntries(beers.map((b) => [b.id, b]))
export const brandById = Object.fromEntries(
  beers.flatMap((beer) => beer.iconicBrands.map((brand) => [brand.id, { beer, brand }]))
)
export default beerMuseumData

// 樱桃版作为同一产区的果色对照，沿用旧展厅的红色杯、配方与投票键。
export const cherryLambic = {
  ...byId.lambic,
  name: '比利时樱桃兰比克',
  shortName: '樱桃兰比克',
  english: 'Kriek Lambic',
  englishName: 'Kriek Lambic',
  variant: 'kriek',
  abv: 5.5,
  ibu: 5,
  ogPlato: 12.6,
  srmColor: '#C52043',
  turbidity: 0.23,
  foamTitle: '果色来自哪里',
  aromaNotes: ['酸樱桃', '红莓', '杏仁', '干草'],
  foamProfile: {
    ...byId.lambic.foamProfile,
    color: '#FFD9DE',
    baseHeight: 0.025,
    maxShakeHeight: 0.18,
    scienceNote:
      '酸樱桃的花色苷把酒液染红，SRM 标示的是基酒。本例含气量较低，摇晃后细泡集中涌出，很快只剩一圈粉色薄沫。',
  },
  source: 'https://www.bjcp.org/style/2021/23/23F/fruit-lambic/',
}
cherryLambic.foamScience = cherryLambic.foamProfile.scienceNote
export function specimen(id, variant) {
  if (id === 'lambic' && variant === 'kriek') return cherryLambic
  return Object.hasOwn(byId, id) ? byId[id] : beers[0]
}
export function chapterYear(c) {
  return c.year === 1950 ? '1950 年代初' : c.year + ' 年'
}
