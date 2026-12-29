<div align="center">
  <img src="public/hop.svg" width="42" height="42" alt="" />
  <h1>风味实验室·数字啤酒博物馆</h1>
  <p><strong>Digital Beer Museum</strong>　·　v1.0　·　持续更新中</p>
  <p>
    <a href="https://lg5z4ed6ovdzg.kimi.site/"><strong>在线参观 ↗</strong></a>　·　
    <a href="https://lg5z4ed6ovdzg.kimi.site/#/flavor?beer=pilsner">直接摇杯</a>　·　
    <a href="https://github.com/yunyu2997-prog/flavor-lab-digital-beer-museum/releases/tag/v1.0.0">下载 1.0 版</a>　·　
    <a href="CHANGELOG.md">更新日志</a>
  </p>
</div>

为什么皮尔森的气泡从杯底往上冒，氮气世涛的细泡却像沿着杯壁往下走？打开两只展杯，按住「摇晃酒杯」，就能看到它们的差别。

这是一座可以动手体验的中文啤酒博物馆。你可以从一道饭局选择题开始，也可以直接转动地球、拆开一颗酒花，或在微缩工坊里试酿自己的配方。

[![风味实验室里的捷克皮尔森。点击进入 3D 展杯，拖动和摇晃酒杯。](docs/images/flavor.png)](https://lg5z4ed6ovdzg.kimi.site/#/flavor?beer=pilsner)

## 选一条参观路线

| 想试什么 | 直接进入 |
| --- | --- |
| **今晚怎么选酒** | [答 12 道情境题](https://lg5z4ed6ovdzg.kimi.site/#/mbti)，获得一份口味画像和三款推荐。每款附参考价位、购买渠道、饮温和配餐。 |
| **两个人怎么点单** | [看看 INFP 和 ENTJ 的合拍酒单](https://lg5z4ed6ovdzg.kimi.site/#/mbti?type=INFP&p=2413&partner=ENTJ)，换成你和朋友的类型，比较四个维度，生成双人海报。 |
| **同一杯酒里有什么** | 在[风味实验室](https://lg5z4ed6ovdzg.kimi.site/#/flavor?beer=stout)切换 8 款展杯。观察泡沫溢杯、挂杯与消退，再读懂苦度、酒色和原麦汁浓度。 |
| **风味从哪里来** | 在[世界星图](https://lg5z4ed6ovdzg.kimi.site/#/atlas?beer=china)追溯青岛的酿酒故事，或到[酒花实验室](https://lg5z4ed6ovdzg.kimi.site/#/atlas?beer=ipa&hop=citra)揉搓球果，比较 4 个产区的香气雷达。 |
| **亲手试一锅** | 在[风土酿酒师](https://lg5z4ed6ovdzg.kimi.site/#/brewing)选产区，调烘焙、糖化、投花、发酵和熟成，解锁 12 种酒。再去[容器实验台](https://lg5z4ed6ovdzg.kimi.site/#/brewing?lab=containers)比较光照和冰镇的影响。 |
| **记住喜欢的味道** | 在[瓶盖集邮册](https://lg5z4ed6ovdzg.kimi.site/#/tavern)收藏 22 个品牌，记录星级和笔记，生成个人制霸图。也可以按口味挑一组[三杯品鉴](https://lg5z4ed6ovdzg.kimi.site/#/tavern?view=flight)。 |

## 在手机上继续逛

<p align="center">
  <a href="https://lg5z4ed6ovdzg.kimi.site/#/mbti?type=INFP&amp;p=2413"><img src="docs/images/profile.png" width="31%" alt="INFP 味觉档案，深夜修道院诗人" /></a>
  <a href="https://lg5z4ed6ovdzg.kimi.site/#/mbti?type=INFP&amp;p=2413&amp;partner=ENTJ"><img src="docs/images/buddy.png" width="31%" alt="双人合拍仪表与四维对比" /></a>
  <a href="https://lg5z4ed6ovdzg.kimi.site/#/tavern"><img src="docs/images/wall.png" width="31%" alt="瓶盖集邮册，使用示例打卡记录" /></a>
</p>

手机和桌面使用同一套展馆链接。游客记录保存在当前浏览器。启用云端存档后，可以凭恢复码在另一台设备接着逛。请单独保存恢复码，分享人格时只发结果链接或海报。

**数据说明**　啤酒 MBTI 是趣味选酒问卷。题库共 32 题，每轮 12 题，覆盖 16 型和 256 组双人搭配。人气榜由策展示例基准和干杯记录组成。截图中的瓶盖记录为示例。详见[测评规则与统计口径](docs/测评规则与统计口径.md)。

## 使用 1.0 版

| 方式 | 操作 |
| --- | --- |
| 在线体验 | 用手机或电脑打开 [lg5z4ed6ovdzg.kimi.site](https://lg5z4ed6ovdzg.kimi.site/)。首次参观可以跳过测验。 |
| 离线单文件 | [下载 HTML](https://github.com/yunyu2997-prog/flavor-lab-digital-beer-museum/releases/download/v1.0.0/digital-beer-museum-v1.0.0.html)，保存后用浏览器打开。无需安装，使用本机记录。 |
| 部署完整网站 | [下载全栈 ZIP](https://github.com/yunyu2997-prog/flavor-lab-digital-beer-museum/releases/download/v1.0.0/digital-beer-museum-v1.0.0.zip)，解压后在项目目录运行 `npm start`。包内含构建好的网页、Node.js 后端、建表脚本和空白用户库。 |
| 继续开发 | 克隆本仓库，按下方命令安装并启动。GitHub 自动生成的 Source code 包也需要先构建。 |

### 从源码启动

使用 **Node.js 24** 和 npm。服务端使用内置 SQLite，首次启动自动建表并载入馆藏数据。

```bash
git clone https://github.com/yunyu2997-prog/flavor-lab-digital-beer-museum.git
cd flavor-lab-digital-beer-museum
npm ci
npm run dev
```

打开终端显示的本机地址。开发服务默认使用 `var/development.sqlite`。要运行完整的生产构建，在另一个终端进入同一项目目录后执行以下命令。

```bash
npm test
npm run build
npm start
```

正式服务默认监听 [127.0.0.1:8787](http://127.0.0.1:8787/)，数据写入 `var/museum.sqlite`。执行 `npm run portable` 可以重新生成离线 HTML。

**部署到公网**　先配置 `PUBLIC_ORIGIN` 和 HTTPS，将站点根路径与 `/api/` 一起反向代理到 Node 服务。仅托管 `dist/` 时使用本地模式。详见[宝塔、1Panel 与 Linux 部署指南](docs/部署与运维.md)。

## 项目文档

前端使用 React、Vite 和 Tailwind CSS。Three.js、React Three Fiber 与 Drei 负责三维展品，Framer Motion 与 GSAP 负责交互动效，开瓶和气泡声由 Web Audio 实时合成。展馆所需的模型、预览、字体和图形均可在本地使用。

- [参观指南](docs/参观指南.md)　展馆入口、操作方法、分享链接与示例配方
- [开发指南](docs/开发指南.md)　源码目录、构建命令与测试
- [数据库与接口](docs/数据库与接口.md)　17 张表、存档同步、匿名投票和接口约定
- [数据结构与本地存储](docs/数据结构与本地存储.md)　题库、馆藏、瓶盖与酿造日志
- [部署与运维](docs/部署与运维.md)　域名配置、站点自检、备份与恢复

## 后续更新

当前公开版本为 **v1.0.0**，项目会持续更新。每次发布的变更记录和下载文件会放在 [Releases](https://github.com/yunyu2997-prog/flavor-lab-digital-beer-museum/releases)。欢迎通过 [Issues](https://github.com/yunyu2997-prog/flavor-lab-digital-beer-museum/issues) 推荐希望加入的啤酒风格、补充历史资料或反馈使用问题。
