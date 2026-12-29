import { useRef } from 'react'
import { ArchiveEntry, useArchive } from '../cloud/context'
import {
  ArrowUpRight,
  BookMarked,
  Check,
  ChevronDown,
  ClipboardList,
  Crown,
  Download,
  Earth,
  FlaskConical,
  ImageDown,
  MapPin,
  NotebookPen,
  RotateCcw,
  Star,
  Store,
  Upload,
} from 'lucide-react'
import { brandById } from '../data/beerMuseumData'
import { profiles } from '../data/beerMbti'
import {
  statuses,
  scenes,
  points,
  achievements,
  countries,
  localDate,
  maxNoteLength,
  maxScore,
} from '../data/cellar'
import { useCellar } from '../useCellar'
import { filters } from '../useCellarPage'
import Dialog from './ExhibitDialog'
import BottleCap from './BottleCap'
import { StampMark } from './CellarTools'
import CellarMap from './CellarMap'
import CellarPoster from './CellarPoster'
import PosterActions from './PosterActions'

function RecordEdit({ id, editor }) {
  const online = useArchive()?.id
  const { temporary } = useCellar()
  const { initial, draft, change, error, save, close } = editor
  const { beer, brand } = brandById[id]
  return (
    <Dialog
      kind="journal"
      title="品鉴打卡"
      sub={
        initial.updatedAt
          ? '上次更新 · ' + initial.updatedAt
          : online
            ? '保存后同步至私人存档，可用 JSON 备份。'
            : '记录在当前浏览器，可用 JSON 备份。'
      }
      onClose={close}
    >
      <form onSubmit={save}>
        <div className="journal-label">
          <BottleCap id={id} status={draft.status} />
          <div>
            <span>
              {beer.country} · {beer.shortName || beer.name}
            </span>
            <h3 className="display-type">{brand.name}</h3>
            <small>{brand.flagship}</small>
          </div>
        </div>
        <div className="journal-state" role="group" aria-label="切换集邮状态">
          {statuses.map((name, v) => (
            <button
              key={name}
              type="button"
              onClick={() => change({ status: v })}
              aria-pressed={draft.status === v}
            >
              <span>{name}</span>
              <small>{points[v]} 分</small>
            </button>
          ))}
        </div>
        <div className="journal-stars" role="group" aria-label="给酒款打星">
          <strong>我的评分</strong>
          <span>
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                aria-label={n + ' 星'}
                aria-pressed={draft.rating === n}
                onClick={() => change({ rating: n === draft.rating ? undefined : n })}
              >
                <Star
                  size={22}
                  fill={n <= draft.rating ? 'currentColor' : 'none'}
                  className={n <= draft.rating ? 'on' : ''}
                />
              </button>
            ))}
          </span>
          <small>{draft.rating ? draft.rating + ' / 5' : '未评分'}</small>
        </div>
        <div className="journal-scenes" role="group" aria-label="选择场景">
          <strong>品鉴场景</strong>
          {scenes.map((scene) => (
            <button
              type="button"
              key={scene}
              aria-pressed={draft.scene === scene}
              onClick={() => change({ scene: draft.scene === scene ? '' : scene })}
            >
              {scene}
            </button>
          ))}
        </div>
        <label className="journal-note">
          <span>
            <strong>一句品酒笔记</strong>
            <small>
              {draft.note?.length || 0} / {maxNoteLength}
            </small>
          </span>
          <textarea
            rows={2}
            maxLength={maxNoteLength}
            placeholder="闻起来像什么？哪道菜和它最搭？"
            value={draft.note || ''}
            onChange={(e) => change({ note: e.target.value.replace(/[\r\n\t]+/g, ' ') })}
          />
        </label>
        <div className="journal-tip">
          <Store size={15} />
          <p>
            {brand.whereToBuy}　·　{brand.priceTier}
            <br />
            {brand.buyingTip}
          </p>
        </div>
        {error && (
          <div className="import-alert" role="alert">
            {error}
          </div>
        )}
        <div className="journal-actions">
          <a className="m-text-link" href={'#/flavor?beer=' + beer.id + '&brand=' + id}>
            <FlaskConical size={16} />去 1 号馆摇杯
            <ArrowUpRight size={14} />
          </a>
          <button type="submit" className="m-primary">
            <Check size={16} />
            {temporary ? '本次保存' : '保存打卡'}
          </button>
        </div>
      </form>
    </Dialog>
  )
}

function Backup({ backup }) {
  const { records } = useCellar()
  const { file, pending, review, status, error, download, read, replace } = backup
  return (
    <section className="cellar-backup">
      <div>
        <h3>
          <BookMarked size={18} />
          我的酒柜备份
        </h3>
        <p>只包含品牌状态、星级、场景、日期与笔记。可在另一台设备恢复。</p>
        {status && <p role="status">{status}</p>}
        {error && (
          <p role="alert" className="import-alert">
            {error} 原酒柜未改动。
          </p>
        )}
      </div>
      <div>
        <button className="m-secondary" onClick={download}>
          <Download size={16} />
          导出酒柜备份 (.json)
        </button>
        <input
          hidden
          ref={file}
          type="file"
          accept=".json,application/json"
          aria-label="选择酒柜 JSON"
          onChange={read}
        />
        <button className="m-secondary" onClick={() => file.current?.click()}>
          <Upload size={16} />
          导入恢复
        </button>
      </div>
      {pending && (
        <Dialog kind="restore" title="恢复酒柜备份" onClose={() => review(null)}>
          <p>
            备份含 {pending.count} 条品牌记录，点亮 {pending.stats.lit} 枚，想喝 {pending.stats.wanted} 款。
          </p>
          <p>
            恢复会替换当前酒柜中的 {Object.keys(records).length}{' '}
            条记录，包括笔记。人格、干杯和已解锁成就都会保留。
          </p>
          <div className="restore-actions">
            <button className="m-text-link" onClick={download}>
              先备份当前酒柜
            </button>
            <button className="m-secondary" onClick={() => review(null)}>
              取消
            </button>
            <button className="m-primary" onClick={replace}>
              确认替换
            </button>
          </div>
        </Dialog>
      )}
    </section>
  )
}

function Overview() {
  const { stats, saved } = useCellar()
  return (
    <header className="cellar-overview">
      <div className="overview-title">
        <div className="eyebrow">PERSONAL COLLECTION</div>
        <h1 className="display-type">瓶盖集邮册</h1>
        <a className="m-text-link" href="#/mbti">
          {saved ? saved.code + ' · ' + profiles[saved.code].title : '测测你的啤酒 MBTI'}
          <ArrowUpRight size={15} />
        </a>
      </div>
      <div className="cellar-summary">
        <div>
          <span>世界啤酒制霸分</span>
          <b>
            {stats.score}
            <small> / {maxScore}</small>
          </b>
        </div>
        <div>
          <span>点亮瓶盖</span>
          <b>
            {stats.lit}
            <small> / 22</small>
          </b>
        </div>
        <div>
          <span>想喝清单</span>
          <b>{stats.wanted}</b>
        </div>
        <div>
          <span>征服产区</span>
          <b>
            {stats.regions.length}
            <small> / 8</small>
          </b>
        </div>
        <div>
          <span>跨越大洲</span>
          <b>
            {stats.continents.length}
            <small> / 3</small>
          </b>
        </div>
        <div
          role="progressbar"
          aria-label="瓶盖点亮进度"
          aria-valuemin={0}
          aria-valuemax={22}
          aria-valuenow={stats.lit}
          className="cellar-meter"
        >
          <i style={{ width: (stats.lit / 22) * 100 + '%' }} />
        </div>
      </div>
      <a href="#/atlas" className="cellar-map" aria-label="去世界星图查看点亮的产区">
        <CellarMap regions={stats.regions} />
        <span>
          <Earth size={13} />
          世界星图
          <ArrowUpRight size={13} />
        </span>
      </a>
    </header>
  )
}

function WallSlot({ id, open, showBuy }) {
  const { records } = useCellar()
  const { brand, beer } = brandById[id]
  const { status = 0, rating, note } = records[id] || {}
  return (
    <button
      className="wall-slot"
      data-state={status}
      data-brand={id}
      onClick={() => open(id)}
      aria-haspopup="dialog"
      aria-label={brand.name + ' · ' + statuses[status] + (rating ? ' · ' + rating + ' 星' : '')}
    >
      <span className="wall-coin">
        <BottleCap id={id} status={status} />
      </span>
      <span className="wall-word">
        <strong>{brand.name}</strong>
        {status === 3 && <Crown size={14} fill="currentColor" />}
      </span>
      <span className="wall-details">
        {status >= 2 && rating ? (
          <span className="tiny-stars" title={rating + ' 星'}>
            {[1, 2, 3, 4, 5].map((i) => (
              <Star
                size={12}
                key={i}
                fill={i <= rating ? 'currentColor' : 'none'}
                opacity={i <= rating ? 1 : 0.36}
              />
            ))}
          </span>
        ) : (
          <small>{status === 0 ? beer.country + ' · 未启封' : statuses[status]}</small>
        )}
        {note && <NotebookPen size={13} />}
      </span>
      {showBuy && (
        <span className="wish-detail">
          <b>
            <Store size={14} />
            {brand.whereToBuy}
          </b>
          <small>
            {brand.priceTier} · {brand.servingTemp.split(' ')[0]}
          </small>
          <span>{brand.buyingTip}</span>
        </span>
      )}
    </button>
  )
}

export default function Cellar({ wall }) {
  const { records, stats, unlocked, temporary, damaged, memoryOnly, saved } = useCellar()
  const {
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
    editor,
  } = wall
  const posterButton = useRef(null)
  return (
    <div className="cellar-page">
      <Overview />
      <ArchiveEntry />
      {(temporary || memoryOnly) && (
        <p role="status" className="quiz-notice">
          当前浏览器限制本地保存，请在离开前导出酒柜备份。
        </p>
      )}
      {damaged && (
        <p role="status" className="quiz-notice">
          本地记录部分损坏，已保留可读取的条目。可从下方导入备份。
        </p>
      )}
      <div className="wall-toolbar">
        <div role="group" className="status-filters" aria-label="按集邮状态筛选">
          {filters.map(([title], i) => (
            <button key={title} aria-pressed={filter === i} onClick={() => setFilter(i)}>
              {title}
              <span>{matching[i].length}</span>
            </button>
          ))}
        </div>
        <label className="country-filter">
          <MapPin size={15} />
          <select aria-label="按国家筛选" value={country} onChange={(e) => choose(e.target.value)}>
            <option value="">全部国家</option>
            {countries.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <ChevronDown size={14} />
        </label>
        <button
          className="m-primary open-map-poster"
          onClick={() => posterButton.current?.click()}
          aria-haspopup="dialog"
        >
          <ImageDown size={16} />
          生成制霸图
        </button>
      </div>
      <div className="wall-help">
        <span>
          <ClipboardList size={15} />
          {filter === 1
            ? '点开瓶盖即可更新记录，购买渠道与选购提示见下方。'
            : '点击瓶盖，记录想喝、喝过或回购，也能写一句品鉴笔记。'}
        </span>
        <small>想喝 1 分　喝过 3 分　回购 5 分</small>
      </div>
      {visible.length ? (
        <div
          className={'cap-wall' + (filter === 1 ? ' wish-wall' : '')}
          role="group"
          aria-label="瓶盖集邮墙"
        >
          {visible.map((id) => (
            <WallSlot id={id} open={open} key={id} showBuy={filter === 1} />
          ))}
        </div>
      ) : (
        <div className="wall-empty">
          <p>这个筛选下还没有瓶盖。</p>
          <button
            className="m-secondary"
            onClick={() => {
              setFilter(0)
              choose('')
            }}
          >
            <RotateCcw size={16} />
            查看全部品牌
          </button>
        </div>
      )}
      <section className="award-gallery">
        <header>
          <h2 className="display-type">
            探索成就　<small>{unlocked.length} / 8</small>
          </h2>
          <p>只记录不同的探索经历，同一款不会重复计分。</p>
        </header>
        <div className="award-list">
          {achievements.map(({ id, title, hint }) => (
            <div key={id} data-award={id} className={unlocked.includes(id) ? 'earned' : ''}>
              <StampMark id={id} on={unlocked.includes(id)} />
              <strong>{title}</strong>
              <span>{unlocked.includes(id) ? '已解锁' : hint}</span>
            </div>
          ))}
        </div>
      </section>
      <PosterActions
        previewButton={posterButton}
        title="我的世界啤酒制霸图"
        caption={
          notes.length
            ? '可附上最近两条打卡或回购笔记的摘要。导出前可预览。'
            : '生成 3:4 高清长图，带走 22 枚瓶盖与探索成就。'
        }
        filename={'我的世界啤酒制霸图-' + localDate()}
        options={
          notes.length > 0 ? (
            <label className="include-notes">
              <input type="checkbox" checked={notesOn} onChange={(e) => include(e.target.checked)} />
              在海报中展示精选笔记
            </label>
          ) : null
        }
        draw={(svgRef) => <CellarPoster {...{ svgRef, saved, records, stats, unlocked, notesOn }} />}
      />
      <Backup backup={backup} />
      {active && <RecordEdit id={active} editor={editor} />}
    </div>
  )
}
