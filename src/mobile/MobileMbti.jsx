import { useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import {
  ArrowRight,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  RefreshCw,
  LayoutGrid,
  Shuffle,
  ShoppingBasket,
  Fingerprint,
  RotateCcw,
  Check,
  Ticket,
  PenLine,
} from 'lucide-react'
import {
  axes,
  tasteLabels,
  tasteKeys,
  resultHash,
  firstStop,
  occasions,
  profiles,
  shareCopy,
} from '../data/beerMbti'
import { useQuizNavigation } from '../useQuizNavigation'
import { icons } from '../components/quizIcons'
import BeerMedal from '../components/BeerMedal'
import MbtiPoster from '../components/MbtiPoster'
import MobileBuddy from './MobileBuddy'
import MobilePoster from './MobilePoster'
import MobileBottles from './MobileBottles'
import MobileTypePicker from './MobileTypePicker'
import MobileSheet from './MobileSheet'
import Icon from './MobileIcon'

const digits = (n) => String(n).padStart(2, '0')

export function MobileQuiz({ session, audio, saved, legacy, guide }) {
  const { index, deck, answers, dialog, back, replaceCurrent, queueAnswer, pending, showAll, resume } =
    session
  const { chosen, turning, swaps, direction, reduce, focusQuestion, commit, previous, replaceQuestion } =
    useQuizNavigation({
      index,
      audio,
      back,
      onSwap: replaceCurrent,
      onStep: queueAnswer,
      pending,
      dialogOpen: dialog !== null || !!guide,
    })
  const question = deck[index]
  return (
    <section className="m-page m-quiz">
      {saved && (
        <button type="button" className="m-link m-return" onClick={resume}>
          <Icon as={ArrowLeft} />
          返回我的 {saved.code} 结果
        </button>
      )}
      {legacy && <p className="m-hint">已更新为标准 16 型，重新答 12 题就能生成新档案。</p>}
      <div className="m-progress">
        <span>
          <strong>{digits(index + 1)}</strong> / {digits(deck.length)}
        </span>
        <div
          role="progressbar"
          aria-label="答题进度"
          aria-valuenow={index + 1}
          aria-valuemin={1}
          aria-valuemax={deck.length}
        >
          <span style={{ width: ((index + 1) * 100) / deck.length + '%' }} />
        </div>
      </div>
      <motion.div
        className="m-quiz-page"
        key={question.id}
        initial={reduce ? false : { opacity: 0.25, x: direction.current * 14 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.21, ease: 'easeOut' }}
      >
        <div className="m-question">
          <p>{question.scene}</p>
          <h1 id="m-question-title" className="m-serif" ref={focusQuestion} tabIndex={-1}>
            {question.prompt}
          </h1>
        </div>
        <div className="m-options" role="group" aria-labelledby="m-question-title">
          {question.options.map((option, i) => {
            const selected = (chosen ?? answers[index]) === i
            return (
              <motion.button
                type="button"
                key={option.title}
                className="m-option m-panel"
                aria-pressed={selected}
                aria-keyshortcuts={'ABCD'[i]}
                disabled={turning}
                onClick={() => commit(i)}
                whileTap={reduce ? undefined : { scale: 0.979 }}
                transition={{ type: 'spring', stiffness: 450, damping: 25 }}
              >
                <span className="m-tint">
                  <Icon as={selected ? Check : icons[option.icon]} />
                </span>
                <span>
                  <strong>{option.title}</strong>
                  <small>{option.brief}</small>
                </span>
              </motion.button>
            )
          })}
        </div>
      </motion.div>
      <div className="m-question-tools">
        <button type="button" onClick={previous} disabled={!index || turning} aria-keyshortcuts="ArrowLeft">
          <Icon as={ChevronLeft} />
          上一题
        </button>
        <button type="button" onClick={replaceQuestion} disabled={turning} aria-keyshortcuts="R">
          <Icon as={RefreshCw} />
          换一题
        </button>
        <button type="button" onClick={showAll} disabled={turning} aria-haspopup="dialog">
          <Icon as={LayoutGrid} />
          16 型图鉴
        </button>
      </div>
      <span className="sr-only" aria-live="polite" key={swaps}>
        {swaps ? '已换一题' : ''}
      </span>
    </section>
  )
}

function Traits({ result, type }) {
  const top = tasteKeys.reduce((a, b) => (result.fingerprint[b] > result.fingerprint[a] ? b : a))
  return (
    <details className="m-panel m-traits">
      <summary>
        <Icon as={Fingerprint} />
        <strong>四维倾向与味觉指纹</strong>
        <span>
          {tasteLabels[top]} {result.fingerprint[top]}%
        </span>
        <Icon as={ChevronDown} />
      </summary>
      <div className="m-traits-body">
        <p>
          {result.sample
            ? '四维为图鉴示例'
            : result.illustrative
              ? '来自分享的四维倾向'
              : '根据这次 12 道题计算'}
        </p>
        {axes.map(({ label, letters, poles }, i) => {
          const letter = type.code[i],
            side = letters.indexOf(letter),
            percent = result.percentages[i]
          return (
            <div className="m-axis" key={label}>
              <div>
                <strong>
                  {letter} · {poles[side]}
                </strong>
                <b>
                  {percent === 55 && <small>边界摇摆</small>}
                  {percent}%
                </b>
                <span>{poles[1 - side]}</span>
              </div>
              <div
                className="m-meter"
                role="meter"
                aria-label={label + ' · ' + poles[side]}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={percent}
              >
                <i style={{ width: percent + '%' }} />
              </div>
            </div>
          )
        })}
        <p>{result.illustrative ? '推荐酒款的风味示例' : '我的味觉指纹'}</p>
        <div className="m-fingerprint">
          {tasteKeys.map((k) => (
            <div key={k}>
              <span>{tasteLabels[k]}</span>
              <b>{result.fingerprint[k]}%</b>
            </div>
          ))}
        </div>
        <p className="m-advice">
          <strong>灵魂酒搭子 · {type.bestMatch.code}</strong>
          {type.bestMatch.reason}
        </p>
        <p className="m-advice">
          <strong>选酒提醒</strong>
          {type.avoidStyle}
        </p>
      </div>
    </details>
  )
}

function Result({ museum }) {
  const { session, saved } = museum
  const {
    type,
    result,
    preview,
    answers,
    index,
    start,
    resume,
    clearType,
    showAll,
    showScene,
    left,
    right,
    invited,
  } = session
  const still = useReducedMotion()
  const bottles = type.recommendedBrands.map((brandId, i) => ({ brandId, reason: type.reasons[i] }))
  return (
    <motion.div
      className="m-page m-stack m-result"
      style={{ '--m-tone': type.color, '--m-ink': type.ink }}
      initial={still ? false : { y: 8, opacity: 0.5 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.25 }}
    >
      <section className="m-panel m-portrait" aria-label={type.code + ' 啤酒人格'}>
        <div className="m-portrait-top">
          <span>
            <Icon as={Ticket} />
            {preview ? (result.sample ? '人格图鉴' : '分享结果') : '已入馆'}
          </span>
          {preview && saved ? (
            <button type="button" className="m-link" onClick={resume}>
              <Icon as={ArrowLeft} />
              我的结果
            </button>
          ) : (
            <button type="button" className="m-link" onClick={() => start()}>
              <Icon as={RotateCcw} />
              {preview ? '我也来测' : '重新测试'}
            </button>
          )}
        </div>
        <BeerMedal type={type} className="m-medal" />
        <span className="m-group-tag">
          {type.groupId} · {type.group}
        </span>
        <h1 className="m-serif">{type.title}</h1>
        <p className="m-quote">{type.tagline}</p>
        <p className="m-persona">{type.drinkingPersona}</p>
        <a className="m-gold" href={firstStop(type.code)}>
          开启专属博物馆
          <Icon as={ArrowRight} />
        </a>
      </section>
      {result.temporary && <p className="m-hint">未能保存至浏览器，可以导出海报保留结果。</p>}
      {preview && answers.length > 0 && (
        <button type="button" className="m-link" onClick={clearType}>
          <Icon as={ArrowLeft} />
          继续未完成的第 {index + 1} 题
        </button>
      )}
      <Traits {...{ result, type }} />
      <a className="m-panel m-invite" href={resultHash(left, right)}>
        <span className="m-duet">
          <BeerMedal type={profiles[left.code]} compact />
          <BeerMedal type={profiles[right]} compact />
        </span>
        <span>
          <strong>双人酒搭子合拍</strong>
          <small>
            {left.code} × {right} · {invited ? '与我合拍' : '测测合拍度'}
          </small>
        </span>
        <Icon as={ChevronRight} />
      </a>
      <MobileBottles
        title="专属必喝 3 款酒"
        bottles={bottles}
        museum={museum}
        action={
          <button className="m-link" type="button" onClick={() => showScene(0)} aria-haspopup="dialog">
            <Icon as={ShoppingBasket} />
            按场景选酒
          </button>
        }
      />
      <MobilePoster
        title="生成啤酒 MBTI 海报"
        filename={'啤酒MBTI-' + type.code + '-' + type.title}
        share={shareCopy(result, location.href)}
        draw={(svgRef) => <MbtiPoster {...{ type, result, svgRef }} />}
      />
      <div className="m-result-tools">
        {!preview && (
          <button type="button" className="m-link" onClick={() => start(true)}>
            <Icon as={PenLine} />
            修改答案
          </button>
        )}
        <button type="button" className="m-link" aria-haspopup="dialog" onClick={showAll}>
          <Icon as={LayoutGrid} />
          16 型图鉴
        </button>
      </div>
    </motion.div>
  )
}

function SceneMenu({ museum }) {
  const {
    session: { dialog, showScene, close },
    audio,
  } = museum
  const [turn, cycle] = useState(0)
  const scene = occasions[dialog]
  const bottles = scene.sets[turn].map((brandId, i) => ({ brandId, role: '本场推荐 ' + digits(i + 1) }))
  return (
    <MobileSheet title="今晚喝什么" onClose={close} kind="occasions">
      <div className="m-scene-grid">
        {occasions.map((o, i) => (
          <button
            type="button"
            className="m-soft"
            key={o.id}
            aria-pressed={dialog === i}
            onClick={() => {
              showScene(i)
              cycle(0)
              audio.select()
            }}
          >
            <Icon as={icons[o.icon]} />
            {o.title}
          </button>
        ))}
      </div>
      <p className="m-hint">{scene.hint}</p>
      <MobileBottles
        key={scene.id + turn}
        title="今晚的酒单"
        museum={museum}
        bottles={bottles}
        action={
          <button
            type="button"
            className="m-link"
            onClick={() => {
              cycle((n) => (n + 1) % scene.sets.length)
              audio.select()
            }}
          >
            <Icon as={Shuffle} />
            换三款
          </button>
        }
      />
    </MobileSheet>
  )
}

export default function MobileMbti({ museum }) {
  const { route, session, audio, saved, legacy, guide } = museum
  const { result, dialog, close, preview } = session
  if (route.partner && result) return <MobileBuddy museum={museum} />
  return (
    <>
      {result ? (
        <Result key={result.code + preview + route.bars} museum={museum} />
      ) : (
        <MobileQuiz {...{ session, audio, saved, legacy, guide }} />
      )}
      {dialog === 'all' && <MobileTypePicker saved={saved} result={result} onClose={close} />}
      {typeof dialog === 'number' && <SceneMenu museum={museum} />}
    </>
  )
}
