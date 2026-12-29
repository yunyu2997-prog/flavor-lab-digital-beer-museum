import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { ArchiveEntry, ArchiveSlot } from '../cloud/context'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import {
  ArrowUpRight,
  BookOpen,
  Library,
  Earth,
  Factory,
  FlaskConical,
  Hop,
  ScanFace,
  Maximize,
  Minimize,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react'
import { galleries } from '../data/routes'
import HallSwitch from '../components/HallSwitch'
import ExhibitHall from '../components/ExhibitHall'
const BeerMbti = lazy(() => import('../components/BeerMbti'))
const Cellar = lazy(() => import('../components/Cellar'))

const icons = [ScanFace, FlaskConical, Earth, Factory, Library]

function Header({ page, openGuide, muted, toggle, focus, skip }) {
  const [full, setFull] = useState(false)
  const [error, setError] = useState(false)
  useEffect(() => {
    const sync = () => setFull(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange', sync)
    return () => document.removeEventListener('fullscreenchange', sync)
  }, [])
  async function fullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch {
      setError(true)
      window.setTimeout(() => setError(false), 3000)
    }
  }

  return (
    <header className={'masthead sticky top-0 z-30' + (focus ? ' focus-entry' : '')}>
      <div className="mast-inner mx-auto grid items-center">
        <a className="brand flex w-fit items-center" href="#/mbti" aria-label="数字啤酒博物馆首页">
          <Hop className="brand-mark" strokeWidth={1.45} />
          <div>
            <p className="display-type">数字啤酒博物馆</p>
            <p lang="en">DIGITAL BEER MUSEUM</p>
          </div>
        </a>
        {focus ? (
          <div className="entry-hint">
            <span />
            完成 12 题味觉人格测验，
            <br />
            开启专属啤酒博物馆
            <span />
          </div>
        ) : (
          <nav className="flex h-full items-stretch justify-between" aria-label="展馆导航">
            {galleries.map(({ name, slug, split }, i) => {
              const Icon = icons[i]
              return (
                <a
                  aria-label={name}
                  href={'#/' + slug}
                  key={slug}
                  aria-current={page === i ? 'page' : undefined}
                  className="nav-link relative inline-flex items-center justify-center gap-2"
                >
                  <Icon size={18} />
                  <span>
                    {name.slice(0, split)}
                    <span className="hall-suffix">{name.slice(split)}</span>
                  </span>
                  {page === i && (
                    <motion.span
                      className="nav-line"
                      layoutId="route-bar"
                      transition={{ duration: 0.34 }}
                    />
                  )}
                </a>
              )
            })}
          </nav>
        )}
        <div className="head-tools flex items-center justify-end">
          <button
            className={muted ? 'muted' : ''}
            aria-label={muted ? '开启音效' : '静音'}
            title={muted ? '开启音效' : '静音'}
            onClick={toggle}
          >
            {muted ? <VolumeX size={20} /> : <Volume2 size={20} />}
          </button>
          <i />
          <button
            onClick={openGuide}
            aria-label="观展指南"
            aria-haspopup="dialog"
            className="inline-flex items-center gap-2"
          >
            <BookOpen size={19} />
            <span>观展指南</span>
          </button>
          {focus && (
            <button className="skip-entry" onClick={skip}>
              跳过测验，直接进馆 <span aria-hidden="true">→</span>
            </button>
          )}
          {!focus && document.fullscreenEnabled && (
            <>
              <i />
              <button
                aria-label={full ? '退出全屏' : '进入全屏'}
                title={full ? '退出全屏' : '进入全屏'}
                onClick={fullscreen}
              >
                {full ? <Minimize size={19} /> : <Maximize size={19} />}
              </button>
            </>
          )}
          {error && (
            <span role="status" className="fullscreen-error">
              此窗口无法进入全屏
            </span>
          )}
        </div>
      </div>
    </header>
  )
}

function Guide({ close, data }) {
  const dialog = useRef()
  useEffect(() => {
    const el = dialog.current
    el.showModal()
    return () => el.close()
  }, [])
  return (
    <dialog
      ref={dialog}
      className="guide"
      aria-labelledby="guide-title"
      onCancel={close}
      onClick={(event) => {
        if (event.target === dialog.current) close()
      }}
    >
      <div className="guide-inner">
        <div className="flex items-center justify-between">
          <h2 className="display-type" id="guide-title">
            观展指南
          </h2>
          <button aria-label="关闭指南" onClick={close}>
            <X size={22} />
          </button>
        </div>
        <p className="guide-current">{data.name}</p>
        <ArchiveEntry beforeOpen={close} />
        {data.items.map(([name, copy]) => (
          <section key={name}>
            <h3>{name}</h3>
            <p>{copy}</p>
          </section>
        ))}
        <p className="guide-audio">使用导航栏的扬声器开关，可随时静音。</p>
        {data.sources.length > 0 && (
          <details>
            <summary>展签参考资料</summary>
            {data.sources.map(([title, link]) => (
              <a key={link} href={link} rel="noopener noreferrer" target="_blank">
                {title}
                <ArrowUpRight size={15} />
              </a>
            ))}
          </details>
        )}
      </div>
    </dialog>
  )
}

export default function DesktopApp(museum) {
  const {
    page,
    route,
    view,
    update,
    audio,
    saved,
    legacy,
    poll,
    focus,
    skip,
    muted,
    toggle,
    guide,
    setGuide,
    session,
    wall,
  } = museum
  const reduce = useReducedMotion()
  return (
    <>
      <Header
        {...{ focus, skip }}
        page={page}
        muted={muted}
        toggle={toggle}
        openGuide={() => setGuide(true)}
      />
      <AnimatePresence mode="wait" initial={false}>
        <motion.main
          key={page}
          initial={{ opacity: 0, y: reduce ? 0 : 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: reduce ? 0 : -7 }}
          transition={{ duration: reduce ? 0 : 0.23 }}
        >
          <Suspense
            fallback={
              <div className="new-hall-loading" role="status">
                正在布展…
              </div>
            }
          >
            {page === 0 ? (
              <BeerMbti {...{ route, update, audio, saved, legacy, session, ...poll }} />
            ) : page === 4 ? (
              <div className="trend-hall">
                <HallSwitch route={route} />
                {view === 'cellar' ? <Cellar wall={wall} /> : <ExhibitHall museum={museum} />}
              </div>
            ) : (
              <ExhibitHall museum={museum} />
            )}
          </Suspense>
        </motion.main>
      </AnimatePresence>
      {guide && <Guide data={guide} close={() => setGuide(false)} />}
      <ArchiveSlot />
    </>
  )
}
