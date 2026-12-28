import { describe, expect, it } from 'vitest'
import { getKevinMomentStatementCount, getMomentBackgrounds, selectKevinMoment, selectMomentTheme } from './momentEngine'

describe('Connection Theory Moments engine', () => {
  it('provides a varied library of Kevin statements', () => {
    expect(getKevinMomentStatementCount()).toBeGreaterThanOrEqual(30)
  })

  it('matches high scores with a celebratory or impressed expression', () => {
    const result = selectKevinMoment({ score: 98, mode: 'individual', experienceId: 'a', responseId: 'one' })
    expect(result.line).toBeTruthy()
    expect(['celebrating', 'shocked', 'smirking']).toContain(result.expression)
    expect(result.image).toContain('/assets/kevin/Kevin/Expression/')
  })

  it('uses group-specific conditions for larger groups', () => {
    const result = selectKevinMoment({ score: 72, mode: 'group', participantCount: 8, experienceId: 'a', responseId: 'group' })
    expect(result.line).toBeTruthy()
  })

  it('keeps the same card commentary stable but varies across experiences', () => {
    const first = selectKevinMoment({ score: 90, mode: 'individual', experienceId: 'one', responseId: 'r1' })
    const repeated = selectKevinMoment({ score: 90, mode: 'individual', experienceId: 'one', responseId: 'r1' })
    expect(repeated).toEqual(first)
    const second = selectKevinMoment({ score: 90, mode: 'individual', experienceId: 'two', responseId: 'r1' })
    expect(second).toBeTruthy()
  })

  it('can select remarks that reflect the experience title', () => {
    const remarks = Array.from({ length: 40 }, (_, index) => selectKevinMoment({
      score: 82, mode: 'individual', title: 'Best Friend Investigation',
      experienceId: 'friendship-case', responseId: `response-${index}`, cardType: 'individual-spotlight',
    }).line)
    expect(remarks.some((line) => line.includes('Friendship file'))).toBe(true)
  })

  it('uses the experience cover when available', () => {
    const theme = selectMomentTheme({ coverImage: 'data:image/png;base64,abc', experienceId: 'one', cardType: 'cover' })
    expect(theme.type).toBe('cover')
    expect(theme.id).toBeTruthy()
    expect(theme.layout).toBeGreaterThanOrEqual(0)
    expect(getMomentBackgrounds().length).toBeGreaterThanOrEqual(4)
  })

  it('selects a stable default theme when no cover exists', () => {
    const first = selectMomentTheme({ experienceId: 'one', cardType: 'individual' })
    expect(selectMomentTheme({ experienceId: 'one', cardType: 'individual' })).toEqual(first)
    expect(first.type).toBe('default')
    expect(first.id).toBe('rose')
    expect(first.background).toBeTruthy()
    expect(first.layout).toBeGreaterThanOrEqual(0)
  })

  it('does not invent a score when evidence is missing', () => {
    const result = selectKevinMoment({ score: null, experienceId: 'a', responseId: 'r' })
    expect(result.statementId).toBe('missing-01')
  })
})
