import { useEffect, useMemo, useState } from 'react'
import { momentScenarios } from './momentScenarios'
import { buildMomentCards } from './momentCards'
import { renderMomentCard } from './momentRenderer'

const styles = {
  page: { minHeight: '100vh', background: '#faf5ef', color: '#30232d', padding: '24px', fontFamily: 'Inter, system-ui, sans-serif' },
  shell: { maxWidth: 1440, margin: '0 auto' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, flexWrap: 'wrap', marginBottom: 22 },
  muted: { color: '#806f78' },
  layout: { display: 'grid', gridTemplateColumns: 'minmax(220px, 290px) minmax(0, 1fr)', gap: 20, alignItems: 'start' },
  sidebar: { background: '#fffdf9', border: '1px solid #e5d7ca', borderRadius: 16, padding: 12, maxHeight: '78vh', overflow: 'auto' },
  item: { display: 'block', width: '100%', textAlign: 'left', border: 0, borderRadius: 10, padding: '11px 12px', marginBottom: 4, cursor: 'pointer', background: 'transparent', color: 'inherit' },
  main: { minWidth: 0 },
  panel: { background: '#fffaf5', border: '1px solid #e7dcd4', borderRadius: 16, padding: 18, marginBottom: 16 },
  cards: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(190px,1fr))', gap: 14 },
  thumb: { width: '100%', display: 'block', borderRadius: 10, border: '1px solid #e7dcd4', background: '#f1e6dc' },
  button: { border: '1px solid #c9b7a9', background: '#fffaf5', color: '#342630', borderRadius: 9, padding: '9px 12px', cursor: 'pointer' },
}
export default function MomentsTestGallery() {
  const [activeId, setActiveId] = useState(momentScenarios[0].id)
  const [images, setImages] = useState([])
  const [selected, setSelected] = useState(0)
  const [error, setError] = useState('')
  const scenario = momentScenarios.find((item) => item.id === activeId) || momentScenarios[0]
  const cards = useMemo(() => {
    const generated = buildMomentCards(scenario.experience, scenario.responses)
    const primaryType = scenario.experience.experienceMode === 'group' ? 'group-case-file' : 'case-file'
    return generated.filter((card) => card.type === primaryType)
  }, [scenario])
  useEffect(() => {
    let cancelled = false
    setImages([])
    setSelected(0)
    setError('')
    Promise.all(cards.map(async (card, index) => {
      const ids = card.type === 'group-roster' ? card.people.map((person) => person.id) : null
      const canvas = await renderMomentCard(card, ids, index)
      return canvas.toDataURL('image/png')
    })).then((urls) => { if (!cancelled) setImages(urls) })
      .catch((reason) => { if (!cancelled) setError(reason?.message || 'Could not render the scenario cards.') })
    return () => { cancelled = true }
  }, [activeId, cards])
  const scores = cards.map((card) => card.score).filter((score) => score !== null)
  const types = [...new Set(cards.map((card) => card.type))]
  const activeCard = cards[selected]
  return <main style={styles.page}>
    <div style={styles.shell}>
      <header style={styles.header}>
        <div><div style={{ letterSpacing: 2, fontSize: 12, fontWeight: 800 }}>CONNECTION THEORY · PRIVATE QA</div>
          <h1 style={{ margin: '8px 0 4px', fontSize: 30 }}>Moments design preview</h1>
          <div style={styles.muted}>30 scenarios · one fully populated compatibility poster per condition · no customer data</div></div>
        <button style={styles.button} onClick={() => window.location.assign('/')}>Return to app</button>
      </header>
      <div style={styles.layout}>
        <aside style={styles.sidebar}>
          {['Individual','Group','Edge cases','Title contexts'].map((section, sectionIndex) => {
            const groups = [momentScenarios.slice(0,10), momentScenarios.slice(10,20), momentScenarios.slice(20,25), momentScenarios.slice(25,30)]
            return <section key={section}><div style={{ padding: '10px 10px 5px', fontSize: 11, fontWeight: 800, letterSpacing: 1, color: '#8b6b79' }}>{section.toUpperCase()}</div>
              {groups[sectionIndex].map((item) => <button key={item.id} onClick={() => setActiveId(item.id)} style={{ ...styles.item, background: item.id === activeId ? '#eee1e5' : 'transparent', fontWeight: item.id === activeId ? 800 : 500 }}>
                <span>{item.id}</span><span style={{ display: 'block', fontSize: 12, color: '#786b70', marginTop: 3 }}>{item.label}</span>
              </button>)}</section>
          })}
        </aside>
        <section style={styles.main}>
          <div style={styles.panel}>
            <div style={{ fontSize: 12, fontWeight: 800, color: '#8a5265' }}>{scenario.id}</div>
            <h2 style={{ margin: '5px 0 8px' }}>{scenario.label}</h2>
            <div style={styles.muted}>{scenario.experience.experienceMode} mode · {scenario.responses.length} response(s) · {cards.length} poster · PNG export 1080 × 1920 (9:16)</div>
            <div style={{ ...styles.muted, marginTop: 6 }}>Photo condition: {scenario.experience.images?.creator && scenario.responses.some((item) => item.recipientImage) ? 'photo-enabled fixtures included' : 'no-photo / incomplete-photo fixtures'} · only two available participant photos are shown together.</div>
            <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap', marginTop: 12, fontSize: 13 }}>
              <span>Scores: {scores.length ? [...new Set(scores)].join('%, ') + '%' : 'none'}</span>
              <span>Card formats: {types.length}</span>
            </div>
            {error && <p style={{ color: '#a32938' }}>{error}</p>}
            {!error && images.length < cards.length && <p style={styles.muted}>Rendering cards: {images.length}/{cards.length}…</p>}
          </div>
          {activeCard && <div className="moments-gallery-preview" style={{ ...styles.panel, display: 'grid', gridTemplateColumns: 'minmax(160px, 300px) minmax(0,1fr)', gap: 18 }}>
            {images[selected] ? <img src={images[selected]} alt={activeCard.title} style={styles.thumb} /> : <div style={{ ...styles.thumb, aspectRatio: '9/16' }} />}
            <div><div style={styles.muted}>{selected + 1} of {cards.length} · {activeCard.type}</div>
              <h3>{activeCard.title}</h3><p>{activeCard.subtitle}</p>
              <p><b>Score:</b> {activeCard.score === null ? 'Not available (insufficient answers)' : activeCard.score + '%'}</p>
              <p><b>Export:</b> 1080 × 1920 PNG · 9:16 story format</p>
              <p><b>Kevin:</b> {activeCard.kevin?.line}</p>
              <button style={styles.button} onClick={() => { const link = document.createElement('a'); link.href = images[selected]; link.download = `moments-${scenario.id}-${activeCard.type}.png`; link.click() }} disabled={!images[selected]}>Download PNG</button>
              <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
                <button style={styles.button} onClick={() => setSelected((value) => Math.max(0, value - 1))} disabled={selected === 0}>Previous</button>
                <button style={styles.button} onClick={() => setSelected((value) => Math.min(cards.length - 1, value + 1))} disabled={selected >= cards.length - 1}>Next</button>
              </div>
            </div>
          </div>}
          <div style={styles.cards}>
            {cards.map((card, index) => <button key={card.id} onClick={() => setSelected(index)} style={{ ...styles.item, background: selected === index ? '#eadbd0' : '#fffaf5', border: '1px solid #e7dcd4', padding: 10 }}>
              {images[index] ? <img src={images[index]} alt={card.title} style={styles.thumb} /> : <div style={{ ...styles.thumb, aspectRatio: '9/16' }} />}
              <div style={{ fontSize: 12, marginTop: 8, fontWeight: 800 }}>{card.type}</div>
              <div style={{ fontSize: 12, marginTop: 3 }}>{card.title}</div>
            </button>)}
          </div>
        </section>
      </div>
    </div>
    <style>{`@media(max-width:760px){.moments-gallery-preview{grid-template-columns:1fr!important}.moments-gallery-preview img{max-width:280px;margin:auto}}`}</style>
  </main>
}
