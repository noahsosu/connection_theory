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

/**
 * Eligibility rules keep the collection evidence-led instead of filling it
 * with cards that have nothing meaningful to say.
 */
function isCardEligible(card, evidence) {
  const { mode, validScoreCount, participantCount, sharedAnswerCount, differenceCount, categoryCount, hasStrongestCategory, spread } = evidence
  if (mode === 'individual') {
    if (card.type === 'shared-answers') return sharedAnswerCount > 0
    if (card.type === 'different-answers') return differenceCount > 0
    if (card.type === 'category-breakdown') return categoryCount > 0
    if (card.type === 'strongest-category') return hasStrongestCategory
    return true
  }
  if (card.type === 'group-overall' || card.type === 'group-verdict' || card.type === 'group-average' || card.type === 'group-quick') return validScoreCount >= 1
  if (card.type === 'group-range') return validScoreCount >= 2
  if (card.type === 'group-standout') return validScoreCount >= 1
  if (card.type === 'group-surprise') return validScoreCount >= 3 && spread >= 15
  if (card.type === 'group-distribution') return validScoreCount >= 3
  if (card.type === 'group-highlights') return validScoreCount >= 2
  if (card.type === 'group-roster') return participantCount > 0
  if (card.type === 'group-team') return participantCount >= 2
  return true
}

function inferConnectionType(title = '') {
  const value = String(title).toLowerCase()
  if (value.includes('family')) return 'Family'
  if (value.includes('work') || value.includes('team')) return 'Work Partners'
  if (value.includes('crush') || value.includes('date') || value.includes('relationship')) return 'Romantic'
  if (value.includes('study') || value.includes('campus')) return 'Study Partners'
  if (value.includes('friend') || value.includes('circle') || value.includes('crew')) return 'Best Friends'
  return 'Connection'
}

function buildCard({ id, type, title, subtitle, score, displayValue, person, people, categoryScores, experience, responseId, mode, participantCount, spread, outlier }) {
  const coverImage = experience.images?.cover || experience.coverImage || experience.cover_image_url || null
  const kevin = selectKevinMoment({
    mode,
    title: experience.title,
    score,
    participantCount,
    scoreSpread: spread,
    hasOutlier: outlier,
    experienceId: experience.id,
    responseId: responseId || id,
    cardType: type,
  })
  const theme = selectMomentTheme({ coverImage, experienceId: experience.id, cardType: type, experienceTheme: experience.theme })
  return {
    id, type, title, subtitle, score, displayValue: displayValue ?? (score === null ? '—' : `${score}%`), scoreLabel: scoreLabel(score),
    person: person || null, people: people || [], categoryScores: categoryScores || [],
    kevin, theme, experienceTitle: experience.title || 'Connection Theory experience',
    creatorName: experience.creatorName || 'The creator',
    connectionType: experience.connectionType || inferConnectionType(experience.title),
    participantCount,
    allPeople: people || [],
    creatorImage: experience.images?.creator || null,
    recipientImage: person?.image || experience.images?.recipient || null,
    kevinContext: {
      mode, title: experience.title, score, participantCount,
      scoreSpread: spread, hasOutlier: outlier,
      experienceId: experience.id, responseId: responseId || id, cardType: type,
    },
  }
}

function finalizeKevinSequence(cards) {
  const usedStatementIds = []
  return cards.map((card) => {
    const kevin = selectKevinMoment({
      ...card.kevinContext,
      excludedStatementIds: usedStatementIds,
    })
    usedStatementIds.push(kevin.statementId)
    const { kevinContext, ...publicCard } = card
    return { ...publicCard, kevin }
  })
}

export function buildMomentCards(experience, responses = []) {
  const mode = experience.experienceMode === 'group' ? 'group' : 'individual'
  const minimumEvidence = Math.max(2, Math.ceil((experience.questions || []).length * 0.5))
  const scored = responses.map((response) => {
    const comparison = responseScore(experience, response)
    return {
      response,
      comparison: comparison.answeredCount >= minimumEvidence
        ? comparison
        : { ...comparison, rawScore: null },
    }
  })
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
    scored.forEach(({ response, comparison }) => {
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
      cards.push(buildCard({
        id: `individual-${response.id}-shared`, type: 'shared-answers',
        title: `${comparison.sharedAnswers.length} answers matched`,
        subtitle: 'The moments you saw things the same way',
        score, displayValue: String(comparison.sharedAnswers.length), person, experience, responseId: response.id,
        mode, participantCount: 1, spread: 0, outlier: false,
      }))
      cards.push(buildCard({
        id: `individual-${response.id}-differences`, type: 'different-answers',
        title: `${comparison.differences.length} answers differed`,
        subtitle: 'Different perspectives are part of the story',
        score, displayValue: String(comparison.differences.length), person, experience, responseId: response.id,
        mode, participantCount: 1, spread: 0, outlier: false,
      }))
      const strongestCategory = Object.values(comparison.categoryScores || {}).filter((item) => item.score !== null).sort((a, b) => b.score - a.score)[0]
      cards.push(buildCard({
        id: `individual-${response.id}-strength`, type: 'strongest-category',
        title: strongestCategory ? `${strongestCategory.score}% in ${strongestCategory.label}` : 'More evidence needed',
        subtitle: 'Your strongest shared category',
        score, person, categoryScores, experience, responseId: response.id,
        mode, participantCount: 1, spread: 0, outlier: false,
      }))
      cards.push(buildCard({
        id: `individual-${response.id}-quote`, type: 'quote-card',
        title: 'Some connections are worth investigating.',
        subtitle: `${experience.creatorName || 'The creator'} × ${person.name}`,
        score, person, experience, responseId: response.id,
        mode, participantCount: 1, spread: 0, outlier: false,
      }))
      cards.push(buildCard({
        id: `individual-${response.id}-case-note`, type: 'case-note',
        title: scoreLabel(score), subtitle: `Investigation notes for ${person.name}`,
        score, person, categoryScores, experience, responseId: response.id,
        mode, participantCount: 1, spread: 0, outlier: false,
      }))
      cards.push(buildCard({
        id: `individual-${response.id}-minimal`, type: 'minimal-score',
        title: score === null ? '—' : `${score}%`,
        subtitle: 'A connection worth investigating',
        score, person, experience, responseId: response.id,
        mode, participantCount: 1, spread: 0, outlier: false,
      }))
      cards.push(buildCard({
        id: `individual-${response.id}-duo`, type: 'duo-spotlight',
        title: `${experience.creatorName || 'The creator'} + ${person.name}`,
        subtitle: 'Two perspectives. One investigation.',
        score, person, experience, responseId: response.id,
        mode, participantCount: 1, spread: 0, outlier: false,
      }))
      cards.push(buildCard({
        id: `individual-${response.id}-casefile`, type: 'case-file',
        title: 'Investigation complete',
        subtitle: `${comparison.answeredCount} answers compared · ${comparison.sharedAnswers.length} shared`,
        score, person, categoryScores, experience, responseId: response.id,
        mode, participantCount: 1, spread: 0, outlier: false,
      }))
    })
    const eligibleCards = cards.filter((card) => {
      const response = scored.find(({ response }) => card.id.startsWith(`individual-${response.id}-`))
      const comparison = response?.comparison
      const categories = Object.values(comparison?.categoryScores || {}).filter((item) => item.score !== null)
      return isCardEligible(card, {
        mode, validScoreCount: card.score === null ? 0 : 1, participantCount: 1,
        sharedAnswerCount: comparison?.sharedAnswers?.length || 0,
        differenceCount: comparison?.differences?.length || 0,
        categoryCount: categories.length,
        hasStrongestCategory: categories.length > 0, spread: 0,
      })
    })
    return finalizeKevinSequence(eligibleCards)
  }

  const people = scored.map(({ response }, index) => ({
    id: response.id,
    name: response.recipientName || `Participant ${index + 1}`,
    score: scores[index],
    image: response.recipientImage || null,
  }))
  cards.push(buildCard({
    id: 'group-case-file', type: 'group-case-file',
    title: 'The group connection file', subtitle: `Evidence collected from ${participantCount} participants`,
    score: overall, people, experience, responseId: 'group-case-file',
    mode, participantCount, spread, outlier,
  }))
  cards.push(buildCard({
    id: 'group-overall', type: 'group-overall',
    title: overall === null ? 'The group case is still open' : `${overall}% average group compatibility`,
    subtitle: `Average of ${participantCount} individual scores`,
    score: overall, people, experience, responseId: 'group-overall',
    mode, participantCount, spread, outlier,
  }))
  const rosterPages = []
  for (let index = 0; index < people.length; index += 6) {
    rosterPages.push(people.slice(index, index + 6))
  }
  rosterPages.forEach((page, index) => cards.push({
    ...buildCard({
      id: `group-roster-${index + 1}`, type: 'group-roster',
      title: 'The complete case file', subtitle: `Participant scores · page ${index + 1} of ${rosterPages.length}`,
      score: overall, people: page, experience, responseId: `group-roster-${index + 1}`,
      mode, participantCount, spread, outlier,
    }),
    allPeople: people,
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
  cards.push(buildCard({
    id: 'group-average', type: 'group-average',
    title: overall === null ? 'Scores are still coming in' : `The group average is ${overall}%`,
    subtitle: `${participantCount} individual investigations`,
    score: overall, people, experience, responseId: 'group-average',
    mode, participantCount, spread, outlier,
  }))
  cards.push(buildCard({
    id: 'group-range', type: 'group-range',
    title: `${spread} percentage-point spread`,
    subtitle: 'How close or different the group scores are',
    score: overall, displayValue: `${spread} pp`, people, experience, responseId: 'group-range',
    mode, participantCount, spread, outlier,
  }))
  cards.push(buildCard({
    id: 'group-standout', type: 'group-standout',
    title: 'The standout connection',
    subtitle: 'The highest individual score in the group',
    score: validScores.length ? Math.max(...validScores) : null, displayValue: validScores.length ? `${Math.max(...validScores)}%` : '—', people, experience, responseId: 'group-standout',
    mode, participantCount, spread, outlier,
  }))
  cards.push(buildCard({
    id: 'group-surprise', type: 'group-surprise',
    title: 'The unexpected result',
    subtitle: 'A look at the widest differences',
    score: validScores.length ? Math.min(...validScores) : null, displayValue: validScores.length ? `${Math.min(...validScores)}%` : '—', people, experience, responseId: 'group-surprise',
    mode, participantCount, spread, outlier,
  }))
  cards.push(buildCard({
    id: 'group-quick', type: 'group-quick',
    title: overall === null ? 'Case still open' : `${overall}%`,
    subtitle: `The ${experience.title || 'group'} investigation`,
    score: overall, people, experience, responseId: 'group-quick',
    mode, participantCount, spread, outlier,
  }))
  cards.push(buildCard({
    id: 'group-quote', type: 'group-quote',
    title: 'One group. Many perspectives. One case file.',
    subtitle: 'Connection Theory group investigation',
    score: overall, people, experience, responseId: 'group-quote',
    mode, participantCount, spread, outlier,
  }))
  cards.push(buildCard({
    id: 'group-team', type: 'group-team',
    title: `${participantCount} people. One investigation.`,
    subtitle: 'Meet the people in this case file',
    score: overall, people, experience, responseId: 'group-team',
    mode, participantCount, spread, outlier,
  }))
  cards.push(buildCard({
    id: 'group-distribution', type: 'group-distribution',
    title: 'The score distribution',
    subtitle: "A wider look at the group's results",
    score: overall, people, experience, responseId: 'group-distribution',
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
  const eligibleCards = cards.filter((card) => isCardEligible(card, {
    mode, validScoreCount: validScores.length, participantCount,
    sharedAnswerCount: 0, differenceCount: 0, categoryCount: 0,
    hasStrongestCategory: false, spread,
  }))
  return finalizeKevinSequence(eligibleCards)
}

export function getCardPeopleForSharing(card, selectedParticipantIds) {
  if (card.type !== 'group-roster') return card.people
  const selected = new Set(selectedParticipantIds)
  return card.people.filter((person) => selected.has(person.id))
}
