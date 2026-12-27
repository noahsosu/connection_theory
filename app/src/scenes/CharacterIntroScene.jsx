import Kevin from '../components/kevin/Kevin'
import ExitControl from '../components/ui/ExitControl'
import './scenes.css'
import { DEMO_CONFIG } from '../data/demoConfig'

export default function CharacterIntroScene({ onAdvance, onExit, config = DEMO_CONFIG }) {
  const { personA, personB } = config.participants
  const isGroupExperience = config.experienceMode === 'group'

  return (
    <div className="scene">
      <ExitControl onExit={onExit} />
      <div className="scene__kevin">
        <Kevin expression="standard" size="lg" />
      </div>
      <div className="scene__body">
        <p className="results-eyebrow">{isGroupExperience ? 'THE CASE OWNER & THE CREW' : 'THE PEOPLE BEHIND THE CASE'}</p>
        <h1 className="scene__title">{isGroupExperience ? 'The crew behind the case' : `${personA.name} and ${personB.name}`}</h1>
        <p className="scene__text">{config.copy.invitation}</p>
        <div className="people-photos">
          <figure className="people-photo">
            {personB.photo ? <img src={personB.photo} alt={personB.name} loading="lazy" decoding="async" /> : <span className="people-photo__placeholder">{personB.name.slice(0, 1).toUpperCase()}</span>}
            <figcaption>{personB.name}</figcaption>
          </figure>
          <figure className="people-photo">
            {personA.photo ? <img src={personA.photo} alt={personA.name} loading="lazy" decoding="async" /> : <span className="people-photo__placeholder">{personA.name.slice(0, 1).toUpperCase()}</span>}
            <figcaption>{personA.name}</figcaption>
          </figure>
        </div>
        <p className="scene__text">A photo is only the opening clue. Let’s see what the answers reveal.</p>
      </div>
      <div className="scene__actions">
        <button type="button" className="primary-button" onClick={onAdvance}>
          Start the investigation
        </button>
      </div>
    </div>
  )
}
