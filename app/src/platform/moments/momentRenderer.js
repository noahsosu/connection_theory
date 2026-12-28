const WIDTH = 1080
const HEIGHT = 1920

function loadImage(src) {
  return new Promise((resolve) => {
    if (!src) return resolve(null)
    const image = new Image()
    image.crossOrigin = 'anonymous'
    image.onload = () => resolve(image)
    image.onerror = () => resolve(null)
    image.src = src
  })
}

function roundedRect(ctx, x, y, width, height, radius) {
  ctx.beginPath()
  ctx.roundRect(x, y, width, height, radius)
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight, maxLines = 3) {
  const words = String(text || '').split(/\s+/)
  let line = ''
  let lineIndex = 0
  for (const word of words) {
    const next = line ? `${line} ${word}` : word
    if (ctx.measureText(next).width > maxWidth && line) {
      ctx.fillText(line, x, y + lineIndex * lineHeight)
      line = word
      lineIndex += 1
      if (lineIndex >= maxLines) return
    } else line = next
  }
  if (line && lineIndex < maxLines) ctx.fillText(line, x, y + lineIndex * lineHeight)
}

function hash(value) {
  let result = 2166136261
  for (const char of String(value)) result = Math.imul(result ^ char.charCodeAt(0), 16777619)
  return result >>> 0
}

function drawPhoto(ctx, image, x, y, size, rotation, border, shape = 'circle') {
  if (!image) return
  ctx.save()
  ctx.translate(x + size / 2, y + size / 2)
  ctx.rotate(rotation)
  ctx.fillStyle = border
  roundedRect(ctx, -size / 2 - 10, -size / 2 - 10, size + 20, size + 20, shape === 'circle' ? size : 28)
  ctx.fill()
  ctx.beginPath()
  if (shape === 'circle') ctx.arc(0, 0, size / 2, 0, Math.PI * 2)
  else ctx.roundRect(-size / 2, -size / 2, size, size, 22)
  ctx.clip()
  const scale = Math.max(size / image.width, size / image.height)
  const w = image.width * scale
  const h = image.height * scale
  ctx.drawImage(image, -w / 2, -h / 2, w, h)
  ctx.restore()
}

function drawSticker(ctx, text, x, y, rotation, fill, ink, size = 25) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(rotation)
  ctx.font = `900 ${size}px Arial Black, Arial, sans-serif`
  const width = ctx.measureText(text).width + 42
  ctx.fillStyle = fill
  roundedRect(ctx, -width / 2, -size, width, size + 30, 13)
  ctx.fill()
  ctx.fillStyle = ink
  ctx.textAlign = 'center'
  ctx.fillText(text, 0, 12)
  ctx.restore()
  ctx.textAlign = 'left'
}

function drawBackground(ctx, theme, seed) {
  const palette = theme || {}
  const bg = palette.background || '#f5a6b8'
  const ink = palette.ink || '#27152d'
  const pop = palette.pop || '#ffdf55'
  const paper = palette.paper || '#fff4e8'
  const accent = palette.accent || '#ff4d78'
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, WIDTH, HEIGHT)
  const variant = Number(palette.layout ?? seed % 5)
  if (variant === 0) {
    ctx.fillStyle = accent
    ctx.beginPath(); ctx.arc(940, 250, 360, 0, Math.PI * 2); ctx.fill()
    ctx.fillStyle = pop
    ctx.beginPath(); ctx.arc(80, 1450, 300, 0, Math.PI * 2); ctx.fill()
  } else if (variant === 1) {
    ctx.fillStyle = paper
    ctx.save(); ctx.translate(540, 960); ctx.rotate(-.075); ctx.fillRect(-440, -1000, 880, 2000); ctx.restore()
    ctx.fillStyle = accent
    for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.arc(80 + i * 120, 260 + (i % 2) * 90, 22, 0, Math.PI * 2); ctx.fill() }
  } else if (variant === 2) {
    ctx.fillStyle = ink
    ctx.fillRect(0, 0, WIDTH, 620)
    ctx.fillStyle = pop
    ctx.beginPath(); ctx.arc(880, 1050, 430, 0, Math.PI * 2); ctx.fill()
  } else if (variant === 3) {
    ctx.strokeStyle = ink
    ctx.lineWidth = 7
    for (let y = 90; y < HEIGHT; y += 72) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(WIDTH, y - 140); ctx.stroke() }
    ctx.fillStyle = paper
    ctx.globalAlpha = .9
    ctx.fillRect(70, 170, 940, 1500)
    ctx.globalAlpha = 1
  } else {
    ctx.fillStyle = paper
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(600, 0); ctx.lineTo(0, 800); ctx.fill()
    ctx.fillStyle = accent
    ctx.beginPath(); ctx.moveTo(WIDTH, 950); ctx.lineTo(WIDTH, HEIGHT); ctx.lineTo(400, HEIGHT); ctx.fill()
  }
  return { bg, ink, pop, paper, accent, variant }
}

function drawBrand(ctx, ink, light) {
  ctx.fillStyle = light ? '#fffaf4' : ink
  ctx.font = '900 30px Arial Black, Arial, sans-serif'
  ctx.fillText('CONNECTION THEORY', 64, 84)
  ctx.font = '700 18px Arial, sans-serif'
  ctx.fillText('THE FRIENDSHIP / CONNECTION FILE', 66, 119)
}

function drawDuo(ctx, card, portraits, palette, layout) {
  const [creator, recipient] = portraits
  const names = [card.creatorName || 'Creator', card.person?.name || 'Their person']
  const positions = layout % 3 === 0 ? [[120, 400, -0.12], [590, 520, 0.11]] : layout % 3 === 1 ? [[90, 470, 0.10], [610, 370, -0.09]] : [[130, 390, -0.04], [590, 390, 0.08]]
  const size = layout % 3 === 2 ? 370 : 330
  if (creator) drawPhoto(ctx, creator, positions[0][0], positions[0][1], size, positions[0][2], palette.pop, layout % 2 ? 'square' : 'circle')
  if (recipient) drawPhoto(ctx, recipient, positions[1][0], positions[1][1], size, positions[1][2], palette.accent, layout % 2 ? 'circle' : 'square')
  ctx.fillStyle = palette.ink
  ctx.font = '900 34px Arial Black, Arial, sans-serif'
  ctx.fillText(names[0].slice(0, 20), 90, 850)
  ctx.textAlign = 'right'
  ctx.fillText(names[1].slice(0, 20), 990, 850)
  ctx.textAlign = 'left'
  drawSticker(ctx, 'TWO PEOPLE', 540, 920, -.06, palette.pop, palette.ink, 22)
}

function drawScore(ctx, card, palette, y = 1120) {
  const score = card.displayValue || (card.score === null ? '—' : `${card.score}%`)
  ctx.save()
  ctx.translate(540, y)
  ctx.rotate(-.035)
  ctx.fillStyle = palette.ink
  ctx.font = '1000 190px Arial Black, Arial, sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText(score, 0, 0)
  ctx.restore()
  ctx.textAlign = 'left'
  drawSticker(ctx, card.scoreLabel || 'THE RESULT IS IN', 540, y + 105, .045, palette.pop, palette.ink, 24)
}

function drawGroup(ctx, card, palette, selectedParticipantIds = null) {
  let people = card.type === 'group-standout' ? [...(card.people || [])].sort((a,b) => (b.score ?? -1) - (a.score ?? -1)).slice(0,1) : (card.people || []).slice(0, 8)
  if (card.type === 'group-roster' && selectedParticipantIds) {
    const selected = new Set(selectedParticipantIds)
    people = people.filter((person) => selected.has(person.id))
  }
  ctx.fillStyle = palette.ink
  ctx.font = '900 36px Arial Black, Arial, sans-serif'
  ctx.fillText('THE GROUP CHAT', 70, 1010)
  people.forEach((person, index) => {
    const x = 70 + (index % 2) * 480
    const y = 1080 + Math.floor(index / 2) * 115
    ctx.save()
    ctx.translate(x + 210, y)
    ctx.rotate(index % 2 ? .025 : -.025)
    ctx.fillStyle = index % 2 ? palette.pop : palette.paper
    roundedRect(ctx, -205, -42, 410, 82, 18); ctx.fill()
    ctx.fillStyle = palette.ink
    ctx.font = '800 25px Arial, sans-serif'
    ctx.fillText(String(person.name).slice(0, 20), -185, 10)
    ctx.textAlign = 'right'
    ctx.font = '900 28px Arial Black, Arial, sans-serif'
    ctx.fillText(person.score === null ? '—' : `${person.score}%`, 185, 10)
    ctx.restore()
    ctx.textAlign = 'left'
  })
}

export async function renderMomentCard(card, selectedParticipantIds = null) {
  const canvas = document.createElement('canvas')
  canvas.width = WIDTH
  canvas.height = HEIGHT
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Your browser could not prepare this card.')
  const [creatorPortrait, recipientPortrait, kevin] = await Promise.all([
    loadImage(card.creatorImage),
    loadImage(card.person?.image || card.recipientImage),
    loadImage(card.kevin?.image),
  ])
  const seed = hash(card.id)
  const palette = drawBackground(ctx, card.theme, seed)
  drawBrand(ctx, palette.ink, palette.variant === 2)
  const layout = Number(card.theme?.layout ?? seed % 5)
  const hasDuo = Boolean(creatorPortrait || recipientPortrait) && Boolean(card.person?.name)
  const isGroup = card.type.startsWith('group-') || card.type === 'participant-spotlight'

  if (hasDuo) drawDuo(ctx, card, [creatorPortrait, recipientPortrait], palette, layout)
  else {
    ctx.fillStyle = palette.ink
    ctx.font = '1000 74px Arial Black, Arial, sans-serif'
    wrapText(ctx, card.experienceTitle.toUpperCase(), 70, 380, 900, 90, 3)
    drawSticker(ctx, 'CONNECTION CHECK', 540, 610, -.05, palette.pop, palette.ink, 24)
  }

  const headlineY = hasDuo ? 1010 : 820
  ctx.fillStyle = palette.ink
  ctx.font = '900 46px Arial Black, Arial, sans-serif'
  wrapText(ctx, card.title, 70, headlineY, 940, 58, 2)
  drawScore(ctx, card, palette, headlineY + 230)

  if (isGroup) drawGroup(ctx, card, palette, selectedParticipantIds)
  else if (card.categoryScores?.length) {
    const start = 1440
    ctx.fillStyle = palette.ink
    ctx.font = '900 27px Arial Black, Arial, sans-serif'
    ctx.fillText('THE BREAKDOWN', 70, start)
    card.categoryScores.slice(0, 3).forEach((category, index) => {
      const y = start + 65 + index * 70
      ctx.font = '700 23px Arial, sans-serif'
      ctx.fillText(category.label, 75, y)
      ctx.textAlign = 'right'
      ctx.fillText(category.score === null ? '—' : `${category.score}%`, 980, y)
      ctx.textAlign = 'left'
      ctx.fillStyle = palette.paper
      roundedRect(ctx, 75, y + 15, 900, 12, 8); ctx.fill()
      ctx.fillStyle = palette.accent
      roundedRect(ctx, 75, y + 15, 900 * (category.score || 0) / 100, 12, 8); ctx.fill()
      ctx.fillStyle = palette.ink
    })
  }

  const kevinY = 1640
  if (kevin) {
    const scale = Math.min(230 / kevin.width, 230 / kevin.height)
    ctx.drawImage(kevin, 65, kevinY - 170, kevin.width * scale, kevin.height * scale)
  }
  ctx.fillStyle = palette.ink
  ctx.font = '900 24px Arial Black, Arial, sans-serif'
  ctx.fillText('KEVIN SAYS:', 310, kevinY - 100)
  ctx.font = 'italic 30px Georgia, serif'
  wrapText(ctx, `“${card.kevin?.line || 'The evidence speaks for itself.'}”`, 310, kevinY - 45, 690, 42, 3)
  drawSticker(ctx, 'SEND THIS TO THEM', 540, 1840, -.025, palette.pop, palette.ink, 22)
  ctx.fillStyle = palette.ink
  ctx.font = '800 19px Arial, sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText('A PLAYFUL CONNECTION CHECK · CONNECTION THEORY', 540, 1890)
  ctx.textAlign = 'left'
  return canvas
}

export async function downloadMomentCard(card, selectedParticipantIds = null, preparedFile = null) {
  let file = preparedFile
  if (!file) {
    const canvas = await renderMomentCard(card, selectedParticipantIds)
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'))
    if (!blob) throw new Error('The card image could not be created.')
    file = typeof File !== 'undefined' ? new File([blob], `connection-theory-${card.id}.png`, { type: 'image/png' }) : blob
  }
  const url = URL.createObjectURL(file)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = file.name || `connection-theory-${card.id}.png`
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 30000)
  return file
}

export async function shareMomentCard(card, selectedParticipantIds = null, preparedFile = null) {
  let file = preparedFile
  if (!file) {
    const canvas = await renderMomentCard(card, selectedParticipantIds)
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'))
    if (!blob) throw new Error('The card image could not be created.')
    file = typeof File !== 'undefined' ? new File([blob], `connection-theory-${card.id}.png`, { type: 'image/png' }) : blob
  }
  if (navigator.canShare?.({ files: [file] }) && navigator.share) {
    await navigator.share({ files: [file], title: 'Connection Theory', text: 'Some connections are worth investigating.' })
    return 'shared'
  }
  const url = URL.createObjectURL(file)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = file.name || `connection-theory-${card.id}.png`
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 30000)
  return 'downloaded'
}
