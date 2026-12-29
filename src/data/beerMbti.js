import { brandById } from './beerMuseumData.js'

export const axes = [
  { label: '社交能量场', letters: 'EI', poles: ['热场破冰', '独处充电'], short: ['热场破冰', '独处充电'] },
  { label: '味觉感知力', letters: 'SN', poles: ['直给爽感', '风味脑洞'], short: ['直给爽感', '风味脑洞'] },
  { label: '选品决策轴', letters: 'TF', poles: ['理性看标', '情绪氛围'], short: ['理性看标', '情绪氛围'] },
  { label: '微醺秩序感', letters: 'JP', poles: ['稳妥章法', '随性盲盒'], short: ['稳妥章法', '随性盲盒'] },
]
export const groups = [
  { id: 'NT', name: '分析家', ink: '#382A50', color: '#D3B7FA', foil: '#E7BD77' },
  { id: 'NF', name: '外交家', ink: '#17463E', color: '#83D6B0', foil: '#E4BE73' },
  { id: 'SJ', name: '守护者', ink: '#203D56', color: '#9BC9EE', foil: '#E8C886' },
  { id: 'SP', name: '探险家', ink: '#542E1C', color: '#F1AD61', foil: '#DD935B' },
]
export const tasteLabels = {
  crisp: '清爽',
  fruity: '果香',
  hoppy: '酒花苦',
  roast: '烘焙',
  sour: '酸爽',
  rich: '醇厚',
}
export const tasteKeys = Object.keys(tasteLabels)
export const levels = [55, 66, 77, 87, 98]
export const roles = ['日常口粮', '进阶惊喜', '压箱宝藏']

// 每题独立编排选项。同一维度三题的权重相加决定字母，口味标签只用于指纹。
function scene(id, axis, art, scene, prompt, options) {
  return {
    id,
    axis,
    art,
    scene,
    prompt,
    options: options.map(([weight, icon, title, detail, lead, accent, brief]) => ({
      weight,
      icon,
      title,
      detail,
      brief,
      taste: { [lead]: 2, [accent]: 1 },
    })),
  }
}

export const questionBank = [
  // ===== 默认首发 12 题（每维 3 题，按 0,1,2,3 交错） =====
  scene('invite', 0, 'invite', '聚会 · 刚到饭局', '朋友组局喊你来，一进门半桌都不熟，你先干嘛？', [
    [1, 'cheers', '先找邻座搭句话破冰', '“你杯里这橘子味的看着不错，好喝吗？”', 'fruity', 'crisp', '“你那杯橘子味的，好喝吗？”'],
    [-3, 'moon', '速速缩进角落当静音观察员', '给自己点杯醇厚微甜的慢慢抿，电量留着回家充。', 'roast', 'rich', '慢慢抿一杯，电量留着回家充'],
    [3, 'users', '三分钟变身全场点单气氛组', '“谁爱喝酸的、谁怕苦？报一下我一起点了！”', 'sour', 'hoppy', '“谁爱喝酸的？我一起点！”'],
    [-1, 'smile', '先和认识的熟人贴贴', '端着清爽解渴的慢慢喝，等聊熟了再自然插话。', 'crisp', 'rich', '喝点清爽的，聊熟了再插话'],
  ]),
  scene('grill', 1, 'grill', '夜宵 · 烤串滋滋响', '刚端上来一盘滋滋冒油的烤串，你最想配一口什么喝的？', [
    [-1, 'lemon', '带点西柚或橘子香的冰饮', '果香压一压油腻，闻着就像夏夜路边摊的晚风。', 'fruity', 'hoppy', '闻起来就像路边摊的晚风'],
    [3, 'wind', '越冰越爽、气泡噼里啪啦的', '一口肉一口冰气泡冲下去，爽快解腻才是王道！', 'crisp', 'hoppy', '一口烤肉，一口冰气泡'],
    [1, 'wheat', '微甜顺口、带点焦香谷物味的', '不用花里胡哨，踏实解渴、不抢烤串香味就行。', 'roast', 'crisp', '解渴，又不抢肉香'],
    [-3, 'compass', '猎奇一把：青柠或话梅般的清爽酸', '“烤肉配微酸”听着反常识，但想想已经分泌口水了。', 'sour', 'fruity', '光是想想嘴里就冒酸水了'],
  ]),
  scene('menu', 2, 'menu', '点单 · 纠结时刻', '店里饮品单密密麻麻二十多款，你第一眼扫向哪里？', [
    [3, 'chart', '先看酒精度、甜度、苦度标尺', '筛掉太甜或太冲的，挑一款数值最均衡的才稳。', 'hoppy', 'rich', '太甜太冲的，先划掉'],
    [-1, 'heart', '直接问老板“今天最推荐哪杯”', '听他顺口一夸哪杯果香很温柔，我就直接被种草。', 'fruity', 'rich', '一句“果香很温柔”就能打动我'],
    [-3, 'flower', '看名字谁最戳我当下的心情', '写着“落日微风”或“逃离周一”的，盲点都不亏！', 'crisp', 'fruity', '今天就喝那杯“逃离周一”'],
    [1, 'book', '翻一翻配料表和风味小字', '看到写着“烤坚果、黑巧、微微回甘”，立刻心里有数。', 'roast', 'crisp', '烤坚果、黑巧，越读越有底'],
  ]),
  scene('fridge', 3, 'fridge', '便利店 · 下班路上', '忙完一天冲进便利店，想买常喝的那款却刚好卖空了。', [
    [-3, 'shuffle', '太好了，顺理成章开个盲盒！', '全靠颜值挑，包装上画着大芒果或小猫的直接带走。', 'fruity', 'sour', '包装上有芒果或小猫就它了'],
    [1, 'wheat', '在旁边挑个口味最接近的平替', '同样是清爽好入口的，至少保证今晚不会踩雷。', 'crisp', 'rich', '今晚也得清爽好入口'],
    [-1, 'compass', '正好试试收藏夹里那款小众味', '早就好奇“微苦带柚子香”是什么体验，择日不如撞日。', 'hoppy', 'fruity', '馋那口柚子微苦很久了'],
    [3, 'check', '换一家买，今晚就要喝到它', '配炸鸡还是得老搭档，临时换味总觉得少了灵魂。', 'crisp', 'hoppy', '炸鸡还是得配老搭档'],
  ]),
  scene('record', 0, 'record', '周末 · 散场之后', '看完一场超棒的演唱会或电影，散场后你最想干嘛？', [
    [-3, 'headphones', '回家洗个澡，关灯独享余韵', '配一杯像黑巧或烤面包一样暖乎乎的，自己消化快乐。', 'roast', 'rich', '黑巧和烤面包香，留给自己'],
    [3, 'users', '拉人转场吃宵夜，不聊透不回家', '兴奋得睡不着，恨不得抓着全场复盘每一个高光瞬间！', 'hoppy', 'fruity', '每个高光都要再聊一遍'],
    [-1, 'moon', '和一两个最铁的朋友找安静小店', '点点绵密顺滑的小甜饮，窝在沙发上慢慢唠嗑。', 'rich', 'fruity', '窝进沙发，点杯绵密的小甜饮'],
    [1, 'cheers', '去热闹的街边小馆喝一杯收尾', '听听邻桌的烟火气，冰爽微酸的刚好给耳朵降降温。', 'crisp', 'sour', '一口微酸，给耳朵降降温'],
  ]),
  scene('bakery', 1, 'bakery', '下午茶 · 闻香一刻', '如果把你最爱的饮品口感比作日常味道，最像哪一种？', [
    [1, 'toast', '刚出炉的软欧包和烤坚果香', '暖暖的、厚厚的，喝进嘴里很踏实、有满足感。', 'rich', 'roast', '暖乎乎，喝完心里很踏实'],
    [-1, 'flower', '切开熟透的香蕉或蜜桃乌龙', '甜香扑面而来，喝一口感觉整个人都被温柔抱住。', 'fruity', 'rich', '甜香像一个温柔的拥抱'],
    [-3, 'sun', '刚下完暴雨的青柠果园', '脑海里直接飘出电影画面：青草、脆桃和灵动的酸甜。', 'fruity', 'sour', '青草、脆桃，还有灵动的酸'],
    [3, 'bubble', '零糖气泡水加一片鲜柠檬', '干脆利落、气泡细腻、喉咙一爽，没那么多虚头巴脑。', 'crisp', 'sour', '气泡细细的，好喝不拖沓'],
  ]),
  scene('first', 2, 'first', '第一口 · 真实反应', '朋友喝了一口你推荐的饮品，皱眉说“有点苦诶”，你会怎么接？', [
    [-1, 'smile', '“快吃口薯条压一压，马上真香！”', '一边把好吃的推过去，一边观察他表情有没有变好。', 'crisp', 'roast', '把盘子往前推，看看他笑没笑'],
    [1, 'chart', '“是像美式咖啡苦，还是柚子皮苦？”', '忍不住想拆解一下，到底是哪一层味道踩中了他的雷区。', 'hoppy', 'roast', '我得找出是哪一层苦'],
    [3, 'book', '“别急，你多含两秒，后面会回甜”', '客观拆解一下风味层次，苦甜平衡才是它耐喝的地方。', 'rich', 'hoppy', '等苦味过去，甜味才出来'],
    [-3, 'heart', '“咱俩换杯吧！这杯我帮你解决”', '喝东西开心最重要，立马把果香顺口的那杯让给他。', 'fruity', 'crisp', '我把果香那杯让给他'],
  ]),
  scene('finish', 3, 'finish', '试喝 · 三杯排排坐', '桌上并排摆了三杯颜色由浅到深的试喝装，你先拿哪杯？', [
    [3, 'check', '规规矩矩从最清淡的喝起', '怕重口味把舌头盖住，讲究人必须由浅入深！', 'crisp', 'roast', '别让浓味抢了前排'],
    [-3, 'shuffle', '哪杯最好看、最香就先抢哪杯', '酸甜莓果色都在向我招手了，谁还管什么顺序呀。', 'sour', 'fruity', '莓果色那杯已经在招手了'],
    [1, 'book', '先喝最像我平时口味的那杯', '心里先有个打分基准，再对比另外两杯谁更惊艳。', 'crisp', 'hoppy', '心里先有把打分的尺'],
    [-1, 'cloud', '看手边吃什么，轮着一口口混搭', '吃口炸鸡配清爽的，吃口甜点配浓的，随吃随换才爽。', 'rich', 'sour', '炸鸡搭清爽，甜点搭醇厚'],
  ]),
  scene('picnic', 0, 'picnic', '野餐 · 周末草坪', '周末和大家去公园野餐露营，你最自然会认领什么角色？', [
    [3, 'users', '自带“味觉盲盒”的游戏发起人', '买几款果味微苦的小众饮品，拉着全场蒙眼猜味道！', 'fruity', 'hoppy', '拉着全场蒙眼猜果味'],
    [-1, 'sandwich', '默默照顾好熟人口味的后勤官', '记得闺蜜不爱冰的、哥们爱绵密口感，悄悄备好递过去。', 'rich', 'crisp', '谁不爱冰的，我都记得'],
    [1, 'sun', '负责采购百搭饮品的靠谱搭子', '挑一箱清爽微酸、谁喝都顺口的，坐下来边喝边唠。', 'crisp', 'sour', '清爽微酸，一桌人都好配'],
    [-3, 'headphones', '远离人群的松弛摄影师', '找棵树荫摆好饮料和烘焙小点心，安静听风拍大片。', 'roast', 'rich', '树荫下拍点心，顺便听风'],
  ]),
  scene('journey', 1, 'journey', '旅行 · 陌生夜市', '在外地旅游逛到一家宝藏小店，老板强推“本地限定款”，你最在意？', [
    [-3, 'compass', '背后有什么奇特的本地故事', '哪怕是有点酸爽古怪的老手艺，也要替味蕾打个卡。', 'sour', 'rich', '为古怪又酸爽的老手艺打卡'],
    [1, 'wheat', '本地人一般配什么小吃一起吃', '跟着老饕抄作业，经典吃法永远最靠谱、最过瘾。', 'crisp', 'roast', '跟着本地老饕点就对了'],
    [3, 'chart', '直接问清甜不甜、苦不苦、冰不冰', '先摸清具体口感再下单，拒绝被情怀忽悠踩雷。', 'hoppy', 'crisp', '先问口感，别被故事带跑'],
    [-1, 'flower', '有没有让人一闻难忘的特色香气', '带点花香、柑橘或微麻辛香，以后一闻就能想起这座城。', 'fruity', 'hoppy', '想让柑橘香替我记住这座城'],
  ]),
  scene('gift', 2, 'gift', '送礼 · 挑选心意', '要给朋友带一瓶喝的当生日小礼物，你靠什么拍板？', [
    [1, 'book', '翻聊天记录，按他提过的口味选', '记得他爱喝美式和黑巧，挑款焦香醇厚、不甜腻的准没错。', 'roast', 'rich', '他爱黑巧，挑焦香准没错'],
    [-3, 'heart', '挑一瓶有咱俩专属回忆梗的', '比如名字像一起去过的海边，或者酸甜得像那年夏天。', 'sour', 'fruity', '像一起去过的那片海'],
    [3, 'check', '先查口碑评分、日期和冷链新鲜度', '花钱就要买实打实的好品质，包装花哨不如里子能打。', 'hoppy', 'fruity', '里子比包装更要紧'],
    [-1, 'smile', '想想他最近累不累、需要什么安慰', '刚加完一周班，绵密顺口、像拥抱一样治愈的比烈酒更贴心。', 'rich', 'crisp', '加班一周，送他一杯拥抱'],
  ]),
  scene('night', 3, 'night', '深夜 · 宅家收尾', '难得遇到一杯超级惊艳的好味道，喝完你会怎么记住它？', [
    [-1, 'moon', '发条有氛围感的朋友圈配句文案', '“今晚像喝到一口烤得焦香的焦糖布丁，被治愈了。”', 'roast', 'crisp', '“今晚喝到了一口焦糖布丁”'],
    [3, 'check', '拍照建备忘录：品牌、打分、优缺点', '酸甜度、冰镇几分钟最好喝全记下来，下次照单回购！', 'sour', 'fruity', '冰几分钟最好喝也得记'],
    [-3, 'shuffle', '拍个瓶盖随缘存相册，全靠下次偶遇', '记太细多累呀，下次在冰柜重逢认出它才叫惊喜！', 'hoppy', 'fruity', '下次在冰柜认出来才惊喜'],
    [1, 'book', '顺手记下今天配了什么下酒菜', '“这杯绵密口感配红烧肉绝了”，直接存进我的宝藏菜单。', 'rich', 'roast', '“这杯配红烧肉绝了！”'],
  ]),

  // ===== 备选换题池 20 题（每维 5 题，支持同维替换与重测抽新） =====
  scene('hotpot', 0, 'grill', '火锅局 · 气氛正酣', '十人火锅局热气腾腾，满桌聊得正嗨，你一般在哪儿？', [
    [3, 'flame', '坐 C 位当气氛组段子手', '全场笑点我来接，一口冰爽气泡配火锅才够痛快！', 'crisp', 'hoppy', '我来接梗，冰气泡负责解辣'],
    [-1, 'smile', '跟左右两边低声唠家常', '不抢麦也不冷场，小口抿着酸甜果饮慢慢涮肉。', 'fruity', 'sour', '慢慢涮肉，小口抿果饮'],
    [1, 'cheers', '顺手帮大家分菜、接话捧场', '享受热热闹闹的烟火气，点杯焦香解辣的边吃边笑。', 'roast', 'crisp', '边吃边笑，我也乐在其中'],
    [-3, 'moon', '埋头专心涮我的毛肚和鸭血', '偶尔微笑举下杯，内心只想安安静静吃顿好饭。', 'rich', 'roast', '偶尔举个杯，别煮老了'],
  ]),
  scene('milktea', 1, 'bakery', '下午茶 · 点单瞬间', '平时点奶茶或咖啡，哪种新品最容易让你立刻下单？', [
    [3, 'check', '经典升级版：更醇、更冰、更清爽', '熟悉的茶底或拿铁做到极致，闭眼喝都不会错。', 'crisp', 'roast', '熟悉的茶底也能喝出惊喜'],
    [-3, 'compass', '脑洞跨界款：话梅美式或芭乐气泡', '名字越像黑暗料理越想尝，万一打开新世界大门呢！', 'sour', 'fruity', '万一这杯打开了新世界呢'],
    [1, 'toast', '看得见真材实料的烤坚果、黑糖', '浓厚踏实的焦糖谷物香，一口下去就知道用料扎实。', 'roast', 'rich', '焦糖谷物香骗不了舌头'],
    [-1, 'flower', '季节限定花果香：桂花、白桃、柑橘', '喜欢那种轻盈跳脱的香气，喝完嘴里像留着一阵风。', 'fruity', 'hoppy', '轻轻一口，嘴里像留着风'],
  ]),
  scene('shelf', 2, 'fridge', '超市 · 货架扫货', '逛超市路过冰柜，两瓶从没喝过的摆在一起，你怎么二选一？', [
    [-3, 'flower', '颜值即正义，酒标好看就带回家', '配色温柔、插画可爱的摆在桌上，心情都能好一半。', 'fruity', 'sour', '插画可爱，摆着就心情好'],
    [3, 'chart', '翻转瓶身对比配料表和产地日期', '配料越干净、日期越新鲜，性价比一眼就能算明白。', 'crisp', 'hoppy', '配料简单，日期也得新鲜'],
    [-1, 'smile', '看哪瓶听起来更像今天想要的感觉', '今天想轻松点，顺口解腻的那瓶感觉更适合陪我。', 'crisp', 'fruity', '今天就想轻松一点'],
    [1, 'book', '悄悄搜一下大家对口感的真实评价', '确认一下到底偏苦还是偏醇厚，避免花冤枉钱。', 'roast', 'rich', '先问大家偏苦还是偏醇厚'],
  ]),
  scene('ice', 3, 'first', '喝法 · 冰镇仪式', '买了一罐冰饮料或小酒回家，你对“怎么喝”有多讲究？', [
    [3, 'check', '提前冰好专用杯，倒出刚好两指泡沫', '温度和杯型到位了，清爽和香气才能发挥十成十。', 'crisp', 'hoppy', '杯型和温度都不能马虎'],
    [-3, 'shuffle', '拉环一扯直接对瓶吹，怎么爽怎么来', '边走边喝、随时加冰块，讲究太多反而少了自由感！', 'fruity', 'sour', '想加冰就加，不用讲究'],
    [1, 'toast', '配好小零食再开罐，绝不草率开喝', '让醇厚烘焙香和下酒小菜同步上场，仪式感刚刚好。', 'roast', 'rich', '烘焙香和小菜一起上桌'],
    [-1, 'smile', '看今天心情，有时认真倒杯有时随手喝', '兴致来了会加片柠檬搞混搭，累了就直接开喝。', 'sour', 'crisp', '有兴致就切片柠檬'],
  ]),
  scene('ktv', 0, 'record', 'KTV · 下半场', '聚会转场去 KTV，包厢里合唱声震天响，你的真实状态是？', [
    [-3, 'headphones', '缩在沙发最边上刷手机当观众', '点杯温润醇厚的慢慢喝，数着还有多久能回家。', 'rich', 'roast', '慢慢喝，悄悄看时间'],
    [1, 'cheers', '帮大家倒饮料、顺便跟唱副歌', '不算麦霸但挺享受热闹，冰凉爽口的随时续上。', 'crisp', 'fruity', '冰饮管够，副歌一定跟上'],
    [-1, 'cloud', '躲去走廊或小角落透气聊天', '找个同样想清静的朋友，分一杯清爽微酸的歇歇耳朵。', 'sour', 'crisp', '找个同伴一起歇歇耳朵'],
    [3, 'users', '连点五首嗨歌带动全场大合唱', '嗓子哑了来一口微苦回甘的，今晚不嗨到两点不算完！', 'hoppy', 'fruity', '一口回甘，接着唱'],
  ]),
  scene('summer', 1, 'picnic', '盛夏 · 满头大汗', '三十八度的夏天刚冲进空调房，第一口冰饮你最想要什么体感？', [
    [-1, 'lemon', '冰爽里带一缕清晰的西柚微苦', '先解暑再留香，后调回甘比单纯解渴更有层次。', 'hoppy', 'fruity', '暑气退了，舌尖还留着香'],
    [3, 'wind', '一口透心凉、干脆不粘嘴', '气泡直接冲到天灵盖，别整太复杂，痛快最重要！', 'crisp', 'sour', '气泡冲上来，痛快就够了'],
    [-3, 'sun', '像咬破一颗冰镇酸梅或青苹果', '酸甜激灵一下唤醒味蕾，瞬间脑补出海风和蝉鸣。', 'sour', 'fruity', '一口酸甜就想起蝉鸣'],
    [1, 'wheat', '柔和顺口、带着熟悉麦香的冰镇感', '不刺激胃也不齁甜，大口喝下去浑身都舒坦。', 'rich', 'crisp', '凉得舒服，不涩也不腻'],
  ]),
  scene('review', 2, 'menu', '探店 · 网红拔草', '网上吹爆的一款神仙饮品，你买来喝完觉得也就那样，你会？', [
    [3, 'chart', '冷静分析：香精感太重，甜酸失衡', '给它客观打个及格分，顺手把避坑点记下来。', 'sour', 'hoppy', '打个及格分，顺手记个雷'],
    [-3, 'heart', '“算啦，就当买个好心情和拍照道具”', '店里灯光挺好看、和朋友聊得也开心，不亏！', 'fruity', 'rich', '灯光好看，朋友也聊得投机'],
    [1, 'book', '反思是不是温度不对或配餐没搭好', '觉得或许冰透一点、换个清爽吃法味道会好些。', 'crisp', 'roast', '也许再冰一会儿就好喝了'],
    [-1, 'smile', '笑着跟朋友吐槽一句“咱俩被种草骗了”', '吐槽本身就挺好玩，赶紧换杯顺口的焦香款安慰一下。', 'roast', 'rich', '笑完换杯焦香的安慰自己'],
  ]),
  scene('plan', 3, 'invite', '周五 · 临时起意', '原本计划好周五早睡，朋友晚上九点突然问“出来喝一杯吗”？', [
    [-3, 'shuffle', '五分钟换鞋出门，计划就是用来打破的！', '说走就走的微醺最快乐，今晚冲着新鲜果香去。', 'fruity', 'hoppy', '说走就走，奔着新鲜果香去'],
    [3, 'check', '果断婉拒，顺手把局约到明晚七点', '今晚的早睡安排不能乱，明天留足时间慢慢喝清爽的。', 'crisp', 'roast', '今晚得早睡，明天慢慢聊'],
    [1, 'book', '看看明天有没有早事，能准点回家就去', '心里算好十一点前撤退，喝一杯温润醇厚的刚好助眠。', 'rich', 'roast', '先算好几点该回家'],
    [-1, 'cheers', '犹豫三秒：“离我近吗？有好吃的我就来！”', '带点随性又留点底线，酸甜解腻的宵夜局实在难拒绝。', 'sour', 'crisp', '酸甜解腻的夜宵最难拒绝'],
  ]),
  scene('friday', 0, 'night', '周五 · 终于下班', '熬完最累的一周，周五晚上八点，哪种方式最让你回血？', [
    [-1, 'heart', '约一个最懂我的老友安静吃顿饭', '不用端着社交，点两杯果香顺口的吐槽完就舒坦。', 'fruity', 'rich', '点杯果味的，好好吐个槽'],
    [3, 'users', '群里吼一声：今晚有局的报数！', '人越多越解压，冰饮撞杯的声音就是周末的发令枪。', 'crisp', 'hoppy', '碰杯声就是周末的发令枪'],
    [-3, 'moon', '手机静音，回家开灯独享小确幸', '烤点小零食配一杯烘焙醇香，彻底消失到明天中午。', 'roast', 'rich', '烤点零食，消失到明天'],
    [1, 'sun', '去街角小店凑个两三人的小局', '见见熟悉的面孔，来口酸甜冒泡的切换成放假模式。', 'sour', 'crisp', '一口酸甜，切到放假模式'],
  ]),
  scene('snack', 1, 'fridge', '追剧 · 深夜嘴馋', '深夜窝沙发追剧，哪一组“吃喝搭子”最让你忍不住想试试？', [
    [-3, 'shuffle', '芝士蛋糕配一杯微酸果香饮', '甜腻遇上灵动果酸，这种意想不到的碰撞太迷人了。', 'sour', 'fruity', '果酸刚好切开奶油的甜'],
    [1, 'toast', '咸酥花生配浓香微苦的深色饮品', '老派下酒菜的黄金组合，越嚼越香、越喝越上头。', 'roast', 'rich', '越嚼越香，老搭档最合拍'],
    [3, 'flame', '刚炸好的脆鸡配冰镇爽口气泡', '咔嚓一口脆皮、吨吨一口冰爽，快乐简单又直接！', 'crisp', 'hoppy', '脆皮咔嚓，冰气泡接上'],
    [-1, 'cloud', '麻辣鸭脖配带点蜜桃甜香的冷饮', '想试试甜美果香能不能和香辣打成一场绝妙配合。', 'fruity', 'rich', '想看蜜桃能不能驯服辣味'],
  ]),
  scene('recommend', 2, 'invite', '求助 · 帮友挑饮', '平时不太喝酒的朋友让你帮忙选一瓶，你第一步会问什么？', [
    [3, 'chart', '“平时喝黑咖还是甜奶茶？能接受微苦吗？”', '先用日常味觉标尺做排除法，精准锁定最稳的区间。', 'hoppy', 'crisp', '用熟悉的味道做排除法'],
    [-3, 'heart', '“你今晚想微醺放松，还是想开心庆祝？”', '先懂他的情绪需求，再挑一杯氛围最合拍的果香小酒。', 'fruity', 'sour', '先问心情，再选果香'],
    [1, 'check', '“今晚吃什么菜？重油重辣还是清淡？”', '饮品得为餐桌服务，按配菜逻辑挑绝不会出错。', 'crisp', 'roast', '这一杯得给桌上的菜帮忙'],
    [-1, 'smile', '“别有压力，先尝一口我这杯柔和的！”', '怕他紧张踩雷，先从绵密温和、零负担的入门款带起。', 'rich', 'fruity', '从温和绵密的味道开始'],
  ]),
  scene('stock', 3, 'fridge', '冰箱 · 囤货画风', '打开你家冰箱门，放饮料的那一格大概率是什么画面？', [
    [3, 'check', '整箱常喝款排排站，快见底就提前补货', '雷打不动的清爽口粮，随时伸手就能拿到最安心。', 'crisp', 'hoppy', '一伸手就有，特别安心'],
    [-1, 'compass', '一半常备款，一半最近猎奇囤的稀奇瓶子', '稳妥和新鲜感各占一半，焦香和果味换着翻牌子。', 'roast', 'fruity', '焦香和果味换着来'],
    [-3, 'shuffle', '全是不重样的孤品，连我自己都忘了哪买的', '每次开冰箱都像抽卡，酸甜苦醇全看今天摸到谁！', 'sour', 'fruity', '开冰箱像抽卡，全看手气'],
    [1, 'wheat', '按清爽和浓厚分好区，贴心留了待客位', '朋友来家里做客，绵密顺口的和清淡解腻的都有着落。', 'rich', 'crisp', '来客人也能各取所好'],
  ]),
  scene('barseat', 0, 'first', '小馆 · 推门选座', '走进一家氛围很舒服的街边小馆，哪张座位最吸引你？', [
    [1, 'smile', '吧台中间，能顺便和调饮师聊两句', '看他摇杯做饮品挺有意思，顺口问问哪杯微苦最特别。', 'hoppy', 'crisp', '问问调饮师哪杯微苦最特别'],
    [-3, 'headphones', '靠窗最里头的双人小角落', '背对人群看着街景发呆，点杯焦香醇厚的独处一小时。', 'roast', 'rich', '看街景，慢慢喝完这一杯'],
    [3, 'cheers', '最热闹的户外大长桌', '吹着晚风看人来人往，随时能和拼桌的路人聊成朋友。', 'crisp', 'sour', '拼桌也能聊成朋友'],
    [-1, 'book', '灯光偏暗、有绿植隔开的卡座', '半私密最有安全感，慢慢品一杯果香饮品松弛神经。', 'fruity', 'rich', '有自己的小角落最自在'],
  ]),
  scene('describe', 1, 'first', '夸夸 · 安利时刻', '喝到一杯超喜欢的饮品，你跟朋友安利时会怎么夸？', [
    [3, 'bubble', '“超冰超爽、一点不涩、贼解腻！”', '直接说清楚口感好在哪，听完就能明白值不值得买。', 'crisp', 'hoppy', '好在哪，一句就能听懂'],
    [-3, 'flower', '“喝完像穿着白衬衫坐在海边吹风”', '味道说不清，但那个氛围画面我已经替你铺好了！', 'fruity', 'sour', '很难形容，干脆给他个画面'],
    [-1, 'lemon', '“闻着像剥开大橙子，尾调带点松木香”', '爱把味道拆成各种植物和水果联想，边闻边猜超好玩。', 'hoppy', 'fruity', '边闻边猜，越猜越好玩'],
    [1, 'wheat', '“泡沫特别绵密，咽下去满嘴焦糖面包香”', '用大家熟悉的烘焙食物打比方，实在又好懂。', 'roast', 'rich', '拿熟悉的烤面包打个比方'],
  ]),
  scene('price', 2, 'gift', '消费 · 值与不值', '两杯看起来差不多的饮品，一杯 28 元、一杯 68 元，什么能说服你买贵的？', [
    [1, 'book', '原料工艺确实更考究，风味层次拉满', '喝一口就能尝出焦香和回甘的差距，贵得明明白白。', 'roast', 'rich', '一入口就能尝出工艺差别'],
    [-3, 'moon', '纪念日或奖励自己，就想来点仪式感', '哪怕贵一点，只要那一刻觉得被好好宠爱了就值！', 'fruity', 'rich', '这一刻值得好好宠自己'],
    [3, 'check', '稀缺新鲜批次，或者别处喝不到的风味', '衡量一下稀缺度和真实口碑，性价比合理才会掏钱。', 'hoppy', 'sour', '先看看有多少人真心推荐'],
    [-1, 'cheers', '店里气氛太赞、朋友正好都想试试', '大家一起分着尝鲜的快乐，本来就比差价更珍贵。', 'crisp', 'sour', '一起分着尝鲜才好玩'],
  ]),
  scene('second', 3, 'finish', '续杯 · 第二轮', '第一杯刚刚见底，微醺正舒服，第二杯你打算怎么点？', [
    [1, 'wheat', '按节奏稍微加深一点点风味', '刚喝完清爽的，第二杯换个焦香醇厚的刚刚好接上。', 'roast', 'rich', '从清爽慢慢过渡到醇厚'],
    [-3, 'shuffle', '跨度拉满！刚喝甜的这杯就来个狠酸的', '每一杯都要截然不同，反差越大今晚越值回票价！', 'sour', 'hoppy', '下一杯最好完全不同'],
    [3, 'check', '再来一模一样的一杯，好喝就别折腾', '已经验证过超对味，稳稳续杯绝不冒险踩雷。', 'crisp', 'fruity', '已经对味了，就不冒险'],
    [-1, 'flower', '问邻桌那杯好看的是啥，顺手也来一杯', '跟着现场灵感走，说不定顺手就遇到今晚最佳果香。', 'fruity', 'rich', '灵感就在隔壁那一桌'],
  ]),
  scene('dropin', 0, 'gift', '宅家 · 临时敲门', '周末正瘫在沙发上，朋友提着烤串突然说“到你楼下了”，你第一反应是？', [
    [3, 'flame', '太棒了！再多喊两个朋友凑一桌', '立刻从冰箱抱出全套冰饮，居家夜市马上开张！', 'crisp', 'sour', '搬出冰饮，家里秒变夜市'],
    [-3, 'moon', '嘴上说快上来，内心电量瞬间报警', '赶紧收拾客厅，盼着吃完这顿能早点恢复独处清静。', 'roast', 'rich', '手在收拾，心在倒数'],
    [-1, 'sandwich', '有点意外，但就咱们俩还挺自在', '倒两杯绵密顺口的，边看老电影边慢慢啃串。', 'rich', 'fruity', '开部老电影，慢慢啃串'],
    [1, 'cheers', '刚好我也饿了，进来边吃边聊！', '顺手开罐带点柚子微苦的解腻，聊两小时正好散场。', 'hoppy', 'fruity', '来杯柚香的，聊到吃完'],
  ]),
  scene('fruit', 1, 'picnic', '集市 · 路过果摊', '逛集市路过水果和香料摊，哪种气味飘过来最能瞬间勾住你？', [
    [1, 'wheat', '旁边炒货店飘来的烤板栗与麦香', '暖烘烘的烟火气最踏实，一闻就觉得安心又治愈。', 'roast', 'rich', '暖烘烘的烟火气真踏实'],
    [-1, 'lemon', '刚切开的百香果、青柚和薄荷叶', '明亮活泼的果香带点清冽草木感，瞬间提神醒脑。', 'fruity', 'hoppy', '果香里透着清凉的草木气'],
    [3, 'wind', '冰块里镇着的鲜切青柠与西瓜', '干净清爽、直截了当的夏日气息，闻着就解渴。', 'crisp', 'sour', '夏天的味道，闻着就解渴'],
    [-3, 'compass', '混着老木盒、话梅干和野生浆果的奇香', '越是说不上来像什么的神秘气味，越想凑近闻个明白。', 'sour', 'rich', '越说不清，越想凑近闻闻'],
  ]),
  scene('vibe', 2, 'night', '情绪 · 加班归来', '刚应付完一件让人头大的糟心事，今晚这杯怎么选才算对得起自己？', [
    [-3, 'heart', '来杯香气治愈、一口就想叹气的温柔款', '果香和绵密泡沫把我包起来，委屈统统退散！', 'fruity', 'rich', '让绵密的泡沫把我包住'],
    [1, 'wind', '来杯冰镇杀口、清清爽爽提神的', '物理降温让脑子重启，烦心事别带进明天的效率里。', 'crisp', 'hoppy', '一口降温，让脑子重启'],
    [-1, 'moon', '挑一杯有故事感、能陪我发呆的醇厚款', '慢慢喝着黑巧焦糖香，听首歌把坏情绪一点点消化掉。', 'roast', 'rich', '听首歌，配点黑巧焦糖香'],
    [3, 'chart', '理性复盘一下，顺便挑款酸爽解乏的', '把明天的方案列好，用明亮的酸甜味给自己画个句号。', 'sour', 'crisp', '列好计划，用酸甜收个尾'],
  ]),
  scene('travelbuy', 3, 'journey', '旅途 · 带回味道', '旅游最后一天在特产店看到一墙当地特色小瓶，你会怎么买？', [
    [-3, 'compass', '凭直觉抓几瓶名字最奇特的塞进箱子', '不管能不能喝惯，把酸爽和新奇果香打包回家再说！', 'sour', 'fruity', '把没见过的果香带回家'],
    [3, 'check', '按清单精准买齐口碑前三，算好行李重量', '经典清爽款和焦香代表各带一瓶，绝不超重不冲动。', 'crisp', 'roast', '清爽和焦香各选一瓶'],
    [-1, 'smile', '先现场试喝一口，喜欢哪瓶临时加购', '计划赶不上味蕾心动，遇到惊艳的微苦果香立刻拿下。', 'hoppy', 'fruity', '遇到惊艳的微苦果香再买'],
    [1, 'book', '挑一套礼盒装，自己和朋友的份一次搞定', '省心体面又整齐，醇厚顺口的大多数人都能接受。', 'rich', 'roast', '自己一份，朋友一份'],
  ]),
]
export const questions = questionBank.slice(0, 12)
export const questionById = Object.fromEntries(questionBank.map((q) => [q.id, q]))
const byAxis = axes.map((_, axis) => questionBank.filter((q) => q.axis === axis))

// 题号是唯一依据。始终从馆内题库取回题目，避免外部数据改变维度或权重。
export function resolveDeck(input = questions) {
  if (!Array.isArray(input) || input.length !== questions.length) return null
  const idsOnly = typeof input[0] === 'string'
  const deck = []
  const seen = new Set()
  const counts = axes.map(() => 0)
  for (const entry of input) {
    const id = idsOnly ? entry : entry?.id
    if (typeof id !== 'string' || !Object.hasOwn(questionById, id) || seen.has(id)) return null
    const q = questionById[id]
    deck.push(q)
    counts[q.axis]++
    seen.add(id)
  }
  return counts.every((count) => count === 3) ? deck : null
}

// 分维度无放回抽样，没出现过的候选耗尽后才从上一轮补题。
export function drawDeck(excludeIds = [], rng = Math.random) {
  const excluded = new Set(excludeIds)
  const pools = byAxis.map((bank) => ({
    fresh: bank.filter((q) => !excluded.has(q.id)),
    previous: bank.filter((q) => excluded.has(q.id)),
  }))
  return Array.from({ length: questions.length }, (_, index) => {
    const { fresh, previous } = pools[index % axes.length]
    const pool = fresh.length ? fresh : previous
    const position = Math.min(pool.length - 1, Math.floor(rng() * pool.length))
    return pool.splice(position, 1)[0]
  })
}

// 跳过的题按离开题组的先后排队。始终先找同维新题，再取最早跳过的同维题。
// 一道题重回当前题组时就从队列移除，反复换题也不会让队列无限增长。
export function swapQuestion(deck, index, skippedIds = []) {
  const active = resolveDeck(deck)
  if (!active || !Number.isInteger(index) || index < 0 || index >= active.length) return null
  const current = active[index]
  const used = new Set(active.map((q) => q.id))
  const queue = new Set()
  if (Array.isArray(skippedIds)) {
    for (const id of skippedIds) {
      if (typeof id === 'string' && Object.hasOwn(questionById, id) && !used.has(id)) queue.add(id)
    }
  }

  const fresh = byAxis[current.axis].find((q) => !used.has(q.id) && !queue.has(q.id))
  const nextId = fresh?.id ?? [...queue].find((id) => questionById[id].axis === current.axis)
  const nextQuestion = questionById[nextId]
  queue.delete(nextId)
  queue.add(current.id)
  active[index] = nextQuestion
  return { deck: active, nextQuestion, skippedIds: [...queue] }
}

// 展签用的口味坐标，依次为清爽、果香、酒花苦、烘焙、酸爽、醇厚（0–5）。
export const flavorVectors = {
  urquell: [5, 1, 3, 1, 0, 2],
  budvar: [4, 1, 2, 2, 0, 3],
  asahi: [5, 0, 1, 0, 0, 1],
  sapporo: [5, 1, 2, 1, 0, 1],
  kirin: [4, 1, 1, 1, 0, 3],
  tsingtao: [5, 1, 1, 1, 0, 1],
  'great-leap': [3, 4, 2, 0, 1, 2],
  'master-gao': [2, 4, 5, 1, 0, 3],
  guinness: [3, 0, 2, 5, 0, 4],
  murphy: [2, 1, 1, 5, 0, 5],
  'tree-house': [2, 5, 3, 0, 0, 4],
  sierra: [3, 5, 4, 0, 0, 3],
  goose: [3, 5, 2, 0, 0, 3],
  rochefort: [1, 3, 1, 4, 0, 5],
  chimay: [1, 4, 1, 3, 0, 5],
  westvleteren: [2, 4, 1, 4, 0, 5],
  paulaner: [3, 4, 1, 1, 1, 4],
  franziskaner: [3, 4, 1, 0, 1, 4],
  weihenstephan: [4, 4, 1, 1, 1, 3],
  cantillon: [4, 3, 0, 0, 5, 2],
  fonteinen: [3, 4, 0, 1, 5, 3],
  lindemans: [4, 3, 0, 1, 4, 2],
}
function portrait(code, title, tagline, drinkingPersona, match, reason, avoidStyle, choices, motif, color) {
  const family = code[1] === 'N' ? 'N' + code[2] : 'S' + code[3]
  const group = groups.find((g) => g.id === family)
  const recommendedBrands = choices.map((item) => item[0])
  return {
    code,
    group: group.name,
    groupId: group.id,
    title,
    tagline,
    drinkingPersona,
    bestMatch: { code: match, reason },
    avoidStyle,
    recommendedBrands,
    reasons: choices.map((item) => item[1]),
    motif,
    color,
    ink: group.ink,
    foil: group.foil,
  }
}
export const personalities = [
  portrait(
    'INTJ',
    '参数冷链品控官',
    '新鲜度这件事，我先看罐底再谈缘分。',
    '你会把产地、日期和冷藏条件串成一条线。先用清晰的草本苦韵校准味觉，再顺着酒花寻找新鲜的柑橘和松针。',
    'ENFP',
    '你把好批次挑出来，对方负责把“柑橘酯香”翻译成一整座果园。',
    '避开存放经历不明的高价浑浊 IPA。先问冷藏条件，选新鲜的小罐。',
    [
      ['urquell', '用萨兹的干净苦韵建立一个稳定参照。'],
      ['sierra', '对照罐装日期，找松针和橘皮的分界。'],
      ['tree-house', '状态好的 Julius 值得拆解它柔润的果汁感。'],
    ],
    'compass',
    '#D2B7FB'
  ),
  portrait(
    'INTP',
    '酒花变量研究员',
    '我的下酒菜，是一组对照实验。',
    '你能对一个问题琢磨很久。为什么同样是果香，一杯来自酒花，另一杯却像苹果和湿木头？小份横向对比最让你好奇。',
    'ESFJ',
    '对方会端来一盘正好能验证你配餐猜想的热菜，也会提醒你先闻香。',
    '名字带水果不代表甜。选传统贵兹前看清酿法，先尝小份确认酸度。',
    [
      ['paulaner', '从酵母带来的香蕉和丁香开始辨香。'],
      ['master-gao', '换到柑橘酒花，看看苦尾如何改变果香。'],
      ['cantillon', '用干草、青苹果和桶香研究自然发酵。'],
    ],
    'hop',
    '#C4B0F6'
  ),
  portrait(
    'ENTJ',
    '酒单总策展人',
    '你们负责报口味，我负责让整桌都满意。',
    '你能从一长排酒头里迅速挑出聚餐的主线。先用清爽款配前菜，再给重口味留出有骨架的烘烤香。',
    'ISFP',
    '你擅长安排顺序，对方能发现最容易被忽略的柔和尾韵。',
    '全桌只点高苦双倍 IPA 容易盖住菜味。安排一款清淡拉格，先征求口味。',
    [
      ['sapporo', '清脆谷物感让前菜和海鲜都有位置。'],
      ['great-leap', '蜂蜜与花椒能给烤物带来一个话题。'],
      ['rochefort', '用小杯和黑巧克力，把深色麦芽留到甜点。'],
    ],
    'barrel',
    '#C9B4EE'
  ),
  portrait(
    'ENTP',
    '盲品反转辩手',
    '你说酸得皱眉，我说这杯配锅贴正好。',
    '你善于把新口味变成一桌人的小实验。辛香、树脂和自然酸都能聊，最开心的是同一杯酒冒出两种解释。',
    'ISTJ',
    '对方能把你一闪而过的奇妙搭配记下来，下一次还能原样复现。',
    '别把堆满香精和糖浆的甜酸款当成传统酸啤。先读背标，再找自然酸的层次。',
    [
      ['urquell', '一杯经典苦味拉格，正好拿来做盲品基准。'],
      ['great-leap', '让大家猜一猜柑橘气息和麻感从哪来。'],
      ['fonteinen', '酸苹果与谷物的反差，足够聊完一顿晚饭。'],
    ],
    'apple',
    '#DABDF8'
  ),
  portrait(
    'INFJ',
    '余韵收藏家',
    '有些味道，等安静下来才听得清。',
    '比起热闹的举杯时刻，你更珍惜一次细致的交谈。偏爱不急着散去的果香和麦香，喜欢在杯温变化中找到第二层味道。',
    'ESTP',
    '对方替你走到热闹的摊位前，你替对方留下收口那一点蜜香。',
    '冰得发麻的重烘焙款会藏起细节。先少量倒杯，让它慢慢回温。',
    [
      ['kirin', '第一道麦汁的柔和甜感能衬出清淡小菜。'],
      ['weihenstephan', '比较丁香与柔软香蕉香先后出现的时刻。'],
      ['chimay', '等杯温上来，焦糖和深色果干慢慢铺开。'],
    ],
    'flower',
    '#99D7BE'
  ),
  portrait(
    'INFP',
    '深夜修道院诗人',
    '我给这杯酒的评分是，像一场没下完的雨。',
    '你会记住灯光、音乐和酒杯边的一行泡沫。偏爱绵密口感和带故事的深色麦香，安静下来才能把余味写完整。',
    'ENTJ',
    '对方替你从长酒单里挑出线索，你给一款老酒起个让人记得住的名字。',
    '超干高苦 IPA 可能打断甜点的温柔。想要绵软感，先找氮气泡沫或干果香。',
    [
      ['guinness', '看米色泡层沉静下来，细闻烤大麦香。'],
      ['chimay', '把蓝帽的李干和焦糖留给安静的夜晚。'],
      ['westvleteren', '遇到可靠来源时，慢慢辨认无花果和烤面包边。'],
    ],
    'moon',
    '#8FD5B0'
  ),
  portrait(
    'ENFJ',
    '全桌气氛调香师',
    '我记得谁怕苦，也记得谁不爱被劝酒。',
    '你在意每个人是否自在。愿意用温和的小麦先打开话题，再按桌上人的反应介绍一点新鲜果香。',
    'ISTP',
    '一个读懂大家的表情，一个看准酒杯和温度，点单刚好省心。',
    '重酸和强烈烟熏都容易让第一次尝试的人紧张。先让大家闻香，按意愿选小份。',
    [
      ['franziskaner', '柔和的香蕉与橙皮香，让初次尝试也轻松。'],
      ['great-leap', '让熟悉的花椒和陌生的艾尔搭上线。'],
      ['goose', '用桃子和芒果气息试探大家对酒花的兴趣。'],
    ],
    'sun',
    '#A2DCB2'
  ),
  portrait(
    'ENFP',
    '热带果园暴风眼',
    '刚说好点老样子，隔壁飘来了一阵芒果香。',
    '你从一缕香气就能开启一场聊天。越是没见过的水果联想越容易让你停下，喜欢把新发现分给朋友闻。',
    'INTJ',
    '你负责寻找意外，对方会确认那罐满是果香的 IPA 还够不够新鲜。',
    '别被果汁般的外观骗过。浓郁酒花也可能有高苦度，先看名称和酒精度再点。',
    [
      ['paulaner', '熟香蕉的甜香，适合给聚会一个轻松开头。'],
      ['goose', '把桃子、芒果和柑橘摆在同一张香气地图上。'],
      ['tree-house', '鲜橙与软桃的柔和口感，留给真正喜欢果香的你。'],
    ],
    'peach',
    '#78DAB1'
  ),
  portrait(
    'ISTJ',
    '麦芽档案管理员',
    '有人记纪念日，我连好喝那批的日期也记得。',
    '你熟悉杯子里该有的样子。喜欢麦芽、苦韵和泡沫边界分明，常把同一款不同批次的感受记在一起。',
    'ENTP',
    '你有一套稳定的味觉标尺，对方总能带来一个打破预期的样本。',
    '临时拿不熟悉的桶陈酸啤配全桌菜风险不小。留一款经典皮尔森做参照。',
    [
      ['budvar', '新鲜面包般的甜香和干草尾韵十分好认。'],
      ['urquell', '同属捷克拉格，比较草本苦味如何收尾。'],
      ['weihenstephan', '从经典小麦里寻找稳定清晰的酵母风味。'],
    ],
    'book',
    '#A9CBEB'
  ),
  portrait(
    'ISFJ',
    '家常菜黄金搭档',
    '冰箱里总有给你留的那一格。',
    '你记得家人爱吃的那道菜，也记得哪种味道会喧宾夺主。麦香细腻、轻苦、气泡温和的款式更容易被你留下。',
    'ESFP',
    '你准备熟悉的菜，对方带来清新的果香，家常晚饭也有小惊喜。',
    '高苦树脂感配清蒸菜会抢鲜。挑熟悉的麦芽香，温度别低到喝不出味。',
    [
      ['kirin', '搭一碗鳗鱼饭，麦香刚好托住酱汁。'],
      ['franziskaner', '小麦的柔滑感很适合家里的煎烤小菜。'],
      ['murphy', '奶油般的泡沫配蘑菇，焦糖香会更柔和。'],
    ],
    'wheat',
    '#94CBED'
  ),
  portrait(
    'ESTJ',
    '聚餐排档总管',
    '桌号我发了，冰柜第二层就是老位置。',
    '你习惯把菜和酒一起安排好。干爽的口感、清楚的配料和稳定的出品，比花哨的酒名更能赢得你的信任。',
    'INFP',
    '你让餐桌有条不紊，对方为平常的晚饭补上一点意想不到的香气。',
    '高酒精深色强艾尔不适合当清淡的配菜拉格。按酒标选度数，按菜量挑规格。',
    [
      ['tsingtao', '经典淡拉格能衬托一桌不同火候的烤串。'],
      ['sapporo', '简洁的谷物苦尾，搭盐烤鸡肉尤其利落。'],
      ['urquell', '让草本苦韵和烤猪颈肉来一次稳妥合作。'],
    ],
    'toast',
    '#9EBDDE'
  ),
  portrait(
    'ESFJ',
    '老友饭局粘合剂',
    '先问大家想吃什么，酒单自然就有答案。',
    '你会把怕苦的人和喜欢浓香的人都照顾到。熟悉的麦香是安全感，一小杯温和的果香又能让聚餐有新意。',
    'INTP',
    '你安排菜，对方解释香蕉香的来历，冷场的三分钟也有了话题。',
    '别只凭漂亮的水果插画替大家点单。传统贵兹可能很酸，先问口味再分杯。',
    [
      ['tsingtao', '淡淡麦甜搭配热炒，给桌上的菜留足空间。'],
      ['paulaner', '松软泡沫和熟香蕉香，很适合朋友小聚。'],
      ['weihenstephan', '细腻丁香与面包香让熟悉的味道更有层次。'],
    ],
    'cloud',
    '#B0D1ED'
  ),
  portrait(
    'ISTP',
    '冷泡拆解师',
    '别急着给结论，让我先看看这层泡。',
    '你擅长用手边的东西做小实验。从出杯角度到泡沫触感，喜欢直接、干净又能摸清原理的风味。',
    'ENFJ',
    '对方愿意把你刚发现的冷知识讲给整桌人听，也能照顾到不同口味。',
    '普通黑啤未必能做出氮气瀑布。想看细泡翻涌，先找 Draught 标识。',
    [
      ['asahi', '拿干净利落的收口当起点。'],
      ['guinness', '仔细看贴壁细泡和中间上升流。'],
      ['master-gao', '换一款带树脂感的 IPA，分辨苦味与涩感。'],
    ],
    'coffee',
    '#E6AD70'
  ),
  portrait(
    'ISFP',
    '落日微醺摄影师',
    '杯子转十五度，晚霞就落进去了。',
    '你不急着为味道分类。杯壁上的水珠、金黄酒色和一点轻盈果酸，比背下一串参数更能唤起你的记忆。',
    'ENTJ',
    '对方迅速缩小范围，你能从两款相近的酒里挑出与此刻最搭的那杯。',
    '浓烈的焦苦和炭烤味可能把清新的水果香盖住。挑浅色小麦或轻盈花香款。',
    [
      ['franziskaner', '让蓬松的泡头和柔和橘香留在镜头里。'],
      ['great-leap', '花椒带来的轻麻和蜂蜜香有不错的反差。'],
      ['lindemans', '愿意尝酸时，用清脆的青苹果感配一份奶酪。'],
    ],
    'citrus',
    '#F3BC78'
  ),
  portrait(
    'ESTP',
    '冰镇撸串永动机',
    '串可以再等两分钟，酒得先冰上。',
    '你偏爱利落的第一口。看着烤架上的油花决定搭配，喜欢把脆爽气泡和略带苦韵的收口放在一起比较。',
    'INFJ',
    '你找到了下班后的宝藏摊位，对方记得哪一款能让孜然的香气更突出。',
    '黏甜的高酒精双倍 IPA 配重辣容易抢味。先试清脆拉格，想加苦韵再点小杯。',
    [
      ['tsingtao', '清淡麦香和羊肉串的焦边是老朋友。'],
      ['asahi', '换到炸鸡时，试试更干脆的收口。'],
      ['sierra', '想给五花肉添点变化，橘皮和松针香很合拍。'],
    ],
    'fire',
    '#F9B458'
  ),
  portrait(
    'ESFP',
    '露台派对点唱机',
    '这杯的前奏有气泡，副歌是橘子。',
    '你跟着现场的节奏选酒。爽快的气泡和容易分享的水果香特别对味，朋友一句“你闻闻这个”就能让你转身。',
    'ISFJ',
    '对方总带着能配上新风味的小菜，让你临时发起的野餐也像精心准备过。',
    '高苦重烘烤风格可能压住水果和海鲜。先从清爽谷物香过渡到果香小麦。',
    [
      ['asahi', '脆爽气泡适合配第一盘炸物。'],
      ['paulaner', '奶油般泡头和熟果香，让露台多一点甜香。'],
      ['goose', '轻柔的酒花苦味里，试着找出芒果和桃子。'],
    ],
    'music',
    '#F5A56C'
  ),
]

export const profiles = Object.fromEntries(personalities.map((p) => [p.code, p]))
export const storageKey = 'beer-museum:mbti'
export const entryKey = 'beer-museum:entered'
export function validType(code) {
  return typeof code === 'string' && Object.hasOwn(profiles, code.toUpperCase()) ? code.toUpperCase() : ''
}
export const validBars = (mask) => (typeof mask === 'string' && /^[0-4]{4}$/.test(mask) ? mask : '')
export const firstStop = (code) => {
  const id = profiles[validType(code)]?.recommendedBrands[0]
  return id ? '#/flavor?beer=' + brandById[id].beer.id + '&brand=' + id : '#/flavor'
}

// 每个分母是本轮实际 12 题中该风味逐题可得的最高分之和，六项互相独立。
export function scoreQuiz(choices, deck = questions) {
  const activeDeck = resolveDeck(deck)
  if (!activeDeck || !Array.isArray(choices) || choices.length !== activeDeck.length) return null
  const totals = axes.map(() => 0)
  const flavor = tasteKeys.map(() => 0)
  const tasteMax = tasteKeys.map(() => 0)
  for (const [i, q] of activeDeck.entries()) {
    const index = choices[i]
    if (!Number.isInteger(index) || index < 0 || index >= q.options.length) return null
    const option = q.options[index]
    totals[q.axis] += option.weight
    tasteKeys.forEach((k, j) => {
      flavor[j] += option.taste[k] || 0
      tasteMax[j] += Math.max(...q.options.map((o) => o.taste[k] || 0))
    })
  }
  const code = totals.map((score, i) => axes[i].letters[Number(score < 0)]).join('')
  const percentages = totals.map((score) => levels[(Math.abs(score) - 1) / 2])
  const fingerprint = Object.fromEntries(
    tasteKeys.map((k, i) => [k, tasteMax[i] ? Math.round((flavor[i] * 100) / tasteMax[i]) : 0])
  )
  const questionIds = activeDeck.map((q) => q.id)
  return { code, percentages, totals, answers: [...choices], fingerprint, questionIds }
}

// 只有旧 v2 缺少题号时才按首发题组还原。损坏或混入题目对象的题号表不能错配答案。
function restoreQuiz({ answers, questionIds }) {
  if (questionIds !== undefined) {
    if (!Array.isArray(questionIds) || !questionIds.every((id) => typeof id === 'string')) return null
  }
  return scoreQuiz(answers, questionIds)
}
export function readProfileState(storage) {
  const empty = { result: null, legacy: false }
  try {
    const source = storage ?? window.localStorage
    const data = JSON.parse(source.getItem(storageKey))
    if (data?.version === 1) {
      // 旧口味码和新四维互不对应。仅清理旧结果，保留其他展馆的收藏。
      empty.legacy = true
      source.removeItem?.(storageKey)
      return empty
    }
    if (data?.version !== 2) return empty
    const result = restoreQuiz(data)
    return result && result.code === data.code ? { result, legacy: false } : empty
  } catch {
    return empty
  }
}
export function readPersonality(storage) {
  return readProfileState(storage).result
}
export function entered(storage) {
  try {
    return (storage ?? window.localStorage).getItem(entryKey) === '1'
  } catch {
    return false
  }
}
export function enterMuseum(storage) {
  try {
    ;(storage ?? window.localStorage).setItem(entryKey, '1')
    return true
  } catch {
    return false
  }
}
export function rememberPersonality(result, storage) {
  try {
    const checked = result?.code && restoreQuiz(result)
    if (!checked || checked.code !== result.code) return false
    const { code, answers, questionIds } = checked
    const target = storage ?? window.localStorage
    target.setItem(storageKey, JSON.stringify({ version: 2, code, answers, questionIds }))
    enterMuseum(target)
    return true
  } catch {
    return false
  }
}
export function barsFor(result) {
  if (result?.sample || !Array.isArray(result?.percentages)) return ''
  return validBars(result.percentages.map((p) => levels.indexOf(p)).join(''))
}
// 只分享四个维度的档位编码，不传 12 道选择。未分享指纹时由三款推荐的策展坐标给出示例并标注。
export function typeResult(type, mask) {
  const code = validType(type)
  if (!code) return null
  const bars = validBars(mask)
  const sample = !bars
  const ids = profiles[code].recommendedBrands
  const fingerprint = Object.fromEntries(
    tasteKeys.map((key, j) => [
      key,
      Math.round((ids.reduce((s, id) => s + flavorVectors[id][j], 0) * 100) / 15),
    ])
  )
  const example = ['2132', '1322', '3212', '2312'][personalities.findIndex((p) => p.code === code) % 4]
  return {
    code,
    sample,
    percentages: [...(bars || example)].map((d) => levels[Number(d)]),
    fingerprint,
    illustrative: true,
  }
}
export function resultHash(result, partner = '') {
  const code = validType(result?.code)
  if (!code) return '#/mbti'
  const p = barsFor(result)
  return (
    '#/mbti?type=' +
    code +
    (p ? '&p=' + p : '') +
    (validType(partner) ? '&partner=' + validType(partner) : '')
  )
}
export function shareAddress(href, hash) {
  const url = String(href || '').split(/[?#]/)[0]
  return /^https?:\/\//i.test(url)
    ? url + hash
    : '离线版打开「啤酒 MBTI」人格图鉴，粘贴这段文案查看。\n' + hash
}
export function shareCopy(result, href) {
  const p = profiles[result.code]
  return [
    '数字啤酒博物馆 · ' + p.code + '「' + p.title + '」',
    p.tagline,
    '灵魂酒搭子是 ' + p.bestMatch.code + '，你是哪一型？',
    shareAddress(href, resultHash(result)),
  ].join('\n')
}
export function parseShare(text) {
  if (typeof text !== 'string') return null
  const upper = text.trim().toUpperCase()
  const query = upper.match(/[?&]TYPE=([EI][SN][TF][JP])(?=&|$|[\s#])/)
  if (query) {
    const params = new URLSearchParams(upper.slice(query.index + 1).split(/[\s#]/)[0])
    return { code: query[1], bars: validBars(params.get('P')), partner: validType(params.get('PARTNER')) }
  }
  const code = upper.match(/(?:^|[^A-Z])([EI][SN][TF][JP])(?=[^A-Z]|$)/)?.[1]
  return code ? { code, bars: '', partner: '' } : null
}

export const occasions = [
  {
    id: 'grill',
    title: '烧烤聚会',
    icon: 'flame',
    hint: '拉格配肉串，小麦配烤肠，酒花的苦尾留给重口味。',
    sets: [
      ['tsingtao', 'paulaner', 'urquell'],
      ['asahi', 'great-leap', 'master-gao'],
      ['kirin', 'sapporo', 'sierra'],
    ],
  },
  {
    id: 'solo',
    title: '下班独酌',
    icon: 'moon',
    hint: '想清静就挑轻快的拉格，想慢下来就把黑啤倒进杯里，看细泡落下。',
    sets: [
      ['sapporo', 'guinness', 'budvar'],
      ['asahi', 'weihenstephan', 'murphy'],
      ['kirin', 'franziskaner', 'sierra'],
    ],
  },
  {
    id: 'date',
    title: '约会微醺',
    icon: 'heart',
    hint: '优先选柔和、易配餐的风味。先点小杯交换尝味，酒精度以实物标签为准。',
    sets: [
      ['franziskaner', 'kirin', 'weihenstephan'],
      ['paulaner', 'great-leap', 'budvar'],
      ['tsingtao', 'murphy', 'sapporo'],
    ],
  },
  {
    id: 'discover',
    title: '随便逛逛',
    icon: 'compass',
    hint: '把三种风格放在一起挑。点“换三款”继续发现馆藏，不会改动你的答题记录。',
    sets: [
      ['great-leap', 'lindemans', 'chimay'],
      ['goose', 'cantillon', 'rochefort'],
      ['tree-house', 'fonteinen', 'westvleteren'],
      ['master-gao', 'weihenstephan', 'guinness'],
    ],
  },
]
