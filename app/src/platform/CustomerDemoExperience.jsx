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
  const isGroupExperience = experience.experienceMode === 'group'
  const creatorName = experience.creatorName?.trim() || 'The creator'
  const recipientName = (respondentName || experience.recipientName)?.trim() || 'Our guest'
  const theme = THEME_NAMES.includes(experience.theme) ? experience.theme : 'rose'
  const config = useMemo(() => ({
    productName: experience.title || 'Connection Theory',
    tagline: 'Some connections are worth investigating.',
    experienceMode: isGroupExperience ? 'group' : 'individual',
    participants: {
      personA: { name: creatorName, role: 'the creator whose answers are already on file', photo: experience.creatorImageUrl || '' },
      personB: { name: recipientName, role: 'the guest completing this response', photo: experience.recipientImageUrl || '' },
    },
    detective: { name: 'Kevin', role: 'host, chief investigator and self-appointed executive producer' },
    copy: {
      welcome: 'Name’s Kevin. Chief Investigator. I run this operation, I set the rules, and I decide when a case is closed. Around here, I ask the questions and the evidence does the talking. I’ve got a reputation for spotting what people miss, so give me your honest answers and try to keep up. Now, step inside. Let’s see what this connection is really made of.',
      invitation: isGroupExperience
        ? `I’ve got ${creatorName}’s answers on file. You’re part of a bigger group investigation. Your answers will help reveal what connects the crew. Try not to make the evidence too interesting.`
        : `I’ve got ${creatorName}’s answers on file. Now I need yours. Let’s see where you line up and where you surprise each other.`,
      finalMessage: isGroupExperience
        ? 'Your answers are now part of the group’s case file. Compare the results, talk about the surprises and see what connects the crew. I provide the commentary; the evidence gets the final word.'
        : experience.closingMessage || 'You’ve reached the end of the investigation. Compare your answers, talk about the surprises and decide what the connection means. I provide the commentary; the evidence gets the final word.',
    },
  }), [experience, creatorName, recipientName, isGroupExperience])

  function advance() {
    const order = ['welcome', 'participants', 'questionnaire']
    const index = order.indexOf(scene)
    setScene(order[index + 1] || scene)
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
      const saved = await submitPublicExperienceResponse(token, finalAnswers, null, experience.experienceMode === 'group' ? respondentName : '')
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
    } catch (error) {
      setFinalSaveStatus('error')
    }
  }

  const themed = `customer-demo-experience customer-demo-theme--${theme}`

  if (scene === 'name') return <div className={themed}><main className="recipient-name-shell"><section className="recipient-name-card"><span className="recipient-brand">Connection Theory</span><span className="recipient-kicker">BEFORE WE BEGIN</span><h1>What should we call you?</h1><p>This is a group experience. Add your name so the creator can recognise your response in their dashboard.</p><form onSubmit={(event) => { event.preventDefault(); const name = respondentName.trim(); if (name.length < 2 || name.length > 80) { setNameError('Enter a name between 2 and 80 characters.'); return } setNameError(''); setScene('welcome') }}><label htmlFor="respondent-name">Your name</label><input id="respondent-name" value={respondentName} onChange={(event) => { setRespondentName(event.target.value); setNameError('') }} maxLength={80} autoComplete="name" placeholder="Enter your name" required /><button type="submit">Continue <span>→</span></button>{nameError && <p role="alert">{nameError}</p>}</form></section></main></div>
  if (scene === 'welcome') return <div className={themed}><WelcomeScene config={config} onAdvance={advance} onExit={() => setScene('exited')} /></div>
  if (scene === 'participants') return <div className={themed}><CharacterIntroScene config={config} onAdvance={advance} onExit={() => setScene('exited')} /></div>
  if (scene === 'questionnaire') return <div className={themed}><QuestionnaireScene questions={questions} config={config} answers={answers} currentQuestionIndex={questionIndex} onAnswer={saveAnswer} onSkip={skipAnswer} onBack={() => setQuestionIndex((index) => Math.max(0, index - 1))} onComplete={completeQuestionnaire} onExit={() => setScene('exited')} /></div>
  if (scene === 'results') return <div className={themed}><ResultsPlaceholderScene result={result} questions={questions} config={config} saveStatus={saveStatus} onContinue={() => setScene('final')} onExit={() => setScene('exited')} />{submitError && <p className="customer-demo-save-error">{submitError}</p>}</div>
  if (scene === 'final') return <div className={themed}><FinalMessageScene config={config} response={finalResponse} saveStatus={finalSaveStatus} onRespond={saveFinalResponse} onExit={() => setScene('exited')} /></div>
  return <div className={themed}><ExitScene /></div>
}
