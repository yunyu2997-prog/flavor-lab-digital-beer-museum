import { useEffect, useRef, useState } from 'react'
import { BookHeart, Check, Copy, Download, Share2, Stamp } from 'lucide-react'
import { motion } from 'framer-motion'
import { coordinateLabel } from '../scene/geography'
import { passport } from '../data/votes'
import { beers } from '../data/beerMuseumData'
import { copy, downloadBlob } from '../share'

// 分享卡为独立矢量图，避免上传到第三方、嵌入字体或依赖网络。
const escapeMarkup = (text) =>
  String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
export function passportSvg(data) {
  const txt = escapeMarkup
  const marks = Array.from(
    { length: 60 },
    (_, i) => '<path transform="rotate(' + i * 6 + ' 857 296)" d="M857 173v' + (i % 5 ? 5 : 12) + '"/>'
  ).join('')
  const stops = beers
    .map((b, i) => {
      const seen = data.touched.some((r) => r.beer.id === b.id)
      const title = txt(b.city)
      return (
        '<g transform="translate(' +
        (110 + i * 126) +
        ' 545)" opacity="' +
        (seen ? '1' : '.35') +
        '"><circle r="41" stroke="#e1af61" stroke-dasharray="3 3" fill="none"/><text text-anchor="middle" y="7" font-size="18" fill="#f4cc85">' +
        title +
        '</text></g>'
      )
    })
    .join('')
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="660" viewBox="0 0 1080 660">
 <title>我的数字啤酒博物馆观展护照</title>
 <defs>
 <linearGradient id="paper" x2=".93" y2=".67"><stop stop-color="#34291e"/><stop offset="1" stop-color="#14191d"/></linearGradient>
 <pattern id="lines" width="34" height="34" patternUnits="userSpaceOnUse"><path d="M0 0L34 34M-17 17L17 51M17 -17L51 17" stroke="#ebbb7c" stroke-opacity=".06"/></pattern>
 </defs><rect width="1080" height="660" fill="url(#paper)"/><rect width="1080" height="660" fill="url(#lines)"/>
 <rect x="24" y="24" width="1032" height="612" rx="12" fill="none" stroke="#d4974b" stroke-width="2"/><rect x="32" y="32" width="1016" height="596" rx="8" fill="none" stroke="#7c603e"/>
 <g fill="#f3e6ce" font-family="Microsoft YaHei, PingFang SC, sans-serif">
 <text x="75" y="93" font-size="18" fill="#e2ad64" letter-spacing="5">DIGITAL BEER MUSEUM   /   PASSPORT</text>
 <text x="74" y="159" font-size="45" font-family="SimSun,serif" font-weight="bold">我的数字啤酒博物馆观展护照</text>
 <path d="M75 199H1000M75 477H1000" stroke="#ddb069" stroke-opacity=".4"/>
 ${[
   ['本命工艺', data.process],
   ['偏爱产区', data.preferred.origin],
   ['打卡品牌', data.brand.name + ' · ' + data.brand.englishName],
   ['代表单品', data.brand.flagship],
 ]
   .map(
     ([label, value], i) =>
       '<text x="76" y="' +
       (257 + i * 57) +
       '" fill="#ddb069" font-size="23">' +
       label +
       '</text><text x="216" y="' +
       (257 + i * 57) +
       '" font-size="' +
       (String(value).length > 27 ? '20' : '26') +
       '">' +
       txt(value) +
       '</text>'
   )
   .join('')}
 <g transform="rotate(-9 857 296)" stroke="#e0aa62" fill="none"><circle cx="857" cy="296" r="134" stroke-width="2"/><circle cx="857" cy="296" r="104"/>${marks}
 <g stroke="none" fill="#eec488" text-anchor="middle"><text x="857" y="268" font-size="21">累计干杯</text><text x="857" y="327" font-size="55" font-family="Georgia,serif">${data.total}</text><text x="857" y="359" font-size="17">到访 ${data.touched.length} / 8</text></g></g>
 <text x="857" y="458" fill="#dbbc89" text-anchor="middle" font-size="18">${txt(coordinateLabel(data.preferred.coordinates))}</text>${stops}</g></svg>`
}
function save(data) {
  downloadBlob(
    new Blob([passportSvg(data)], { type: 'image/svg+xml;charset=utf-8' }),
    '数字啤酒博物馆观展护照.svg'
  )
}
export default function Passport({ votes }) {
  const [result, set] = useState('')
  const pass = passport(votes)
  const manual = useRef()
  useEffect(() => {
    if (!result) return
    if (result === 'manual') {
      manual.current?.select()
      return
    }
    const id = setTimeout(() => set(''), 2700)
    return () => clearTimeout(id)
  }, [result])
  async function share() {
    try {
      await navigator.share({ title: '我的数字啤酒博物馆观展护照', text: pass.summary })
    } catch (err) {
      if (err.name !== 'AbortError') set((await copy(pass.summary)) ? 'copied' : 'manual')
    }
  }
  const items = pass
    ? [
        ['本命发酵工艺', pass.process],
        ['偏爱产区', pass.preferred.origin],
        ['推荐打卡', pass.brand.name],
        ['干杯次数', pass.total + ' 次'],
      ]
    : []
  return (
    <section className="taste-passport" aria-label="个人风味护照">
      <div className="pass-front">
        <div className="passport-emblem">
          <BookHeart size={32} />
        </div>
        <div>
          <small>FLAVOUR PASSPORT</small>
          <h2 className="display-type">个人风味护照</h2>
        </div>
      </div>
      <div className="pass-records">
        {pass ? (
          <>
            <dl>
              {items.map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
            <div className="stamp-strip" aria-label="已到访的风味产区">
              {pass.touched.map(({ beer }) => (
                <motion.a
                  key={beer.id}
                  initial={{ scale: 1.24, opacity: 0.27 }}
                  animate={{ scale: 1, opacity: 1 }}
                  href={'#/atlas?beer=' + beer.id}
                  title={'在地图上查看' + beer.city}
                >
                  <Stamp size={13} />
                  {beer.city}
                </motion.a>
              ))}
            </div>
          </>
        ) : (
          <>
            <p>为喜欢的酒款或品牌干杯，点亮第一枚产区印章。</p>
            <span>护照只记录你的选择。这里将展示偏爱的工艺、产区和推荐品牌。</span>
          </>
        )}
      </div>
      <div className="pass-actions">
        {pass ? (
          <>
            <button
              className="copy-pass"
              onClick={async () => set((await copy(pass.summary)) ? 'copied' : 'manual')}
            >
              <span aria-live="polite">
                {result === 'copied' ? (
                  <>
                    <Check size={16} />
                    已复制护照
                  </>
                ) : (
                  <>
                    <Copy size={16} />
                    复制护照
                  </>
                )}
              </span>
            </button>
            <button onClick={() => save(pass)} aria-label="下载护照图片" title="下载 SVG 护照">
              <Download size={17} />
            </button>
            {typeof navigator.share === 'function' && (
              <button onClick={share} aria-label="分享观展护照" title="分享观展护照">
                <Share2 size={17} />
              </button>
            )}
          </>
        ) : (
          <a href="#/flavor" className="copy-pass">
            去一号馆品鉴
          </a>
        )}
      </div>
      {result === 'manual' && pass && (
        <label className="manual-copy">
          浏览器限制了剪贴板，请复制下方选中的护照文字
          <textarea readOnly ref={manual} value={pass.summary} />
        </label>
      )}
    </section>
  )
}
