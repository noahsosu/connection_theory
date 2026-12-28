import { KEVIN_EXPRESSIONS, DEFAULT_EXPRESSION } from '../../components/kevin/kevin.constants'

/**
 * Connection Theory Moments: deterministic, scenario-aware host commentary.
 * Selection is stable for a given experience/response so previews do not
 * change on every render, while different experiences can surface different lines.
 */
const STATEMENTS = [
  { id: 'perfect-01', min: 95, max: 100, expression: 'celebrating', line: 'I checked the evidence twice. You two are making my investigation look suspiciously easy.' },
  { id: 'perfect-02', min: 95, max: 100, expression: 'shocked', line: 'That score? I was prepared for clues, not a near-perfect confession.' },
  { id: 'perfect-03', min: 95, max: 100, expression: 'smirking', line: 'I had a theory. The evidence has now become rather embarrassing for everyone who doubted me.' },
  { id: 'high-01', min: 85, max: 94, expression: 'celebrating', line: 'A very convincing result. I shall try not to look too pleased with my investigative skills.' },
  { id: 'high-02', min: 85, max: 94, expression: 'smirking', line: 'Well, well. This connection deserves a second look. And possibly a celebratory snack.' },
  { id: 'high-03', min: 85, max: 94, expression: 'laughing', line: 'The clues are lining up rather nicely. I knew keeping this notebook would pay off.' },
  { id: 'good-01', min: 70, max: 84, expression: 'suspicious', line: 'Promising evidence. I am pleased, but a detective never closes a case too early.' },
  { id: 'good-02', min: 70, max: 84, expression: 'smirking', line: 'There is definitely something here. I shall pretend I am not impressed.' },
  { id: 'good-03', min: 70, max: 84, expression: 'standard', line: 'A strong start. I have a few follow-up questions, naturally.' },
  { id: 'middle-01', min: 50, max: 69, expression: 'neutral', line: 'Now this is interesting. Some clues agree; the others have requested separate representation.' },
  { id: 'middle-02', min: 50, max: 69, expression: 'suspicious', line: 'I see potential, a few plot twists, and at least one question for the next interview.' },
  { id: 'middle-03', min: 50, max: 69, expression: 'smirking', line: 'Not a bad case. Not a closed case either. I do enjoy a sequel.' },
  { id: 'low-01', min: 0, max: 49, expression: 'shocked', line: 'I beg your pardon. These clues took a turn I did not have on my board.' },
  { id: 'low-02', min: 0, max: 49, expression: 'embarrassed', line: 'Well, that was unexpected. Let us call it a discovery, not a disaster.' },
  { id: 'low-03', min: 0, max: 49, expression: 'standard', line: 'Different answers are still useful evidence. Nobody is being eliminated on my watch.' },
  { id: 'group-small-01', mode: 'group', minParticipants: 2, maxParticipants: 4, expression: 'smirking', line: 'A small team, several theories, and one very busy detective. Carry on.' },
  { id: 'group-large-01', mode: 'group', minParticipants: 5, expression: 'shocked', line: 'This many personalities in one case file? I am going to need a larger notebook.' },
  { id: 'group-large-02', mode: 'group', minParticipants: 5, expression: 'laughing', line: 'I have interviewed fewer people in an entire season. Someone bring me tea.' },
  { id: 'group-spread-01', mode: 'group', minSpread: 35, expression: 'suspicious', line: 'These scores are taking different routes. I would like to interview the outliers.' },
  { id: 'group-spread-02', mode: 'group', minSpread: 35, expression: 'neutral', line: 'One group, several different stories. This is why I never trust a tidy case file.' },
  { id: 'group-close-01', mode: 'group', maxSpread: 12, expression: 'celebrating', line: 'The team is remarkably consistent. I may finally get to finish my coffee.' },
  { id: 'group-close-02', mode: 'group', maxSpread: 12, expression: 'smirking', line: 'Look at that team alignment. I shall add “excellent group management” to my résumé.' },
  { id: 'missing-01', missing: true, expression: 'neutral', line: 'The evidence is incomplete. I refuse to make up a verdict. I have standards.' },
  { id: 'solo-01', mode: 'individual', expression: 'smirking', line: 'A one-on-one investigation. Excellent. Fewer witnesses, more interesting questions.' },
  { id: 'solo-02', mode: 'individual', expression: 'laughing', line: 'Two people, one case file, and me trying not to say “I told you so”.' },
  { id: 'outlier-01', mode: 'group', outlier: true, expression: 'shocked', line: 'We have a standout result. I am not pointing fingers. I am simply holding this magnifying glass in that direction.' },
  { id: 'outlier-02', mode: 'group', outlier: true, expression: 'smirking', line: 'One result has entered the room wearing a very confident coat. Noted.' },
  { id: 'title-friends', titleIncludes: ['friend', 'bestie', 'buddy'], expression: 'smirking', line: 'Friendship file opened. I shall be keeping an eye on the group chat.' },
  { id: 'title-family', titleIncludes: ['family', 'cousin', 'sibling'], expression: 'suspicious', line: 'A family investigation. I have prepared extra pages for the unexpected plot twists.' },
  { id: 'title-team', titleIncludes: ['team', 'colleague', 'work'], expression: 'standard', line: 'A professional connection. I will keep my detective notes strictly off the office record.' },
  { id: 'title-school', titleIncludes: ['school', 'class', 'campus'], expression: 'laughing', line: 'School connections. I have seen fewer twists in an entire term of case files.' },
  { id: 'title-romance', titleIncludes: ['date', 'crush', 'romance', 'couple'], expression: 'smirking', line: 'I see the title. I shall investigate the evidence and leave the blushing to you.' },
  { id: 'title-besties', titleIncludes: ['best friend', 'besties'], expression: 'celebrating', line: 'Best-friend case file. I expect loyalty, inside jokes, and very questionable screenshots.' },
]

const DEFAULT_BACKGROUNDS = [
  { id: 'casefile-cream', label: 'Case File', className: 'moment-theme-casefile' },
  { id: 'midnight-burgundy', label: 'Midnight Burgundy', className: 'moment-theme-midnight' },
  { id: 'rose-evidence', label: 'Rose Evidence', className: 'moment-theme-rose' },
  { id: 'golden-verdict', label: 'Golden Verdict', className: 'moment-theme-gold' },
]

function stableHash(value) {
  let hash = 2166136261
  for (let index = 0; index < String(value).length; index += 1) {
    hash ^= String(value).charCodeAt(index)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}

function titleContainsPhrase(title, phrase) {
  const words = String(title || '').toLowerCase().split(/[^a-z0-9]+/).filter(Boolean)
  const phraseWords = String(phrase).toLowerCase().split(/[^a-z0-9]+/).filter(Boolean)
  return words.some((_, index) => phraseWords.every((word, offset) => words[index + offset] === word))
}

function isEligible(statement, context) {
  if (statement.missing) return context.score === null || context.score === undefined
  if (context.score === null || context.score === undefined) return false
  if (statement.mode && statement.mode !== context.mode) return false
  if (statement.min !== undefined && context.score < statement.min) return false
  if (statement.max !== undefined && context.score > statement.max) return false
  if (statement.minParticipants !== undefined && context.participantCount < statement.minParticipants) return false
  if (statement.maxParticipants !== undefined && context.participantCount > statement.maxParticipants) return false
  if (statement.minSpread !== undefined && context.scoreSpread < statement.minSpread) return false
  if (statement.maxSpread !== undefined && context.scoreSpread > statement.maxSpread) return false
  if (statement.outlier && !context.hasOutlier) return false
  if (statement.titleIncludes && !statement.titleIncludes.some((keyword) => titleContainsPhrase(context.title, keyword))) return false
  return true
}

export function selectKevinMoment(context = {}) {
  const normalized = {
    mode: context.mode === 'group' ? 'group' : 'individual',
    title: String(context.title || ''),
    score: Number.isFinite(context.score) ? Math.max(0, Math.min(100, Math.round(context.score))) : null,
    participantCount: Math.max(1, Number(context.participantCount) || 1),
    scoreSpread: Math.max(0, Number(context.scoreSpread) || 0),
    hasOutlier: Boolean(context.hasOutlier),
  }
  const eligible = STATEMENTS.filter((statement) => isEligible(statement, normalized))
  const excluded = new Set(Array.isArray(context.excludedStatementIds) ? context.excludedStatementIds : [])
  const freshEligible = eligible.filter((statement) => !excluded.has(statement.id))
  const scenarioSpecific = freshEligible.filter((statement) =>
    statement.minParticipants !== undefined || statement.maxParticipants !== undefined ||
    statement.minSpread !== undefined || statement.maxSpread !== undefined || statement.outlier
  )
  const titleSpecific = freshEligible.filter((statement) => statement.titleIncludes)
  const scoreSpecific = freshEligible.filter((statement) => statement.min !== undefined || statement.max !== undefined)
  const contextualPool = [...scenarioSpecific, ...titleSpecific, ...scoreSpecific]
  const pool = contextualPool.length
    ? [...new Map(contextualPool.map((statement) => [statement.id, statement])).values()]
    : freshEligible.length
      ? freshEligible
      : eligible.length
        ? eligible
        : STATEMENTS.filter((statement) => statement.missing)
  const seed = [context.experienceId, context.responseId, context.cardType, normalized.mode, normalized.score, normalized.title].join('|')
  const selected = pool[stableHash(seed) % pool.length]
  const expression = KEVIN_EXPRESSIONS[selected.expression] ? selected.expression : DEFAULT_EXPRESSION
  return {
    statementId: selected.id,
    line: selected.line,
    expression,
    image: KEVIN_EXPRESSIONS[expression]?.src || KEVIN_EXPRESSIONS[DEFAULT_EXPRESSION].src,
    alt: KEVIN_EXPRESSIONS[expression]?.alt || KEVIN_EXPRESSIONS[DEFAULT_EXPRESSION].alt,
  }
}

const EXPERIENCE_PALETTES = {
  rose: { id: 'rose', background: '#f5a6b8', ink: '#27152d', pop: '#ffdf55', paper: '#fff4e8', accent: '#ff4d78' },
  sage: { id: 'sage', background: '#a8c8a3', ink: '#172d2b', pop: '#f6e66b', paper: '#f6f4dc', accent: '#f47a52' },
  midnight: { id: 'midnight', background: '#17152e', ink: '#fff8f0', pop: '#b9a5ff', paper: '#29264b', accent: '#ff6eaa' },
  ocean: { id: 'ocean', background: '#6bc9e9', ink: '#10263e', pop: '#ffdf58', paper: '#e9fbff', accent: '#3567e8' },
  amber: { id: 'amber', background: '#f3b64d', ink: '#38200d', pop: '#f9e6b4', paper: '#fff2d2', accent: '#e85c35' },
}

export function selectMomentTheme({ coverImage, experienceId, cardType, experienceTheme } = {}) {
  const palette = EXPERIENCE_PALETTES[experienceTheme] || EXPERIENCE_PALETTES.rose
  const layout = stableHash([experienceId, cardType].join('|')) % 5
  if (typeof coverImage === 'string' && coverImage.trim()) {
    return { type: 'cover', image: coverImage, ...palette, layout }
  }
  return { type: 'default', image: null, ...palette, layout }
}

export function getMomentBackgrounds() {
  return DEFAULT_BACKGROUNDS.map((background) => ({ ...background }))
}

export function getKevinMomentStatementCount() {
  return STATEMENTS.length
}
