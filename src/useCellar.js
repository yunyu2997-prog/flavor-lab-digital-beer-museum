import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { useArchive } from './cloud/context'
import {
  cellarKey,
  milestoneKey,
  cellarStats,
  earnedMilestones,
  readCellar,
  readMilestones,
  writeLocal,
  withRecord,
  exportCellar,
  parseBackup,
  interactions,
} from './data/cellar.js'

export const CellarContext = createContext(null)
export const useCellar = () => useContext(CellarContext)

// 全馆只初始化一次。以最新引用处理快速连续点击，避免持久化或音效出现在 React 的状态计算中。
export function useCellarStore(saved, audio) {
  const storage = useArchive()?.storage
  const [collection, setCollection] = useState(() => readCellar(storage))
  const state = useRef(collection)
  const [unlocked, showBadges] = useState(() => readMilestones(storage))
  const earned = useRef(unlocked)
  const [toasts, queue] = useState([])
  const [memoryOnly, setMemoryOnly] = useState(false)
  const stats = useMemo(() => cellarStats(collection.records), [collection.records])
  const reward = useCallback(
    (records, events = []) => {
      const fresh = earnedMilestones(records, events).filter((id) => !earned.current.includes(id))
      if (!fresh.length) return
      const combined = [...earned.current, ...fresh]
      earned.current = combined
      showBadges(combined)
      setMemoryOnly(!writeLocal(milestoneKey, JSON.stringify({ version: 1, unlocked: combined }), storage))
      queue((list) => [...list, fresh])
    },
    [storage]
  )
  const achieve = useCallback(
    (id) => {
      if (interactions.includes(id) && !earned.current.includes(id)) reward(state.current.records, [id])
    },
    [reward]
  )
  const apply = useCallback(
    (records) => {
      const success = writeLocal(cellarKey, exportCellar(records), storage)
      const next = { records, temporary: !success, damaged: false }
      state.current = next
      setCollection(next)
      reward(records)
      return success
    },
    [reward, storage]
  )
  const restore = useCallback((raw) => apply(parseBackup(raw)), [apply])
  const updateRecord = useCallback(
    (id, patch) => {
      const latest = state.current.records
      const records = withRecord(latest, id, patch)
      const from = latest[id]?.status ?? 0,
        to = records[id].status
      const success = apply(records)
      if (from < 2 && to >= 2) audio.open()
      else if (from !== to) audio.select()
      return success
    },
    [apply, audio]
  )
  useEffect(() => {
    reward(state.current.records, saved ? ['ticket'] : [])
  }, [reward, saved])
  const current = toasts[0]
  useEffect(() => {
    if (!current) return
    const t = setTimeout(() => queue((q) => q.slice(1)), 3000)
    return () => clearTimeout(t)
  }, [current])
  useEffect(() => {
    if (storage) return
    function refresh(e) {
      if (e.storageArea && e.storageArea !== window.localStorage) return
      if (e.key === milestoneKey || e.key === null) {
        earned.current = readMilestones()
        showBadges(earned.current)
        if (!e.newValue) queue([])
      }
      if (e.key === cellarKey || e.key === null) {
        state.current = readCellar()
        setCollection(state.current)
      }
    }
    window.addEventListener('storage', refresh)
    return () => window.removeEventListener('storage', refresh)
  }, [storage])
  const value = useMemo(
    () => ({ ...collection, stats, unlocked, achieve, updateRecord, restore, memoryOnly, saved }),
    [collection, stats, unlocked, achieve, updateRecord, restore, memoryOnly, saved]
  )
  return { value, current }
}
