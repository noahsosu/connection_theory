const questions = Array.from({ length: 20 }, (_, index) => ({
  id: `q${index + 1}`, category: 'custom', isCustom: true,
  options: [{ id: 'a', text: 'Option A' }, { id: 'b', text: 'Option B' }],
}))
const themes = ['rose', 'sage', 'midnight', 'ocean', 'amber']
const creators = ['Maya', 'Alex', 'Jordan', 'Taylor', 'Noah', 'Amara', 'Demi', 'Tunde', 'Zara', 'Riley']
const names = ['Jordan', 'Alex', 'Taylor', 'Sam', 'Riley', 'Chris', 'Demi', 'Daniel', 'Zara', 'Kayode', 'Brianna', 'Chloe', 'Femi']
const base = {
  id: 'scenario-experience', title: 'Friendship investigation',
  creatorName: 'Maya', experienceMode: 'individual', theme: 'rose',
  questions, creatorAnswers: Object.fromEntries(Array.from({ length: 20 }, (_, index) => [\`q\${index + 1}\`, 'a'])),
  images: { creator: '/assets/people/noah.jpg' },
}
const response = (id, mismatchCount = 0, answeredCount = 20, recipientName = '') => {
  const answers = {}
  for (let index = 0; index < answeredCount; index += 1) answers[`q${index + 1}`] = index < mismatchCount ? 'b' : 'a'
  return { id, recipientName: recipientName || names[(Number(String(id).match(/\\d+/)?.[0]) || 1) % names.length], answers }
}
const groupCases = [
  { ids: ['g1','g2'], mismatches: [0,4], label: 'Two people, opposite answers' },
  { ids: ['g1','g2'], mismatches: [0,0], label: 'Two participants, perfectly aligned' },
  { ids: ['g1','g2','g3'], mismatches: [0,2,4], label: 'Three people, a wide score spread' },
  { ids: ['g1','g2','g3','g4'], mismatches: [0,1,2,3], label: 'Four friends, mixed answers' },
  { ids: ['g1','g2','g3','g4','g5'], mismatches: [0,0,0,0,4], label: 'Five people, one surprising outlier' },
  { ids: ['g1','g2','g3','g4','g5','g6'], mismatches: [0,1,2,2,3,4], label: 'Six people, close-knit squad' },
  { ids: ['g1','g2','g3','g4','g5','g6','g7'], mismatches: [0,0,1,2,3,4,4], label: 'Seven people, mixed personalities' },
  { ids: ['g1','g2','g3','g4','g5','g6','g7','g8'], mismatches: [0,1,1,2,2,3,3,4], label: 'Eight people, balanced distribution' },
  { ids: ['g1','g2','g3','g4','g5','g6','g7','g8','g9','g10'], mismatches: [0,0,0,1,1,2,3,4,4,4], label: 'Ten people, polarised group' },
  { ids: ['g1','g2','g3','g4','g5','g6','g7','g8','g9','g10','g11','g12','g13'], mismatches: [0,1,2,3,4,0,1,2,3,4,0,2,4], label: 'Thirteen people, multi-page roster' },
]
export const momentScenarios = [
  ...Array.from({ length: 10 }, (_, index) => {
    const creatorName = creators[index]
    const recipientName = names[(index + 2) % names.length]
    return {
      id: `IND-${String(index + 1).padStart(2, '0')}`,
      label: [ 'Near-perfect connection', 'A few surprising differences', 'Strong shared instincts', 'The unexpected match', 'A case with plot twists', 'Almost perfectly aligned', 'Different perspectives', 'The quiet connection', 'A strong friendship file', 'The final individual test' ][index],
      experience: { ...base, id: `individual-experience-${index + 1}`, creatorName, theme: themes[index % themes.length], connectionType: ['Best Friends','Family','Work Partners','Study Partners','Romantic','Best Friends','Family','Work Partners','Study Partners','Romantic'][index] },
      responses: [{ ...response(`ind-${index + 1}`, index * 2, 20, recipientName), recipientImage: [0, 2, 4, 6, 8].includes(index) ? '/assets/people/kendra.jpg' : null }],
    }
  }),
  ...groupCases.map((item, index) => ({
    id: `GRP-${String(index + 1).padStart(2, '0')}`, label: item.label,
    experience: { ...base, id: `group-experience-${index + 1}`, title: ['Maya’s Circle','The Inner Circle','The Weekend Crew','The Study Group','The Chaos Collective'][index % 5], experienceMode: 'group', theme: themes[(index + 2) % themes.length], connectionType: ['Friend Group','Study Partners','Work Team','Best Friends','The Inner Circle'][index % 5] },
    responses: item.ids.map((id, i) => ({ ...response(id, item.mismatches[i] * 4, 20, names[i % names.length]), recipientImage: i % 3 === 0 ? '/assets/people/kendra.jpg' : null })),
  })),
  { id: 'EDGE-01', label: 'No responses yet', experience: { ...base, experienceMode: 'group', theme: 'rose', connectionType: 'Friend Group' }, responses: [] },
  { id: 'EDGE-02', label: 'Only one group participant', experience: { ...base, experienceMode: 'group', theme: 'sage', connectionType: 'Best Friends' }, responses: [{ ...response('solo', 4, 20, 'Jordan'), recipientImage: '/assets/people/kendra.jpg' }] },
  { id: 'EDGE-03', label: 'All participant answers missing', experience: { ...base, experienceMode: 'group', theme: 'midnight', connectionType: 'Friend Group' }, responses: [{ id: 'blank-1', recipientName: 'Taylor', answers: {} }, { id: 'blank-2', recipientName: 'Sam', answers: {} }] },
  { id: 'EDGE-04', label: 'Only one answered question', experience: { ...base, theme: 'ocean', connectionType: 'Best Friends' }, responses: [{ ...response('partial', 0, 1, 'Riley'), recipientImage: '/assets/people/kendra.jpg' }] },
  { id: 'EDGE-05', label: 'No configured questions', experience: { ...base, questions: [], creatorAnswers: {}, theme: 'amber', connectionType: 'Connection' }, responses: [response('no-questions', 0, 0, 'Chris')] },
  ...[
    ['TITLE-01', 'Best Friend Case', 'Maya', 'rose', 'Best Friends'],
    ['TITLE-02', 'Family Connection File', 'Alex', 'sage', 'Family'],
    ['TITLE-03', 'Work Team Investigation', 'Jordan', 'midnight', 'Work Partners'],
    ['TITLE-04', 'Campus Friendship Test', 'Taylor', 'ocean', 'Study Partners'],
    ['TITLE-05', 'A New Crush Investigation', 'Noah', 'amber', 'Romantic'],
  ].map(([id, title, creatorName, theme, connectionType], index) => ({
    id, label: `Title context: ${title}`,
    experience: { ...base, id: `title-${id.toLowerCase()}`, title, creatorName, theme, connectionType },
    responses: [{ ...response(id, 1, 20, 'Amara'), recipientImage: index % 2 === 0 ? '/assets/people/kendra.jpg' : null }],
  })),
]
