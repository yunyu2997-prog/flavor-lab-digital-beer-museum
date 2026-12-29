import { useId, useState } from 'react'
import { emblems } from './BrandArt'
import { brandById } from '../data/beerMuseumData'

// 保留原始 glob 键，外层也可直接传 { guinness: importedUrl } 覆盖特定品牌。
export const customLogoMap = import.meta.glob('../assets/logos/*.{svg,png,webp}', {
  eager: true,
  import: 'default',
})

function localLogo(map, id) {
  if (!map) return ''
  const keys = [id, ...['svg', 'png', 'webp'].map((ext) => '../assets/logos/' + id + '.' + ext)]
  for (const key of keys) {
    const url = map[key]
    if (typeof url !== 'string' || !url.trim()) continue
    if (/^data:image\/(?:svg\+xml|png|webp)[;,]/i.test(url)) return url
    // 开发态返回相对路径，base 为 ./ 的正式构建可能返回同源绝对 URL。
    // 两种形式均只接受本站文件，单文件包则走上面的内联分支。
    if (!/[\\:\s]/.test(url) && !url.startsWith('//')) return url
    if (
      typeof location !== 'undefined' &&
      /^https?:$/.test(location.protocol) &&
      url.startsWith(location.origin + '/')
    )
      return url
  }
  return ''
}
export function BrandLogo({
  brand,
  brandId,
  customLogoMap: overrides,
  className = '',
  decorative = false,
  vector = false,
}) {
  const uid = 'mark' + useId().replace(/[^a-z0-9]/gi, '')
  const [failed, fail] = useState('')
  const id = brandId || (typeof brand === 'string' ? brand : brand?.id)
  if (!Object.hasOwn(emblems, id)) return null
  const Art = emblems[id]
  const name = brandById[id].brand.name
  const url = localLogo(overrides, id) || localLogo(customLogoMap, id)
  const custom = !!url && url !== failed
  // 海报内部也使用同一套展签。导出前会将开发服务器上的本地图转换为自包含数据。
  if (vector)
    return (
      <g data-brand={id}>
        {custom ? (
          <>
            <rect
              x="1"
              y="1"
              width="126"
              height="126"
              rx="24"
              fill="#F0E7D4"
              stroke="#DDBE83"
              strokeWidth="2"
            />
            <image
              href={url}
              x="10"
              y="10"
              width="108"
              height="108"
              preserveAspectRatio="xMidYMid meet"
              onError={() => fail(url)}
            />
          </>
        ) : (
          <Art uid={uid} />
        )}
      </g>
    )
  return (
    <span
      className={'brand-logo brand-seal ' + className + (custom ? ' has-local-logo' : '')}
      data-brand={id}
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : name + '徽标'}
      aria-hidden={decorative || undefined}
    >
      {custom ? (
        <img key={url} src={url} alt="" draggable="false" onError={() => fail(url)} />
      ) : (
        <svg viewBox="0 0 128 128" xmlns="http://www.w3.org/2000/svg" focusable="false" aria-hidden="true">
          <Art uid={uid} />
        </svg>
      )}
    </span>
  )
}
export default BrandLogo
