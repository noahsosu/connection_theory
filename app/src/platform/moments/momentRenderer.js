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

function drawPaper(ctx, accent, variant = 0) {
  const palettes = [
    { bg: '#3a0719', panel: '#fff0df', pop: '#ff286b', ink: '#24101a' },
    { bg: '#102b4c', panel: '#eaf5ff', pop: '#45c4ef', ink: '#10213b' },
    { bg: '#32134c', panel: '#f5eaff', pop: '#c77dff', ink: '#241035' },
    { bg: '#54200d', panel: '#fff0d0', pop: '#ffb52e', ink: '#32170c' },
  ]
  const palette = palettes[variant % palettes.length]
  ctx.fillStyle = palette.bg
  ctx.fillRect(0, 0, WIDTH, HEIGHT)
  ctx.fillStyle = palette.pop
  ctx.globalAlpha = .16
  ctx.beginPath(); ctx.arc(900, 430, 390, 0, Math.PI * 2); ctx.fill()
  ctx.beginPath(); ctx.arc(100, 1390, 330, 0, Math.PI * 2); ctx.fill()
  ctx.globalAlpha = 1
  ctx.fillStyle = palette.panel
  ctx.beginPath(); ctx.moveTo(42, 205); ctx.lineTo(1038, 190); ctx.lineTo(1018, 1738); ctx.lineTo(58, 1750); ctx.closePath(); ctx.fill()
  ctx.fillStyle = palette.pop; ctx.fillRect(42, 205, 16, 1545)
  ctx.fillStyle = palette.ink; ctx.globalAlpha = .05
  for (let y = 240; y < 1710; y += 34) ctx.fillRect(78, y, 920, 2)
  ctx.globalAlpha = 1
  ctx.fillStyle = palette.pop
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(420, 0); ctx.lineTo(270, 170); ctx.lineTo(0, 220); ctx.closePath(); ctx.fill()
  ctx._momentPalette = palette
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
  const imageSize = 112
  const scale = kevin ? Math.min(imageSize / kevin.width, imageSize / kevin.height) : 1
  const imageW = kevin ? kevin.width * scale : imageSize
  const imageH = kevin ? kevin.height * scale : imageSize
  const bx = x + imageW + 18
  const bubbleW = Math.min(790, WIDTH - bx - 54)
  const top = y - 138
  ctx.save()
  if (kevin) ctx.drawImage(kevin, x, y - imageH + 18, imageW, imageH)
  ctx.fillStyle = BRAND.white
  roundedRect(ctx, bx, top, bubbleW, 138, 24); ctx.fill()
  ctx.strokeStyle = accent; ctx.lineWidth = 5; ctx.stroke()
  ctx.fillStyle = accent; ctx.font = '900 21px Arial, sans-serif'
  ctx.fillText('KEVIN SAYS', bx + 24, top + 35)
  ctx.fillStyle = BRAND.ink; ctx.font = 'italic 27px Georgia, serif'
  wrapText(ctx, '“' + (line || 'The evidence speaks for itself.') + '”', bx + 24, top + 78, bubbleW - 48, 34, 2)
  ctx.restore()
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

function drawIndividual(ctx, card, portraits, accent, variant = 0) {
  const creator = portraits[0], recipient = portraits[1]
  const creatorName = card.creatorName || 'The creator'
  const recipientName = card.person?.name || 'Their person'
  const names = creatorName + '  +  ' + recipientName
  const score = card.score === null || card.score === undefined ? '—' : String(card.score) + '%'
  const palette = ctx._momentPalette || { bg: BRAND.burgundy, panel: BRAND.cream, pop: accent, ink: BRAND.ink }
  const hasBothPhotos = Boolean(creator && recipient)
  const headlines = ['THE CONNECTION FILE', 'TWO PEOPLE. ONE STORY.', 'THE EVIDENCE IS IN.', 'A CONNECTION WORTH SHARING.']
  ctx.fillStyle = palette.ink; ctx.font = '900 70px Impact, Arial, sans-serif'
  ctx.fillText(headlines[variant % 4], 76, 300)
  ctx.fillStyle = palette.pop; ctx.font = '800 23px Arial, sans-serif'
  ctx.fillText('CONNECTION THEORY  /  MOMENTS', 82, 346)

  if (hasBothPhotos) {
    if (variant % 4 === 0) {
      drawPhoto(ctx, creator, 105, 405, 390, 390, -.055)
      drawPhoto(ctx, recipient, 570, 405, 390, 390, .055)
      drawTape(ctx, 170, 410, -.1); drawTape(ctx, 875, 410, .1)
      ctx.fillStyle = palette.ink; ctx.font = '900 32px Arial, sans-serif'; ctx.textAlign = 'center'
      ctx.fillText(creatorName, 300, 850); ctx.fillText(recipientName, 765, 850); ctx.textAlign = 'left'
    } else if (variant % 4 === 1) {
      drawPhoto(ctx, creator, 100, 405, 520, 520, -.035)
      drawPhoto(ctx, recipient, 475, 560, 500, 500, .045)
      ctx.fillStyle = palette.pop; ctx.font = '900 34px Arial, sans-serif'
      ctx.fillText(creatorName.toUpperCase(), 115, 1000)
      ctx.fillText(recipientName.toUpperCase(), 625, 1120)
    } else if (variant % 4 === 2) {
      drawPhoto(ctx, creator, 100, 425, 820, 440, -.018)
      drawPhoto(ctx, recipient, 260, 875, 660, 390, .025)
      ctx.fillStyle = palette.ink; ctx.font = '900 29px Arial, sans-serif'; ctx.textAlign = 'center'
      ctx.fillText(names, 540, 1325); ctx.textAlign = 'left'
    } else {
      drawPhoto(ctx, creator, 100, 435, 370, 470, -.065)
      drawPhoto(ctx, recipient, 610, 435, 370, 470, .065)
      ctx.fillStyle = palette.pop; ctx.font = '900 42px Impact, Arial, sans-serif'; ctx.textAlign = 'center'
      ctx.fillText('THE DUO', 540, 1010); ctx.textAlign = 'left'
      ctx.fillStyle = palette.ink; ctx.font = '800 30px Arial, sans-serif'; ctx.textAlign = 'center'
      ctx.fillText(names, 540, 1060); ctx.textAlign = 'left'
    }
  } else {
    const evidence = (card.categoryScores || []).filter((item) => item.score !== null).slice(0, 4)
    ctx.fillStyle = palette.pop; ctx.globalAlpha = .18
    ctx.beginPath(); ctx.arc(540, 735, 245, 0, Math.PI * 2); ctx.fill()
    ctx.globalAlpha = 1
    ctx.fillStyle = palette.ink; ctx.font = '900 48px Impact, Arial, sans-serif'; ctx.textAlign = 'center'
    ctx.fillText(variant % 2 ? 'THE PEOPLE BEHIND THE FILE' : 'A STORY IN THE ANSWERS', 540, 555)
    ctx.font = '800 32px Arial, sans-serif'; ctx.fillText(names, 540, 640)
    const symbols = ['♥', '✦', '＋', '◎']
    evidence.forEach((item, index) => {
      const x = 155 + (index % 2) * 410, y = 780 + Math.floor(index / 2) * 170
      ctx.fillStyle = palette.pop; ctx.font = '900 58px Arial, sans-serif'; ctx.fillText(symbols[index], x, y)
      ctx.fillStyle = palette.ink; ctx.font = '800 25px Arial, sans-serif'; ctx.textAlign = 'left'
      ctx.fillText(String(item.label).slice(0, 26), x + 62, y - 10)
      ctx.font = '900 34px Arial, sans-serif'; ctx.fillText(String(Math.round(item.score)) + '%', x + 62, y + 32)
    })
    if (!evidence.length) {
      ctx.fillStyle = palette.ink; ctx.font = '700 29px Georgia, serif'; ctx.textAlign = 'center'
      wrapText(ctx, card.subtitle || 'Two perspectives, one shared investigation.', 540, 790, 760, 42, 3)
    }
    ctx.textAlign = 'left'
  }

  const scoreY = hasBothPhotos ? (variant % 4 === 2 ? 1510 : 1390) : 1250
  ctx.fillStyle = palette.pop; roundedRect(ctx, 115, scoreY - 185, 850, 265, 34); ctx.fill()
  ctx.fillStyle = palette.ink; ctx.textAlign = 'center'
  ctx.font = '900 30px Arial, sans-serif'; ctx.fillText('COMPATIBILITY SCORE', 540, scoreY - 120)
  ctx.font = '900 178px Impact, Arial, sans-serif'; ctx.fillText(score, 540, scoreY + 40)
  ctx.font = '800 25px Arial, sans-serif'; ctx.fillText(card.scoreLabel || 'A connection worth investigating', 540, scoreY + 105)
  ctx.textAlign = 'left'; ctx.fillStyle = palette.ink; ctx.font = 'italic 26px Georgia, serif'; ctx.textAlign = 'center'
  wrapText(ctx, card.subtitle || 'Two perspectives. One investigation.', 540, scoreY + 155, 820, 36, 2)
  ctx.textAlign = 'left'
}
function drawGroup(ctx, card, accent, variant, selectedParticipantIds, groupPortraits = []) {
  let people = (card.people || []).slice(0, 10)
  if (selectedParticipantIds) {
    const selected = new Set(selectedParticipantIds)
    people = people.filter((person) => selected.has(person.id))
  }
  const title = card.experienceTitle || 'The group investigation'
  const portraitById = new Map((card.people || []).map((person, index) => [person.id, groupPortraits[index]]))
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
      const portrait = portraitById.get(p.id)
      if (portrait) drawPhoto(ctx, portrait, x - 48, y - 118, 96, 96, 0)
      ctx.fillStyle = BRAND.ink; ctx.font = '800 25px Arial, sans-serif'; ctx.textAlign = 'center'; ctx.fillText(String(p.name).slice(0, 18), x, y - 3)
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
      const portrait = portraitById.get(p.id)
      if (portrait) drawPhoto(ctx, portrait, x + 12, y + 12, 70, 70, 0)
      ctx.fillStyle = BRAND.burgundy; ctx.font = '800 25px Arial, sans-serif'; wrapText(ctx, String(p.name), x + (portrait ? 96 : 28), y + 55, w - (portrait ? 112 : 45), 30, 2)
      ctx.font = '900 31px Arial, sans-serif'; ctx.fillText(p.score == null ? '—' : `${p.score}%`, x + 28, y + 120)
    })
    drawScore(ctx, card.score, 'GROUP MATCH', 540, 1600, accent, 125)
  }
}

export async function renderMomentCard(card, selectedParticipantIds = null, variantSeed = 0) {
  const canvas = document.createElement('canvas')
  canvas.width = WIDTH; canvas.height = HEIGHT
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Your browser could not prepare this card.')
  const [creatorPortrait, recipientPortrait, kevin] = await Promise.all([
    loadImage(card.creatorImage), loadImage(card.person?.image || card.recipientImage), loadImage(card.kevin?.image),
  ])
  const groupPortraits = await Promise.all((card.people || []).map((person) => loadImage(person.image)))
  const variant = hash(`${card.id}|${variantSeed}`) % 4
  const accent = THEME_ACCENTS[card.theme?.id] || BRAND.rose
  const isGroup = card.type.startsWith('group-') || card.type === 'participant-spotlight'
  const dark = variant === 3
  drawPaper(ctx, accent, variant)
  drawBrand(ctx, true)
  if (isGroup) drawGroup(ctx, card, accent, variant, selectedParticipantIds, groupPortraits)
  else drawIndividual(ctx, card, [creatorPortrait, recipientPortrait], accent, variant)
  const quoteY = 1770
  drawKevin(ctx, kevin, card.kevin?.line, 72, quoteY, accent)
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
