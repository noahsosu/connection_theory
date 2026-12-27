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

function drawBrand(ctx, dark = false) {
  ctx.fillStyle = dark ? '#fff8f2' : '#382632'
  ctx.font = '700 34px Arial, sans-serif'
  ctx.fillText('CONNECTION THEORY', 76, 100)
  ctx.strokeStyle = '#b68a52'
  ctx.lineWidth = 6
  ctx.beginPath()
  ctx.arc(995, 84, 22, 0, Math.PI * 2)
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(1011, 100)
  ctx.lineTo(1035, 124)
  ctx.stroke()
  ctx.fillStyle = '#b68a52'
  ctx.font = '22px Arial, sans-serif'
  ctx.fillText('♥', 984, 92)
  ctx.font = '500 20px Arial, sans-serif'
  ctx.fillStyle = dark ? '#f4dfe4' : '#806d70'
  ctx.fillText('SOME CONNECTIONS ARE WORTH INVESTIGATING.', 76, 146)
}

export async function renderMomentCard(card, selectedParticipantIds = null) {
  const canvas = document.createElement('canvas')
  canvas.width = WIDTH
  canvas.height = HEIGHT
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Your browser could not prepare this card.')

  const cover = card.theme?.type === 'cover' ? await loadImage(card.theme.image) : null
  const kevin = await loadImage(card.kevin?.image)
  const backgroundId = cover ? null : (card.theme?.fallbackBackgroundId || card.theme?.backgroundId)
  const isDark = backgroundId === 'midnight-burgundy'
  const base = isDark ? '#2b1d2b' : backgroundId === 'rose-evidence' ? '#ead8d6' : backgroundId === 'golden-verdict' ? '#eee1c4' : '#f5eee8'
  ctx.fillStyle = base
  ctx.fillRect(0, 0, WIDTH, HEIGHT)

  if (cover) {
    const scale = Math.max(WIDTH / cover.width, HEIGHT / cover.height)
    const w = cover.width * scale
    const h = cover.height * scale
    ctx.drawImage(cover, (WIDTH - w) / 2, (HEIGHT - h) / 2, w, h)
    ctx.fillStyle = 'rgba(35, 22, 33, .48)'
    ctx.fillRect(0, 0, WIDTH, HEIGHT)
  } else {
    const gradient = ctx.createLinearGradient(0, 0, WIDTH, HEIGHT)
    gradient.addColorStop(0, isDark ? '#281d2b' : '#fffaf4')
    gradient.addColorStop(.58, base)
    gradient.addColorStop(1, isDark ? '#563044' : '#dfc4c0')
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, WIDTH, HEIGHT)
    ctx.strokeStyle = isDark ? 'rgba(255,255,255,.10)' : 'rgba(106,61,72,.10)'
    ctx.lineWidth = 2
    for (let i = 0; i < 5; i += 1) {
      ctx.beginPath()
      ctx.arc(960, 240 + i * 28, 110 + i * 48, 0, Math.PI * 2)
      ctx.stroke()
    }
  }

  drawBrand(ctx, Boolean(cover) || isDark)
  const foreground = cover || isDark ? '#fffaf4' : '#382632'
  const muted = cover || isDark ? '#f3e5e7' : '#76656a'
  ctx.fillStyle = muted
  ctx.font = '700 22px Arial, sans-serif'
  ctx.fillText('THE CASE FILE', 76, 270)
  ctx.fillStyle = foreground
  ctx.font = '700 66px Arial, sans-serif'
  wrapText(ctx, card.experienceTitle.toUpperCase(), 76, 360, 900, 78, 2)

  ctx.fillStyle = '#c69b63'
  ctx.fillRect(76, 500, 118, 8)
  ctx.fillStyle = foreground
  ctx.font = '700 100px Arial, sans-serif'
  const scoreText = card.displayValue || (card.score === null ? '—' : `${card.score}%`)
  ctx.fillText(scoreText, 76, 730)
  ctx.save()
  ctx.strokeStyle = 'rgba(198,155,99,.72)'
  ctx.lineWidth = 12
  ctx.beginPath()
  ctx.arc(920, 675, 88, -Math.PI / 2, Math.PI * 1.5)
  ctx.stroke()
  if (card.score !== null) {
    ctx.strokeStyle = '#c69b63'
    ctx.beginPath()
    ctx.arc(920, 675, 88, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * card.score / 100)
    ctx.stroke()
  }
  ctx.restore()
  ctx.font = '600 34px Arial, sans-serif'
  ctx.fillStyle = muted
  wrapText(ctx, card.title, 80, 810, 900, 46, 2)
  ctx.font = '400 27px Arial, sans-serif'
  ctx.fillStyle = muted
  wrapText(ctx, card.subtitle, 80, 920, 900, 38, 2)

  const hasPortraits = card.person?.name && ['individual-spotlight', 'duo-spotlight', 'individual-verdict', 'quote-card'].includes(card.type)
  if (hasPortraits) {
    const creatorPortrait = await loadImage(card.creatorImage)
    const recipientPortrait = await loadImage(card.recipientImage)
    const drawPortrait = (image, x, label) => {
      ctx.save()
      ctx.beginPath()
      ctx.arc(x + 54, 1048, 48, 0, Math.PI * 2)
      ctx.clip()
      if (image) ctx.drawImage(image, x, 1000, 96, 96)
      else {
        ctx.fillStyle = 'rgba(255,255,255,.22)'
        ctx.fillRect(x, 1000, 96, 96)
      }
      ctx.restore()
      ctx.fillStyle = foreground
      ctx.font = '500 19px Arial, sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText(String(label).slice(0, 18), x + 48, 1124)
      ctx.textAlign = 'left'
    }
    drawPortrait(creatorPortrait, 300, card.creatorName || 'Creator')
    drawPortrait(recipientPortrait, 660, card.person.name)
  }

  if (card.type === 'group-roster' || card.type === 'group-highlights' || card.type === 'group-standout' || card.type === 'group-surprise' || card.type === 'group-team' || card.type === 'group-distribution') {
    let people = card.people || []
    if (card.type === 'group-roster' && selectedParticipantIds) {
      const selected = new Set(selectedParticipantIds)
      people = people.filter((person) => selected.has(person.id))
    }
    if (card.type === 'group-highlights' || card.type === 'group-standout' || card.type === 'group-surprise') {
      const sorted = [...people].filter((person) => person.score !== null).sort((a, b) => b.score - a.score)
      people = card.type === 'group-standout' ? sorted.slice(0, 1) : card.type === 'group-surprise' ? sorted.slice(-1) : sorted.length > 1 ? [sorted[0], sorted[sorted.length - 1]] : sorted
    }
    ctx.fillStyle = foreground
    ctx.font = '700 28px Arial, sans-serif'
    const heading = card.type === 'group-roster' ? 'PARTICIPANT SCOREBOARD' : card.type === 'group-team' ? 'THE INVESTIGATION TEAM' : card.type === 'group-distribution' ? 'HOW THE SCORES ARE SPREAD' : 'CASE HIGHLIGHTS'
    ctx.fillText(heading, 80, 1080)
    if (card.type === 'group-team') {
      people.slice(0, 6).forEach((person, index) => {
        const col = index % 2
        const row = Math.floor(index / 2)
        const x = 76 + col * 470
        const y = 1140 + row * 100
        ctx.fillStyle = 'rgba(255,255,255,.18)'
        roundedRect(ctx, x, y - 35, 430, 70, 16)
        ctx.fill()
        ctx.fillStyle = foreground
        ctx.font = '600 25px Arial, sans-serif'
        ctx.fillText(String(person.name).slice(0, 25), x + 20, y + 8)
      })
    } else if (card.type === 'group-distribution') {
      people.filter((person) => person.score !== null).slice(0, 5).forEach((person, index) => {
        const y = 1140 + index * 70
        ctx.fillStyle = foreground
        ctx.font = '500 22px Arial, sans-serif'
        ctx.fillText(String(person.name).slice(0, 22), 80, y)
        ctx.fillStyle = 'rgba(255,255,255,.25)'
        roundedRect(ctx, 430, y - 20, 470, 12, 8)
        ctx.fill()
        ctx.fillStyle = '#b78b56'
        roundedRect(ctx, 430, y - 20, 470 * person.score / 100, 12, 8)
        ctx.fill()
        ctx.textAlign = 'right'
        ctx.font = '700 22px Arial, sans-serif'
        ctx.fillText(`${person.score}%`, 1000, y)
        ctx.textAlign = 'left'
      })
    } else {
      people.slice(0, 6).forEach((person, index) => {
        const y = 1140 + index * 52
        ctx.fillStyle = index % 2 ? 'rgba(255,255,255,.10)' : 'rgba(255,255,255,.18)'
        roundedRect(ctx, 76, y - 30, 928, 42, 12)
        ctx.fill()
        ctx.fillStyle = foreground
        ctx.font = '500 24px Arial, sans-serif'
        ctx.fillText(`${index + 1}.  ${String(person.name).slice(0, 30)}`, 96, y)
        ctx.textAlign = 'right'
        ctx.font = '700 25px Arial, sans-serif'
        ctx.fillText(person.score === null ? '—' : `${person.score}%`, 980, y)
        ctx.textAlign = 'left'
      })
    }
  } else if (card.categoryScores?.length) {
    ctx.fillStyle = foreground
    ctx.font = '700 27px Arial, sans-serif'
    const categoryStart = hasPortraits ? 1210 : 1080
    ctx.fillText('THE EVIDENCE, BY CATEGORY', 80, categoryStart)
    card.categoryScores.slice(0, hasPortraits ? 2 : 4).forEach((category, index) => {
      const y = categoryStart + 70 + index * 74
      ctx.fillStyle = foreground
      ctx.font = '500 25px Arial, sans-serif'
      ctx.fillText(category.label, 80, y)
      ctx.textAlign = 'right'
      ctx.font = '700 25px Arial, sans-serif'
      ctx.fillText(category.score === null ? '—' : `${category.score}%`, 1000, y)
      ctx.textAlign = 'left'
      ctx.fillStyle = 'rgba(255,255,255,.28)'
      roundedRect(ctx, 80, y + 16, 920, 10, 8)
      ctx.fill()
      if (category.score !== null) {
        ctx.fillStyle = '#b78b56'
        roundedRect(ctx, 80, y + 16, 920 * category.score / 100, 10, 8)
        ctx.fill()
      }
    })
  }

  const kevinY = 1450
  ctx.fillStyle = 'rgba(255,255,255,.18)'
  roundedRect(ctx, 76, kevinY, 928, 310, 28)
  ctx.fill()
  if (kevin) {
    const maxSize = 270
    const scale = Math.min(maxSize / kevin.width, maxSize / kevin.height)
    const width = kevin.width * scale
    const height = kevin.height * scale
    ctx.drawImage(kevin, 92 + (maxSize - width) / 2, kevinY + 18 + (maxSize - height) / 2, width, height)
  }
  ctx.fillStyle = foreground
  ctx.font = '700 25px Arial, sans-serif'
  ctx.fillText('KEVIN, LEAD INVESTIGATOR', 390, kevinY + 75)
  ctx.font = 'italic 31px Georgia, serif'
  wrapText(ctx, `“${card.kevin?.line || 'The evidence speaks for itself.'}”`, 390, kevinY + 135, 560, 43, 4)

  ctx.fillStyle = muted
  ctx.font = '500 22px Arial, sans-serif'
  ctx.fillText('A playful comparison, not a scientific prediction.', 76, 1840)
  ctx.font = '700 24px Arial, sans-serif'
  ctx.fillStyle = foreground
  ctx.textAlign = 'right'
  ctx.fillText('CONNECTIONTHEORY', 1004, 1840)
  ctx.textAlign = 'left'
  ctx.fillStyle = foreground
  ctx.font = '700 21px Arial, sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText('CREATE YOUR OWN CASE  ·  CONNECTIONTHEORY.VERCEL.APP', WIDTH / 2, 1890)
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
    const sharePromise = navigator.share({ files: [file], title: 'Connection Theory', text: 'Some connections are worth investigating.' })
    await sharePromise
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
