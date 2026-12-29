import { useRef, useState, useEffect } from 'react'
import { Download, Maximize2, Copy } from 'lucide-react'
import { copy } from '../share'
import { savePoster } from './MbtiPoster'
import Dialog from './ExhibitDialog'
export default function PosterActions({
  title,
  caption,
  filename,
  share,
  draw,
  options,
  children,
  previewButton,
  trigger,
}) {
  const svg = useRef(null)
  const manual = useRef()
  const [status, say] = useState('')
  const [busy, pack] = useState('')
  const [opened, inspect] = useState(false)

  useEffect(() => {
    if (!status) return
    if (status === 'manual') {
      manual.current?.focus()
      manual.current?.select()
      return
    }
    const timer = window.setTimeout(() => say(''), 3500)
    return () => clearTimeout(timer)
  }, [status])
  async function download(kind) {
    if (busy) return
    pack(kind)
    say('')
    try {
      await savePoster(svg.current, filename, kind)
      say(kind.toUpperCase() + ' 海报已生成')
    } catch {
      say(kind === 'png' ? '当前浏览器未能生成 PNG，请下载 SVG。' : '生成失败，请检查自备徽标是否可读。')
    } finally {
      pack('')
    }
  }
  const tools = (
    <div className="poster-buttons">
      <button type="button" className="m-primary" disabled={!!busy} onClick={() => download('png')}>
        <Download size={16} />
        {busy === 'png' ? '正在生成' : '下载高清 PNG'}
      </button>
      <button type="button" className="m-secondary" disabled={!!busy} onClick={() => download('svg')}>
        <Download size={16} />
        下载 SVG
      </button>
      {!opened && share && (
        <button
          type="button"
          className="m-secondary copy-type"
          onClick={async () => say((await copy(share)) ? '已复制分享文案' : 'manual')}
        >
          <Copy size={15} />
          {status === '已复制分享文案' ? status : '复制分享文案'}
        </button>
      )}
    </div>
  )
  const preview = opened && (
    <Dialog title={title} sub="2160 × 2880 像素　/　3:4" kind="poster" onClose={() => inspect(false)}>
      {draw(trigger ? svg : undefined)} {options}
      {tools}
      <span role="status" className="export-status">
        {status !== 'manual' && status}
      </span>
    </Dialog>
  )
  // 工坊只展示一个导出入口，打开预览后直接用预览中的矢量原稿下载。
  if (trigger)
    return (
      <>
        {trigger(() => inspect(true))}
        {preview}
      </>
    )
  return (
    <section className="poster-block">
      <button
        type="button"
        className="poster-thumb"
        ref={previewButton}
        onClick={() => inspect(true)}
        aria-haspopup="dialog"
        aria-label={'预览' + title}
      >
        {draw(svg)}
        <Maximize2 size={17} />
      </button>
      <div className="poster-info">
        <h2 className="display-type">{title}</h2>
        <p>{caption}</p>
        {options}
        {!opened && tools}
        {status === 'manual' && (
          <label className="mbti-manual">
            请手动复制下方分享文案
            <textarea ref={manual} readOnly value={share} />
          </label>
        )}
        {!opened && (
          <span role="status" className="export-status">
            {status !== 'manual' && status}
          </span>
        )}
      </div>
      {children}
      {preview}
    </section>
  )
}
