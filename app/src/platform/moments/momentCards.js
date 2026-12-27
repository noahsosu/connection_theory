import { compareExperienceAnswers } from '../../lib/platformScoring'
import { selectKevinMoment, selectMomentTheme } from './momentEngine'

const clampScore = (value) => Number.isFinite(value) ? Math.max(0, Math.min(100, Math.round(value))) : null

function responseScore(experience, response) {
  return compareExperienceAnswers({
    questions: experience.questions || [],
    answersA: response.answers || {},
    answersB: experience.creatorAnswers || {},
  })
}

function scoreLabel(score) {
  if (score === null) return 'Awaiting a complete comparison'
  if (score >= 95) return 'Remarkably in sync'
  if (score >= 85) return 'A strong connection'
  if (score >= 70) return 'Promising connection'
  if (score >= 50) return 'A few clues align'
  return 'A case worth exploring'
}

function getSpread(scores) {
  const valid = scores.filter((score) => score !== null)
  return valid.length > 1 ? Math.max(...valid) - Math.min(...valid) : 0
}

function getOutlier(scores) {
  const valid = scores.filter((score) => score !== null)
  if (valid.length < 3) return false
  const mean = valid.reduce((sum, score) => sum + score, 0) / valid.length
  return valid.some((score) => Math.abs(score - mean) >= 25)
}

function buildCard({ id, type, title, subtitle, score, person, people, categoryScores, experience, responseId, mode, participantCount, spread, outlier }) {
  const coverImage = experience.images?.cover || experience.coverImage || experience.cover_image_url || null
  const kevin = selectKevinMoment({
    mode,
    score,
    participantCount,
    scoreSpread: spread,
    hasOutlier: outlier,
    experienceId: experience.id,
    responseId: responseId || id,
    cardType: type,
  })
  const theme = selectMomentTheme({ coverImage, experienceId: experience.id, cardType: type })
  return {
    id, type, title, subtitle, score, scoreLabel: scoreLabel(score),
    person: person || null, people: people || [], categoryScores: categoryScores || [],
    kevin, theme, experienceTitle: experience.title || 'Connection Theory experience',
    creatorName: experience.creatorName || 'The creator',
    participantCount,
  }
}

export function buildMomentCards(experience, responses = []) {
  const mode = experience.experienceMode === 'group' ? 'group' : 'individual'
  const scored = responses.map((response) => ({ response, comparison: responseScore(experience, response) }))
  const scores = scored.map(({ comparison }) => clampScore(comparison.rawScore))
  const validScores = scores.filter((score) => score !== null)
  const overall = validScores.length
    ? Math.round(validScores.reduce((sum, score) => sum + score, 0) / validScores.length)
    : null
  const spread = getSpread(scores)
  const outlier = getOutlier(scores)
  const participantCount = scored.length
  const cards = []

  if (mode === 'individual') {
    scored.forEach(({ response, comparison }, index) => {
      const score = clampScore(comparison.rawScore)
      const person = { name: response.recipientName || 'Your connection', image: response.recipientImage || null }
      const categoryScores = Object.values(comparison.categoryScores || {}).map((category) => ({ label: category.label, score: category.score }))
      cards.push(buildCard({
        id: `individual-${response.id}-spotlight`, type: 'individual-spotlight',
        title: score === null ? 'The investigation is incomplete' : `${score}% compatible`,
        subtitle: `${experience.creatorName || 'The creator'} + ${person.name}`,
        score, person, categoryScores, experience, responseId: response.id,
        mode, participantCount: 1, spread: 0, outlier: false,
      }))
      cards.push(buildCard({
        id: `individual-${response.id}-verdict`, type: 'individual-verdict',
        title: scoreLabel(score), subtitle: `Kevin's verdict for ${person.name}`,
        score, person, experience, responseId: response.id,
        mode, participantCount: 1, spread: 0, outlier: false,
      }))
      cards.push(buildCard({
        id: `individual-${response.id}-categories`, type: 'category-breakdown',
        title: 'The evidence, category by category', subtitle: person.name,
        score, person, categoryScores, experience, responseId: response.id,
        mode, participantCount: 1, spread: 0, outlier: false,
      }))
      cards.push(buildCard({
        id: `individual-${response.id}-quick`, type: 'quick-reveal',
        title: score === null ? 'Case still open' : `${score}%`,
        subtitle: `${person.name} · Connection Theory`,
        score, person, experience, responseId: response.id,
        mode, participantCount: 1, spread: 0, outlier: false,
      }))
    })
    return cards
  }

  const people = scored.map(({ response }, index) => ({
    id: response.id,
    name: response.recipientName || `Participant ${index + 1}`,
    score: scores[index],
    image: response.recipientImage || null,
  }))
  cards.push(buildCard({
    id: 'group-overall', type: 'group-overall',
    title: overall === null ? 'The group case is still open' : `${overall}% group compatibility`,
    subtitle: `${participantCount} participants investigated`,
    score: overall, people, experience, responseId: 'group-overall',
    mode, participantCount, spread, outlier,
  }))
  cards.push(buildCard({
    id: 'group-roster', type: 'group-roster',
    title: 'The complete case file', subtitle: 'Every participant. Every score.',
    score: overall, people, experience, responseId: 'group-roster',
    mode, participantCount, spread, outlier,
  }))
  cards.push(buildCard({
    id: 'group-verdict', type: 'group-verdict',
    title: scoreLabel(overall), subtitle: 'Kevin has reviewed the whole group',
    score: overall, people, experience, responseId: 'group-verdict',
    mode, participantCount, spread, outlier,
  }))
  cards.push(buildCard({
    id: 'group-highlights', type: 'group-highlights',
    title: 'The group highlights', subtitle: 'The highest and lowest scores',
    score: overall, people, experience, responseId: 'group-highlights',
    mode, participantCount, spread, outlier,
  }))
  people.forEach((person) => {
    cards.push(buildCard({
      id: `group-person-${person.id}`, type: 'participant-spotlight',
      title: person.score === null ? 'Awaiting comparison' : `${person.score}% compatible`,
      subtitle: person.name, score: person.score, person, people,
      experience, responseId: person.id, mode, participantCount, spread, outlier,
    }))
  })
  return cards
}

export function getCardPeopleForSharing(card, selectedParticipantIds) {
  if (card.type !== 'group-roster') return card.people
  const selected = new Set(selectedParticipantIds)
  return card.people.filter((person) => selected.has(person.id))
}
