import { describe, expect, it } from 'vitest'
import { buildMomentCards } from './momentCards'
import { momentScenarios } from './momentScenarios'

describe('30 Moments decision-engine scenarios', () => {
  it('runs all scenarios and reports eligible card outcomes', () => {
    expect(momentScenarios).toHaveLength(30)
    const report = momentScenarios.map((scenario) => {
      const cards = buildMomentCards(scenario.experience, scenario.responses)
      const scores = [...new Set(cards.map((card) => card.score).filter((score) => score !== null))]
      const types = [...new Set(cards.map((card) => card.type))]
      const duplicateKevinLines = cards.length - new Set(cards.map((card) => card.kevin.line)).size
      if (scenario.id === 'EDGE-01' || scenario.id === 'EDGE-03') {
        expect(cards.some((card) => ['group-overall','group-average','group-verdict','group-quick','group-range','group-surprise','group-distribution','group-highlights','group-standout'].includes(card.type))).toBe(false)
      }
      if (scenario.id === 'GRP-10') {
        expect(cards.filter((card) => card.type === 'group-roster')).toHaveLength(3)
        expect(cards.filter((card) => card.type === 'participant-spotlight')).toHaveLength(13)
      }
      expect(cards.every((card) => card.kevin?.line && card.kevin?.image)).toBe(true)
      return { id: scenario.id, scenario: scenario.label, responses: scenario.responses.length, scores: scores.join('/'), cards: cards.length, eligibleTypes: types.join(','), repeatedKevinLines: duplicateKevinLines }
    })
    console.log('MOMENTS_30_SCENARIO_REPORT_START')
    report.forEach((item) => console.log(JSON.stringify(item)))
    console.log('MOMENTS_30_SCENARIO_REPORT_END')
  })
})
