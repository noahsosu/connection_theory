import Kevin from '../components/kevin/Kevin'
import ExitControl from '../components/ui/ExitControl'
import './scenes.css'
import { DEMO_CONFIG } from '../data/demoConfig'

export default function WelcomeScene({ onAdvance, onExit, config = DEMO_CONFIG }) {
  const isGroup = config.experienceMode === 'group'

  return (
    <div className="scene scene--kevin-opening">
      <ExitControl onExit={onExit} />
      <div className="scene__kevin scene__kevin--featured">
        <Kevin expression="smirking" size="xl" />
      </div>
      <div className="scene__body">
        <p className="results-eyebrow">{isGroup ? 'GROUP CASE FILE · KEVIN IS IN CHARGE' : 'INDIVIDUAL CASE FILE · KEVIN IS IN CHARGE'}</p>
        <p className="kevin-opening__name">KEVIN</p>
        <h1 className="scene__title">Chief Investigator. Host. Rule-maker.</h1>
        <p className="scene__text scene__text--kevin">
          {config.copy.welcome || 'Name’s Kevin. Chief Investigator. I run this operation, set the rules, and decide when the evidence has had its say. You bring the honest answers; I connect the clues. Now, let’s investigate.'}
        </p>
        <div className="kevin-authority">
          <span>MY CASE ROOM</span>
          <strong>I ask. You answer. The evidence speaks.</strong>
        </div>
        <p className="scene__text scene__text--small">One rule from the chief: be honest. You can skip any question you do not want to answer. I may raise an eyebrow, but I will not force a confession.</p>
      </div>
      <div className="scene__actions">
        <button type="button" className="primary-button" onClick={onAdvance}>
          {isGroup ? 'Bring in the group' : 'Introduce the people'}
        </button>
      </div>
    </div>
  )
}
