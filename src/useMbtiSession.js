import { useRef, useState, useEffect } from 'react'
import {
  questions,
  resolveDeck,
  drawDeck,
  swapQuestion,
  scoreQuiz,
  typeResult,
  profiles,
} from './data/beerMbti'

export function useMbtiSession({ route, update, saved, saveResult }) {
  const [quiz, test] = useState(!saved)
  const [deck, setDeck] = useState(questions)
  const skipped = useRef([])
  const [answers, record] = useState([])
  const [pending, setPending] = useState(null)
  const timer = useRef(null)
  const [index, step] = useState(0)
  const [dialog, show] = useState(null)

  const preview = !!route.type
  const result = preview ? typeResult(route.type, route.bars) : quiz ? null : saved
  const type = result ? profiles[result.code] : null
  // 打开朋友的单人展签时，用自己的实测作左侧基准，朋友的结果不会覆盖本机。
  const invited = preview && !!saved
  const left = invited ? saved : result
  const right = invited ? type.code : type?.bestMatch.code
  function clearType() {
    if (preview) update({ type: '', bars: '', partner: '', view: 'main' })
    window.scrollTo(0, 0)
  }
  function start(editing = false) {
    const previousIds = saved?.questionIds ?? questions.map((q) => q.id)
    const nextDeck = editing ? resolveDeck(previousIds) : saved ? drawDeck(previousIds) : questions
    setDeck(nextDeck)
    skipped.current = []
    record(editing ? saved.answers.slice() : [])
    step(editing ? nextDeck.length - 1 : 0)
    test(true)
    clearType()
  }
  function replaceCurrent() {
    const next = swapQuestion(deck, index, skipped.current)
    setDeck(next.deck)
    skipped.current = next.skippedIds
    // 回退改答时只清空被替换的那一格，保留其余题的位置和选择。
    if (answers[index] !== undefined) {
      const remaining = answers.slice()
      remaining[index] = undefined
      record(remaining)
    }
  }
  function resume() {
    test(false)
    clearType()
  }
  // 延时由两端共用的会话持有。即使按下选项时屏幕转向，也只提交一次。
  function queueAnswer(choice, delay) {
    if (timer.current !== null) return
    setPending(choice)
    timer.current = window.setTimeout(() => {
      timer.current = null
      setPending(null)
      answer(choice)
    }, delay)
  }
  function answer(choice) {
    const next = answers.slice()
    next[index] = choice
    record(next)
    if (index < deck.length - 1) {
      step(index + 1)
      return
    }
    const completed = scoreQuiz(next, deck)
    if (completed) {
      saveResult(completed)
      test(false)
      record([])
      step(0)
      clearType()
    }
  }
  const showAll = () => show('all')
  const showScene = (i) => show(i)
  const close = () => show(null)

  useEffect(() => {
    show(null)
    setPending(null)
    return () => {
      clearTimeout(timer.current)
      timer.current = null
    }
  }, [route.page, route.type, route.bars, route.partner, quiz])
  const back = () => step((i) => Math.max(0, i - 1))
  return {
    deck,
    index,
    answers,
    replaceCurrent,
    queueAnswer,
    pending,
    back,
    dialog,
    showAll,
    showScene,
    close,
    preview,
    result,
    type,
    invited,
    left,
    right,
    start,
    clearType,
    resume,
  }
}
