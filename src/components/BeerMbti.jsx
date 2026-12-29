import { useState } from 'react'
import { useQuizNavigation } from '../useQuizNavigation'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import {
  ArrowLeft,
  ArrowUpRight,
  BeerOff,
  ChevronLeft,
  ChevronRight,
  Check,
  Heart,
  LayoutGrid,
  RefreshCw,
  RotateCcw,
  Search,
  Shuffle,
  Ticket,
  DoorOpen,
  Users,
  ShoppingBasket,
} from 'lucide-react'
import {
  axes,
  questions,
  personalities,
  profiles,
  resultHash,
  parseShare,
  firstStop,
  tasteKeys,
  tasteLabels,
  occasions,
  shareCopy,
} from '../data/beerMbti'
import Dialog from './ExhibitDialog'
import BrandList from './BrandList'
import PosterActions from './PosterActions'
import BuddyMatch from './BuddyMatch'
import BeerMedal, { TypeIcon } from './BeerMedal'
import MbtiPoster from './MbtiPoster'

import { icons } from './quizIcons'
const number = (n) => String(n).padStart(2, '0')
const accentFor = (type) => ({ '--tone': type.color, '--ink': type.ink })
function ScenePills({ pick, current }) {
  return (
    <div className="occasion-bar">
      <div>
        <ShoppingBasket size={18} />
        <strong>按今晚场景快速筛选</strong>
      </div>
      <div role="group" aria-label="按今晚场景快速筛选">
        {occasions.map((o, i) => {
          const Icon = icons[o.icon]
          return (
            <button key={o.id} type="button" onClick={() => pick(i)} aria-pressed={current === i}>
              <Icon size={16} />
              {o.title}
            </button>
          )
        })}
      </div>
    </div>
  )
}

function Catalogue({ close, saved, result }) {
  const [baseline, setBaseline] = useState(saved?.code || result?.code || 'INFP')
  const me = saved?.code === baseline ? saved : result?.code === baseline ? result : { code: baseline }
  const [term, setTerm] = useState('')
  const key = term.trim().toUpperCase()
  const match = parseShare(term)
  const fromUrl = match?.code
  const list = personalities.filter((p) =>
    fromUrl
      ? p.code === fromUrl
      : [
          p.code,
          p.title,
          p.group,
          p.groupId,
          ...p.code.split('').map((letter, i) => axes[i].poles[axes[i].letters.indexOf(letter)]),
        ].some((t) => t.includes(key))
  )
  return (
    <Dialog
      kind="atlas"
      onClose={close}
      title="16 种啤酒人格图鉴"
      sub="点选任一人格看它的酒单，你的测试记录会保留。"
    >
      <label className="profile-search">
        <Search size={18} />
        <input
          aria-label="搜索人格"
          value={term}
          onChange={(e) => setTerm(e.target.value)}
          placeholder="输入类型码、口味或粘贴分享文案"
          type="search"
        />
        <span>{list.length} / 16</span>
      </label>
      <div className="catalogue-me">
        <label>
          我的对比类型
          <select aria-label="我的对比类型" value={baseline} onChange={(e) => setBaseline(e.target.value)}>
            {personalities.map((p) => (
              <option value={p.code} key={p.code}>
                {p.code} · {p.title}
              </option>
            ))}
          </select>
        </label>
        <span>{saved?.code === baseline ? '我的实测' : '可切换，不改写记录'}</span>
      </div>
      <div className="profile-shelf">
        {list.map((type) => (
          <div key={type.code} className="catalogue-row" style={accentFor(type)}>
            <a
              href={
                '#/mbti?type=' +
                type.code +
                (match?.bars ? '&p=' + match.bars : '') +
                (match?.partner ? '&partner=' + match.partner : '')
              }
              onClick={close}
            >
              <span className="profile-mark">
                <TypeIcon type={type} size={26} />
              </span>
              <span>
                <strong>{type.code}</strong>
                <b>{match?.partner ? type.code + ' × ' + match.partner : type.title}</b>
              </span>
              <ChevronRight size={15} />
            </a>
            <a
              className="compare-from-guide"
              href={resultHash(me, type.code)}
              onClick={close}
              aria-label={'与我合拍 · ' + type.code}
            >
              <Users size={13} />
              与我合拍
            </a>
          </div>
        ))}
      </div>
      {!list.length && (
        <p className="empty-type">
          没有匹配的人格。<button onClick={() => setTerm('')}>查看全部 16 型</button>
        </p>
      )}
    </Dialog>
  )
}
function CatalogueButton({ open }) {
  return (
    <button type="button" className="m-text-link open-types" aria-haspopup="dialog" onClick={open}>
      <LayoutGrid size={16} />
      查看全部 16 种啤酒人格图鉴
      <ChevronRight size={15} />
    </button>
  )
}

export function Quiz({
  audio,
  legacy,
  deck = questions,
  index,
  answers,
  onSwap,
  onStep,
  pending,
  back,
  saved,
  resume,
  showAll,
  showScene,
  dialogOpen,
}) {
  const { chosen, turning, swaps, direction, reduce, focusQuestion, commit, previous, replaceQuestion } =
    useQuizNavigation({ audio, index, back, onSwap, onStep, dialogOpen, pending })
  const q = deck[index]
  const motionTime = reduce ? 0 : 0.21
  return (
    <section className="beer-quiz">
      <header className="quiz-heading">
        <div>
          <div className="eyebrow">TASTE PROFILE</div>
          <h1 className="display-type">
            你的啤酒 <span>MBTI</span>
          </h1>
        </div>
        <div className="quiz-intro">
          <p>
            {legacy ? '旧版口味码已升级，来试试新版 12 道题。' : '12 道情境题，找到你的口味、酒单和酒搭子。'}
          </p>
          <span>
            {saved ? (
              <button type="button" className="m-text-link" onClick={resume}>
                返回上次结果 · {saved.code}
                <ArrowUpRight size={15} />
              </button>
            ) : (
              '没有标准答案，选最像你的那一项。'
            )}
          </span>
        </div>
      </header>
      <div className="quiz-layout">
        <div className="quiz-art" aria-hidden="true">
          <div className="medal-orbit" />
          <div className="medal-shadow" />
          <AnimatePresence initial={false}>
            <motion.div
              className="medal-float"
              key={q.id}
              initial={{ rotate: reduce ? 0 : -21, opacity: 0, scale: reduce ? 1 : 0.9 }}
              animate={{ rotate: 0, opacity: 1, scale: 1 }}
              exit={{ rotate: reduce ? 0 : 18, opacity: 0, scale: reduce ? 1 : 1.05 }}
              transition={{ duration: reduce ? 0 : 0.39, ease: [0.2, 0.72, 0.27, 1] }}
            >
              <BeerMedal scene={q.art || q.id} step={index} />
            </motion.div>
          </AnimatePresence>
        </div>
        <div className="quiz-right">
          <div className="quiz-progress">
            <div>
              <strong>{number(index + 1)}</strong> / {number(deck.length)}
            </div>
            <div
              className="quiz-rail"
              role="progressbar"
              aria-label="答题进度"
              aria-valuenow={index + 1}
              aria-valuemax={deck.length}
              aria-valuemin={1}
            >
              {deck.map((s, i) => (
                <span key={s.id} className={i <= index ? 'lit' : ''} />
              ))}
            </div>
          </div>
          <div className="quiz-leaf">
            <AnimatePresence initial={false} mode="wait" custom={direction.current}>
              <motion.div
                key={q.id}
                className="quiz-paper"
                variants={{
                  enter: (d) => ({ opacity: 0, y: reduce ? 0 : 10 * d, rotateX: reduce ? 0 : -7 * d }),
                  show: { opacity: 1, y: 0, rotateX: 0 },
                  leave: (d) => ({ opacity: 0, y: reduce ? 0 : -9 * d, rotateX: reduce ? 0 : 6 * d }),
                }}
                initial="enter"
                animate="show"
                exit="leave"
                custom={direction.current}
                transition={{ duration: motionTime, ease: 'easeOut' }}
              >
                <span className="question-scene">{q.scene}</span>
                <h2 className="display-type" id="taste-question" ref={focusQuestion} tabIndex={-1}>
                  {q.prompt}
                </h2>
                <div className="quiz-options" role="group" aria-labelledby="taste-question">
                  {q.options.map(({ icon, title, detail }, i) => {
                    const Icon = icons[icon]
                    const picked = (chosen ?? answers[index]) === i
                    return (
                      <motion.button
                        type="button"
                        key={i}
                        className="answer-choice"
                        aria-pressed={picked}
                        disabled={turning}
                        onClick={() => commit(i)}
                        whileTap={reduce ? undefined : { scale: 0.986 }}
                      >
                        <span className="answer-icon">
                          <Icon size={25} />
                        </span>
                        <span className="answer-words">
                          <b>{title}</b>
                          <span>{detail}</span>
                        </span>
                        <kbd>{picked ? <Check size={17} /> : 'ABCD'[i]}</kbd>
                      </motion.button>
                    )
                  })}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
          <div className="quiz-footer">
            <div className="quiz-steps">
              <button
                type="button"
                disabled={!index || turning}
                className="previous-step"
                onClick={previous}
                aria-keyshortcuts="ArrowLeft"
              >
                <ArrowLeft size={16} />
                上一题
              </button>
              <button
                type="button"
                className="swap-question"
                title="遇到不熟的场景？换一道同维度题目（快捷键 R）"
                aria-keyshortcuts="R"
                disabled={turning}
                onClick={replaceQuestion}
              >
                <RefreshCw size={15} />
                换一题
              </button>
            </div>
            <span className="quiz-key-tip">按 A–D 选择 · R 换一题</span>
            <CatalogueButton open={showAll} />
          </div>
          <span className="sr-only" aria-live="polite" aria-atomic="true">
            {swaps > 0 && <span key={swaps}>已换一题</span>}
          </span>
        </div>
      </div>
      <ScenePills pick={showScene} />
    </section>
  )
}
function ScenePicker({ initial, close, ...props }) {
  const [selected, set] = useState(initial)
  const [batch, cycle] = useState(0)
  const scene = occasions[selected]
  const reduce = useReducedMotion()
  function pick(i) {
    set(i)
    cycle(0)
  }
  return (
    <Dialog title="今晚喝什么" sub="按场景直接挑，选好就能去一号馆试杯。" kind="scenes" onClose={close}>
      <ScenePills pick={pick} current={selected} />
      <div className="scene-tip">
        <p aria-live="polite">{scene.hint}</p>
        <button
          type="button"
          className="m-text-link"
          onClick={() => cycle((v) => (v + 1) % scene.sets.length)}
        >
          <Shuffle size={15} />
          换三款
        </button>
      </div>
      <motion.div
        key={scene.id + batch}
        initial={reduce ? false : { opacity: 0.3, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <BrandList selection={scene.sets[batch]} {...props} />
      </motion.div>
    </Dialog>
  )
}

function Traits({ result }) {
  const still = useReducedMotion()
  return (
    <section className="result-traits" aria-label="四维倾向">
      <div className="trait-header">
        <h3>四维人格倾向</h3>
        <span>{result.sample ? '图鉴示意值' : '按选择计分'}</span>
      </div>
      {axes.map((axis, i) => {
        const letter = result.code[i]
        const selected = axis.letters.indexOf(letter)
        const percent = result.percentages[i]
        const opposite = axis.poles[1 - selected]
        return (
          <div
            className="result-trait"
            key={axis.label}
            role="meter"
            aria-valuenow={percent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuetext={percent + '%' + (percent === 55 ? '，边界摇摆' : '')}
            aria-label={axis.poles[selected]}
          >
            <div>
              <strong>
                <i>{letter}</i>
                {axis.poles[selected]}
              </strong>
              <b>
                {percent}%{percent === 55 && <em>边界摇摆</em>}
              </b>
              <span>{opposite}</span>
            </div>
            <div className="result-track">
              <motion.i
                initial={still ? false : { scaleX: 0 }}
                animate={{ scaleX: 1 }}
                style={{ width: percent + '%' }}
                transition={{ delay: 0.12 + 0.065 * i, duration: 0.45 }}
              />
            </div>
          </div>
        )
      })}
    </section>
  )
}

function Portrait({ result, preview, onRedo, returnOwn, own, edit }) {
  const type = profiles[result.code],
    buddy = profiles[type.bestMatch.code]
  return (
    <>
      <div className="profile-topline">
        <span className="eyebrow">
          {preview ? (result.sample ? '人格图鉴' : '分享结果') : '你的啤酒 MBTI'}
        </span>
        <div>
          {preview && own && (
            <button className="m-text-link" onClick={returnOwn}>
              <ArrowLeft size={15} />
              我的结果
            </button>
          )}
          {!preview && (
            <button className="m-text-link" onClick={edit}>
              <ChevronLeft size={16} />
              修改答案
            </button>
          )}
          <button className="m-text-link" onClick={onRedo}>
            <RotateCcw size={15} />
            {preview ? '我也来测' : '重新测试'}
          </button>
        </div>
      </div>
      <section className="profile-header">
        <div className="profile-medal">
          <BeerMedal type={type} />
        </div>
        <div className="profile-bio">
          <h1 className="display-type">
            <span className="sr-only">{type.code} </span>
            {type.title}
          </h1>
          <div className="profile-group">
            {type.groupId} · {type.group}
          </div>
          <p className="profile-quote">“{type.tagline}”</p>
          <p className="profile-persona">{type.drinkingPersona}</p>
          <p className="profile-source">
            {result.sample
              ? '四维条来自图鉴示例，完成测试即可看到自己的倾向。'
              : preview
                ? '这是分享者的四维倾向，你的测试结果不会被改写。'
                : '每个维度有三道题，55% 表示你在两端之间摇摆。'}
          </p>
        </div>
        <Traits result={result} />
      </section>
      {result.temporary && (
        <p className="quiz-notice" role="status">
          本机未允许存储，结果仅在本次参观中保留。可以下载海报带走。
        </p>
      )}
      {!preview && (
        <div className="admission">
          <motion.span
            className="arrival-stamp"
            initial={{ opacity: 0, rotate: -15, scale: 1.4 }}
            animate={{ opacity: 1, rotate: -4, scale: 1 }}
            transition={{ duration: 0.33, delay: 0.16 }}
          >
            <Ticket size={18} />
            入馆已盖章
          </motion.span>
          <a className="door-opener" href={firstStop(type.code)}>
            <DoorOpen size={20} /> <span>推开博物馆大门 · 按你的 MBTI 开启专属路线</span> <span>→</span>
          </a>
        </div>
      )}
      <section className="taste-print" aria-label="个人味觉指纹">
        <div>
          <h3 className="display-type">{result.illustrative ? '风味指纹示例' : '个人味觉指纹'}</h3>
          <small>{result.illustrative ? '来自此型的三款酒' : '按 12 次选择计算'}</small>
        </div>
        {tasteKeys.map((key) => (
          <div className="taste-bar" key={key}>
            <span>
              {tasteLabels[key]}
              <b>{result.fingerprint[key]}%</b>
            </span>
            <i>
              <i style={{ width: result.fingerprint[key] + '%' }} />
            </i>
          </div>
        ))}
      </section>
      <div className="profile-advice">
        <div>
          <Heart size={19} />
          <div>
            <a className="buddy-link" href={'#/mbti?type=' + buddy.code}>
              灵魂酒搭子{' '}
              <b>
                {buddy.code} · {buddy.title}
              </b>
              <ArrowUpRight size={16} />
            </a>
            <p>{type.bestMatch.reason}</p>
          </div>
        </div>
        <div>
          <BeerOff size={19} />
          <div>
            <strong>踩雷预警</strong>
            <p>{type.avoidStyle}</p>
          </div>
        </div>
      </div>
    </>
  )
}

export default function BeerMbti({ route, update, audio, saved, legacy, session, vote, votes }) {
  const {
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
  } = session
  const still = useReducedMotion()
  const picks = { audio, votes, vote }
  if (route.partner && type)
    return (
      <div className="mbti-page">
        <BuddyMatch result={result} route={route} update={update} saved={saved} {...picks} />
      </div>
    )
  return (
    <div className="mbti-page">
      {!result ? (
        <Quiz
          {...{ audio, saved, legacy, deck, index, answers, showAll, showScene, resume }}
          onStep={queueAnswer}
          pending={pending}
          onSwap={replaceCurrent}
          dialogOpen={dialog !== null}
          back={back}
        />
      ) : (
        <motion.div
          key={type.code + (preview ? 'preview' : 'own')}
          className="beer-result"
          style={accentFor(type)}
          initial={still ? false : { opacity: 0.48, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.32 }}
        >
          <Portrait
            {...{ result, preview }}
            own={saved}
            onRedo={() => start()}
            returnOwn={resume}
            edit={() => start(true)}
          />
          {preview && answers.length > 0 && (
            <button className="m-text-link go-back-quiz" onClick={clearType}>
              <ArrowLeft size={15} />
              继续未完成的第 {index + 1} 题
            </button>
          )}
          <a className="duo-invite" href={resultHash(left, right)}>
            <div className="linked-caps">
              <BeerMedal type={profiles[left.code]} compact />
              <BeerMedal type={profiles[right]} compact />
            </div>
            <span>
              <strong className="display-type">双人酒搭子合拍对比</strong>
              <small>
                {invited
                  ? `我的 ${left.code} × ${right}，一起挑选今晚的三款酒。`
                  : '选朋友的类型或粘贴分享文案，看看两人适合点哪三瓶。'}
              </small>
            </span>
            <b>
              {invited ? '与我合拍' : '测测合拍度'} <ArrowUpRight size={16} />
            </b>
          </a>
          <header className="pick-heading">
            <h2 className="display-type">专属必喝品牌清单</h2>
            <button type="button" className="m-text-link" onClick={() => showScene(0)} aria-haspopup="dialog">
              <ShoppingBasket size={16} />
              按场景选酒
              <ChevronRight size={15} />
            </button>
          </header>
          <BrandList type={type} {...picks} />
          <PosterActions
            title={preview ? '生成这张啤酒 MBTI 海报卡' : '生成我的啤酒 MBTI 海报卡'}
            filename={'啤酒MBTI-' + type.code + '-' + type.title}
            share={shareCopy(result, location.href)}
            caption={
              location.protocol === 'file:'
                ? '离线版可以直接发海报，朋友也能把分享文案粘贴到图鉴中查看。'
                : '下载海报或复制分享文案，邀请朋友来对比。'
            }
            draw={(svgRef) => <MbtiPoster {...{ type, result, svgRef }} />}
          >
            <CatalogueButton open={showAll} />
          </PosterActions>
          <ScenePills pick={showScene} />
        </motion.div>
      )}
      {dialog === 'all' && <Catalogue {...{ close, saved, result }} />}
      {typeof dialog === 'number' && <ScenePicker {...picks} initial={dialog} close={close} />}
    </div>
  )
}
