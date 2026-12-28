const questions = Array.from({ length: 4 }, (_, index) => ({
  id: `q${index + 1}`, category: 'custom', isCustom: true,
  options: [{ id: 'a', text: 'Option A' }, { id: 'b', text: 'Option B' }],
}))
const base = {
  id: 'scenario-experience', title: 'Friendship investigation',
  creatorName: 'Alex', experienceMode: 'individual',
  questions, creatorAnswers: { q1: 'a', q2: 'a', q3: 'a', q4: 'a' },
}
const response = (id, mismatchCount = 0, answeredCount = 4) => {
  const answers = {}
  for (let index = 0; index < answeredCount; index += 1) answers[`q${index + 1}`] = index < mismatchCount ? 'b' : 'a'
  return { id, recipientName: `Person ${id}`, answers }
}
const groupCases = [
  { ids: ['g1','g2'], mismatches: [0,4], label: 'Two participants, identical and mismatched answers' },
  { ids: ['g1','g2'], mismatches: [0,0], label: 'Two participants, same score' },
  { ids: ['g1','g2','g3'], mismatches: [0,2,4], label: 'Three participants, wide spread' },
  { ids: ['g1','g2','g3','g4'], mismatches: [0,1,2,3], label: 'Four participants, varied scores' },
  { ids: ['g1','g2','g3','g4','g5'], mismatches: [0,0,0,0,4], label: 'Five participants, one standout' },
  { ids: ['g1','g2','g3','g4','g5','g6'], mismatches: [0,1,2,2,3,4], label: 'Six participants, narrow spread' },
  { ids: ['g1','g2','g3','g4','g5','g6','g7'], mismatches: [0,0,1,2,3,4,4], label: 'Seven participants, mixed spread' },
  { ids: ['g1','g2','g3','g4','g5','g6','g7','g8'], mismatches: [0,1,1,2,2,3,3,4], label: 'Eight participants, balanced distribution' },
  { ids: ['g1','g2','g3','g4','g5','g6','g7','g8','g9','g10'], mismatches: [0,0,0,1,1,2,3,4,4,4], label: 'Ten participants, polarised group' },
  { ids: ['g1','g2','g3','g4','g5','g6','g7','g8','g9','g10','g11','g12','g13'], mismatches: [0,1,2,3,4,0,1,2,3,4,0,2,4], label: 'Thirteen participants, roster pagination' },
]
export const momentScenarios = [
  ...Array.from({ length: 10 }, (_, index) => ({
    id: `IND-${String(index + 1).padStart(2, '0')}`,
    label: `Individual answer pattern ${index + 1}`,
    experience: base, responses: [response(`ind-${index + 1}`, index % 5)],
  })),
  ...groupCases.map((item, index) => ({
    id: `GRP-${String(index + 1).padStart(2, '0')}`, label: item.label,
    experience: { ...base, experienceMode: 'group' },
    responses: item.ids.map((id, i) => response(id, item.mismatches[i])),
  })),
  { id: 'EDGE-01', label: 'No responses', experience: { ...base, experienceMode: 'group' }, responses: [] },
  { id: 'EDGE-02', label: 'One group participant', experience: { ...base, experienceMode: 'group' }, responses: [response('solo', 1)] },
  { id: 'EDGE-03', label: 'All answers missing', experience: { ...base, experienceMode: 'group' }, responses: [{ id: 'blank-1', answers: {} }, { id: 'blank-2', answers: {} }] },
  { id: 'EDGE-04', label: 'Only one answered question', experience: base, responses: [response('partial', 0, 1)] },
  { id: 'EDGE-05', label: 'No configured questions', experience: { ...base, questions: [], creatorAnswers: {} }, responses: [response('no-questions')] },
  ...[
    ['TITLE-01', 'Best Friend Case'], ['TITLE-02', 'Family Connection File'],
    ['TITLE-03', 'Work Team Investigation'], ['TITLE-04', 'Campus Friendship Test'],
    ['TITLE-05', 'A New Crush Investigation'],
  ].map(([id, title]) => ({ id, label: `Title context: ${title}`, experience: { ...base, title }, responses: [response(id, 1)] })),
]
