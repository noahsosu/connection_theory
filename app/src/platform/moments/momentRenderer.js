const WIDTH = 1080
const HEIGHT = 1920

const BRAND = {
  cream: '#faf5ef',
  creamDeep: '#f1e6dc',
  ink: '#30232d',
  burgundy: '#633044',
  burgundyDeep: '#43202f',
  rose: '#c97889',
  gold: '#b18a52',
  goldSoft: '#e8d8bd',
  white: '#fffdf9',
  muted: '#806f78',
}

const THEME_ACCENTS = {
  rose: '#c97889',
  sage: '#879a82',
  midnight: '#6c5368',
  ocean: '#668a98',
  amber: '#b18a52',
}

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

function roundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, r)
}

function hash(value) {
  let result = 2166136261
  for (const char of String(value)) result = Math.imul(result ^ char.charCodeAt(0), 16777619)
  return result >>> 0
}

function fitText(ctx, text, maxWidth, startSize, minSize = 28, weight = 900, family = 'Arial, sans-serif') {
  let size = startSize
  do {
    ctx.font = `${weight} ${size}px ${family}`
    if (ctx.measureText(String(text)).width <= maxWidth) return size
    size -= 2
  } while (size >= minSize)
  return minSize
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight, maxLines = 3) {
  const words = String(text || '').split(/\\s+/)
  let line = ''
  let count = 0
  for (const word of words) {
    const next = line ? `${line} ${word}` : word
    if (ctx.measureText(next).width > maxWidth && line) {
      if (count >= maxLines) break
      ctx.fillText(line, x, y + count * lineHeight)
      count += 1
      line = word
    } else line = next
  }
  if (line && count < maxLines) ctx.fillText(line, x, y + count * lineHeight)
}

function drawPaper(ctx, accent, variant) {
  ctx.fillStyle = BRAND.cream
  ctx.fillRect(0, 0, WIDTH, HEIGHT)
  ctx.strokeStyle = '#e4d9ce'
  ctx.lineWidth = 2
  for (let y = 100; y < HEIGHT; y += 72) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(WIDTH, y); ctx.stroke()
  }
  if (variant % 4 === 0) {
    ctx.fillStyle = BRAND.burgundy
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(410, 0); ctx.lineTo(0, 470); ctx.fill()
    ctx.fillStyle = accent
    ctx.beginPath(); ctx.arc(1000, 300, 230, 0, Math.PI * 2); ctx.fill()
  } else if (variant % 4 === 1) {
    ctx.fillStyle = BRAND.burgundy
    ctx.fillRect(0, 0, WIDTH, 370)
    ctx.fillStyle = accent
    ctx.fillRect(0, 370, WIDTH, 18)
    ctx.fillStyle = BRAND.goldSoft
    ctx.beginPath(); ctx.moveTo(0, 1520); ctx.lineTo(260, 1920); ctx.lineTo(0, 1920); ctx.fill()
  } else if (variant % 4 === 2) {
    ctx.fillStyle = BRAND.creamDeep
    ctx.fillRect(48, 190, 984, 1540)
    ctx.strokeStyle = BRAND.gold
    ctx.lineWidth = 4
    ctx.strokeRect(48, 190, 984, 1540)
    ctx.fillStyle = accent
    ctx.beginPath(); ctx.arc(980, 1800, 180, 0, Math.PI * 2); ctx.fill()
  } else {
    ctx.fillStyle = BRAND.burgundyDeep
    ctx.fillRect(0, 0, WIDTH, HEIGHT)
    ctx.fillStyle = BRAND.cream
    ctx.fillRect(54, 180, 972, 1570)
    ctx.fillStyle = accent
    ctx.fillRect(54, 180, 972, 18)
  }
}

function drawBrand(ctx, light = false) {
  ctx.fillStyle = light ? BRAND.cream : BRAND.burgundy
  ctx.beginPath(); ctx.arc(77, 83, 25, 0, Math.PI * 2); ctx.strokeStyle = BRAND.gold; ctx.lineWidth = 6; ctx.stroke()
  ctx.beginPath(); ctx.moveTo(95, 101); ctx.lineTo(112, 118); ctx.stroke()
  ctx.beginPath(); ctx.moveTo(77, 91); ctx.bezierCurveTo(48, 73, 62, 54, 77, 69); ctx.bezierCurveTo(92, 54, 106, 73, 77, 91); ctx.fillStyle = BRAND.gold; ctx.fill()
  ctx.font = '700 27px Arial, sans-serif'
  ctx.fillText('Connection Theory', 130, 80)
  ctx.font = '500 17px Arial, sans-serif'
  ctx.letterSpacing = '4px'
  ctx.fillText('MOMENTS', 132, 109)
  ctx.letterSpacing = '0px'
}

function drawPhoto(ctx, image, x, y, w, h, rotation = 0, frame = BRAND.white) {
  if (!image) return false
  ctx.save()
  ctx.translate(x + w / 2, y + h / 2)
  ctx.rotate(rotation)
  ctx.fillStyle = frame
  ctx.fillRect(-w / 2 - 13, -h / 2 - 13, w + 26, h + 26)
  ctx.beginPath(); ctx.rect(-w / 2, -h / 2, w, h); ctx.clip()
  const scale = Math.max(w / image.width, h / image.height)
  ctx.drawImage(image, -image.width * scale / 2, -image.height * scale / 2, image.width * scale, image.height * scale)
  ctx.restore()
  return true
}

function drawTape(ctx, x, y, rotation = -.08) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rotation)
  ctx.fillStyle = 'rgba(177,138,82,.32)'; ctx.fillRect(-55, -13, 110, 26)
  ctx.restore()
}

function drawStamp(ctx, text, x, y, accent) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(-.08)
  ctx.strokeStyle = accent; ctx.lineWidth = 6; ctx.strokeRect(-170, -42, 340, 84)
  ctx.fillStyle = accent; ctx.font = '900 35px Arial, sans-serif'; ctx.textAlign = 'center'; ctx.fillText(text.toUpperCase(), 0, 12)
  ctx.restore(); ctx.textAlign = 'left'
}

function drawScore(ctx, score, label, x, y, accent, size = 170) {
  const value = score === null || score === undefined ? '—' : `${score}%`
  ctx.save(); ctx.translate(x, y); ctx.rotate(-.025)
  ctx.fillStyle = BRAND.burgundy
  ctx.font = `900 ${size}px Impact, 'Arial Narrow', Arial, sans-serif`
  ctx.textAlign = 'center'; ctx.fillText(value, 0, 0)
  ctx.fillStyle = accent
  ctx.fillRect(-250, 24, 500, 13)
  ctx.font = '800 29px Arial, sans-serif'
  ctx.fillStyle = BRAND.ink; ctx.fillText(String(label || 'COMPATIBILITY').toUpperCase(), 0, 78)
  ctx.restore(); ctx.textAlign = 'left'
}

function drawKevin(ctx, kevin, line, x, y, accent) {
  if (kevin) {
    const scale = Math.min(210 / kevin.width, 210 / kevin.height)
    ctx.drawImage(kevin, x, y - kevin.height * scale + 25, kevin.width * scale, kevin.height * scale)
  }
  const bx = x + 205
  ctx.fillStyle = BRAND.white
  roundedRect(ctx, bx, y - 135, 730, 160, 28); ctx.fill()
  ctx.strokeStyle = BRAND.gold; ctx.lineWidth = 3; ctx.stroke()
  ctx.fillStyle = BRAND.burgundy; ctx.font = '800 24px Arial, sans-serif'
  ctx.fillText('KEVIN’S CASE NOTE', bx + 28, y - 94)
  ctx.fillStyle = BRAND.ink; ctx.font = 'italic 28px Georgia, serif'
  wrapText(ctx, `“${line || 'The evidence speaks for itself.'}”`, bx + 28, y - 48, 665, 38, 2)
  ctx.fillStyle = accent
  ctx.beginPath(); ctx.arc(bx + 700, y - 118, 10, 0, Math.PI * 2); ctx.fill()
}

function drawFooter(ctx, light = false) {
  ctx.strokeStyle = light ? '#d8c9bb' : '#8b6b79'; ctx.lineWidth = 2
  ctx.beginPath(); ctx.moveTo(70, 1810); ctx.lineTo(1010, 1810); ctx.stroke()
  ctx.fillStyle = light ? BRAND.cream : BRAND.burgundy
  ctx.font = '600 22px Arial, sans-serif'; ctx.textAlign = 'center'
  ctx.fillText('Some connections are worth investigating.', 540, 1855)
  ctx.font = '700 16px Arial, sans-serif'; ctx.fillText('CONNECTION THEORY', 540, 1890)
  ctx.textAlign = 'left'
}

function drawIndividual(ctx, card, portraits, accent, variant) {
  const creator = portraits[0], recipient = portraits[1]
  const creatorName = card.creatorName || 'Creator'
  const recipientName = card.person?.name || 'Their person'
  const hasPhotos = Boolean(creator || recipient)
  if (variant % 4 === 0) {
    ctx.fillStyle = BRAND.burgundy; ctx.font = '900 74px Impact, Arial, sans-serif'
    ctx.fillText('THE CONNECTION FILE', 65, 290)
    const left = drawPhoto(ctx, creator, 95, 380, 390, 470, -.06)
    const right = drawPhoto(ctx, recipient, 570, 380, 390, 470, .055)
    if (!hasPhotos) {
      ctx.fillStyle = BRAND.creamDeep; ctx.fillRect(85, 380, 910, 470)
      ctx.fillStyle = BRAND.burgundy; ctx.font = '900 42px Arial, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('TWO PEOPLE · ONE INVESTIGATION', 540, 625); ctx.textAlign = 'left'
    }
    drawTape(ctx, 125, 380); drawTape(ctx, 925, 840)
    ctx.fillStyle = BRAND.burgundy; ctx.font = '800 34px Arial, sans-serif'; ctx.textAlign = 'center'
    ctx.fillText(`${creatorName}  +  ${recipientName}`, 540, 925); ctx.textAlign = 'left'
    drawScore(ctx, card.score, card.scoreLabel, 540, 1190, accent, 190)
  } else if (variant % 4 === 1) {
    ctx.fillStyle = BRAND.burgundy; ctx.font = '900 62px Impact, Arial, sans-serif'; ctx.fillText('TWO SIDES. ONE STORY.', 70, 300)
    ctx.fillStyle = BRAND.creamDeep; ctx.fillRect(70, 365, 940, 600)
    drawPhoto(ctx, creator, 95, 405, 390, 480, -.035)
    drawPhoto(ctx, recipient, 595, 405, 390, 480, .035)
    if (!hasPhotos) { ctx.fillStyle = BRAND.muted; ctx.font = '700 34px Arial, sans-serif'; ctx.fillText('THE PORTRAITS WILL APPEAR HERE WHEN PROVIDED', 115, 690) }
    ctx.fillStyle = BRAND.burgundy; ctx.font = '900 30px Arial, sans-serif'; ctx.textAlign = 'center'
    ctx.fillText(creatorName, 290, 930); ctx.fillText(recipientName, 790, 930); ctx.textAlign = 'left'
    drawScore(ctx, card.score, card.scoreLabel, 540, 1240, accent, 180)
  } else if (variant % 4 === 2) {
    ctx.fillStyle = BRAND.burgundy; ctx.font = '900 84px Impact, Arial, sans-serif'; ctx.fillText('CASE', 75, 340); ctx.fillText('NO. 0' + (hash(card.id) % 9 + 1), 75, 425)
    ctx.strokeStyle = BRAND.gold; ctx.lineWidth = 5; ctx.strokeRect(70, 490, 940, 520)
    drawPhoto(ctx, creator, 105, 545, 330, 390, -.055)
    drawPhoto(ctx, recipient, 645, 545, 330, 390, .055)
    if (!hasPhotos) { ctx.fillStyle = BRAND.creamDeep; ctx.fillRect(105, 545, 870, 390); ctx.fillStyle = BRAND.burgundy; ctx.font = '700 30px Arial, sans-serif'; ctx.fillText('PHOTO-FREE CASE FILE', 350, 750) }
    ctx.fillStyle = BRAND.ink; ctx.font = '800 29px Arial, sans-serif'; ctx.textAlign = 'center'; ctx.fillText(`${creatorName} × ${recipientName}`, 540, 970); ctx.textAlign = 'left'
    drawScore(ctx, card.score, card.scoreLabel, 540, 1270, accent, 185)
  } else {
    ctx.fillStyle = BRAND.burgundy; ctx.font = '900 72px Impact, Arial, sans-serif'; ctx.fillText('A CONNECTION WORTH', 70, 310); ctx.fillText('INVESTIGATING.', 70, 390)
    drawPhoto(ctx, creator, 125, 470, 340, 420, -.09)
    drawPhoto(ctx, recipient, 605, 470, 340, 420, .09)
    if (!hasPhotos) { ctx.fillStyle = BRAND.creamDeep; ctx.fillRect(110, 465, 860, 455); ctx.fillStyle = BRAND.burgundy; ctx.font = '800 34px Arial, sans-serif'; ctx.fillText('THE PEOPLE BEHIND THE CASE', 260, 710) }
    ctx.fillStyle = BRAND.burgundy; ctx.font = '800 30px Arial, sans-serif'; ctx.textAlign = 'center'; ctx.fillText(`${creatorName} + ${recipientName}`, 540, 980); ctx.textAlign = 'left'
    drawScore(ctx, card.score, card.scoreLabel, 540, 1270, accent, 190)
  }
}

function drawGroup(ctx, card, accent, variant, selectedParticipantIds, groupPortraits = []) {
  let people = (card.people || []).slice(0, 10)
  if (selectedParticipantIds) {
    const selected = new Set(selectedParticipantIds)
    people = people.filter((person) => selected.has(person.id))
  }
  const title = card.experienceTitle || 'The group investigation'\n  const portraitById = new Map((card.people || []).map((person, index) => [person.id, groupPortraits[index]]))
  if (variant % 3 === 0) {
    ctx.fillStyle = BRAND.burgundy; ctx.font = '900 78px Impact, Arial, sans-serif'; ctx.fillText(title.toUpperCase().slice(0, 24), 65, 300)
    ctx.fillStyle = BRAND.gold; ctx.font = '800 28px Arial, sans-serif'; ctx.fillText('THE GROUP CASE FILE', 70, 355)
    drawScore(ctx, card.score, 'AVERAGE GROUP MATCH', 540, 590, accent, 150)
    people.slice(0, 8).forEach((p, i) => {
      const col = i % 2, row = Math.floor(i / 2), x = 75 + col * 480, y = 760 + row * 120
      ctx.fillStyle = i % 2 ? BRAND.creamDeep : BRAND.white
      roundedRect(ctx, x, y, 450, 94, 18); ctx.fill()
      ctx.strokeStyle = BRAND.gold; ctx.lineWidth = 2; ctx.stroke()
      ctx.fillStyle = BRAND.burgundy; ctx.font = '800 27px Arial, sans-serif'; ctx.fillText(String(p.name).slice(0, 20), x + 24, y + 40)
      ctx.textAlign = 'right'; ctx.font = '900 31px Arial, sans-serif'; ctx.fillText(p.score == null ? '—' : `${p.score}%`, x + 425, y + 42); ctx.textAlign = 'left'
    })
  } else if (variant % 3 === 1) {
    ctx.fillStyle = BRAND.burgundy; ctx.font = '900 76px Impact, Arial, sans-serif'; ctx.fillText('THE INNER CIRCLE', 70, 310)
    drawStamp(ctx, 'GROUP REPORT', 540, 405, accent)
    drawScore(ctx, card.score, 'SQUAD COMPATIBILITY', 540, 650, accent, 155)
    people.slice(0, 6).forEach((p, i) => {
      const angle = (Math.PI * 2 * i / Math.max(people.length, 1)) - Math.PI / 2
      const x = 540 + Math.cos(angle) * 260, y = 1110 + Math.sin(angle) * 250
      ctx.fillStyle = BRAND.white; roundedRect(ctx, x - 180, y - 45, 360, 90, 18); ctx.fill()
      ctx.strokeStyle = BRAND.gold; ctx.stroke()
      const portrait = portraitById.get(p.id)\n      if (portrait) drawPhoto(ctx, portrait, x - 48, y - 118, 96, 96, 0)\n      ctx.fillStyle = BRAND.ink; ctx.font = '800 25px Arial, sans-serif'; ctx.textAlign = 'center'; ctx.fillText(String(p.name).slice(0, 18), x, y - 3)
      ctx.font = '700 22px Arial, sans-serif'; ctx.fillText(p.score == null ? 'Pending' : `${p.score}%`, x, y + 27)
    }); ctx.textAlign = 'left'
  } else {
    ctx.fillStyle = BRAND.burgundy; ctx.font = '900 74px Impact, Arial, sans-serif'; ctx.fillText('THE SQUAD REPORT', 70, 310)
    ctx.fillStyle = BRAND.creamDeep; ctx.fillRect(70, 380, 940, 1040)
    people.slice(0, 10).forEach((p, i) => {
      const cols = people.length > 6 ? 3 : 2, col = i % cols, row = Math.floor(i / cols)
      const w = cols === 3 ? 285 : 420, x = 90 + col * (cols === 3 ? 310 : 460), y = 420 + row * 190
      ctx.fillStyle = BRAND.white; roundedRect(ctx, x, y, w, 155, 14); ctx.fill()
      ctx.strokeStyle = BRAND.gold; ctx.lineWidth = 2; ctx.stroke()
      ctx.fillStyle = accent; ctx.fillRect(x, y, 13, 155)
      const portrait = portraitById.get(p.id)\n      if (portrait) drawPhoto(ctx, portrait, x + 12, y + 12, 70, 70, 0)\n      ctx.fillStyle = BRAND.burgundy; ctx.font = '800 25px Arial, sans-serif'; wrapText(ctx, String(p.name), x + (portrait ? 96 : 28), y + 55, w - (portrait ? 112 : 45), 30, 2)
      ctx.font = '900 31px Arial, sans-serif'; ctx.fillText(p.score == null ? '—' : `${p.score}%`, x + 28, y + 120)
    })
    drawScore(ctx, card.score, 'GROUP MATCH', 540, 1600, accent, 125)
  }
}

export async function renderMomentCard(card, selectedParticipantIds = null) {
  const canvas = document.createElement('canvas')
  canvas.width = WIDTH; canvas.height = HEIGHT
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Your browser could not prepare this card.')
  const [creatorPortrait, recipientPortrait, kevin] = await Promise.all([
    loadImage(card.creatorImage), loadImage(card.person?.image || card.recipientImage), loadImage(card.kevin?.image),
  ])
  const variant = hash(card.id) % 4
  const accent = THEME_ACCENTS[card.theme?.id] || BRAND.rose
  const isGroup = card.type.startsWith('group-') || card.type === 'participant-spotlight'
  const dark = variant === 3
  drawPaper(ctx, accent, variant)
  drawBrand(ctx, variant === 0 || variant === 1 || dark)
  if (isGroup) drawGroup(ctx, card, accent, variant, selectedParticipantIds, groupPortraits)
  else drawIndividual(ctx, card, [creatorPortrait, recipientPortrait], accent, variant)
  const quoteY = isGroup ? 1690 : 1655
  drawKevin(ctx, kevin, card.kevin?.line, 62, quoteY, accent)
  drawFooter(ctx, dark)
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
  const anchor = document.createElement('a'); anchor.href = url; anchor.download = file.name || `connection-theory-${card.id}.png`
  document.body.appendChild(anchor); anchor.click(); anchor.remove()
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
  const anchor = document.createElement('a'); anchor.href = url; anchor.download = file.name || `connection-theory-${card.id}.png`
  document.body.appendChild(anchor); anchor.click(); anchor.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 30000)
  return 'downloaded'
}
