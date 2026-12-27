import Kevin from '../components/kevin/Kevin'
import ExitControl from '../components/ui/ExitControl'
import './scenes.css'
import { DEMO_CONFIG } from '../data/demoConfig'

function ParticipantCard({ participant, index }) {
  const name = participant.name || (index === 0 ? 'The creator' : 'You')
  return (
    <article className="participant-card">
      <div className="participant-card__photo">
        {participant.photo
          ? <img src={participant.photo} alt={name} loading="lazy" decoding="async" />
          : <span>{name.slice(0, 1).toUpperCase()}</span>}
      </div>
      <div className="participant-card__details">
        <p className="participant-card__role">{participant.role}</p>
        <h2>{name}</h2>
        <p className="participant-card__remark"><strong>Kevin’s assessment:</strong> {participant.remark || 'An interesting addition to the case. I’ll reserve my final judgement until the answers come in.'}</p>
      </div>
    </article>
  )
}

export default function CharacterIntroScene({ onAdvance, onExit, config = DEMO_CONFIG }) {
  const isGroup = config.experienceMode === 'group'
  const { personA, personB } = config.participants

  return (
    <div className="scene scene--participants">
      <ExitControl onExit={onExit} />
      <div className="scene__kevin scene__kevin--participant">
        <Kevin expression="suspicious" size="lg" />
      </div>
      <div className="scene__body">
        <p className="results-eyebrow">{isGroup ? 'GROUP INVESTIGATION · THE PEOPLE ON THE FILE' : 'INDIVIDUAL INVESTIGATION · THE TWO PEOPLE ON THE FILE'}</p>
        <h1 className="scene__title">{isGroup ? 'Meet the group' : 'Meet the two people'}</h1>
        <p className="scene__text">{config.copy.invitation || 'Every case has its key people. I’ve reviewed the file. Now, allow me to introduce the individuals involved.'}</p>
        <div className="participant-list">
          <ParticipantCard participant={personA} index={0} />
          <ParticipantCard participant={personB} index={1} />
        </div>
        <div className="kevin-last-word">
          <Kevin expression="smirking" size="sm" />
          <p><strong>One last thing.</strong> I’ll keep the investigation moving. You provide the honest answers. I provide the insight, the commentary, and excellent case management. Try to keep up.</p>
        </div>
      </div>
      <div className="scene__actions">
        <button type="button" className="primary-button" onClick={onAdvance}>
          {isGroup ? 'Start the group questions' : 'Start the questions'}
        </button>
      </div>
    </div>
  )
}
