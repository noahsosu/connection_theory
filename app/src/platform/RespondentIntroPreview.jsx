import { useState } from 'react'
import Kevin from '../components/kevin/Kevin'
import ExitControl from '../components/ui/ExitControl'
import WelcomeScene from '../scenes/WelcomeScene'
import CharacterIntroScene from '../scenes/CharacterIntroScene'
import './customerDemoExperience.css'

export default function RespondentIntroPreview({ experienceMode = 'individual' }) {
  const [scene, setScene] = useState('welcome')
  const isGroupExperience = experienceMode === 'group'
  const config = {
    productName: 'Connection Theory',
    experienceMode,
    participants: {
      personA: { name: 'Daniel', role: 'the creator whose answers are already on file', photo: '/assets/people/noah.jpg' },
      personB: { name: 'Sarah', role: 'the guest completing this response', photo: '/assets/people/kendra.jpg' },
    },
    copy: {
      welcome: 'Well, well. Another connection to investigate. I’m Kevin, your chief investigator. I’ll ask the questions. You provide the evidence. Let’s see what we uncover.',
      invitation: isGroupExperience
        ? 'I’ve got Daniel’s answers on file. You’re part of a bigger group investigation. Your answers will help reveal what connects the crew. Try not to make the evidence too interesting.'
        : 'I’ve got Daniel’s answers on file. Now I need yours. Let’s see where you line up and where you surprise each other.',
    },
  }

  const themed = 'customer-demo-experience customer-demo-theme--rose'

  if (scene === 'welcome') {
    return <div className={themed}><WelcomeScene config={config} onAdvance={() => setScene('participants')} onExit={() => setScene('complete')} /></div>
  }

  if (scene === 'participants') {
    return <div className={themed}><CharacterIntroScene config={config} onAdvance={() => setScene('complete')} onExit={() => setScene('complete')} /></div>
  }

  return (
    <div className={themed}>
      <div className="scene">
        <ExitControl onExit={() => setScene('welcome')} />
        <div className="scene__kevin"><Kevin expression="smirking" size="lg" /></div>
        <div className="scene__body">
          <p className="results-eyebrow">INTRODUCTION COMPLETE</p>
          <h1 className="scene__title">The questions come next.</h1>
          <p className="scene__text">That’s the full introduction. Replay it to review the two scenes.</p>
        </div>
        <div className="scene__actions">
          <button type="button" className="primary-button" onClick={() => setScene('welcome')}>Replay introduction</button>
        </div>
      </div>
    </div>
  )
}
