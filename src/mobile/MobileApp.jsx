import { Suspense, lazy } from 'react'
import { ArchiveEntry, ArchiveSlot } from '../cloud/context'
import {
  ScanFace,
  FlaskConical,
  Earth,
  Factory,
  Library,
  Hop,
  Volume2,
  VolumeX,
  BookOpen,
  ArrowRight,
  ArrowUpRight,
  ShoppingBasket,
} from 'lucide-react'
import { galleries } from '../data/routes'
import MobileSheet from './MobileSheet'
import Icon from './MobileIcon'

const MobileMbti = lazy(() => import('./MobileMbti'))
const MobileCellar = lazy(() => import('./MobileCellar'))
const ExhibitHall = lazy(() => import('../components/ExhibitHall'))

const destinations = [
  [ScanFace, '测验'],
  [FlaskConical, '实验室'],
  [Earth, '星图'],
  [Factory, '酿酒'],
  [Library, '酒柜'],
]

function TopBar({ museum }) {
  const { page, muted, toggle, setGuide, focus, skip } = museum
  return (
    <header className="m-topbar">
      <div className="m-top-inner">
        <div className="m-heading">
          <Icon as={Hop} size={19} />
          <span>{galleries[page].name}</span>
        </div>
        <button
          type="button"
          className="m-circle"
          aria-label={muted ? '开启音效' : '静音'}
          onClick={toggle}
        >
          <Icon as={muted ? VolumeX : Volume2} size={19} />
        </button>
        <button
          type="button"
          className="m-circle"
          aria-label="观展指南"
          aria-haspopup="dialog"
          onClick={() => setGuide(true)}
        >
          <Icon as={BookOpen} size={19} />
        </button>
        {focus && (
          <button type="button" className="m-skip" aria-label="跳过测验，直接进馆" onClick={skip}>
            进馆
            <Icon as={ArrowRight} size={19} />
          </button>
        )}
      </div>
    </header>
  )
}

function TabBar({ page }) {
  return (
    <nav className="m-tabbar" aria-label="展馆导航">
      <div className="m-tabs-inner">
        {galleries.map(({ slug, name }, i) => {
          const [symbol, caption] = destinations[i]
          return (
            <a
              key={slug}
              href={'#/' + slug}
              aria-current={page === i ? 'page' : undefined}
              aria-label={name}
              onClick={() => {
                if (location.hash === '#/' + slug) window.scrollTo({ top: 0 })
              }}
            >
              <Icon as={symbol} size={21} />
              <span>{caption}</span>
            </a>
          )
        })}
      </div>
    </nav>
  )
}

function Guide({ museum }) {
  const { guide, setGuide, page, session, route } = museum
  const close = () => setGuide(false)
  return (
    <MobileSheet title="观展指南" kind="guide" onClose={close}>
      <div className="m-guide">
        <h3>{guide.name}</h3>
        <ArchiveEntry beforeOpen={close} />
        {page === 0 && !route.partner && (
          <button
            className="m-soft"
            type="button"
            onClick={() => {
              close()
              session.showScene(0)
            }}
          >
            <Icon as={ShoppingBasket} />
            按今晚的场景选酒
            <Icon as={ArrowRight} />
          </button>
        )}
        {guide.items.map(([heading, info]) => (
          <section key={heading}>
            <h4>{heading}</h4>
            <p>{info}</p>
          </section>
        ))}
        <p>点顶部扬声器可以开关音效。</p>
        {!!guide.sources.length && (
          <details>
            <summary>展签参考资料</summary>
            {guide.sources.map(([name, url]) => (
              <a key={url} href={url} target="_blank" rel="noopener noreferrer">
                {name}
                <Icon as={ArrowUpRight} />
              </a>
            ))}
          </details>
        )}
      </div>
    </MobileSheet>
  )
}

export default function MobileApp(museum) {
  const { page, view, focus, guide } = museum
  return (
    <div className="m-shell" data-entry={focus ? 'focus' : 'open'}>
      <TopBar museum={museum} />
      <div role="main" className="m-view" key={page}>
        <Suspense
          fallback={
            <div className="m-loading" role="status">
              正在布展…
            </div>
          }
        >
          {page === 0 && <MobileMbti museum={museum} />}
          {page === 4 && <MobileCellar museum={museum} />}
          {page !== 0 && view !== 'cellar' && (
            <div className={page === 4 ? 'm-legacy-wrap trend-hall' : 'm-legacy-wrap'}>
              <ExhibitHall museum={museum} />
            </div>
          )}
        </Suspense>
      </div>
      {!focus && <TabBar page={page} />}
      {guide && <Guide museum={museum} />}
      <ArchiveSlot mobile />
    </div>
  )
}
