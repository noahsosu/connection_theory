import { describe, expect, it } from 'vitest'
import { buildMomentCards } from './momentCards'

const experience = {
  id: 'experience-1', title: 'The friendship test', creatorName: 'Alex',
  experienceMode: 'individual', creatorAnswers: { q1: 'a', q2: 'b' },
  questions: [
    { id: 'q1', category: 'communication', options: [{ id: 'a', text: 'A' }, { id: 'b', text: 'B' }] },
    { id: 'q2', category: 'values', options: [{ id: 'a', text: 'A' }, { id: 'b', text: 'B' }] },
  ],
}

describe('buildMomentCards', () => {
  it('creates multiple share cards for every individual response', () => {
    const cards = buildMomentCards(experience, [{ id: 'r1', recipientName: 'Sam', answers: { q1: 'a', q2: 'b' } }])
    expect(cards.length).toBeGreaterThan(10)
    expect(cards.some((card) => card.type === 'individual-spotlight')).toBe(true)
    expect(cards.every((card) => card.kevin.image)).toBe(true)
    expect(new Set(cards.map((card) => card.id)).size).toBe(cards.length)
  })

  it('creates group overview, roster and participant cards', () => {
    const cards = buildMomentCards({ ...experience, experienceMode: 'group' }, [
      { id: 'r1', recipientName: 'Sam', answers: { q1: 'a', q2: 'b' } },
      { id: 'r2', recipientName: 'Lee', answers: { q1: 'b', q2: 'a' } },
    ])
    expect(cards.map((card) => card.type)).toContain('group-overall')
    expect(cards.map((card) => card.type)).toContain('group-roster')
    expect(cards.filter((card) => card.type === 'participant-spotlight')).toHaveLength(2)
    expect(cards.find((card) => card.type === 'group-overall').participantCount).toBe(2)
    expect(cards.find((card) => card.type === 'group-overall').score).toBe(80)
    expect(cards.find((card) => card.id === 'group-person-r1').score).toBe(100)
    expect(cards.find((card) => card.id === 'group-person-r2').score).toBe(60)
    expect(cards.length).toBeGreaterThanOrEqual(12)
    expect(cards.find((card) => card.type === 'group-roster').allPeople).toHaveLength(2)
  })

  it('paginates group scoreboards so every participant can be represented', () => {
    const responses = Array.from({ length: 13 }, (_, index) => ({
      id: `r${index}`, recipientName: `Person ${index}`, answers: { q1: 'a', q2: 'b' },
    }))
    const cards = buildMomentCards({ ...experience, experienceMode: 'group' }, responses)
    const rosterPages = cards.filter((card) => card.type === 'group-roster')
    expect(rosterPages).toHaveLength(3)
    expect(rosterPages.reduce((count, card) => count + card.people.length, 0)).toBe(13)
    expect(cards.filter((card) => card.type === 'participant-spotlight')).toHaveLength(13)
  })

  it('keeps each card scoped to the supplied experience', () => {
    const cards = buildMomentCards(experience, [{ id: 'r1', answers: { q1: 'a', q2: 'b' } }])
    expect(cards.every((card) => card.experienceTitle === experience.title)).toBe(true)
  })
  it('omits answer-comparison cards when there is no evidence for them', () => {
    const cards = buildMomentCards(experience, [{
      id: 'r-identical', recipientName: 'Sam', answers: { q1: 'a', q2: 'b' },
    }])
    expect(cards.some((card) => card.type === 'shared-answers')).toBe(true)
    expect(cards.some((card) => card.type === 'different-answers')).toBe(false)
    expect(cards.some((card) => card.type === 'category-breakdown')).toBe(true)
    expect(cards.some((card) => card.type === 'strongest-category')).toBe(true)
  })

  it('omits group spread and surprise cards when the sample is too small', () => {
    const cards = buildMomentCards({ ...experience, experienceMode: 'group' }, [
      { id: 'r1', recipientName: 'Sam', answers: { q1: 'a', q2: 'b' } },
      { id: 'r2', recipientName: 'Lee', answers: { q1: 'b', q2: 'a' } },
    ])
    expect(cards.some((card) => card.type === 'group-range')).toBe(true)
    expect(cards.some((card) => card.type === 'group-surprise')).toBe(false)
    expect(cards.some((card) => card.type === 'group-distribution')).toBe(false)
  })

  it('does not create group comparison cards without valid scores', () => {
    const cards = buildMomentCards({ ...experience, experienceMode: 'group' }, [
      { id: 'r1', recipientName: 'Sam', answers: {} },
      { id: 'r2', recipientName: 'Lee', answers: {} },
    ])
    expect(cards.some((card) => card.type === 'group-standout')).toBe(false)
    expect(cards.some((card) => card.type === 'group-range')).toBe(false)
    expect(cards.every((card) => card.score === null || Number.isFinite(card.score))).toBe(true)
  })

})
