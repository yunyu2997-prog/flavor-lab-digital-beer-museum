import PosterFrame, { gold, PosterRule } from './PosterFrame'
import { serif } from './MbtiPoster'
import { BrewEmblem } from './BrewGlass'
import { batchTag, recipeSummary } from '../data/brewGame'

function lines(text) {
  const chars = Array.from(text)
  const rows = []
  while (chars.length > 33) {
    let cut = 33
    for (let i = 32; i >= 20; i--) {
      if ('，。！、'.includes(chars[i])) {
        cut = i + 1
        break
      }
    }
    if ('，。！、'.includes(chars[cut])) cut++
    rows.push(chars.splice(0, cut).join(''))
  }
  return [...rows, chars.join('')]
}

export default function BrewPoster({ beer, svgRef }) {
  const { style, region, abv, ibu, srm, bodyLabel, clarityLabel, mainFlavor, secondaryFlavors, isRare } = beer
  const review = lines(beer.tastingNote)
  const nameSize = Math.min(56, Math.floor(924 / Array.from(beer.name).length))
  return (
    <PosterFrame
      svgRef={svgRef}
      title={beer.name + ' · 自酿酒标'}
      ribbon={'BREWER’S EDITION   /   ' + batchTag(beer.batchNumber)}
      ink={isRare ? '#724724' : '#493221'}
      footer="风土酿酒师　·　DIGITAL BEER MUSEUM　/　03"
    >
      <g textAnchor="middle">
        <text x="540" y="199" fontSize={nameSize} fontWeight="bold" fontFamily={serif}>
          {beer.name}
        </text>
        <BrewEmblem beer={beer} x="258" y="218" width="564" height="542" />
        <g fill={gold} fontSize="24">
          <text x="195" y="474">
            {region.name}
          </text>
          <text x="195" y="511" fill="#dac8ac" fontSize="22">
            {region.waterTag}
          </text>
          <text x="885" y="474">
            {isRare
              ? '★ 风土天选'
              : style.category === 'secret'
                ? '隐藏实验'
                : style.category === 'flop'
                  ? '意外之作'
                  : '经典酒种'}
          </text>
          <text x="885" y="511" fill="#dac8ac" fontSize="22">
            {bodyLabel} · {clarityLabel}
          </text>
        </g>
        <text x="540" y="805" fontSize="48" fill={gold} fontFamily={serif} fontWeight="bold">
          {style.name}
        </text>
        <text x="540" y="847" fontSize="23" letterSpacing="3.2" fontFamily="Georgia, serif" fill="#d7caba">
          {style.en.toUpperCase()}
        </text>
        <PosterRule y={886} />
        {[
          [abv.toFixed(1) + '%', 'ABV  酒精度'],
          [ibu, 'IBU  苦度'],
          [srm, 'SRM  色度'],
        ].map(([value, unit], i) => (
          <g key={unit} transform={'translate(' + (231 + i * 309) + ' 0)'}>
            <text y="957" fontSize="51" fontFamily="Georgia, serif">
              {value}
            </text>
            <text y="1000" fontSize="23" fill={gold}>
              {unit}
            </text>
            {i > 0 && <path d="M-155 920v80" stroke={gold} opacity=".42" />}
          </g>
        ))}
        <PosterRule y={1036} />
        <text x="540" y="1102" fontSize="33" fontFamily={serif} fill={gold}>
          主调　{mainFlavor}　 /　尾调　{secondaryFlavors.join(' · ')}
        </text>
        {review.map((line, i) => (
          <text key={i} x="540" y={1165 + i * 40} fontSize="26">
            {line}
          </text>
        ))}
        <text x="540" y="1291" fontSize="23" fill="#d7caba">
          {recipeSummary(beer.recipe)}
        </text>
      </g>
    </PosterFrame>
  )
}
