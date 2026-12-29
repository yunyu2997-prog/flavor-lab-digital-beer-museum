import { useState } from 'react'
import { Search, ChevronRight, Check, UsersRound, ChevronDown } from 'lucide-react'
import { axes, groups, personalities, resultHash, parseShare } from '../data/beerMbti'
import MobileSheet from './MobileSheet'
import Icon from './MobileIcon'

export default function MobileTypePicker({ saved, result, side, value, pick, onClose }) {
  const catalogue = !side
  const [term, search] = useState('')
  const [group, select] = useState('')
  const [baseline, setBaseline] = useState(saved?.code || result?.code || 'INFP')
  const mine = saved?.code === baseline ? saved : result?.code === baseline ? result : { code: baseline }
  const match = parseShare(term)
  const query = term.trim().toUpperCase()
  const options = personalities.filter((t) => {
    if (match) return t.code === match.code
    if (group && t.groupId !== group) return false
    const words = [
      t.code,
      t.group,
      t.groupId,
      t.title,
      t.tagline,
      ...axes.map((axis, i) => axis.poles[axis.letters.indexOf(t.code[i])]),
    ]
    return words.some((s) => s.includes(query))
  })
  function paste(e) {
    if (catalogue) return
    const parsed = parseShare(e.clipboardData.getData('text'))
    if (parsed) {
      e.preventDefault()
      pick(parsed.code, parsed.bars)
    }
  }
  return (
    <MobileSheet
      title={catalogue ? '16 型啤酒人格图鉴' : side === 'self' ? '选择我的人格' : '选择朋友的人格'}
      kind="types"
      onClose={onClose}
    >
      <div className="m-type-search">
        <label className="m-field m-search">
          <Icon as={Search} />
          <input
            type="search"
            value={term}
            autoComplete="off"
            onPaste={paste}
            onChange={(e) => {
              search(e.target.value)
              select('')
            }}
            placeholder="输入人格代码或粘贴分享文案"
            aria-label="搜索人格或粘贴分享文案"
          />
        </label>
        <div className="m-segment m-type-groups" role="group" aria-label="按人格族群筛选">
          {[{ id: '', name: '全部' }, ...groups].map((g) => (
            <button
              type="button"
              key={g.id}
              aria-pressed={group === g.id}
              onClick={() => {
                search('')
                select(g.id)
              }}
            >
              {g.id || g.name}
            </button>
          ))}
        </div>
      </div>
      {catalogue && (
        <label className="m-baseline">
          我的对比类型
          <span>
            <select value={baseline} aria-label="我的对比类型" onChange={(e) => setBaseline(e.target.value)}>
              {personalities.map((t) => (
                <option key={t.code} value={t.code}>
                  {t.code} · {t.title}
                </option>
              ))}
            </select>
            <Icon as={ChevronDown} />
          </span>
        </label>
      )}
      <div className="m-type-list">
        {options.map((type) => {
          const { code } = type
          const summary = (
            <>
              <strong style={{ color: type.color }}>{code}</strong>
              <span>
                {catalogue && match?.partner ? code + ' × ' + match.partner : type.title}
                <small>{type.group}</small>
              </span>
            </>
          )
          if (!catalogue)
            return (
              <button
                type="button"
                key={code}
                onClick={() => pick(code, match?.bars)}
                aria-pressed={value === code}
              >
                {summary}
                <Icon as={value === code ? Check : ChevronRight} />
              </button>
            )
          const to =
            '#/mbti?type=' +
            code +
            (match?.bars ? '&p=' + match.bars : '') +
            (match?.partner ? '&partner=' + match.partner : '')
          return (
            <div key={code}>
              <a href={to} onClick={onClose}>
                {summary}
              </a>
              <a href={resultHash(mine, code)} onClick={onClose} aria-label={'与我合拍 · ' + code}>
                <Icon as={UsersRound} />
                与我合拍
              </a>
            </div>
          )
        })}
        {!options.length && (
          <div className="m-empty">
            没找到匹配的人格。
            <button
              className="m-link"
              onClick={() => {
                search('')
                select('')
              }}
            >
              查看全部
            </button>
          </div>
        )}
      </div>
    </MobileSheet>
  )
}
