import { useCallback, useEffect, useState } from 'react'
import { brandKey, castVote, emptyVotes, loadVotes, styleKey, votePrefix } from './data/votes'
import { useArchive } from './cloud/context'

function read(storage) {
  try {
    return loadVotes(storage ?? window.localStorage)
  } catch {
    return { ...emptyVotes(), temporary: true }
  }
}
export function useVotes() {
  const { storage, client } = useArchive() ?? {}
  const [votes, set] = useState(() => read(storage))
  useEffect(() => {
    if (storage) return
    const reload = (event) => {
      if (event.key === null || event.key.startsWith(votePrefix))
        set((previous) => (previous.temporary ? previous : read()))
    }
    window.addEventListener('storage', reload)
    return () => window.removeEventListener('storage', reload)
  }, [storage])
  const vote = useCallback(
    (id, brandId) => {
      const persistent = votes.temporary ? null : read(storage)
      const current = persistent && !persistent.temporary ? persistent : votes
      const next = castVote(current, id, brandId)
      if (next === current) return
      if (!current.temporary) {
        try {
          const target = storage ?? window.localStorage
          target.setItem(styleKey(id), String(next.styles[id]))
          if (brandId) target.setItem(brandKey(brandId), String(next.brands[brandId]))
        } catch {
          next.temporary = true
        }
      }
      set(next)
      if (client) void client.vote(id, brandId)
    },
    [votes, storage, client]
  )
  return { votes, vote }
}
