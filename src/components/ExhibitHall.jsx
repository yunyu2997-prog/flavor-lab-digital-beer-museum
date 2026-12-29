import { lazy } from 'react'
import Tavern from './Tavern'
import WindRose from './WindRose'
import FlavorLab from './FlavorLab'
import ContainerLab from './ContainerLab'
import HallSwitch from './HallSwitch'
import Atlas from './Atlas'
const Workshop = lazy(() => import('./Workshop'))

// 双端共用的展品。外层导航、工具栏和安全区由各自的布局控制。
export default function ExhibitHall({ museum }) {
  const { page, route, view, update, audio, poll, saved, batch, setBatch, lab, setLab, taste, setTaste } =
    museum
  if (page === 1) return <FlavorLab {...{ route, update, audio, ...poll }} />
  if (page === 2) return <Atlas {...{ route, update, audio }} />
  if (page === 3)
    return (
      <div className="brew-hall">
        <HallSwitch route={route} />
        {view === 'workshop' ? (
          <Workshop state={batch} setState={setBatch} audio={audio} />
        ) : (
          <ContainerLab lab={lab} setLab={setLab} initial={route.vessel} audio={audio} />
        )}
      </div>
    )
  if (page === 4 && view === 'flight')
    return <Tavern audio={audio} taste={taste} setTaste={setTaste} counts={poll.votes.styles} />
  if (page === 4 && view === 'trends') return <WindRose {...{ route, update, saved, ...poll }} />
  return null
}
