import { useRef, useState } from 'react'
import { ImageDown, Download, Copy, Check, ChevronRight } from 'lucide-react'
import { copy } from '../share'
import { savePoster } from '../components/MbtiPoster'
import MobileSheet from './MobileSheet'
import Icon from './MobileIcon'

export function PosterSheet({ title, filename, draw, options, share, onClose }) {
  const art = useRef(null)
  const [busy, setBusy] = useState('')
  const [notice, setNotice] = useState('')
  const [manual, setManual] = useState(false)
  async function save(kind) {
    if (busy) return
    setNotice('')
    setBusy(kind)
    try {
      await savePoster(art.current, filename, kind)
      setNotice(kind.toUpperCase() + ' 海报已生成')
    } catch {
      setNotice(
        kind === 'png' ? '当前浏览器无法生成 PNG，可下载 SVG。' : '生成失败，请检查自备徽标是否可读。'
      )
    } finally {
      setBusy('')
    }
  }
  async function copyText() {
    const done = await copy(share)
    setManual(!done)
    setNotice(done ? '分享文案已复制' : '长按下方文案复制')
  }
  const buttons = (
    <div className="m-export-actions">
      {['png', 'svg'].map((format) => (
        <button
          type="button"
          key={format}
          className={format === 'png' ? 'm-gold' : 'm-soft'}
          onClick={() => save(format)}
          disabled={!!busy}
        >
          <Icon as={Download} />
          {busy === format ? '生成中…' : '下载 ' + format.toUpperCase()}
        </button>
      ))}
      {share && (
        <button type="button" aria-label="复制分享文案" className="m-soft" onClick={copyText}>
          <Icon as={notice === '分享文案已复制' ? Check : Copy} />
          复制
        </button>
      )}
    </div>
  )
  return (
    <MobileSheet title={title} kind="poster" onClose={onClose} footer={buttons}>
      <div className="m-export-preview">{draw(art)}</div>
      <p className="m-export-size">2160 × 2880　·　3:4</p>
      {options}
      {notice && (
        <p className="m-export-note" role="status">
          {notice}
        </p>
      )}
      {manual && (
        <textarea
          readOnly
          value={share}
          className="m-field"
          aria-label="分享文案"
          rows={4}
          ref={(node) => {
            if (node) {
              node.focus()
              node.select()
            }
          }}
        />
      )}
    </MobileSheet>
  )
}

export default function MobilePoster(props) {
  const [visible, setVisible] = useState(false)
  return (
    <>
      <button
        className="m-panel m-poster-card"
        type="button"
        onClick={() => setVisible(true)}
        aria-haspopup="dialog"
      >
        <span className="m-tint">
          <Icon as={ImageDown} />
        </span>
        <span>
          <strong>{props.title}</strong>
          <small>保存高清图片或复制分享文案</small>
        </span>
        <Icon as={ChevronRight} />
      </button>
      {visible && <PosterSheet {...props} onClose={() => setVisible(false)} />}
    </>
  )
}
