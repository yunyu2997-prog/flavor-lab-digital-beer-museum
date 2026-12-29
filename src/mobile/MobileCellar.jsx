import { useState, useId, useRef } from 'react'
import { ArchiveEntry } from '../cloud/context'
import {
  ImageDown,
  Star,
  MapPin,
  ChevronDown,
  ChevronRight,
  Check,
  Download,
  Upload,
  ArrowUpRight,
  Store,
  Lightbulb,
  RotateCcw,
} from 'lucide-react'
import {
  achievements,
  allIds,
  countries,
  maxNoteLength,
  maxScore,
  scenes,
  statuses,
  localDate,
} from '../data/cellar'
import { brandById, beers } from '../data/beerMuseumData'
import { useCellar } from '../useCellar'
import BottleCap from '../components/BottleCap'
import { StampMark } from '../components/CellarTools'
import CellarPoster from '../components/CellarPoster'
import { PosterSheet } from './MobilePoster'
import Icon from './MobileIcon'
import MobileSheet from './MobileSheet'

const sections = [
  ['cellar', '瓶盖墙'],
  ['trends', '风向标'],
  ['flight', '三杯酒头'],
]
const filterNames = ['全部', '想喝', '已喝过', '回购', '未启封']

function Overview({ showPoster }) {
  const { stats } = useCellar()
  const data = [
    ['已点亮', stats.lit, allIds.length],
    ['想喝', stats.wanted],
    ['产区', stats.regions.length, beers.length],
    ['大洲', stats.continents.length, 3],
  ]
  return (
    <section className="m-panel m-score">
      <div>
        <h1>世界啤酒制霸分</h1>
        <p>
          <strong>{stats.score}</strong> / {maxScore}
        </p>
        <div
          className="m-meter"
          role="meter"
          aria-label="世界啤酒制霸分"
          aria-valuemin={0}
          aria-valuemax={maxScore}
          aria-valuenow={stats.score}
        >
          <i style={{ width: (stats.score / maxScore) * 100 + '%' }} />
        </div>
        <button className="m-gold" type="button" onClick={showPoster} aria-haspopup="dialog">
          <Icon as={ImageDown} />
          生成制霸图
        </button>
      </div>
      <dl>
        {data.map(([name, value, total]) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>
              {value}
              {total && <small> / {total}</small>}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

function Journal({ wall }) {
  const {
    active: id,
    editor: { draft, initial, change, error, save, close },
  } = wall
  const { brand, beer } = brandById[id]
  const { temporary } = useCellar()
  const form = useId()
  const footer = (
    <div className="m-sheet-actions">
      <a className="m-soft" href={'#/flavor?beer=' + beer.id + '&brand=' + id}>
        实验室试杯
        <Icon as={ArrowUpRight} />
      </a>
      <button type="submit" form={form} className="m-gold">
        <Icon as={Check} />
        保存打卡
      </button>
    </div>
  )
  return (
    <MobileSheet title="品鉴打卡" kind="journal" onClose={close} footer={footer}>
      <form id={form} onSubmit={save} className="m-record">
        <div className="m-brand-head">
          <BottleCap id={id} status={draft.status} />
          <div>
            <small>
              {beer.country} · {beer.shortName || beer.name}
            </small>
            <h3>{brand.name}</h3>
            <p>{brand.flagship}</p>
          </div>
        </div>
        <div className="m-status-grid" role="group" aria-label="瓶盖状态">
          {statuses.map((state, i) => (
            <button
              type="button"
              key={state}
              aria-pressed={i === draft.status}
              onClick={() => change({ status: i })}
            >
              {i === draft.status && <Icon as={Check} />}
              {state}
            </button>
          ))}
        </div>
        <div className="m-rating" role="group" aria-label="品鉴评分">
          <strong>评分</strong>
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              type="button"
              key={n}
              aria-label={n + ' 星'}
              aria-pressed={n === draft.rating}
              onClick={() => change({ rating: n === draft.rating ? undefined : n })}
              data-lit={n <= draft.rating}
            >
              <Icon as={Star} fill={n <= draft.rating ? 'currentColor' : 'none'} />
            </button>
          ))}
        </div>
        <fieldset className="m-scenes">
          <legend>品鉴场景</legend>
          <div>
            {scenes.map((scene) => (
              <button
                type="button"
                key={scene}
                aria-pressed={scene === draft.scene}
                onClick={() => change({ scene: scene === draft.scene ? '' : scene })}
              >
                {scene}
              </button>
            ))}
          </div>
        </fieldset>
        <label className="m-journal-note">
          <span>
            品酒笔记
            <small>
              {(draft.note || '').length} / {maxNoteLength}
            </small>
          </span>
          <textarea
            className="m-field"
            rows={3}
            maxLength={maxNoteLength}
            placeholder="记下第一口的味道，或下次想试的搭配…"
            value={draft.note || ''}
            onChange={(e) => change({ note: e.target.value.replace(/[\r\n\t]+/g, ' ') })}
          />
        </label>
        {error && (
          <p role="alert" className="m-hint">
            {error}
          </p>
        )}
        {temporary ? (
          <p className="m-hint">浏览器限制本地存储，请在离开前导出备份。</p>
        ) : (
          initial.updatedAt && <p className="m-hint">上次更新 · {initial.updatedAt}</p>
        )}
      </form>
    </MobileSheet>
  )
}

function Collection({ wall, children }) {
  const { filter, setFilter, choose, country } = wall
  const section = useRef(null)
  const rail = useRef(null)
  function select(change, value) {
    // 筛选条吸顶后再换分类，先回到结果起点，避免沿用旧列表的滚动位置。
    const top = section.current.getBoundingClientRect().top
    if (top < rail.current.getBoundingClientRect().top - 1) {
      section.current.scrollIntoView({ block: 'start', behavior: 'instant' })
    }
    change(value)
  }
  return (
    <section ref={section} aria-label="品牌收藏">
      <div className="m-filters" ref={rail}>
        <div role="group" aria-label="按集邮状态筛选">
          {filterNames.map((label, i) => (
            <button
              key={label}
              type="button"
              aria-pressed={filter === i}
              onClick={() => select(setFilter, i)}
            >
              {label}
            </button>
          ))}
        </div>
        <label className="m-country" data-active={!!country}>
          <Icon as={MapPin} />
          <Icon as={ChevronDown} />
          <select value={country} aria-label="按国家筛选" onChange={(e) => select(choose, e.target.value)}>
            <option value="">全部国家</option>
            {countries.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </label>
      </div>
      {children}
    </section>
  )
}
function Slot({ id, open, wish }) {
  const { records } = useCellar()
  const { status = 0, rating } = records[id] || {}
  const { brand } = brandById[id]
  const label = brand.name + ' · ' + statuses[status] + (rating ? ' · ' + rating + ' 星' : '')
  if (wish)
    return (
      <button
        type="button"
        className="m-panel m-wish-item"
        onClick={() => open(id)}
        aria-haspopup="dialog"
        aria-label={label}
      >
        <BottleCap id={id} status={status} />
        <span>
          <strong>{brand.name}</strong>
          <small>{brand.priceTier}</small>
          <span>
            <Icon as={Store} />
            {brand.whereToBuy}
          </span>
          <span>
            <Icon as={Lightbulb} />
            {brand.buyingTip}
          </span>
        </span>
        <Icon as={ChevronRight} />
      </button>
    )
  return (
    <button
      className="m-cap"
      data-status={status}
      type="button"
      onClick={() => open(id)}
      aria-haspopup="dialog"
      aria-label={label}
    >
      <BottleCap id={id} status={status} />
      <strong>{brand.name}</strong>
      <span aria-hidden="true" className="m-stars">
        {Array.from({ length: 5 }, (_, i) => (
          <Icon as={Star} key={i} fill={i < rating ? 'currentColor' : 'none'} data-lit={i < rating} />
        ))}
      </span>
    </button>
  )
}
function Badges({ unlocked }) {
  return (
    <section className="m-awards">
      <div className="m-section-head">
        <h2>探索成就</h2>
        <span>
          {unlocked.length} / {achievements.length}
        </span>
      </div>
      <div className="m-award-row">
        {achievements.map(({ id, title, hint }) => {
          const on = unlocked.includes(id)
          return (
            <div className="m-panel" key={id} data-earned={on}>
              <StampMark id={id} on={on} />
              <strong>{title}</strong>
              <small>{on ? '已解锁' : hint}</small>
            </div>
          )
        })}
      </div>
    </section>
  )
}

function Backup({ actions }) {
  const { file, pending, review, status, error, download, read, replace } = actions
  const { records } = useCellar()
  const cancel = () => review(null)
  return (
    <section className="m-panel m-backup">
      <h2>酒柜备份</h2>
      <p className="m-hint">导出品牌记录和笔记，换设备也能接着收藏。</p>
      <div className="m-sheet-actions">
        <button className="m-soft" onClick={download} type="button">
          <Icon as={Download} />
          导出 JSON
        </button>
        <input
          type="file"
          hidden
          ref={file}
          aria-label="选择酒柜 JSON"
          accept=".json,application/json"
          onChange={read}
        />
        <button
          className="m-soft"
          onClick={() => file.current?.click()}
          type="button"
          aria-haspopup="dialog"
        >
          <Icon as={Upload} />
          导入恢复
        </button>
      </div>
      {status && (
        <p className="m-hint" role="status">
          {status}
        </p>
      )}
      {error && (
        <p className="m-hint" role="alert">
          {error}
        </p>
      )}
      {pending && (
        <MobileSheet
          kind="restore"
          title="恢复酒柜备份"
          onClose={cancel}
          footer={
            <div className="m-sheet-actions">
              <button type="button" className="m-soft" onClick={cancel}>
                取消
              </button>
              <button type="button" className="m-gold" onClick={replace}>
                确认恢复
              </button>
            </div>
          }
        >
          <p>
            备份含 {pending.count} 条品牌记录，点亮 {pending.stats.lit} 枚，想喝 {pending.stats.wanted} 款。
          </p>
          <p className="m-hint">
            恢复将替换当前酒柜中的 {Object.keys(records).length}{' '}
            条记录及笔记。人格、干杯和已解锁成就都会保留。
          </p>
        </MobileSheet>
      )}
    </section>
  )
}

function Wall({ wall }) {
  const { records, stats, unlocked, temporary, damaged, memoryOnly, saved } = useCellar()
  const [poster, show] = useState(false)
  const { open, active, filter, country, choose, setFilter, visible, notesOn, include, notes, backup } =
    wall
  return (
    <>
      <Overview showPoster={() => show(true)} />
      <ArchiveEntry />
      {(temporary || memoryOnly) && (
        <p className="m-hint" role="status">
          浏览器限制本地保存，请在离开前导出酒柜备份。
        </p>
      )}
      {damaged && (
        <p role="status" className="m-hint">
          本地记录部分损坏，可读取的条目已保留。
        </p>
      )}
      <Collection wall={wall}>
        {country && (
          <button type="button" className="m-link m-clear" onClick={() => choose('')}>
            <Icon as={RotateCcw} />
            {country} · 显示全部国家
          </button>
        )}
        {visible.length ? (
          <div
            role="group"
            aria-label={filter === 1 ? '想喝清单' : '瓶盖集邮墙'}
            className={filter === 1 ? 'm-wish-list' : 'm-cap-grid'}
          >
            {visible.map((id) => (
              <Slot key={id} {...{ id, open }} wish={filter === 1} />
            ))}
          </div>
        ) : (
          <div className="m-empty">
            {filter === 1 ? '还没种草？点一枚瓶盖，标记想喝。' : '这里还没有符合条件的瓶盖。'}
            <button
              type="button"
              className="m-link"
              onClick={() => {
                setFilter(0)
                choose('')
              }}
            >
              <Icon as={RotateCcw} />
              查看全部品牌
            </button>
          </div>
        )}
      </Collection>
      <Badges unlocked={unlocked} />
      <Backup actions={backup} />
      {active && <Journal wall={wall} />}
      {poster && (
        <PosterSheet
          title="我的世界啤酒制霸图"
          filename={'我的世界啤酒制霸图-' + localDate()}
          onClose={() => show(false)}
          draw={(svgRef) => <CellarPoster {...{ svgRef, saved, records, stats, unlocked, notesOn }} />}
          options={
            notes.length > 0 && (
              <label className="m-privacy">
                <input type="checkbox" checked={notesOn} onChange={(e) => include(e.target.checked)} />
                在海报中展示精选笔记
              </label>
            )
          }
        />
      )}
    </>
  )
}
export default function MobileCellar({ museum }) {
  const { view, wall } = museum
  return (
    <div className="m-page m-cabinet">
      <nav className="m-segment" aria-label="酒柜子展厅">
        {sections.map(([id, name]) => (
          <a
            key={id}
            href={id === 'cellar' ? '#/tavern' : '#/tavern?view=' + id}
            aria-current={view === id ? 'page' : undefined}
          >
            {name}
          </a>
        ))}
      </nav>
      {view === 'cellar' && <Wall wall={wall} />}
    </div>
  )
}
