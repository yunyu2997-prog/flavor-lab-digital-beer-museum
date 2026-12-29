import { useRef, useState, useEffect } from 'react'
import {
  allIds,
  featuredNotes,
  exportCellar,
  parseBackup,
  cellarStats,
  localDate,
  backupLimit,
} from './data/cellar'
import { brandById } from './data/beerMuseumData'
import { downloadBlob } from './share'

export const filters = [
  ['全部', () => true],
  ['想喝清单', (v) => v === 1],
  ['已喝过', (v) => v >= 2],
  ['本命回购', (v) => v === 3],
  ['未启封', (v) => v === 0],
]
function useBackup({ records, restore }, visible) {
  const file = useRef()
  const [pending, review] = useState(null)
  const [status, update] = useState('')
  const [error, warn] = useState('')
  function download() {
    try {
      const blob = new Blob([exportCellar(records)], { type: 'application/json;charset=utf-8' })
      downloadBlob(blob, '数字啤酒博物馆-酒柜-' + localDate() + '.json')
      update('已生成酒柜备份，含 ' + Object.keys(records).length + ' 条记录。')
      warn('')
    } catch {
      warn('生成备份失败，请检查记录后再试。')
    }
  }
  async function read(e) {
    const selected = e.target.files?.[0]
    if (!selected) return
    e.target.value = ''
    warn('')
    update('')
    if (selected.size > backupLimit) {
      warn('文件超过 64 KB，请选择本馆的 JSON 备份。')
      return
    }
    try {
      const raw = await selected.text()
      const incoming = parseBackup(raw)
      review({ raw, stats: cellarStats(incoming), count: Object.keys(incoming).length })
    } catch (ex) {
      warn(ex instanceof Error ? ex.message : '读取失败，请选择可读取的 JSON 备份。')
    }
  }
  function replace() {
    try {
      const persistent = restore(pending.raw)
      update(
        '已恢复 ' +
          pending.count +
          ' 条品牌记录。' +
          (persistent ? '' : '当前浏览器限制存储，仅在本次参观有效。')
      )
    } catch (ex) {
      warn(ex.message)
    }
    review(null)
  }
  useEffect(() => {
    if (!visible) {
      review(null)
      update('')
      warn('')
    }
  }, [visible])
  return { file, pending, review, status, error, download, read, replace }
}

// 筛选条件、品鉴草稿、海报隐私设置与待确认的备份都属于当前展厅，转屏不清空。
export function useCellarPage(cellar, inGallery) {
  const { records, updateRecord } = cellar
  const backup = useBackup(cellar, inGallery)
  const [filter, setFilter] = useState(0)
  const [country, choose] = useState('')
  const [active, setActive] = useState('')
  const [notesOn, include] = useState(true)
  const filtered = allIds.filter((id) => !country || brandById[id].beer.country === country)
  const matching = filters.map(([, fits]) => filtered.filter((id) => fits(records[id]?.status || 0)))
  const visible = matching[filter]
  const notes = featuredNotes(records)
  const [draft, edit] = useState(null)
  const [error, warn] = useState('')
  const initial = records[active] || { status: 0 }
  function open(id) {
    setActive(id)
    edit(id ? records[id] || { status: 0 } : null)
    warn('')
  }
  const close = () => open('')
  const id = active
  const change = (patch) => edit((d) => ({ ...d, ...patch }))
  function save(event) {
    event.preventDefault()
    try {
      updateRecord(id, draft)
      close()
    } catch (e) {
      warn(e.message)
    }
  }
  useEffect(() => {
    if (!inGallery) {
      setFilter(0)
      choose('')
      setActive('')
      edit(null)
      include(true)
    }
  }, [inGallery])
  return {
    active,
    open,
    filter,
    setFilter,
    country,
    choose,
    notesOn,
    include,
    matching,
    visible,
    notes,
    backup,
    editor: { initial, draft, change, error, save, close },
  }
}
