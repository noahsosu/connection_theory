import { useState } from 'react'
import { DEMO_CONFIG } from '../data/demoConfig'
import { QUESTIONS } from '../data/questions'
import WelcomeScene from '../scenes/WelcomeScene'
import CharacterIntroScene from '../scenes/CharacterIntroScene'
import QuestionnaireScene from '../scenes/QuestionnaireScene'
import ExitScene from '../scenes/ExitScene'
import '../scenes/scenes.css'
import './customerDemoExperience.css'

export default function RespondentIntroPreview({ mode = 'individual' }) {
  const isGroup = mode === 'group'
  const [scene, setScene] = useState(isGroup ? 'name' : 'welcome')
  const [name, setName] = useState('Jordan')
  const [error, setError] = useState('')
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState({})
  const [finished, setFinished] = useState(false)

  const config = {
    ...DEMO_CONFIG,
    experienceMode: mode,
    participants: {
      personA: {
        name: 'Alex Morgan',
        role: isGroup ? 'Group organiser · answers already on file' : 'Case creator · answers already on file',
        photo: '',
        remark: isGroup
          ? 'The organiser opened this case and put their answers on record first. Confident move. I respect the initiative.'
          : 'The case creator went first and left a trail of answers. Prepared, organised, and now waiting to see who can keep up.',
      },
      personB: {
        name: isGroup ? name : 'Jordan Lee',
        role: isGroup ? 'You · one of the group participants' : 'You · the other half of this investigation',
        photo: '',
        remark: isGroup
          ? 'Another member of the team has entered the case. Your answers add a fresh perspective to the group picture. No pressure. Well, a little.'
          : 'You are here to bring the second set of answers. I’ll be watching for patterns, surprises, and the occasional answer that raises an eyebrow.',
      },
    },
    copy: {
      welcome: 'Hold it right there. Before this investigation begins, let’s establish who is in charge. Name’s Kevin. Chief Investigator. I run this operation, I set the rules, and I decide when the evidence has had its say. You bring the honest answers; I connect the clues, spot the suspicious patterns, and keep this show moving. I’m a bear, not a mind reader, so don’t make me guess. No rehearsed answers. No trying to impress the investigator. Just be yourself. Now, step into my case room. We have a connection to investigate.',
      invitation: isGroup
        ? 'This is a group investigation. The organiser has opened the case, and you are one of the people adding evidence to it. I’ll introduce the key people in this round, then take your answers and add your perspective to the wider group picture. Group cases are where the interesting patterns show up.'
        : 'Every good investigation starts with knowing who is involved. One person opened the case and put their answers on record. The other is here to complete the picture. I’ve reviewed the file, formed a few opinions, and I’m prepared to introduce the two people at the centre of it.',
    },
  }

  const shell = 'customer-demo-experience customer-demo-theme--rose'
  if (scene === 'name') return <div className={shell}><main className="recipient-name-shell"><section className="recipient-name-card"><span className="recipient-brand">Connection Theory</span><span className="recipient-kicker">GROUP INVESTIGATION · CHECK IN</span><h1>What should we call you?</h1><p>Add your name so the organiser can recognise your contribution to the group case.</p><form onSubmit={(event) => { event.preventDefault(); if (name.trim().length < 2) { setError('Enter at least two characters.'); return } setError(''); setScene('welcome') }}><label htmlFor="preview-name">Your name</label><input id="preview-name" value={name} onChange={(event) => { setName(event.target.value); setError('') }} required /><button type="submit">Join the investigation <span>→</span></button>{error && <p role="alert">{error}</p>}</form></section></main></div>
  if (scene === 'welcome') return <div className={shell}><WelcomeScene config={config} onAdvance={() => setScene('participants')} onExit={() => setScene('exited')} /></div>
  if (scene === 'participants') return <div className={shell}><CharacterIntroScene config={config} onAdvance={() => setScene('questions')} onExit={() => setScene('exited')} /></div>
  if (scene === 'questions' && !finished) return <div className={shell}><QuestionnaireScene questions={QUESTIONS.slice(0, 5)} config={config} answers={answers} currentQuestionIndex={index} onAnswer={(id, optionId) => { setAnswers((current) => ({ ...current, [id]: optionId })); setIndex((current) => current + 1) }} onSkip={() => setIndex((current) => current + 1)} onBack={() => setIndex((current) => Math.max(0, current - 1))} onComplete={() => setFinished(true)} onExit={() => setScene('exited')} /></div>
  if (finished) return <div className={shell}><main className="scene"><h1 className="scene__title">Preview complete</h1><p className="scene__text">The two-scene introduction leads directly into the questions.</p><button className="primary-button" onClick={() => { setScene(isGroup ? 'name' : 'welcome'); setIndex(0); setAnswers({}); setFinished(false) }}>Restart preview</button></main></div>
  return <div className={shell}><ExitScene /></div>
}
