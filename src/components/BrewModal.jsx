import { useEffect, useRef, useState } from 'react'
import {
  ArrowLeft,
  ArrowUpRight,
  Award,
  Beaker,
  Beer,
  BookOpen,
  Check,
  ChevronRight,
  Compass,
  FlaskConical,
  History,
  LockKeyhole,
  MapPin,
  PencilLine,
  Pin,
  RotateCcw,
  Save,
  Sparkles,
  Star,
  Tags,
  Trophy,
} from 'lucide-react'
import Dialog from './ExhibitDialog'
import PosterActions from './PosterActions'
import BrewPoster from './BrewPoster'
import { BrewEmblem, BrewGlass } from './BrewGlass'
import { AchievementToast } from './CellarTools'
import {
  batchTag,
  brewAchievements,
  brewStyles,
  nameLimit,
  recipeSummary,
  restoreBatch,
} from '../data/brewGame'

const badges = {
  'first-brew': Beer,
  'terroir-nomad': Compass,
  'secret-brewer': FlaskConical,
  'rare-batch': Star,
  'happy-accident': Beaker,
  'master-brewer': Trophy,
}

function AwardMark({ id }) {
  const Icon = badges[id]
  return (
    <span className="brewer-medal">
      <Icon size={24} strokeWidth={1.5} />
    </span>
  )
}
function SaveStatus() {
  return (
    <p className="brew-temporary" role="status">
      无法写入本地存储，这份酒单只在当前工坊中保留。可以先导出酒标。
    </p>
  )
}
function NameBatch({ beer, onSave, temporary }) {
  const [draft, setDraft] = useState(beer.customName)
  const [saved, setSaved] = useState(false)
  const changed = draft.trim() !== beer.customName
  function submit(e) {
    e.preventDefault()
    if (!changed) return
    onSave(draft)
    setSaved(true)
  }
  useEffect(() => setDraft(beer.customName), [beer.customName])
  return (
    <form className="brew-rename" onSubmit={submit}>
      <label>
        <PencilLine size={15} />
        <input
          value={draft}
          placeholder="给这锅酒起个名字"
          aria-label="自定义酒名"
          maxLength={nameLimit}
          autoComplete="off"
          onChange={(e) => {
            setDraft(e.target.value)
            setSaved(false)
          }}
        />
      </label>
      <button type="submit" disabled={!changed} aria-label="保存酒名">
        {saved && !changed ? (
          <>
            <Check size={15} />
            {temporary ? '已改名' : '已保存'}
          </>
        ) : (
          <>
            <Save size={15} />
            {!draft.trim() && beer.customName ? '恢复原名' : '保存酒名'}
          </>
        )}
      </button>
    </form>
  )
}

function BottleLabel({ beer, isNew }) {
  return (
    <figure className={'brew-label' + (beer.isRare ? ' rare' : '')}>
      <div className="brew-ribbons">
        {isNew && <span className="new-brew">NEW · 新酒种解锁</span>}
        {beer.isRare && (
          <span className="gold-brew">
            <Star size={13} fill="currentColor" />
            风土天选
          </span>
        )}
      </div>
      <BrewEmblem beer={beer} className="brew-engraving" />
      <figcaption>
        <strong className={beer.customName ? 'personal-name' : undefined}>{beer.name}</strong>
        <span>
          <MapPin size={13} />
          {beer.region.name}　·　{beer.region.waterTag}
        </span>
      </figcaption>
    </figure>
  )
}

function FinishedBatch({ game, beer, replicate }) {
  const { screen, rename, seal, openBook, temporary } = game
  const { style, recipe } = beer
  return (
    <div className="brew-outcome">
      <div className="brew-ticket">
        <BottleLabel beer={beer} isNew={screen.isNew} />
        <div className="brew-verdict">
          <div className="brew-kind">{style.en}</div>
          <h3 className="display-type">{style.name}</h3>
          <div className="brew-body">
            {beer.bodyLabel}酒体 <i /> {beer.clarityLabel}
            {style.category !== 'classic' && <em>{style.category === 'secret' ? '隐藏实验' : '翻车彩蛋'}</em>}
          </div>
          <dl className="brew-stats" aria-label="本锅模拟指标">
            {[
              [beer.abv.toFixed(1) + '%', 'ABV', '酒精度'],
              [beer.ibu, 'IBU', '苦度'],
              [beer.srm, 'SRM', '色度'],
            ].map(([value, unit, label]) => (
              <div key={unit}>
                <dt>
                  {unit} · {label}
                </dt>
                <dd>
                  {value}
                  {unit === 'SRM' && <i style={{ background: beer.color }} />}
                </dd>
              </div>
            ))}
          </dl>
          <div className="brew-flavors">
            <span>主风味</span>
            <b>{beer.mainFlavor}</b>
            <span>尾调</span>
            <div>
              {beer.secondaryFlavors.map((f) => (
                <b key={f}>{f}</b>
              ))}
            </div>
          </div>
          <p className="brew-review">{beer.tastingNote}</p>
          {beer.isRare && (
            <p className="brew-luck">
              <Sparkles size={17} />
              {beer.rareEvent}
            </p>
          )}
          <NameBatch beer={beer} onSave={(name) => rename(screen.record, name)} temporary={temporary} />
        </div>
      </div>
      <div className="brew-manifest">
        <span>{recipeSummary(recipe)}</span>
        <button type="button" onClick={() => replicate(beer)}>
          <RotateCcw size={14} />
          复刻这套配方
        </button>
      </div>
      {temporary && <SaveStatus />}
      <div className="brew-release-actions">
        {screen.from ? (
          <button type="button" className="back-to-journal" onClick={() => openBook(screen.from)}>
            <ArrowLeft size={15} />
            {screen.from === 'history' ? '返回酒单' : '返回图鉴'}
          </button>
        ) : (
          <button type="button" className="back-to-journal" onClick={() => openBook('history')}>
            <History size={16} />
            我的自酿酒单
          </button>
        )}
        <button type="button" className="m-primary" onClick={() => seal(recipe)}>
          <Beer size={17} />
          同配方再酿一锅
        </button>
        {style.museumBeerId && (
          <a className="m-secondary" href={'#/flavor?beer=' + style.museumBeerId}>
            对比馆藏真酒 <ArrowUpRight size={16} />
          </a>
        )}
        <PosterActions
          title="我的自酿酒标"
          filename={'自酿酒标_' + batchTag(beer.batchNumber) + '_' + style.name.replace('/', '·')}
          trigger={(open) => (
            <button className="m-secondary" type="button" onClick={open} aria-haspopup="dialog">
              <Tags size={16} />
              导出我的自酿酒标
            </button>
          )}
          draw={(ref) => <BrewPoster beer={beer} svgRef={ref} />}
        />
      </div>
    </div>
  )
}

function Reveal({ game, replicate }) {
  const { screen } = game
  const beer = restoreBatch(screen.record)
  return (
    <Dialog
      kind="brew-release"
      onClose={game.close}
      title={(screen.from ? '自酿记录' : '开杯揭晓') + '　' + batchTag(beer.batchNumber)}
    >
      <div className="brew-reveal" aria-busy={!!screen.pending}>
        {screen.pending ? (
          <div className="brew-wait" role="status">
            <div>
              <Beer size={44} />
              <i />
              <i />
              <i />
            </div>
            <p>封罐发酵中…</p>
          </div>
        ) : (
          <FinishedBatch {...{ game, beer, replicate }} />
        )}
      </div>
    </Dialog>
  )
}

const tabs = [
  ['styles', BookOpen, '酿造图鉴'],
  ['awards', Award, '酿酒师成就'],
  ['history', History, '我的自酿酒单'],
]
function StyleShelf({ game, pinHint }) {
  const { log, review } = game
  return (
    <>
      <p className="brew-book-note">
        点亮 {log.unlocked.length} / 12 款 · 选一条线索带回工坊，或打开已解锁的代表批次。
      </p>
      <div className="brew-shelf">
        {brewStyles.map((style, i) => {
          const best = log.best[style.id]
          const known = !!best,
            beer = known ? restoreBatch(best) : style
          const title =
            known || style.category === 'classic'
              ? style.name
              : style.category === 'secret'
                ? '隐藏实验 ' + (i - 7)
                : '翻车彩蛋'
          return (
            <button
              key={style.id}
              type="button"
              className={known ? 'discovered' : ''}
              onClick={() => (known ? review(best) : pinHint(style))}
            >
              <BrewGlass small locked={!known} beer={beer} />
              <span>
                <span className="shelf-index">
                  {String(i + 1).padStart(2, '0')} / 12
                  {known ? (
                    <em>
                      {best.isRare && <Star size={12} fill="currentColor" />}酿成 {log.counts[style.id]} 次
                    </em>
                  ) : (
                    <LockKeyhole size={13} />
                  )}
                </span>
                <strong>{title}</strong>
                {known ? (
                  <>
                    <small>
                      {batchTag(best.batchNumber)} · {beer.mainFlavor} · {beer.region.city}
                    </small>
                    <span className="shelf-link">
                      查看代表批次 <ChevronRight size={13} />
                    </span>
                  </>
                ) : (
                  <>
                    <small>{style.hint}</small>
                    <span className="shelf-link">
                      <Pin size={12} />
                      带回线索
                    </span>
                  </>
                )}
              </span>
            </button>
          )
        })}
      </div>
    </>
  )
}

function TrophyShelf({ log }) {
  return (
    <>
      <p className="brew-book-note">
        已获得 {log.achievements.length} / 6 枚 · 探索过 {log.regions.length} 个产区，成功出酒{' '}
        {log.successfulRegions.length} 个。
      </p>
      <div className="brew-trophies">
        {brewAchievements.map((a) => {
          const on = log.achievements.includes(a.id)
          return (
            <div className={on ? 'earned' : ''} key={a.id}>
              <AwardMark id={a.id} />
              <div>
                <h3>{a.title}</h3>
                <p>{a.condition}</p>
              </div>
              {on ? <Check size={18} aria-label="已解锁" /> : <LockKeyhole size={16} aria-label="未解锁" />}
            </div>
          )
        })}
      </div>
    </>
  )
}

function BatchShelf({ game, replicate }) {
  if (!game.log.recent.length)
    return (
      <div className="empty-brews">
        <Beer size={44} />
        <p>你的第一锅，会是什么味道？</p>
        <button type="button" className="m-primary" onClick={game.close}>
          回工坊调配
        </button>
      </div>
    )
  return (
    <>
      <p className="brew-book-note">
        累计封罐 {game.log.batchCount} 锅 · 自动保留最近 12 锅。点酒名可以改名、回看或导出酒标。
      </p>
      <ol className="brew-history">
        {game.log.recent.map((item) => {
          const beer = restoreBatch(item)
          return (
            <li key={item.batchNumber}>
              <button type="button" onClick={() => game.review(item)} className="open-brew">
                <BrewGlass beer={beer} small />
                <span>
                  <span className="history-flags">
                    {item.isRare && <Star size={13} fill="currentColor" />}
                    {beer.customName && batchTag(item.batchNumber) + ' · '}
                    {beer.style.name}
                  </span>
                  <strong>{beer.name}</strong>
                  <small>{recipeSummary(beer.recipe)}</small>
                </span>
              </button>
              <button type="button" className="brew-replicate" onClick={() => replicate(beer)}>
                <RotateCcw size={15} />
                复刻这套配方
              </button>
            </li>
          )
        })}
      </ol>
    </>
  )
}

function Journal({ game, pinHint, replicate }) {
  const { tab } = game.screen
  const nav = useRef(null)
  function switchTab(id) {
    game.openBook(id)
    nav.current.closest('dialog').scrollTop = 0
  }
  return (
    <Dialog kind="brew-journal" title="酿酒师手册" onClose={game.close}>
      <div role="group" aria-label="手册栏目" className="journal-tabs" ref={nav}>
        {tabs.map(([id, Icon, label]) => (
          <button key={id} type="button" aria-pressed={id === tab} onClick={() => switchTab(id)}>
            <Icon size={16} />
            {label}
          </button>
        ))}
      </div>
      {game.temporary && <SaveStatus />}
      {tab === 'styles' ? (
        <StyleShelf {...{ game, pinHint }} />
      ) : tab === 'awards' ? (
        <TrophyShelf log={game.log} />
      ) : (
        <BatchShelf {...{ game, replicate }} />
      )}
    </Dialog>
  )
}

export default function BrewModal({ game, pinHint, replicate }) {
  const { screen, awards } = game
  return (
    <>
      {screen?.page === 'batch' && <Reveal key={screen.record.batchNumber} {...{ game, replicate }} />}
      {screen?.page === 'book' && <Journal {...{ game, pinHint, replicate }} />}
      {awards && (
        <AchievementToast
          current={awards}
          catalog={brewAchievements}
          heading="解锁酿酒师成就"
          icon={<AwardMark id={awards[0]} />}
        />
      )}
    </>
  )
}
