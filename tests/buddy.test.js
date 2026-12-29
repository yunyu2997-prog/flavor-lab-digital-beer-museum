import test from 'node:test'
import assert from 'node:assert/strict'
import { brandById } from '../src/data/beerMuseumData.js'
import { personalities, resultHash, typeResult, parseShare, flavorVectors } from '../src/data/beerMbti.js'
import { compareBuddies, buddyShare } from '../src/data/beerBuddy.js'
import { hashFor, readRoute } from '../src/data/routes.js'

test('256 组包括同型和镜像：得分、原型和共识瓶对称，拼单不重复，双方各有代表作', () => {
  assert.deepEqual(Object.keys(flavorVectors).sort(), Object.keys(brandById).sort())
  for (const v of Object.values(flavorVectors)) assert.equal(v.length, 6)
  const scores = []
  for (const a of personalities)
    for (const b of personalities) {
      const pair = compareBuddies(a.code, b.code),
        other = compareBuddies(b.code, a.code)
      assert.deepEqual(compareBuddies(a.code, b.code), pair)
      assert.ok(pair.score >= 68 && pair.score <= 99 && Number.isInteger(pair.score))
      assert.equal(pair.score, other.score)
      assert.equal(pair.title, other.title)
      assert.equal(pair.archetype, other.archetype)
      assert.ok(pair.title && pair.comment && pair.archetype)
      assert.equal(pair.dimensions.length, 4)
      pair.dimensions.forEach((d, i) => {
        assert.equal(d.same, a.code[i] === b.code[i])
        assert.equal(d.title, d.same ? '同频共振' : '互补绝配')
        assert.ok(d.reason)
      })
      const ids = pair.bottles.map((t) => t.brandId)
      assert.equal(ids.length, 3)
      assert.equal(new Set(ids).size, 3)
      assert.ok(ids.every((id) => Object.hasOwn(brandById, id)))
      assert.ok(pair.bottles.every((t) => t.reason && t.role))
      assert.equal(ids[0], other.bottles[0].brandId)
      assert.ok(a.recommendedBrands.includes(ids[1]))
      assert.ok(b.recommendedBrands.includes(ids[2]))
      assert.ok(brandById[ids[2]].brand.foodPairings.includes(pair.dish))
      scores.push(pair.score)
    }
  assert.equal(scores.length, 256)
  assert.equal(Math.min(...scores), 68)
  assert.equal(Math.max(...scores), 99)
  for (const invalid of ['__proto__', 'CSMP', '1322', null])
    assert.equal(compareBuddies('INTJ', invalid), null)
})

test('双人直达、四维参数、完整分享文案与手输类型都可识别，忽略非法搭档', () => {
  assert.equal(parseShare('INTX'), null)
  assert.equal(parseShare('我的类型是entp！').code, 'ENTP')
  assert.equal(hashFor(readRoute('#/mbti?type=ENFP&partner=abcd')), '#/mbti?type=ENFP')
  for (const mask of ['', '2413']) {
    const a = typeResult('INFP', mask)
    const hash = resultHash(a, 'ENTJ')
    const route = readRoute(hash)
    assert.equal(route.view, 'buddy')
    assert.equal(route.partner, 'ENTJ')
    assert.equal(hashFor(route), hash)
    const otherOrder = readRoute('#/mbti?type=infp&partner=entj&p=' + mask)
    assert.equal(hashFor(otherOrder), hash)
    const copy = buddyShare(compareBuddies('INFP', 'ENTJ'), a, 'file:///F:/private/doc.html')
    assert.ok(copy.includes(hash) && !copy.includes('private'))
    assert.deepEqual(parseShare(copy), { code: 'INFP', bars: mask, partner: 'ENTJ' })
  }
})
