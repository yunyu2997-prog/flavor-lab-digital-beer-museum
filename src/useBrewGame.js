import { useEffect, useRef, useState } from 'react'
import { useArchive } from './cloud/context'
import { brewLogKey, logBrew, readBrewLog, renameBrew, saveBrewLog } from './data/brewGame.js'

// 只有委托给玩家的封罐动作才生成随机数。开关弹窗、拖动设备、导出和回看都不重复结算。
export function useBrewGame(audio, reducedMotion) {
  const storage = useArchive()?.storage
  const [log, setLog] = useState(() => readBrewLog(storage))
  const latest = useRef(log)
  const [temporary, setTemporary] = useState(false)
  const [screen, show] = useState(null)
  const [notifications, enqueue] = useState([])
  const [target, setTarget] = useState(null)
  const timer = useRef(null)
  const awards = notifications[0]

  useEffect(() => {
    if (!awards) return
    const handle = setTimeout(() => enqueue((queue) => queue.slice(1)), 3000)
    return () => clearTimeout(handle)
  }, [awards])

  useEffect(() => {
    function refresh(event) {
      if (event.key !== brewLogKey && event.key !== null) return
      latest.current = readBrewLog()
      setLog(latest.current)
      setTemporary(false)
    }
    if (!storage) window.addEventListener('storage', refresh)
    return () => {
      clearTimeout(timer.current)
      window.removeEventListener('storage', refresh)
    }
  }, [storage])

  function persist(next) {
    latest.current = next
    setLog(next)
    setTemporary(!saveBrewLog(next, storage))
  }
  function seal(recipe) {
    if (timer.current !== null) return
    const result = logBrew(latest.current, recipe)
    if (!result) return
    const { log: next, beer, isNew, awards: fresh } = result
    const record = next.recent[0]
    // 封罐时一次性落盘，揭晓过程中合上弹窗也不会丢一锅或二次扣号。
    persist(next)
    if (target?.id === beer.styleId) setTarget(null)
    show({ page: 'batch', record, isNew, pending: true })
    audio.open()
    timer.current = setTimeout(
      () => {
        timer.current = null
        show((current) => (current?.record === record ? { ...current, pending: false } : current))
        audio.dispense('keg')
        if (fresh.length) enqueue((queue) => [...queue, fresh])
      },
      reducedMotion ? 60 : 510
    )
  }
  function rename(record, name) {
    const next = renameBrew(latest.current, record.batchNumber, name)
    if (next === latest.current) return
    persist(next)
    const updated =
      next.recent.find((b) => b.batchNumber === record.batchNumber) ?? next.best[record.styleId]
    show((current) => (current?.record === record ? { ...current, record: updated } : current))
    audio.select()
  }
  function openBook(tab = 'styles') {
    show({ page: 'book', tab })
    audio.select()
  }
  function review(record) {
    show({ page: 'batch', record, from: screen.tab })
    audio.select()
  }
  return {
    log,
    screen,
    seal,
    rename,
    openBook,
    review,
    temporary,
    awards,
    target,
    setTarget,
    close: () => show(null),
  }
}
