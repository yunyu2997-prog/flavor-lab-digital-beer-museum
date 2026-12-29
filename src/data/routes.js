import { beers } from './beerMuseumData.js'
import { vessels } from './containers.js'
import { hops } from './hops.js'
import { validType, validBars } from './beerMbti.js'

export const galleries = [
  { slug: 'mbti', name: '啤酒 MBTI', split: 2 },
  { slug: 'flavor', name: '风味实验室', split: 2 },
  { slug: 'atlas', name: '世界星图', split: 2 },
  { slug: 'brewing', name: '酿造工坊', split: 2 },
  { slug: 'tavern', name: '瓶盖集邮册', split: 2 },
]
const slugOf = (hash) =>
  String(hash ?? '')
    .replace(/^#\/?/, '')
    .split('?')[0]
export const knownRoute = (hash) => galleries.some((g) => g.slug === slugOf(hash))
export function readRoute(hash = '', previous = {}) {
  const slug = slugOf(hash)
  const args = new URLSearchParams(knownRoute(hash) ? hash.split('?')[1] : '')
  const page = Math.max(
    0,
    galleries.findIndex((g) => g.slug === slug)
  )
  const index = beers.findIndex((b) => b.id === args.get('beer'))
  const beerIndex = index < 0 ? (beers[previous.index] ? previous.index : 0) : index
  const vessel = vessels.findIndex((v) => v.id === args.get('vessel'))
  const hop = hops.findIndex((h) => h.id === args.get('hop'))
  const brand = beers[beerIndex].iconicBrands.find((b) => b.id === args.get('brand'))
  const type = page === 0 ? validType(args.get('type')) : ''
  const partner = type ? validType(args.get('partner')) : ''
  const variant =
    beers[beerIndex].id === 'lambic' &&
    (args.get('variant') === 'kriek' || (index === -1 && previous.variant === 'kriek'))
      ? 'kriek'
      : ''
  const requested = args.get('view')
  let view = 'main'
  if (page === 0 && partner) view = 'buddy'
  if (page === 2)
    view = requested === 'specimen' ? 'specimen' : hop >= 0 || requested === 'aroma' ? 'aroma' : 'story'
  if (page === 3) view = vessel >= 0 || args.get('lab') === 'containers' ? 'containers' : 'workshop'
  if (page === 4) view = ['trends', 'flight'].includes(requested) ? requested : 'cellar'
  return {
    page,
    type,
    partner,
    bars: type ? validBars(args.get('p')) : '',
    index: beerIndex,
    variant,
    brand: brand?.id || '',
    hopIndex: hop < 0 ? (previous.hopIndex ?? 0) : hop,
    vessel,
    tab: ['science', 'story'].includes(args.get('tab')) ? args.get('tab') : 'identity',
    view,
  }
}
export function hashFor(route) {
  const { page, index, tab, variant, view, brand, hopIndex } = route
  const args = new URLSearchParams()
  if (page === 0 && validType(route.type)) {
    args.set('type', validType(route.type))
    if (validBars(route.bars)) args.set('p', route.bars)
    if (validType(route.partner)) args.set('partner', validType(route.partner))
  }
  if (page === 1 || page === 2) args.set('beer', beers[index].id)
  if (page === 1) {
    if (tab !== 'identity') args.set('tab', tab)
    if (variant) args.set('variant', variant)
    if (brand) args.set('brand', brand)
  }
  if (page === 2 && variant) args.set('variant', variant)
  if (page === 2 && view !== 'story') {
    args.set('hop', hops[hopIndex].id)
    if (view === 'specimen') args.set('view', view)
  }
  if (page === 3 && view === 'containers') {
    if (vessels[route.vessel]) args.set('vessel', vessels[route.vessel].id)
    else args.set('lab', view)
  }
  if (page === 4 && ['trends', 'flight'].includes(view)) args.set('view', view)
  return '#/' + galleries[page].slug + (args.size ? '?' + args : '')
}
