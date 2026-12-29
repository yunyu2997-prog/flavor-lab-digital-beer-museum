import { readFileSync, writeFileSync } from 'node:fs'
import { siteOrigin } from '../server/api.mjs'
// 写入正式域名配置。已有文件须人工核对，防止覆盖原站点的数据目录。
try {
  const [value, port = '8787', extra] = process.argv.slice(2)
  if (!value || extra || !/^[0-9]{1,5}$/.test(port) || Number(port) < 1 || Number(port) > 65535)
    throw Error('用法：node tools/configure.mjs 你的域名 [本机端口]')
  const site = siteOrigin(value.includes('://') ? value : 'https://' + value)
  if (
    !site ||
    site.protocol !== 'https:' ||
    site.port ||
    !site.hostname.includes('.') ||
    !/^[a-z0-9.-]+$/.test(site.hostname) ||
    site.hostname.split('.').some((s) => !s || s.startsWith('-') || s.endsWith('-')) ||
    /[\s\\]/.test(value)
  )
    throw Error('请提供面板绑定的 HTTPS 域名，无路径和端口。')
  if (site.hostname === 'example.com' || site.hostname.endsWith('.example.com'))
    throw Error('请把示例域名换成实际域名。')
  const template = readFileSync(new URL('../.env.example', import.meta.url), 'utf8')
  const text = template
    .replace('https://beer.example.com', site.origin)
    .replace('PORT=8787', 'PORT=' + Number(port))
  writeFileSync(new URL('../.env', import.meta.url), text, { flag: 'wx', mode: 0o600 })
  console.log('配置已生成', site.origin, '→ http://127.0.0.1:' + Number(port))
  console.log('请确保 Node 运行用户可以读取 .env，并按部署说明配置反向代理和 HTTPS。')
} catch (error) {
  console.error(
    error.code === 'EEXIST' ? '已保留现有 .env，请手动核对域名、端口和数据库路径。' : error.message
  )
  process.exitCode = 1
}
