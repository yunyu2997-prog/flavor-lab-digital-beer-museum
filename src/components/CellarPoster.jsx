import { memo } from 'react'
import { brandById } from '../data/beerMuseumData'
import { profiles } from '../data/beerMbti'
import { allIds, achievements, featuredNotes } from '../data/cellar'
import { serif } from './MbtiPoster'
import { StampMark } from './CellarTools'
import BeerMedal from './BeerMedal'
import BottleCap from './BottleCap'
import CellarMap from './CellarMap'
import PosterFrame, { gold, PosterRule } from './PosterFrame'

function compact(text, limit) {
  const characters = Array.from(text)
  return characters.length > limit ? characters.slice(0, limit - 1).join('') + '…' : text
}
export default memo(function CellarPoster({ svgRef, saved, records, stats, unlocked, notesOn }) {
  const type = profiles[saved?.code]
  const notes = notesOn ? featuredNotes(records) : []
  return (
    <PosterFrame
      {...{ svgRef }}
      title="我的世界啤酒制霸图"
      ribbon="MY BOTTLE CAPS"
      footer="DIGITAL BEER MUSEUM　·　22 CAPS"
      ink={type?.ink || '#3B2C1E'}
    >
      <g fontFamily={serif} fontWeight="bold">
        <text x="66" y="189" fontSize="48" letterSpacing="3">
          我的世界啤酒制霸图
        </text>
        <text x="67" y="284" fontSize="80" fill={gold}>
          {stats.score}
          <tspan fontSize="32" fill="#E6DACA">
            {' '}
            / 110 分
          </tspan>
        </text>
      </g>
      <CellarMap regions={stats.regions} x="564" y="143" width="442" height="185" />
      <BeerMedal
        x="65"
        y="305"
        width="86"
        height="86"
        type={type}
        scene={type ? undefined : 'fridge'}
        compact
      />
      <text x="164" y="341" fill={type?.color || gold} fontWeight="bold" fontSize="27">
        {type ? type.code + ' · ' + type.title : '自由参观者'}
      </text>
      <text x="164" y="376" fontSize="23" fill="#E6DBCA">
        {'点亮 ' +
          stats.lit +
          '/22　·　想喝 ' +
          stats.wanted +
          '　·　产区 ' +
          stats.regions.length +
          '/8　·　大洲 ' +
          stats.continents.length +
          '/3'}
      </text>
      <PosterRule y={411} />
      <g textAnchor="middle">
        {allIds.map((id, i) => {
          const row = i < 12 ? Math.floor(i / 6) : 2 + Math.floor((i - 12) / 5)
          const x = i < 12 ? 146 + (i % 6) * 158 : 222 + ((i - 12) % 5) * 159
          const status = records[id]?.status ?? 0
          const name = brandById[id].brand.name
          return (
            <g key={id} transform={'translate(' + x + ' ' + (422 + row * 144) + ')'}>
              <BottleCap id={id} status={status} x="-57" width="114" height="114" />
              <text
                y="135"
                fill={
                  status === 3 ? '#F9CD78' : status === 2 ? '#F5EADC' : status === 1 ? '#EDB96A' : '#B8B3AD'
                }
                fontSize={name.length > 6 ? '17' : '20'}
              >
                {name}
              </text>
            </g>
          )
        })}
        <text x="540" y="1028" fill="#D4C9B9" fontSize="21">
          暗灰 · 未启封　　 角标 · 想喝　　 彩色 · 喝过　　 金冠 · 回购
        </text>
      </g>
      <PosterRule y={1055} />
      <text x="68" y="1104" fontSize="25" fontWeight="bold" fill={gold}>
        探索成就
      </text>
      <text x="69" y="1143" fontSize="26">
        {unlocked.length} / 8
      </text>
      {achievements.map(({ id, title }, i) => (
        <g transform={'translate(' + (295 + 95 * i) + ' 1065)'} key={id}>
          <StampMark x="-34" width="68" height="68" id={id} on={unlocked.includes(id)} />
          <text textAnchor="middle" y="90" fontSize="15" fill={unlocked.includes(id) ? gold : '#96938E'}>
            {title}
          </text>
        </g>
      ))}
      <text x="68" y="1209" fontSize="23" fontWeight="bold" fill={gold}>
        {notes.length ? '品鉴手记' : '风味漫游'}
      </text>
      {notes.length ? (
        notes.map(([id, r], i) => (
          <text key={id} x="68" y={1254 + i * 46} fontSize="24" fill="#EDE4D7">
            <tspan fill={gold}>{brandById[id].brand.name}</tspan>　{compact(r.note, 28)}
          </text>
        ))
      ) : (
        <text x="68" y="1274" fontFamily={serif} fontSize="31">
          {type ? type.tagline : '从第一枚瓶盖出发，记住一座城的味道。'}
        </text>
      )}
    </PosterFrame>
  )
})
