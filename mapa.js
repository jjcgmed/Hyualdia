const typeFilter = document.getElementById('world-type')
const regionFilter = document.getElementById('world-region')
const markers = [...document.querySelectorAll('.world-marker')]
const cards = [...document.querySelectorAll('.world-case')]

function filterWorld() {
  let visible = 0
  for (const item of [...markers, ...cards]) {
    const { worldType, worldRegion } = item.dataset
    item.hidden = Boolean(
      (typeFilter.value && typeFilter.value !== worldType) ||
      (regionFilter.value && regionFilter.value !== worldRegion)
    )
    if (!item.hidden && item.classList.contains('world-case')) visible++
  }
  document.getElementById('world-count').textContent = visible === 1 ? '1 ficha' : visible + ' fichas'
  document.getElementById('world-empty').hidden = visible > 0
}

typeFilter.addEventListener('change', filterWorld)
regionFilter.addEventListener('change', filterWorld)
for (const marker of markers) {
  marker.addEventListener('click', () => {
    const card = document.getElementById('caso-' + marker.dataset.case)
    card.focus({ preventScroll: true })
    card.scrollIntoView({ block: 'center' })
  })
}
filterWorld()

async function drawWorld() {
  const response = await fetch('mapa-tierra.json')
  if (!response.ok) return
  const polygons = await response.json()
  const canvas = document.getElementById('world-land')
  const context = canvas.getContext('2d')
  if (!context) return
  context.scale(3, 3)
  context.strokeStyle = '#52728a'
  context.lineWidth = 0.35
  for (let x = 30; x < 360; x += 30) {
    context.beginPath()
    context.moveTo(x, 0)
    context.lineTo(x, 150)
    context.stroke()
  }
  for (let y = 23; y <= 143; y += 30) {
    context.beginPath()
    context.moveTo(0, y)
    context.lineTo(360, y)
    context.stroke()
  }
  context.fillStyle = '#c9d4b8'
  context.strokeStyle = '#718374'
  for (const polygon of polygons) {
    context.beginPath()
    for (const ring of polygon) {
      context.moveTo(...ring[0])
      for (const point of ring.slice(1)) context.lineTo(...point)
      context.closePath()
    }
    context.fill('evenodd')
    context.stroke()
  }
}

drawWorld().catch(() => {
  document.getElementById('world-land').hidden = true
})
