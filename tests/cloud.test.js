import { test } from 'node:test'
import assert from 'node:assert/strict'
import { setImmediate as nextTurn } from 'node:timers/promises'
import { createArchiveClient, transport } from '../src/cloud/client.js'
import { archiveStorage, archiveData, emptyArchive } from '../src/cloud/snapshot.js'
import { cellarKey, exportCellar } from '../src/data/cellar.js'
import { styleKey } from '../src/data/votes.js'
import { openDatabase, recordVote, totals, statistics } from '../server/database.mjs'
import { session, createArchive, updateArchive, disconnect, login, rotateKey } from '../server/accounts.mjs'

// 以实际 SQLite 事务作为传输层另一端，分别控制两个浏览器的 Cookie、网络和标签页草稿。
function setup(t) {
  const db = openDatabase(':memory:')
  t.after(() => db.close())
  function browser() {
    let token = ''
    const device = {
      cache: archiveStorage(),
      guest: archiveStorage(),
      offline: false,
      delay: null,
      loseVote: false,
    }
    const api = async (path, method = 'GET', body) => {
      if (device.offline) throw Object.assign(Error('offline'), { code: 'network' })
      if (device.delay && path === '/archive') await device.delay
      if (path === '/votes') {
        if (method === 'GET') return totals(db)
        const result = recordVote(db, body)
        if (device.loseVote) {
          device.loseVote = false
          throw Object.assign(Error('offline'), { code: 'network' })
        }
        return result
      }
      if (path === '/status' || (path === '/session' && method === 'GET'))
        return session(db, token, path === '/status')
      try {
        if (path === '/archive') return updateArchive(db, token, body)
        const done =
          path === '/archives'
            ? createArchive(db, token, body)
            : path === '/archive/key'
              ? rotateKey(db, token, body)
              : method === 'DELETE'
                ? disconnect(db, token, body)
                : login(db, token, body)
        token = done.token
        return done.body
      } catch (e) {
        e.number = e.status
        throw e
      }
    }
    device.connect = () => {
      const client = createArchiveClient(api, device)
      t.after(() => client.destroy())
      return client
    }
    return device
  }
  return { db, browser }
}
async function put(client, name) {
  client.get().storage.setItem(cellarKey, exportCellar({ urquell: { status: 2, note: name } }))
  await nextTurn()
}
const note = (client) => archiveData(client.get().storage).cellar.records.urquell?.note

test('只有显式创建才复制游客数据，退出后浏览器记录仍独立，恢复码不写入快照', async (t) => {
  const { browser, db } = setup(t)
  const device = browser()
  device.guest.setItem(styleKey('pilsner'), '5')
  device.guest.setItem('beer-museum:muted', '1')
  const a = device.connect()
  await a.boot()
  assert.equal(a.get().status, 'guest')
  assert.equal(statistics(db).archives, 0)
  await a.create(true)
  const { id, code, storage } = a.get()
  assert.ok(id && code)
  assert.equal(storage.getItem(styleKey('pilsner')), '5')
  assert.equal(storage.getItem('beer-museum:muted'), null)
  assert.ok(!JSON.stringify(archiveData(storage)).includes(code))
  assert.equal(statistics(db).voteEvents, 0)
  a.panel(false)
  assert.equal(a.get().code, '')
  storage.setItem(styleKey('pilsner'), '6')
  await nextTurn()
  await a.exit()
  assert.equal(a.get().status, 'guest')
  assert.equal(device.guest.getItem(styleKey('pilsner')), '5')
  await a.create(false)
  assert.deepEqual(archiveData(a.get().storage), emptyArchive())
  await a.exit()
  await a.join(code)
  assert.equal(a.get().storage.getItem(styleKey('pilsner')), '6')
  assert.throws(() => transport('https://other.example/api'))
})
test('断网后同一标签页可恢复未提交的草稿，成功后清除，重试匿名投票仍只记一次', async (t) => {
  const { browser, db } = setup(t)
  const device = browser(),
    a = device.connect()
  await a.create(false)
  const key = 'beer-museum:pending:' + a.get().id
  device.offline = true
  await put(a, '待传')
  assert.equal(await a.flush(), false)
  assert.equal(a.get().status, 'retry')
  assert.ok(device.cache.getItem(key).includes('待传'))
  a.destroy()
  device.offline = false
  const restored = device.connect()
  await restored.boot()
  assert.equal(restored.get().dirty, true)
  assert.equal(note(restored), '待传')
  assert.equal(await restored.flush(), true)
  assert.equal(device.cache.getItem(key), null)
  device.loseVote = true
  await restored.vote('pilsner', 'urquell')
  assert.deepEqual(restored.get().publicVotes, { brands: { urquell: 1 }, styles: { pilsner: 1 } })
  assert.equal(statistics(db).voteEvents, 1)
})
test('写请求未返回时发生第二次修改，不会用旧响应覆盖最新编辑', async (t) => {
  const { browser } = setup(t)
  const device = browser(),
    a = device.connect()
  await a.create(false)
  const { code } = a.get()
  let release
  device.delay = new Promise((r) => {
    release = r
  })
  await put(a, '原始')
  const slow = a.flush()
  await put(a, '最终稿')
  release()
  assert.equal(await slow, false)
  assert.equal(a.get().dirty, true)
  assert.equal(await a.flush(), true)
  const b = browser().connect()
  await b.join(code)
  assert.equal(note(b), '最终稿')
  assert.equal(b.get().revision, 3)
})
test('切馆时安全刷新，答题中的版本受保护，冲突双方明确确认后才能替换', async (t) => {
  const { browser } = setup(t)
  const a = browser().connect(),
    b = browser().connect()
  await a.create(false)
  await b.join(a.get().code)
  await put(a, '开头')
  await a.flush()
  await b.checkRemote(true)
  assert.equal(note(b), '开头')
  b.setEditing(true)
  await put(a, '手机笔记')
  await a.flush()
  await b.checkRemote(true)
  assert.equal(b.get().status, 'newer')
  assert.equal(note(b), '开头')
  await put(b, '桌面笔记')
  b.setEditing(false)
  assert.equal(await b.flush(), false)
  assert.equal(b.get().status, 'conflict')
  const { other, local } = await b.compare()
  assert.equal(other.records.urquell.note, '手机笔记')
  assert.equal(local.records.urquell.note, '桌面笔记')
  await put(a, '手机新笔记')
  await a.flush()
  await assert.rejects(b.resolveConflict('local', other.revision), /核对/)
  await b.resolveConflict('local', (await b.compare()).other.revision)
  await put(a, '另一份')
  assert.equal(await a.flush(), false)
  await a.resolveConflict('server', (await a.compare()).other.revision)
  assert.equal(note(a), '桌面笔记')
  assert.equal(a.get().dirty, false)
})
test('其他设备更换恢复码后清空私人界面，原存档待传的笔记可凭新码取回', async (t) => {
  const { browser } = setup(t)
  const a = browser().connect(),
    b = browser().connect()
  await a.create(false)
  await b.join(a.get().code)
  await put(b, '保留这份草稿')
  await a.rotate()
  assert.equal(await b.flush(), false)
  assert.equal(b.get().status, 'expired')
  assert.equal(b.get().storage, undefined)
  await b.join(a.get().code)
  assert.equal(note(b), '保留这份草稿')
  assert.equal(await b.flush(), true)
})
