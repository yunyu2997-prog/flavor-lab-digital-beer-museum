// 浏览器原有键值与云端档案之间只通过这一处转换。设备偏好和未作答完的题目始终留在本机。
import { entered, entryKey, readPersonality, storageKey } from '../data/beerMbti.js'
import { readCellar, readMilestones, cellarKey, milestoneKey } from '../data/cellar.js'
import { readBrewLog, brewLogKey } from '../data/brewGame.js'
import { loadVotes, styleKey, brandKey } from '../data/votes.js'

const positive = (counts) => Object.fromEntries(Object.entries(counts).filter(([, n]) => n > 0))
export function archiveData(storage) {
  const quiz = readPersonality(storage)
  const { styles, brands } = loadVotes(storage)
  const { records } = readCellar(storage)
  return {
    version: 1,
    entered: entered(storage) || !!quiz,
    mbti: quiz
      ? { version: 2, code: quiz.code, questionIds: quiz.questionIds, answers: quiz.answers }
      : null,
    cellar: { version: 1, records },
    milestones: { version: 1, unlocked: readMilestones(storage) },
    brewlog: readBrewLog(storage),
    votes: { styles: positive(styles), brands: positive(brands) },
  }
}

export function archiveStorage(data, onChange = () => {}) {
  const values = new Map()
  if (data) {
    if (data.entered) values.set(entryKey, '1')
    if (data.mbti) values.set(storageKey, JSON.stringify(data.mbti))
    values.set(cellarKey, JSON.stringify(data.cellar))
    values.set(milestoneKey, JSON.stringify(data.milestones))
    values.set(brewLogKey, JSON.stringify(data.brewlog))
    for (const [id, n] of Object.entries(data.votes.styles)) values.set(styleKey(id), String(n))
    for (const [id, n] of Object.entries(data.votes.brands)) values.set(brandKey(id), String(n))
  }
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem(key, value) {
      if (values.get(key) === String(value)) return
      values.set(key, String(value))
      onChange()
    },
    removeItem(key) {
      if (values.delete(key)) onChange()
    },
  }
}
export const emptyArchive = () => archiveData(archiveStorage())
