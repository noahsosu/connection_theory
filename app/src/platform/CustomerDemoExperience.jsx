import { useMemo, useState } from 'react'
import WelcomeScene from '../scenes/WelcomeScene'
import CharacterIntroScene from '../scenes/CharacterIntroScene'
import QuestionnaireScene from '../scenes/QuestionnaireScene'
import ResultsPlaceholderScene from '../scenes/ResultsPlaceholderScene'
import FinalMessageScene from '../scenes/FinalMessageScene'
import ExitScene from '../scenes/ExitScene'
import { submitPublicExperienceResponse, updatePublicExperienceFinalResponse } from './recipientExperienceApi'
import './customerDemoExperience.css'

const THEME_NAMES = ['rose', 'sage', 'midnight', 'ocean', 'amber']

export default function CustomerDemoExperience({ experience, token }) {
  const [respondentName, setRespondentName] = useState('')
  const [nameError, setNameError] = useState('')
  const [scene, setScene] = useState(experience.experienceMode === 'group' ? 'name' : 'welcome')
  const [questionIndex, setQuestionIndex] = useState(0)
  const [answers, setAnswers] = useState({})
  const [result, setResult] = useState(null)
  const [saveStatus, setSaveStatus] = useState('idle')
  const [finalResponse, setFinalResponse] = useState(null)
  const [responseId, setResponseId] = useState(null)
  const [finalSaveStatus, setFinalSaveStatus] = useState('idle')
  const [submitError, setSubmitError] = useState('')

  const questions = experience.questions || []
  const creatorName = experience.creatorName?.trim() || 'The creator'
  const recipientName = (respondentName || experience.recipientName)?.trim() || 'Our guest'
  const isGroup = experience.experienceMode === 'group'
  const theme = THEME_NAMES.includes(experience.theme) ? experience.theme : 'rose'
  const config = useMemo(() => ({
    productName: experience.title || 'Connection Theory',
    tagline: 'Some connections are worth investigating.',
    experienceMode: isGroup ? 'group' : 'individual',
    participants: {
      personA: { name: creatorName, role: isGroup ? 'The group organiser · answers already on file' : 'The creator · answers already on file', remark: isGroup ? 'The organiser opened this case and put their own answers on the record first. A bold move. I respect the confidence.' : 'The case creator went first and left a trail of answers for us to examine. Organised, prepared, and now waiting to see who can keep up.', photo: experience.creatorImageUrl || '' },
      personB: { name: recipientName, role: isGroup ? 'You · one of the group participants' : 'You · the other half of this investigation', remark: isGroup ? 'And here comes another member of the team. Your answers will add a fresh perspective to the group case. No pressure. Well, a little pressure.' : 'You are here to bring the second set of answers. I’ll be watching for patterns, surprises, and the occasional answer that raises an eyebrow.', photo: experience.recipientImageUrl || '' },
    },
    detective: { name: 'Kevin', role: 'Chief Investigator · Host · Keeper of the Rules' },
    copy: {
      welcome: 'Hold it right there. Before this investigation begins, let’s establish who is in charge. Name’s Kevin. Chief Investigator. I run this operation, I set the rules, and I decide when the evidence has had its say. You bring the honest answers; I connect the clues, spot the suspicious patterns, and keep this show moving. I’m a bear, not a mind reader, so don’t make me guess. No rehearsed answers. No trying to impress the investigator. Just be yourself. Now, step into my case room. We have a connection to investigate.',
      invitation: isGroup
        ? 'This is a group investigation. The organiser has opened the case, and you are one of the people adding evidence to it. I’ll introduce the key people in this round, then take your answers and add your perspective to the wider group picture. Keep your eyes open. Group cases are where the interesting patterns show up.'
        : 'Every good investigation starts with knowing who is involved. One person opened the case and put their answers on record. The other is here to complete the picture. I’ve reviewed the file, formed a few opinions, and I’m prepared to introduce the two people at the centre of it.',
      finalMessage: experience.closingMessage || 'You have reached the end of the investigation. Compare your answers, talk about the surprises and decide what the connection means yourselves. I provide the commentary; I do not make the decisions.',
    },
  }), [experience, creatorName, recipientName, isGroup])

  function advance() {
    if (scene === 'welcome') setScene('participants')
    else if (scene === 'participants') setScene('questionnaire')
  }

  function saveAnswer(questionId, optionId) {
    setAnswers((current) => ({ ...current, [questionId]: optionId }))
    setQuestionIndex((index) => index + 1)
  }

  function skipAnswer(questionId) {
    setAnswers((current) => {
      const next = { ...current }
      delete next[questionId]
      return next
    })
    setQuestionIndex((index) => index + 1)
  }

  async function completeQuestionnaire(finalAnswers) {
    setAnswers(finalAnswers)
    setSaveStatus('saving')
    setScene('results')
    try {
      const saved = await submitPublicExperienceResponse(token, finalAnswers, null, isGroup ? respondentName : '')
      setResponseId(saved?.responseId || null)
      if (!saved?.result) throw new Error('The compatibility result was not returned. Please contact the experience creator.')
      setResult(saved.result)
      setSaveStatus('saved')
    } catch (error) {
      setSaveStatus('error')
      setSubmitError(error.message || 'The response could not be saved.')
    }
  }

  async function saveFinalResponse(choice) {
    setFinalResponse(choice)
    setFinalSaveStatus('saving')
    try {
      await updatePublicExperienceFinalResponse(token, responseId, choice === 'later' ? 'not_ready' : 'talk')
      setFinalSaveStatus('saved')
    } catch {
      setFinalSaveStatus('error')
    }
  }

  const themed = `customer-demo-experience customer-demo-theme--${theme}`

  if (scene === 'name') return <div className={themed}><main className="recipient-name-shell"><section className="recipient-name-card"><span className="recipient-brand">Connection Theory</span><span className="recipient-kicker">GROUP INVESTIGATION · CHECK IN</span><h1>What should we call you?</h1><p>This is a group experience. Add your name so the organiser can recognise your contribution to the case.</p><form onSubmit={(event) => { event.preventDefault(); const name = respondentName.trim(); if (name.length < 2 || name.length > 80) { setNameError('Enter a name between 2 and 80 characters.'); return } setNameError(''); setScene('welcome') }}><label htmlFor="respondent-name">Your name</label><input id="respondent-name" value={respondentName} onChange={(event) => { setRespondentName(event.target.value); setNameError('') }} maxLength={80} autoComplete="name" placeholder="Enter your name" required /><button type="submit">Join the investigation <span>→</span></button>{nameError && <p role="alert">{nameError}</p>}</form></section></main></div>
  if (scene === 'welcome') return <div className={themed}><WelcomeScene config={config} onAdvance={advance} onExit={() => setScene('exited')} /></div>
  if (scene === 'participants') return <div className={themed}><CharacterIntroScene config={config} onAdvance={advance} onExit={() => setScene('exited')} /></div>
  if (scene === 'questionnaire') return <div className={themed}><QuestionnaireScene questions={questions} config={config} answers={answers} currentQuestionIndex={questionIndex} onAnswer={saveAnswer} onSkip={skipAnswer} onBack={() => setQuestionIndex((index) => Math.max(0, index - 1))} onComplete={completeQuestionnaire} onExit={() => setScene('exited')} /></div>
  if (scene === 'results') return <div className={themed}><ResultsPlaceholderScene result={result} questions={questions} config={config} saveStatus={saveStatus} onContinue={() => setScene('final')} onExit={() => setScene('exited')} />{submitError && <p className="customer-demo-save-error">{submitError}</p>}</div>
  if (scene === 'final') return <div className={themed}><FinalMessageScene config={config} response={finalResponse} saveStatus={finalSaveStatus} onRespond={saveFinalResponse} onExit={() => setScene('exited')} /></div>
  return <div className={themed}><ExitScene /></div>
}
