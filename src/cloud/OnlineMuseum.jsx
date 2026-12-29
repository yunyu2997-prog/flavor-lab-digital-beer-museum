import { useEffect, useState, useSyncExternalStore } from 'react'
import {
  ArrowRight,
  Cloud,
  ShieldCheck,
  KeyRound,
  Download,
  Copy,
  RefreshCw,
  ChevronLeft,
  LogOut,
  Trash2,
} from 'lucide-react'
import App from '../App'
import { copy, downloadBlob } from '../share'
import Dialog from '../components/ExhibitDialog'
import MobileSheet from '../mobile/MobileSheet'
import { ArchiveContext, useArchive } from './context'
import { brandById } from '../data/beerMuseumData'
import { statuses } from '../data/cellar'
import { transport, createArchiveClient } from './client'
import './desktop-cloud.css'

function Icon({ as: Symbol }) {
  return <Symbol size={16} strokeWidth={1.75} aria-hidden="true" />
}
function UserKey({ code, notify }) {
  function download() {
    const value = [
      '数字啤酒博物馆 · 私人存档恢复码',
      location.origin,
      code,
      '凭此码可读写存档，请妥善保管，勿转发。',
    ].join('\n')
    try {
      downloadBlob(new Blob([value], { type: 'text/plain;charset=utf-8' }), '啤酒博物馆-私人恢复码.txt')
      notify('已生成恢复码文件。')
    } catch {
      notify('请长按恢复码复制。')
    }
  }
  return (
    <>
      <h3>
        <Icon as={ShieldCheck} />
        请保存你的恢复码
      </h3>
      <p>
        这串字符只在此处显示一次。换设备时，在同一网站的「云端存档」里输入即可。持码人可以读写你的记录，请勿分享。
      </p>
      <code className="cloud-code">{code}</code>
      <div className="cloud-actions">
        <button
          type="button"
          onClick={async () =>
            notify((await copy(code)) ? '已复制，请保存到安全位置。' : '请长按恢复码复制。')
          }
        >
          <Icon as={Copy} />
          复制
        </button>
        <button type="button" onClick={download}>
          <Icon as={Download} />
          保存文件
        </button>
      </div>
    </>
  )
}
function Compare({ snapshot }) {
  const own = snapshot.local.records,
    theirs = snapshot.other.records
  const describe = (entry) =>
    entry
      ? [
          statuses[entry.status],
          entry.rating ? entry.rating + ' 星' : '',
          entry.scene,
          entry.note,
          entry.updatedAt,
        ]
          .filter(Boolean)
          .join(' · ')
      : '暂无记录'
  const changed = Object.keys(brandById).filter((id) => describe(own[id]) !== describe(theirs[id]))
  return (
    <>
      <div className="cloud-compare">
        {['local', 'other'].map((key, i) => {
          const item = snapshot[key]
          return (
            <section key={key}>
              <strong>
                {i ? '云端' : '此设备'} · 第 {item.revision} 版
              </strong>
              <span>人格 {item.code}</span>
              <span>品牌记录 {item.entries} 条</span>
              <span>自酿 {item.batches} 锅</span>
              <span>干杯 {item.votes} 次</span>
              <span>探索成就 {item.awards} 枚</span>
              {i === 1 && <small>{new Date(item.updatedAt).toLocaleString()}</small>}
            </section>
          )
        })}
      </div>
      {changed.length > 0 && (
        <details className="cloud-delta">
          <summary>对照 {changed.length} 条不同的酒柜记录</summary>
          {changed.map((id) => (
            <section key={id}>
              <strong>{brandById[id].brand.name}</strong>
              <p>此设备　{describe(own[id])}</p>
              <p>云端　{describe(theirs[id])}</p>
            </section>
          ))}
        </details>
      )}
    </>
  )
}
function Panel({ mobile }) {
  const state = useArchive()
  const { id, code, client, revision, updatedAt, status, dirty } = state
  const [screen, select] = useState('home')
  const [withLocal, include] = useState(true)
  const [busy, setBusy] = useState(false)
  const [message, notify] = useState('')
  const [input, write] = useState('')
  const [comparison, show] = useState(null)
  const problem = ['newer', 'conflict'].includes(status)
  const close = () => client.panel(false)
  const go = (key) => {
    select(key)
    notify('')
    write('')
  }
  async function run(action) {
    if (busy) return
    setBusy(true)
    notify('')
    try {
      await action()
    } catch (error) {
      notify(error.message || '操作暂时无法完成，请稍后重试。')
    } finally {
      setBusy(false)
    }
  }
  const enter = screen === 'join' || status === 'expired'
  const back = (
    <button type="button" className="cloud-link" onClick={() => go('home')}>
      <Icon as={ChevronLeft} />
      返回
    </button>
  )
  const showCode = (
    <label className="cloud-label">
      存档恢复码
      <textarea
        placeholder="粘贴以 DBM- 开头的恢复码"
        rows={2}
        maxLength={100}
        autoCapitalize="characters"
        autoCorrect="off"
        spellCheck={false}
        autoComplete="off"
        value={input}
        onChange={(e) => write(e.target.value)}
      />
    </label>
  )
  const inner = (
    <div className="cloud-box">
      {busy && (
        <div className="cloud-working" role="status">
          正在连接…
        </div>
      )}
      <fieldset disabled={busy}>
        {code ? (
          <>
            <UserKey code={code} notify={notify} />
            <button type="button" className="cloud-gold" onClick={close}>
              已保存，返回展馆
            </button>
          </>
        ) : status === 'offline' ? (
          <>
            <h3>云端暂时无法连接</h3>
            <p>此刻使用本机档案。服务器恢复后可以重新连接，已有的本机记录不会自动上传。</p>
            <button type="button" className="cloud-gold" onClick={() => run(() => client.boot())}>
              <Icon as={RefreshCw} />
              重新连接
            </button>
          </>
        ) : enter ? (
          <>
            {status === 'expired' ? (
              <>
                <h3>请重新连接存档</h3>
                <p>
                  登录已失效，已切回本机记录。如有未同步的改动，请在这个标签页用原存档的有效恢复码重新连接。
                </p>
              </>
            ) : (
              back
            )}
            {showCode}
            <p>连接后使用云端的个人进度，原本机记录仍保留在游客模式。</p>
            <button
              type="button"
              className="cloud-gold"
              disabled={!input.trim()}
              onClick={() => run(() => client.join(input))}
            >
              连接存档
              <Icon as={ArrowRight} />
            </button>
            {status === 'expired' && (
              <button type="button" onClick={client.forgetSession}>
                回到本机记录
              </button>
            )}
          </>
        ) : !id ? (
          <>
            <h3>
              <Icon as={Cloud} />
              在另一台设备接着逛
            </h3>
            <p>
              创建后，测验答案、酒柜笔记、探索成就、自酿酒单和个人干杯将保存在本站服务器。换设备时凭恢复码取回，不用手机号或邮箱。
            </p>
            <label className="cloud-check">
              <input type="checkbox" checked={withLocal} onChange={(e) => include(e.target.checked)} />
              创建时复制已有的本机记录
            </label>
            <button
              type="button"
              className="cloud-gold"
              onClick={() => run(() => client.create(withLocal))}
            >
              创建云端存档
              <Icon as={ArrowRight} />
            </button>
            <button type="button" onClick={() => go('join')}>
              <Icon as={KeyRound} />
              已有恢复码
            </button>
            <p className="cloud-sub">
              关闭即可继续本机体验。联网版的干杯同时计入匿名榜单，旧票不会重复加入。
            </p>
          </>
        ) : problem ? (
          <>
            <h3>{status === 'newer' ? '云端有新记录' : '两台设备都有改动'}</h3>
            <p>为保护品鉴笔记，自动保存已暂停。请核对后选择一份完整档案。选择后会替换另一份的内容。</p>
            {comparison && <Compare snapshot={comparison} />}
            <button
              type="button"
              onClick={() =>
                run(async () => {
                  show(await client.compare())
                  select('home')
                })
              }
            >
              <Icon as={RefreshCw} />
              {comparison ? '刷新对照' : '查看两个版本'}
            </button>
            {comparison && screen !== 'local' && screen !== 'server' && (
              <>
                <button type="button" className="cloud-gold" onClick={() => go('server')}>
                  用云端版本
                </button>
                {dirty && (
                  <button type="button" onClick={() => go('local')}>
                    保留此设备的改动
                  </button>
                )}
              </>
            )}
            {comparison && ['local', 'server'].includes(screen) && (
              <>
                <p>
                  {screen === 'local'
                    ? '将以本机内容覆盖云端，包括其他设备刚刚保存的改动。'
                    : '将载入云端，放弃本页面尚未保存的改动。'}
                </p>
                <button
                  type="button"
                  className="cloud-danger"
                  onClick={() =>
                    run(async () => {
                      await client.resolveConflict(screen, comparison.other.revision)
                      close()
                    })
                  }
                >
                  确认替换
                </button>
                {back}
              </>
            )}
          </>
        ) : screen === 'delete' ? (
          <>
            {back}
            <h3>永久删除云端存档</h3>
            <p>
              所有设备会退出。本存档的测验、笔记、成就、自酿和私人票数将删除，已匿名计入的公开票保留。此操作无法撤回。
            </p>
            {showCode}
            <button
              type="button"
              className="cloud-danger"
              disabled={!input.trim()}
              onClick={() => run(() => client.erase(input))}
            >
              确认永久删除
            </button>
          </>
        ) : screen === 'rotate' || screen === 'exit' ? (
          <>
            {back}
            <h3>{screen === 'rotate' ? '换一枚恢复码' : '退出这台设备'}</h3>
            <p>
              {screen === 'rotate'
                ? '旧码将失效，其他设备会退出。请先确认它们的改动已经同步。'
                : '请确认你已保留恢复码。退出后会回到这台设备的游客记录，云端存档继续保留。'}
            </p>
            <button
              type="button"
              className="cloud-gold"
              onClick={() => run(screen === 'rotate' ? client.rotate : client.exit)}
            >
              {screen === 'rotate' ? '确认更换' : '确认退出'}
            </button>
          </>
        ) : (
          <>
            <h3>
              <Icon as={ShieldCheck} />
              {dirty ? '改动等待保存' : '你的存档已连接'}
            </h3>
            <p>
              尾号 {id.slice(-4)}　·　第 {revision} 版<br />
              上次保存于 {new Date(updatedAt).toLocaleString()}
            </p>
            {status === 'retry' && <p role="alert">{state.error} 请保留此页面并重试。</p>}
            <button
              type="button"
              onClick={() =>
                run(async () => {
                  if (dirty && !(await client.flush())) return
                  const checked = await client.checkRemote()
                  if (client.get().status === 'clean')
                    notify(checked ? '已是最新版本。' : '暂时无法确认更新，请稍后重试。')
                })
              }
            >
              <Icon as={RefreshCw} />
              {dirty ? '立即保存' : '检查更新'}
            </button>
            <div className="cloud-actions">
              <button type="button" onClick={() => go('rotate')}>
                <Icon as={KeyRound} />
                更换恢复码
              </button>
              <button type="button" onClick={() => go('exit')}>
                <Icon as={LogOut} />
                退出
              </button>
            </div>
            <p className="cloud-sub">记录随改动自动保存。请等同步完成再关闭页面。公共设备用完记得退出。</p>
            <button type="button" className="cloud-link" onClick={() => go('delete')}>
              <Icon as={Trash2} />
              删除云端存档
            </button>
          </>
        )}
      </fieldset>
      {message && (
        <p className="cloud-message" role="status">
          {message}
        </p>
      )}
    </div>
  )
  return mobile ? (
    <MobileSheet title="云端存档" kind="cloud" onClose={close}>
      {inner}
    </MobileSheet>
  ) : (
    <Dialog title="云端存档" kind="cloud" onClose={close}>
      {inner}
    </Dialog>
  )
}
export default function OnlineMuseum({ base }) {
  const [client] = useState(() => createArchiveClient(transport(base)))
  const [ready, start] = useState(false)
  const state = useSyncExternalStore(client.subscribe, client.get)
  useEffect(() => {
    const finish = client.listen()
    client.boot().finally(() => start(true))
    return finish
  }, [client])
  if (!ready)
    return (
      <div className="new-hall-loading" role="status">
        正在布展…
      </div>
    )
  return (
    <ArchiveContext.Provider value={{ ...state, client, Panel }}>
      <App key={state.serial} />
    </ArchiveContext.Provider>
  )
}
