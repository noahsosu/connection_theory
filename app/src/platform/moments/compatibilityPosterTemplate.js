const W = 1080
const H = 1920
const C = { cream: '#f7f0e5', cobalt: '#1554d1', blue: '#2368ef', navy: '#07172f', orange: '#ff7028', yellow: '#ffd83d', white: '#fffdf8', ink: '#07172f' }

function rounded(ctx, x, y, w, h, r) {
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, r)
}

function textFit(ctx, value, maxWidth, start, min, font = 'Arial Black, Impact, sans-serif') {
  let size = start
  while (size > min) {
    ctx.font = `900 ${size}px ${font}`
    if (ctx.measureText(String(value)).width <= maxWidth) break
    size -= 3
  }
  return size
}

function wrap(ctx, value, x, y, width, lineHeight, maxLines = 3) {
  const words = String(value || '').split(/\s+/)
  let line = ''
  let row = 0
  for (const word of words) {
    const next = line ? line + ' ' + word : word
    if (ctx.measureText(next).width > width && line) {
      if (row >= maxLines) break
      ctx.fillText(line, x, y + row * lineHeight)
      row += 1
      line = word
    } else line = next
  }
  if (line && row < maxLines) ctx.fillText(line, x, y + row * lineHeight)
}

function paperBackground(ctx, seed = 0) {
  ctx.fillStyle = C.cream
  ctx.fillRect(0, 0, W, H)
  // Cobalt diagonal paper field.
  ctx.fillStyle = C.cobalt
  ctx.beginPath()
  ctx.moveTo(0, 235); ctx.lineTo(1080, 95); ctx.lineTo(1080, 1690)
  ctx.lineTo(0, 1840); ctx.closePath(); ctx.fill()
  // Navy torn-paper headline slab.
  ctx.fillStyle = C.navy
  ctx.beginPath()
  ctx.moveTo(160, 245); ctx.lineTo(1035, 190); ctx.lineTo(980, 665)
  ctx.lineTo(85, 700); ctx.closePath(); ctx.fill()
  // Orange diagonal corner and yellow accent burst.
  ctx.fillStyle = C.orange
  ctx.beginPath()
  ctx.moveTo(920, 1160); ctx.lineTo(1080, 1085); ctx.lineTo(1080, 1580); ctx.lineTo(985, 1620); ctx.closePath(); ctx.fill()
  ctx.fillStyle = C.yellow
  ctx.save(); ctx.translate(920, 220); ctx.rotate(.35)
  ctx.fillRect(-8, -54, 15, 72); ctx.fillRect(24, -35, 13, 54); ctx.fillRect(-38, -22, 12, 42)
  ctx.restore()
  // Halftone texture.
  ctx.save(); ctx.globalAlpha = .22; ctx.fillStyle = C.navy
  for (let y = 245; y < 1710; y += 24) for (let x = 18; x < 270; x += 24) {
    ctx.beginPath(); ctx.arc(x, y, 3, 0, Math.PI * 2); ctx.fill()
  }
  ctx.restore()
  // Paper grain lines.
  ctx.save(); ctx.globalAlpha = .07; ctx.strokeStyle = C.navy; ctx.lineWidth = 1
  for (let y = 12; y < H; y += 31) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y - 9); ctx.stroke() }
  ctx.restore()
}

function drawBrand(ctx) {
  ctx.fillStyle = C.navy
  ctx.font = '900 58px Arial Black, Arial, sans-serif'
  ctx.fillText('Connection', 195, 76)
  ctx.fillText('Theory', 195, 132)
  ctx.font = 'italic 700 26px Arial, sans-serif'
  ctx.fillText('Some connections are worth investigating.', 66, 178)
  ctx.fillStyle = C.orange
  ctx.fillRect(65, 193, 205, 8)
  ctx.fillRect(318, 193, 110, 5)
  // Simple branded magnifying-glass mark.
  ctx.strokeStyle = C.navy; ctx.lineWidth = 17
  ctx.beginPath(); ctx.arc(112, 91, 43, .3, Math.PI * 1.9); ctx.stroke()
  ctx.beginPath(); ctx.moveTo(145, 125); ctx.lineTo(170, 150); ctx.stroke()
  ctx.fillStyle = C.orange
  ctx.beginPath(); ctx.arc(156, 49, 15, 0, Math.PI * 2); ctx.fill()
}

function drawPhoto(ctx, image, x, y, w, h, rotation = 0, name = '') {
  if (!image) return false
  ctx.save()
  ctx.translate(x + w / 2, y + h / 2)
  ctx.rotate(rotation)
  ctx.fillStyle = C.white
  ctx.fillRect(-w / 2 - 13, -h / 2 - 13, w + 26, h + 26)
  ctx.beginPath(); ctx.rect(-w / 2, -h / 2, w, h); ctx.clip()
  const scale = Math.max(w / image.width, h / image.height)
  ctx.drawImage(image, -image.width * scale / 2, -image.height * scale / 2, image.width * scale, image.height * scale)
  ctx.restore()
  if (name) {
    ctx.save()
    ctx.translate(x + w / 2, y + h + 5)
    ctx.rotate(rotation)
    ctx.fillStyle = C.navy
    ctx.fillRect(-w / 2 + 8, -2, Math.min(w - 16, 210), 54)
    ctx.fillStyle = C.white
    ctx.font = `900 ${textFit(ctx, name, Math.min(w - 34, 190), 30, 18)}px Arial Black, Arial, sans-serif`
    ctx.fillText(name, -w / 2 + 22, 34)
    ctx.restore()
  }
  return true
}

function levelFor(score) {
  if (score == null) return 'Awaiting results'
  if (score >= 90) return 'Excellent'
  if (score >= 80) return 'Very Good'
  if (score >= 70) return 'Good'
  if (score >= 55) return 'Fair'
  return 'Different Wavelengths'
}

function vibeFor(score) {
  if (score == null) return 'Not yet measured'
  if (score >= 90) return 'Super Strong'
  if (score >= 80) return 'Strong'
  if (score >= 70) return 'Good'
  if (score >= 55) return 'Building'
  return 'Needs Discovery'
}

function drawScoreHeadline(ctx, score) {
  ctx.save()
  ctx.translate(540, 460); ctx.rotate(-.035)
  ctx.textAlign = 'center'
  ctx.fillStyle = C.white
  ctx.font = '900 88px Arial Black, Impact, sans-serif'
  ctx.fillText('YOUR', 0, -88)
  ctx.font = `900 ${textFit(ctx, 'COMPATIBILITY', 890, 112, 72)}px Arial Black, Impact, sans-serif`
  ctx.fillText('COMPATIBILITY', 0, 20)
  ctx.fillStyle = C.orange
  ctx.font = `900 ${textFit(ctx, 'SCORE', 790, 178, 110)}px Arial Black, Impact, sans-serif`
  ctx.fillText('SCORE', 0, 190)
  ctx.restore()

  ctx.save(); ctx.translate(630, 735); ctx.rotate(-.055)
  ctx.fillStyle = C.yellow
  ctx.beginPath(); ctx.moveTo(-280, -108); ctx.lineTo(270, -125); ctx.lineTo(300, 110); ctx.lineTo(-255, 128); ctx.closePath(); ctx.fill()
  ctx.fillStyle = C.navy; ctx.textAlign = 'center'
  const value = score == null ? '—' : `${score}%`
  ctx.font = `900 ${textFit(ctx, value, 510, 220, 130)}px Arial Black, Impact, sans-serif`
  ctx.fillText(value, 0, 65)
  ctx.strokeStyle = C.navy; ctx.lineWidth = 12
  ctx.beginPath(); ctx.moveTo(-170, 94); ctx.lineTo(170, 84); ctx.stroke()
  ctx.restore()
}

function drawKevin(ctx, image, line) {
  const x = 20, y = 1455, size = 250
  if (image) {
    const scale = Math.min(size / image.width, size / image.height)
    const w = image.width * scale, h = image.height * scale
    ctx.drawImage(image, x, y + size - h, w, h)
  }
  const bx = 245, by = 1460, bw = 380, bh = 205
  ctx.fillStyle = C.white
  ctx.beginPath(); ctx.moveTo(bx, by + 65); ctx.lineTo(bx - 36, by + 95); ctx.lineTo(bx, by + 112); ctx.closePath(); ctx.fill()
  rounded(ctx, bx, by, bw, bh, 34); ctx.fill()
  ctx.strokeStyle = C.navy; ctx.lineWidth = 7; ctx.stroke()
  ctx.fillStyle = C.orange; ctx.font = '900 23px Arial Black, Arial, sans-serif'
  ctx.fillText('KEVIN SAYS', bx + 25, by + 42)
  ctx.fillStyle = C.navy
  ctx.font = 'italic 900 29px Arial, sans-serif'
  wrap(ctx, line || 'The evidence speaks for itself.', bx + 25, by + 91, bw - 50, 37, 3)
}

function drawDetails(ctx, card) {
  const x = 660, y = 1435, w = 385, h = 300
  ctx.save()
  ctx.fillStyle = C.navy
  ctx.beginPath(); ctx.moveTo(x + 30, y); ctx.lineTo(x + w, y - 24); ctx.lineTo(x + w - 10, y + h); ctx.lineTo(x, y + h - 10); ctx.closePath(); ctx.fill()
  const rows = [
    ['●', 'Connection Type', card.connectionType || 'Best Friends'],
    ['★', 'Compatibility Level', levelFor(card.score)],
    ['ϟ', 'Vibe Match', vibeFor(card.score)],
  ]
  rows.forEach((row, index) => {
    const yy = y + 65 + index * 88
    ctx.fillStyle = C.yellow; ctx.font = '900 39px Arial, sans-serif'; ctx.fillText(row[0], x + 22, yy)
    ctx.fillStyle = C.yellow; ctx.font = '800 21px Arial, sans-serif'; ctx.fillText(row[1], x + 75, yy - 9)
    ctx.fillStyle = C.white; ctx.font = `900 ${textFit(ctx, row[2], 270, 29, 19, 'Arial Black, Arial, sans-serif')}px Arial Black, Arial, sans-serif`
    ctx.fillText(row[2], x + 75, yy + 27)
  })
  ctx.restore()
}

function drawClosing(ctx) {
  ctx.save()
  ctx.fillStyle = C.cream
  ctx.beginPath(); ctx.moveTo(0, 1745); ctx.lineTo(1080, 1708); ctx.lineTo(1080, 1920); ctx.lineTo(0, 1920); ctx.closePath(); ctx.fill()
  ctx.fillStyle = C.navy; ctx.textAlign = 'center'
  ctx.font = 'italic 900 57px Arial Black, Arial, sans-serif'
  ctx.fillText('A Powerful Connection!', 540, 1830)
  ctx.strokeStyle = C.cobalt; ctx.lineWidth = 11
  ctx.beginPath(); ctx.moveTo(255, 1865); ctx.quadraticCurveTo(540, 1890, 825, 1858); ctx.stroke()
  ctx.font = '700 18px Arial, sans-serif'
  ctx.fillText('CONNECTION THEORY  ·  SOME CONNECTIONS ARE WORTH INVESTIGATING', 540, 1905)
  ctx.restore()
}

export function drawCompatibilityPoster(ctx, card, portraits, kevin) {
  paperBackground(ctx)
  drawBrand(ctx)
  drawScoreHeadline(ctx, card.score)
  const names = card.creatorName && card.person?.name
    ? [card.creatorName, card.person.name]
    : (card.people || []).slice(0, 4).map((person) => person.name)
  const hasBoth = Boolean(portraits[0] && portraits[1])
  if (hasBoth) {
    drawPhoto(ctx, portraits[0], 28, 865, 440, 500, -.075, card.creatorName || 'Creator')
    drawPhoto(ctx, portraits[1], 535, 900, 440, 500, .065, card.person?.name || 'Participant')
  } else if (card.people?.length) {
    const people = card.people.slice(0, 4)
    const slots = [[45, 875, 220, 300, -.05], [300, 920, 220, 300, .04], [555, 875, 220, 300, -.04], [810, 920, 220, 300, .05]]
    const availablePhotos = people.map((person) => ({
      person,
      image: portraits[2 + (card.people.findIndex((item) => item.id === person.id))],
    })).filter((item) => item.image)
    if (availablePhotos.length) {
      availablePhotos.slice(0, 4).forEach(({ person, image }, index) => drawPhoto(ctx, image, ...slots[index], person.name))
    } else {
      ctx.save()
      ctx.fillStyle = C.yellow
      ctx.beginPath(); ctx.arc(540, 1080, 205, 0, Math.PI * 2); ctx.fill()
      ctx.fillStyle = C.navy; ctx.textAlign = 'center'
      ctx.font = '900 76px Arial Black, Impact, sans-serif'
      ctx.fillText(people.length + ' PEOPLE', 540, 1065)
      ctx.font = '800 27px Arial, sans-serif'
      wrap(ctx, people.slice(0, 5).map((person) => person.name).join('  ·  '), 540, 1130, 520, 38, 3)
      ctx.restore()
    }
  } else {
    // No-photo scenario: deliberately no empty photo frames.
    ctx.save()
    ctx.fillStyle = C.yellow
    ctx.beginPath(); ctx.arc(540, 1080, 205, 0, Math.PI * 2); ctx.fill()
    ctx.fillStyle = C.navy; ctx.textAlign = 'center'
    ctx.font = '900 76px Arial Black, Impact, sans-serif'
    const initials = names.map((name) => String(name || '?').charAt(0).toUpperCase()).join(' + ')
    ctx.fillText(initials || 'THE DUO', 540, 1105)
    ctx.font = 'italic 800 30px Arial, sans-serif'
    ctx.fillText('THE ANSWERS TELL THE STORY', 540, 1180)
    ctx.restore()
  }
  drawKevin(ctx, kevin, card.kevin?.line)
  drawDetails(ctx, card)
  drawClosing(ctx)
}
