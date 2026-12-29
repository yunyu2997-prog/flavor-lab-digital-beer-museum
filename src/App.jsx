import { lazy, Suspense, useEffect, useState } from 'react'
import { guideFor } from './data/guides'
import { defaultTaste } from './data/flight'
import { startingBrew } from './data/brewing'
import { galleries, hashFor, readRoute, knownRoute } from './data/routes'
import { useVotes } from './useVotes'
import { hops } from './data/hops'
import { defaultLab } from './data/containers'
import { specimen, beers } from './data/beers'
import { useBeerAudio } from './audio/useBeerAudio'
import { CellarContext, useCellarStore } from './useCellar'
import { AchievementToast } from './components/CellarTools'
import { readProfileState, rememberPersonality, entered, enterMuseum } from './data/beerMbti'
import { usePlatform } from './usePlatform'
import { useMbtiSession } from './useMbtiSession'
import { useCellarPage } from './useCellarPage'
import { useArchive } from './cloud/context'
const DesktopApp = lazy(() => import('./desktop/DesktopApp'))
const MobileApp = lazy(() => import('./mobile/MobileApp'))

export default function App() {
  const { storage, client } = useArchive() ?? {}
  const [route, setRoute] = useState(() => readRoute(location.hash))
  const { page, index, view, hopIndex } = route
  const [batch, setBatch] = useState(startingBrew)
  const [taste, setTaste] = useState(defaultTaste)
  const [lab, setLab] = useState(defaultLab)
  const [guide, setGuide] = useState(false)
  const { audio, muted, toggle } = useBeerAudio()
  const poll = useVotes()
  const platform = usePlatform()
  const [{ result: saved, legacy }, setProfile] = useState(() => readProfileState(storage))
  const [inside, unlock] = useState(() => entered(storage) || !!saved)
  const cellar = useCellarStore(saved, audio)
  const focus = page === 0 && !route.type && !inside && !saved
  function skip() {
    enterMuseum(storage)
    unlock(true)
    location.hash = '#/flavor'
  }
  function saveResult(result) {
    unlock(true)
    const temporary = !rememberPersonality(result, storage)
    setProfile({ result: { ...result, temporary }, legacy: false })
  }
  useEffect(() => {
    function normalize() {
      if (!knownRoute(location.hash)) history.replaceState(null, '', '#/mbti')
    }
    const changed = () => {
      normalize()
      setRoute((old) => readRoute(location.hash, old))
      setGuide(false)
      window.scrollTo(0, 0)
    }
    normalize()
    window.addEventListener('hashchange', changed)
    return () => window.removeEventListener('hashchange', changed)
  }, [])
  useEffect(() => {
    document.title = galleries[page].name + ' · 数字啤酒博物馆'
  }, [page])
  function update(patch) {
    const next = { ...route, ...patch }
    history.replaceState(null, '', hashFor(next))
    setRoute(next)
  }
  // 视口变化只替换展示层。路由、答题进度、编辑中的记录与各馆参数保持同一份。
  const session = useMbtiSession({ route, update, saved, saveResult })
  const wall = useCellarPage(cellar.value, view === 'cellar')
  useEffect(() => {
    client?.setEditing(
      Boolean(
        session.answers.length ||
          session.pending !== null ||
          wall.active ||
          guide ||
          session.dialog !== null
      )
    )
  }, [client, session.answers, session.pending, wall.active, guide, session.dialog])
  const museum = {
    route,
    update,
    page,
    view,
    audio,
    muted,
    toggle,
    poll,
    saved,
    legacy,
    focus,
    skip,
    session,
    wall,
    batch,
    setBatch,
    taste,
    setTaste,
    lab,
    setLab,
    setGuide,
    guide: guide
      ? guideFor(page, specimen(beers[index].id, route.variant), hops[hopIndex], view, Boolean(client))
      : null,
  }
  const Layout = platform === 'mobile' ? MobileApp : DesktopApp
  return (
    <CellarContext.Provider value={cellar.value}>
      <Suspense fallback={null}>
        <Layout {...museum} />
      </Suspense>
      <AchievementToast current={cellar.current} />
    </CellarContext.Provider>
  )
}
