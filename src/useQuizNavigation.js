import { useState, useRef, useEffect, useCallback } from 'react'
import { useReducedMotion } from 'framer-motion'

// 卡片翻页、同维换题和快捷键在两种界面使用完全相同的时序。
export function useQuizNavigation({ audio, index, back, onSwap, onStep, dialogOpen, pending = null }) {
  const [turning, setTurning] = useState(false)
  const [swaps, setSwaps] = useState(0)
  const buttonLock = useRef(false)
  const direction = useRef(1)
  const reduce = useReducedMotion()

  // 同步拦下连击，等旧卡片退场、新题标题挂载后再解锁按钮。
  function beginTurn(dir) {
    if (buttonLock.current || pending !== null || dialogOpen || document.querySelector('dialog[open]'))
      return false
    buttonLock.current = true
    direction.current = dir
    setTurning(true)
    return true
  }
  const focusQuestion = useCallback((node) => {
    if (!node || !buttonLock.current) return
    buttonLock.current = false
    setTurning(false)
    if (document.querySelector('dialog[open]')) return
    node.focus({ preventScroll: true })
    // 短屏从底栏翻题时，只有新题被固定顶栏遮住才滚回进度条。
    if (window.scrollY > 0) {
      const top = document.querySelector('.masthead, .m-topbar')?.getBoundingClientRect().bottom ?? 0
      if (node.getBoundingClientRect().top < top + 12) {
        node.closest('.quiz-right, .m-quiz')?.scrollIntoView({ block: 'start' })
      }
    }
  }, [])
  function commit(value) {
    if (!beginTurn(1)) return
    audio.select()
    onStep(value, reduce ? 35 : 172)
  }
  function previous() {
    if (index && beginTurn(-1)) back()
  }
  function replaceQuestion() {
    if (!onSwap || !beginTurn(1)) return
    onSwap()
    audio.select()
    setSwaps((n) => n + 1)
  }
  useEffect(() => {
    if (dialogOpen) return
    function onKey(e) {
      if (
        e.altKey ||
        e.metaKey ||
        e.ctrlKey ||
        e.repeat ||
        e.isComposing ||
        e.defaultPrevented ||
        e.target?.closest?.('input, textarea, select, [contenteditable="true"]') ||
        document.querySelector('dialog[open]')
      )
        return
      const k = e.key.toLowerCase()
      if (/^[abcd]$/.test(k)) commit('abcd'.indexOf(k))
      else if (k === 'r' && !e.shiftKey) replaceQuestion()
      else if (e.key === 'ArrowLeft') previous()
      else return
      e.preventDefault()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })
  return {
    chosen: pending,
    turning: turning || pending !== null,
    swaps,
    direction,
    reduce,
    focusQuestion,
    commit,
    previous,
    replaceQuestion,
  }
}
