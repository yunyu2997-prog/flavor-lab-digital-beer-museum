import { startTransition, useLayoutEffect, useState } from 'react'

export const modeKey = 'beer-museum:mode'
export const smallScreen = '(max-width: 820px)'
export const touchScreen = '(pointer: coarse) and (max-width: 1024px)'
const isMode = (value) => value === 'mobile' || value === 'desktop'

function requestedMode(view) {
  return new URLSearchParams(view?.location?.search || '').get('mode')
}

// 只有 # 之前的调试开关影响设备选择，分享展馆、人格和酒单时不带入调试状态。
export function detectPlatform(view = globalThis.window) {
  if (!view) return 'desktop'
  const requested = requestedMode(view)
  if (isMode(requested)) return requested
  if (requested !== 'auto') {
    try {
      const previous = view.sessionStorage?.getItem(modeKey)
      if (isMode(previous)) return previous
    } catch {
      /* 禁止存储时仍可按网址或屏幕宽度使用。 */
    }
  }
  const small = view.matchMedia?.(smallScreen)?.matches ?? view.innerWidth <= 820
  return small || view.matchMedia?.(touchScreen)?.matches ? 'mobile' : 'desktop'
}

export function watchPlatform(view, notify) {
  function refresh() {
    const mode = requestedMode(view)
    try {
      if (mode === 'auto') view.sessionStorage?.removeItem(modeKey)
      else if (isMode(mode)) view.sessionStorage?.setItem(modeKey, mode)
    } catch {
      /* file:// 下部分浏览器禁止写入 sessionStorage。 */
    }
    notify(detectPlatform(view))
  }
  const media = [smallScreen, touchScreen].map((q) => view.matchMedia?.(q)).filter(Boolean)
  const changed = () => notify(detectPlatform(view))
  for (const item of media) {
    if (item.addEventListener) item.addEventListener('change', changed)
    else item.addListener?.(changed)
  }
  if (!media.length) view.addEventListener('resize', changed)
  view.addEventListener('popstate', refresh)
  view.addEventListener('pageshow', refresh)
  refresh()
  return () => {
    for (const item of media) {
      if (item.removeEventListener) item.removeEventListener('change', changed)
      else item.removeListener?.(changed)
    }
    if (!media.length) view.removeEventListener('resize', changed)
    view.removeEventListener('popstate', refresh)
    view.removeEventListener('pageshow', refresh)
  }
}

export function usePlatform() {
  const [platform, setPlatform] = useState(() => detectPlatform())
  useLayoutEffect(() => watchPlatform(window, (mode) => startTransition(() => setPlatform(mode))), [])
  useLayoutEffect(() => {
    document.documentElement.dataset.platform = platform
  }, [platform])
  return platform
}
export default usePlatform
