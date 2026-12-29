// 与常规站点共用入口。一次性内联脚本、样式、字体和预览图，兼容 file:// 打开。
import { build } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { readFile, readdir, mkdir, writeFile } from 'node:fs/promises'
import { strict as assert } from 'node:assert'

const packed = await build({
  configFile: false,
  base: './',
  plugins: [react(), tailwindcss()],
  build: {
    write: false,
    copyPublicDir: false,
    // 官方图可能超过 Vite 默认的内联阈值。便携版中所有导入的品牌图都随脚本走。
    assetsInlineLimit: (file) => (/[\\/]assets[\\/]logos[\\/]/.test(file) ? true : undefined),
    cssCodeSplit: false,
    modulePreload: false,
    license: true,
    chunkSizeWarningLimit: 3000,
    rolldownOptions: { output: { codeSplitting: false } },
  },
})
const files = packed.output
assert.ok(
  !files.some((f) => f.type === 'asset' && /\.(svg|png|webp)$/i.test(f.fileName)),
  '便携版发现未内联的图片'
)
const chunks = files.filter((f) => f.type === 'chunk')
assert.equal(chunks.length, 1, '便携版必须只有一个 JS 入口')
assert.equal(chunks[0].dynamicImports.length + chunks[0].imports.length, 0)
const dataURL = async (name, type) =>
  'data:' + type + ';base64,' + (await readFile('public/' + name)).toString('base64')
const views = {}
for (const folder of ['glasses', 'posters']) {
  for (const file of (await readdir('public/' + folder)).sort()) {
    const name = folder + '/' + file
    if (file.endsWith('.webp')) views[name] = await dataURL(name, 'image/webp')
  }
}
const font = await dataURL('fonts/gallery.woff2', 'font/woff2')
const mark = await dataURL('hop.svg', 'image/svg+xml')
const styles = files
  .filter((f) => f.fileName.endsWith('.css'))
  .map((a) => String(a.source))
  .join('\n')
  .replace(/url\((['"]?)[^)]*?gallery\.woff2\1\)/g, () => 'url("' + font + '")')
assert.ok(styles.includes('data:font/woff2'))
const licenses = [
  ...files.filter((f) => f.fileName.endsWith('license.md')).map((f) => String(f.source)),
  await readFile('public/fonts/OFL.txt', 'utf8'),
  await readFile('public/lucide-LICENSE.txt', 'utf8'),
  await readFile('public/geography-NOTICE.txt', 'utf8'),
].join('\n\n')
const escapeScript = (source) => source.replace(/<\/script/gi, '<\\/script')
const html = (await readFile('index.html', 'utf8'))
  .replace(/<link rel="preload"[^>]*>/, '')
  .replace('./hop.svg', () => mark)
  .replace('</head>', () => '<style>' + styles + '</style>\n</head>')
  .replace(/<script type="module" src="\/src\/main\.jsx"><\/script>/, () =>
    [
      '<script type="application/json" id="museum-views">' + JSON.stringify(views) + '</script>',
      '<script type="module">' + escapeScript(chunks[0].code) + '</script>',
      '<script type="text/plain" id="licenses">' + escapeScript(licenses) + '</script>',
    ].join('\n')
  )
assert.ok(!html.includes('src="/src/main.jsx"'))
await mkdir('portable', { recursive: true })
const file = 'portable/数字啤酒博物馆.html'
await writeFile(file, html)
console.log(
  file,
  '·',
  views && Object.keys(views).length,
  '张展品预览 ·',
  (Buffer.byteLength(html) / 1048576).toFixed(2),
  'MiB'
)
