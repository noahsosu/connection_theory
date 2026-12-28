import { useEffect, useMemo, useState } from 'react'
import { Download, Share2, X, Check, RefreshCw, Trash2 } from 'lucide-react'
import { buildMomentCards } from './momentCards'
import { downloadMomentCard, renderMomentCard, shareMomentCard } from './momentRenderer'
import './momentsStudio.css'

export default function MomentsStudio({ experience, responses, onClose }) {
  const [generation, setGeneration] = useState(0)
  const [trashedIds, setTrashedIds] = useState([])
  const cards = useMemo(() => buildMomentCards(experience, responses).filter((card) => card.type === 'case-file' || card.type === 'group-case-file'), [experience, responses, generation]).filter((card) => !trashedIds.includes(card.id))
  const [activeId, setActiveId] = useState(cards[0]?.id || '')
  const [selectedIds, setSelectedIds] = useState([])
  const [previewData, setPreviewData] = useState(null)
  const [busy, setBusy] = useState('')
  const [notice, setNotice] = useState('')
  const activeCard = cards.find((card) => card.id === activeId) || cards[0]
  useEffect(() => { if (!cards.some((card) => card.id === activeId)) setActiveId(cards[0]?.id || '') }, [cards, activeId])
  const isRoster = activeCard?.type === 'group-roster'
  const currentRosterHasSelection = !isRoster || activeCard.people.some((person) => selectedIds.includes(person.id))
  const previewKey = `${activeCard?.id || 'none'}|${selectedIds.join(',')}`
  const previewReady = previewData?.key === previewKey
  const previewUrl = previewReady ? previewData.url : ''
  const previewFile = previewReady ? previewData.file : null

  useEffect(() => {
    let live = true
    if (!activeCard) return undefined
    renderMomentCard(activeCard, selectedIds)
      .then((canvas) => {
        if (!live) return
        const url = canvas.toDataURL('image/png')
        canvas.toBlob((blob) => {
          if (live && blob) {
            const file = typeof File !== 'undefined' ? new File([blob], `connection-theory-${activeCard.id}.png`, { type: 'image/png' }) : blob
            setPreviewData({ key: previewKey, url, file })
          }
        }, 'image/png')
      })
      .catch((error) => { if (live) setNotice(error.message || 'Preview could not be generated.') })
    return () => { live = false }
  }, [activeCard, selectedIds, previewKey])

  function selectAllParticipants() {
    setSelectedIds((activeCard?.allPeople || []).map((person) => person.id))
  }

  function clearParticipants() {
    setSelectedIds([])
  }

  function togglePerson(id) {
    setSelectedIds((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id])
  }

  async function handleDownload() {
    setBusy('download')
    setNotice('')
    try {
      await downloadMomentCard(activeCard, selectedIds, previewFile)
      setNotice('Your card has been saved.')
    } catch (error) {
      setNotice(error.message || 'Could not save this card.')
    } finally {
      setBusy('')
    }
  }

  async function handleShare() {
    setBusy('share')
    setNotice('')
    try {
      const result = await shareMomentCard(activeCard, selectedIds, previewFile)
      setNotice(result === 'shared' ? 'Your sharing options have opened.' : 'Image sharing is not supported here, so the card was downloaded instead.')
    } catch (error) {
      if (error.name !== 'AbortError') setNotice(error.message || 'Could not share this card.')
    } finally {
      setBusy('')
    }
  }

  return (
    <section className="moments-studio" aria-label="Connection Theory Moments">
      <header className="moments-studio-header">
        <div><span className="platform-kicker">YOUR RESULTS, READY TO SHARE</span><h2>Connection Theory Moments</h2><p>Every completed experience gets its own collection of shareable cards.</p></div>
        <div className="moments-header-actions"><button type="button" className="moments-regenerate" onClick={() => { setTrashedIds([]); setGeneration((value) => value + 1); setNotice("Fresh Case File cards generated from the latest results.") }}><RefreshCw size={15}/> Regenerate</button><button type="button" className="moments-close" onClick={onClose} aria-label="Close Moments Studio"><X size={20} /></button></div>
      </header>
      {!cards.length ? <div className="moments-empty"><h3>No cards yet</h3><p>Cards will appear here after someone completes this experience.</p></div> : (
        <div className="moments-studio-layout">
          <aside className="moments-card-picker">
            <div className="moments-picker-heading"><strong>{cards.length} cards available</strong><span>THIS EXPERIENCE</span></div>
            {cards.map((card, index) => (
              <button type="button" key={card.id} className={activeId === card.id ? 'moments-card-option is-active' : 'moments-card-option'} onClick={() => { setActiveId(card.id); setNotice('') }}>
                <span className="moments-card-index">{String(index + 1).padStart(2, '0')}</span>
                <span><strong>{card.title}</strong><small>{card.type.replaceAll('-', ' ')}</small></span>
                {activeId === card.id && <Check size={17} />}
              </button>
            ))}
          </aside>
          <div className="moments-preview-column">
            <div className="moments-preview-frame">
              {previewUrl ? <img src={previewUrl} alt={activeCard?.title || 'Connection Theory share card preview'} /> : <div className="moments-preview-loading">Preparing your card…</div>}
            </div>
            {isRoster && (
              <div className="moments-roster-controls">
                <strong>Choose whose scores appear</strong>
                <p>Choose exactly whose scores appear. Nobody is selected until you choose.</p>
                <div className="moments-roster-actions"><button type="button" onClick={selectAllParticipants}>Select all</button><button type="button" onClick={clearParticipants}>Clear</button><span>{selectedIds.length} selected</span></div>
                <div className="moments-participant-options">
                  {activeCard.people.map((person) => (
                    <label key={person.id}><input type="checkbox" checked={selectedIds.includes(person.id)} onChange={() => togglePerson(person.id)} /><span>{person.name}</span><b>{person.score === null ? '—' : `${person.score}%`}</b></label>
                  ))}
                </div>
              </div>
            )}
            <div className="moments-card-management"><span>CASE FILE TEMPLATE · CURRENT RESULTS</span><button type="button" onClick={() => { if (activeCard) setTrashedIds((current) => [...current, activeCard.id]) }} disabled={!activeCard}><Trash2 size={14}/> Trash this card</button></div><div className="moments-share-actions">
              <button type="button" className="moments-download-button" onClick={handleDownload} disabled={Boolean(busy) || !previewFile || !currentRosterHasSelection}><Download size={17}/>{busy === 'download' ? 'Saving…' : previewFile ? 'Save image' : 'Preparing card…'}</button>
              <button type="button" className="moments-share-button" onClick={handleShare} disabled={Boolean(busy) || !previewFile || (isRoster && !selectedIds.length)}><Share2 size={17}/>{busy === 'share' ? 'Sharing…' : previewFile ? 'Share card' : 'Preparing card…'}</button>
            </div>
            {notice && <p className="moments-notice" role="status">{notice}</p>}
            <p className="moments-footnote">Your cards are generated from this experience only. Group participant scores are not shared unless you select a card that includes them.</p>
          </div>
        </div>
      )}
    </section>
  )
}
