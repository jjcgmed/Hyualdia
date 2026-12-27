export function specialPages({ page, d, all, editions, e, read, write, link }) {
  const { secciones, conflictos, corte } = JSON.parse(read('secciones.json'))
  const sectionLinks = []
  for (const [slug, section] of Object.entries(secciones)) {
    const news = all.filter(article => article.tema === section.name)
    const recent = news.map(article =>
      `<section><small>${e(article.key.slice(0, 10))} · ${e(article.zona)}</small><h2>${link(article)}</h2><p>${e(article.bajada)}</p></section>`
    )
    const seed = section.items.map(([label, title, summary, url, source]) =>
      `<section><small>${e(label)}</small><h2>${e(title)}</h2><p>${e(summary)}</p><a href="${e(url)}">${e(source)} ↗</a></section>`
    )
    sectionLinks.push(`<section><h2><a href="${slug}.html">${e(section.name)}</a></h2><p>${e(section.description)}</p></section>`)
    page(slug + '.html', section.name, d, `<h1>${e(section.name)}</h1><p class="lead">${e(section.description)}</p><div class="grid">${recent.concat(seed).join('')}</div>`)
  }

  const cases = new Map(conflictos.map(item => [item[0], item]))
  let lastReviewed = corte
  for (const edition of [...editions].reverse()) {
    if (!Array.isArray(edition.conflictos)) continue
    for (const item of edition.conflictos) {
      if (!Array.isArray(item) || item.length !== 11) continue
      const [id, type, , , , lon, lat, , date, , source] = item
      if (!/^[a-z0-9-]+$/.test(id) || !['Bélico', 'Diplomático', 'Económico'].includes(type)) continue
      if (!Number.isFinite(lon) || Math.abs(lon) > 180 || !Number.isFinite(lat) || lat < -67 || lat > 83) continue
      if (date && (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date > edition.fecha)) continue
      if (typeof source !== 'string' || !source.startsWith('https://')) continue
      cases.set(id, item)
      if (edition.fecha > lastReviewed) lastReviewed = edition.fecha
    }
  }

  const typeNames = { 'Bélico': 'belico', 'Diplomático': 'diplomatico', 'Económico': 'economico' }
  const markers = []
  const cards = []
  const regions = new Set()
  for (const [id, type, region, title, parties, lon, lat, place, date, detail, source] of cases.values()) {
    const typeId = typeNames[type]
    regions.add(region)
    const marker = `<button type="button" class="world-marker ${typeId}" data-world-type="${typeId}" data-world-region="${e(region)}" data-case="${id}" style="left:${(lon + 180) / 3.6}%;top:${(83 - lat) / 1.5}%" aria-label="${e(title)}" title="${e(title)}"><span aria-hidden="true">${type[0]}</span></button>`
    markers.push(marker)
    cards.push(`<section class="world-case" id="caso-${id}" tabindex="-1" data-world-type="${typeId}" data-world-region="${e(region)}"><small class="world-tag ${typeId}">${e(type)} · ${e(region)}</small><h2>${e(title)}</h2><dl><dt>Actores</dt><dd>${e(parties)}</dd><dt>Lugar</dt><dd>${e(place)}</dd><dt>${date ? 'Fecha del hecho' : 'Seguimiento'}</dt><dd>${e(date || 'Contexto general')}</dd></dl><p>${e(detail)}</p><a href="${e(source)}">Consultar fuente ↗</a></section>`)
  }

  write('mapa.js', read('mapa.js'))
  write('mapa-tierra.json', read('mapa-tierra.json'))
  page('mapamundi.html', 'Mapamundi de conflictos', d, `
    <h1>Mapamundi de conflictos</h1>
    <p class="lead">Guerras, tensiones diplomáticas y disputas económicas. Pulsa un punto o abre una ficha para ver quién está implicado y dónde ocurrió.</p>
    <p>Selección editorial · Última revisión: ${e(lastReviewed)}. Las ubicaciones son aproximadas. Cada ficha indica si describe un hecho fechado o el contexto general.</p>
    <div class="world-controls">
      <label>Tipo <select id="world-type"><option value="">Todos</option>${Object.entries(typeNames).map(([label, value]) => `<option value="${value}">${e(label)}</option>`).join('')}</select></label>
      <label>Región <select id="world-region"><option value="">Todas</option>${[...regions].sort().map(region => `<option>${e(region)}</option>`).join('')}</select></label>
      <span id="world-count" role="status">${cases.size} fichas</span>
    </div>
    <p class="world-legend"><span class="world-tag belico">B · Bélico</span> <span class="world-tag diplomatico">D · Diplomático</span> <span class="world-tag economico">E · Económico</span></p>
    <div class="world-scroll" tabindex="0" role="region" aria-label="Mapa desplazable horizontalmente">
      <div class="world-surface"><canvas id="world-land" width="1080" height="450" aria-hidden="true"></canvas>${markers.join('')}</div>
    </div>
    <p><small>Cartografía: <a href="https://www.naturalearthdata.com/about/terms-of-use/">Natural Earth</a>. <a href="#fichas">Ir a las fichas</a>.</small></p>
    <h2 id="fichas">Fichas de seguimiento</h2>
    <p id="world-empty" hidden>No hay fichas con estos filtros.</p>
    <div class="grid" id="world-cases">${cards.join('')}</div>
    <h2>Fuentes de cobertura global</h2><p><a href="https://www.crisisgroup.org/crisiswatch">CrisisWatch</a> · <a href="https://ucdp.uu.se/">UCDP</a> · <a href="https://www.cfr.org/global-conflict-tracker/dashboard">Global Conflict Tracker</a> · <a href="https://www.wto.org/english/tratop_e/dispu_e/dispu_status_e.htm">Disputas comerciales de la OMC</a></p>
    <script defer src="mapa.js"></script>`)

  sectionLinks.push('<section><h2><a href="mapamundi.html">Mapamundi de conflictos</a></h2><p>Explora qué ocurre, quién está implicado y dónde.</p></section>')
  return `<div class="grid" aria-label="Secciones especiales">${sectionLinks.join('')}</div>`
}
