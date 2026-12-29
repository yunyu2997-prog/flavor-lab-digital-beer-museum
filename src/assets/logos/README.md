# 本地品牌徽标

按品牌 ID 放入透明底的 `svg`、`png` 或 `webp` 文件，例如 `guinness.svg`、`great-leap.png`。同名优先级依次为 SVG、PNG、WebP。文件名区分大小写，使用小写英文。建议用自包含矢量路径或 360 像素以上的透明图，四周留少量空间。请使用已获准使用的文件，SVG 内也应避免外链图片、字体、样式和脚本。

Vite 在启动时和构建时扫描本目录。新增或替换文件后重启开发服务器，运行 `npm run portable` 重新生成离线版。常规站点使用 `npm run build`。未放入图片或文件无法解码时保留馆内原创徽标。也可通过 `customLogoMap` 传入以品牌 ID 或 Vite glob 路径为键的本地图片 URL 映射。

可用 ID 与 `src/data/beerMuseumData.js` 一致。

```text
urquell   budvar       asahi        sapporo       kirin
tsingtao  great-leap   master-gao   guinness      murphy
tree-house  sierra     goose        rochefort     chimay
westvleteren  paulaner  franziskaner  weihenstephan
cantillon  fonteinen    lindemans
```
