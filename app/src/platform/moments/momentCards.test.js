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
    expect(cards.length).toBeGreaterThanOrEqual(10)
    expect(cards.some((card) => card.type === 'individual-spotlight')).toBe(true)
    expect(cards.every((card) => card.kevin.image)).toBe(true)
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
  })

  it('keeps each card scoped to the supplied experience', () => {
    const cards = buildMomentCards(experience, [{ id: 'r1', answers: { q1: 'a', q2: 'b' } }])
    expect(cards.every((card) => card.experienceTitle === experience.title)).toBe(true)
  })
})
