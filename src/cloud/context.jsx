import { createContext, useContext } from 'react'
import { Cloud, CloudOff, CloudCheck, ChevronRight } from 'lucide-react'
export const ArchiveContext = createContext(null)
export const useArchive = () => useContext(ArchiveContext)
const summary = {
  guest: '开启跨设备同步',
  clean: '已同步',
  dirty: '正在保存',
  retry: '未同步，点此重试',
  conflict: '两台设备的记录有差异',
  newer: '云端有更新',
  expired: '连接已失效',
  offline: '暂时无法连接',
}
export function ArchiveEntry({ beforeOpen, compact = false }) {
  const cloud = useArchive()
  if (!cloud) return null
  const { client, status, id } = cloud
  const Symbol =
    status === 'clean' ? CloudCheck : ['retry', 'offline', 'expired'].includes(status) ? CloudOff : Cloud
  return (
    <button
      type="button"
      className={'cloud-entry' + (compact ? ' cloud-compact' : '')}
      onClick={() => {
        beforeOpen?.()
        client.panel(true)
      }}
      aria-haspopup="dialog"
    >
      <Symbol size={16} strokeWidth={1.75} />
      <strong>云端存档</strong>
      <span>
        {id && status === 'clean' ? '尾号 ' + id.slice(-4) + ' · ' : ''}
        {summary[status]}
      </span>
      <ChevronRight size={16} strokeWidth={1.75} />
    </button>
  )
}
export function ArchiveSlot({ mobile = false }) {
  const cloud = useArchive()
  if (!cloud) return null
  const { Panel, open, status } = cloud
  return (
    <>
      {open && <Panel mobile={mobile} />}
      {!open && ['conflict', 'expired', 'retry'].includes(status) && (
        <div className="cloud-notice" role="status">
          <ArchiveEntry compact />
        </div>
      )}
    </>
  )
}
