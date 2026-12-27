import { specialPages } from './secciones.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const base='https://jjcgmed.github.io/Hyualdia/', read=p=>fs.readFileSync(p,'utf8')
fs.mkdirSync('public',{recursive:true})
const write=(p,s)=>fs.writeFileSync('public/'+p,s)
for(const f of ['estilo.css','lector.js'])write(f,read(f))
const e=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const list=(a,f)=>a.map(f).join(''), editions=fs.readdirSync('ediciones').filter(f=>f.endsWith('.json')).sort().map((f,i)=>{
 const d=JSON.parse(read('ediciones/'+f)), key=f.slice(0,-5)
 assert(/^\d{4}-\d\d-\d\d-\d{4}$/.test(key)&&key===d.fecha+'-'+d.hora.replace(':','')&&d.articulos.length)
 const date=new Date(d.fecha+'T12:00Z').toLocaleDateString('es-ES',{dateStyle:'full'})
 const stamp=`N.º ${i+1} · ${date} · ${d.hora} (Madrid)`
 for(const a of d.articulos){
 assert(/^[a-z0-9-]+$/.test(a.id)&&a.titulo&&a.tema&&a.zona&&a.bajada&&Object.keys(a.cuerpo).length&&a.fuentes.length)
 for(const [,day,url] of a.fuentes)assert(new URL(url).protocol==='https:'&&day<=d.fecha&&Number.isFinite(Date.parse(day)))
 a.url=key+'-'+a.id+'.html'
 a.min=Math.max(1,Math.ceil(Object.values(a.cuerpo).join(' ').split(/\s+/).length/210))
 a.key=key
 }
 for(const [,options,n,why] of d.quiz)assert(options[n]&&why)
 return {...d,key,stamp}
}).reverse()
const all=editions.flatMap(d=>d.articulos), latest=editions[0]
assert.equal(new Set(all.map(a=>a.url)).size,all.length)
const link=a=>`<a data-url="${a.url}" href="${a.url}">${e(a.titulo)}</a>`
const topics=[...new Set(all.map(a=>a.tema))]
function page(file,title,d,body){
 write(file,`<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${e(title)} · Hyualdía</title><link rel="stylesheet" href="estilo.css"><link rel="alternate" type="application/rss+xml" href="feed.xml"><script defer src="lector.js"></script><body><div id="progress"></div><header><div class="tools"><a href="archivo.html">Buscar y hemeroteca</a><a href="archivo.html#guardados">Guardados</a><button id="theme">◐ Tema</button><button id="random">Al azar ↗</button></div><a class="brand" href="index.html">Hyualdía<span>.</span></a><div class="date">${d.stamp}</div><nav><a href="index.html">Portada</a><a href="marilauri.html">Marilauri</a><a href="chumo.html">Chumo</a><a href="pitipai.html">PitipAI</a><a href="mapamundi.html">Mapamundi</a>${list(topics.filter(t=>!["Marilauri","Chumo","PitipAI"].includes(t)),t=>`<a href="archivo.html?tema=${encodeURIComponent(t)}">${e(t)}</a>`)}<a href="${d.key}.html#juegos">Pasatiempos</a></nav></header><main>${body}</main><footer><a href="metodo.html">Método y transparencia</a> · <a href="correcciones.html">Correcciones</a> · <a href="feed.xml">RSS</a><p>Elaborado mediante inteligencia artificial. Puede contener errores.</p><div id="stats"></div></footer><script type="application/json" id="urls">${JSON.stringify(all.map(a=>a.url))}</script></body></html>`)
}
function art(a){
 if(a.foto && /^https:\/\//.test(a.foto)&&a.credito)return `<figure><img src="${e(a.foto)}" alt="${e(a.credito)}"><figcaption>${e(a.credito)}</figcaption></figure>`
 if(a.id!=='kiev')return ''
 return `<figure><svg viewBox="0 0 900 370" role="img" aria-label="Ilustración de una ciudad a orillas del río"><defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#293d53"/><stop offset=".68" stop-color="#ed9975"/><stop offset="1" stop-color="#ffce97"/></linearGradient><pattern id="w" width="17" height="22" patternUnits="userSpaceOnUse"><rect width="17" height="22" fill="#192735"/><path stroke="#ecb273" stroke-width="4" d="M3 5h4"/></pattern></defs><rect width="900" height="370" fill="url(#sky)"/><circle cx="640" cy="142" r="77" fill="#ffdfa1"/>${list(Array.from({length:54}),(_,i)=>`<rect x="${i*17}" y="${150+45*Math.sin(i*.39)+i*17%43}" width="25" height="170" fill="#465060"/>`)}<path fill="#192735" d="M240 240V130Q198 107 250 65L254 23 258 65Q310 109 268 130V240M307 210V154Q280 133 319 102L321 77 324 102Q361 136 334 154V210"/>${list(Array.from({length:31}),(_,i)=>`<rect x="${i*30}" y="${175+i*47%86}" width="32" height="130" fill="${i%4?'#192735':'url(#w)'}"/>`)}<path fill="#354a5c" d="M0 267H900V370H0z"/>${list(Array.from({length:95}),(_,i)=>`<path stroke="${i%3?'#7b8690':'#eec18f'}" opacity=".65" d="M${i*79%900} ${270+i*33%99+i%29}h${10+i%39}"/>`)}</svg><figcaption>Kiev y el Dniéper · Ilustración conceptual creada con IA</figcaption></figure>`
}
const brief=(a,i)=>`<section><b>${i<3?'0'+(i+1)+' / ':''}${e(a.tema)}</b><h2>${link(a)}</h2>${i===0?art(a):''}<p>${e(a.bajada)}</p><small>${e(a.zona)} · ${a.min} min</small></section>`
for(const d of editions){
 const A=d.articulos
 const episode=editions.find(x=>x.fecha===d.fecha && x.key<=d.key && fs.existsSync('podcast/'+x.key+'.mp3'))
 let player=''
 if(episode){
  const audio=episode.key+'.mp3'
  fs.copyFileSync('podcast/'+audio,'public/'+audio)
  player=`<section class="podcast" aria-label="Pódcast"><div><strong>Hyualdía en tres minutos</strong><br><small>${episode.stamp} · Voces de IA</small></div><audio controls preload="none" aria-label="Escuchar el resumen de noticias" src="${audio}"></audio><a href="${audio}" download>Descargar MP3</a></section>`
 }
 const cover=`${player}<div class="top"><div>${brief(A[0],0)}</div><aside>${list(A.slice(1,3),(a,i)=>brief(a,i+1))}</aside></div><details class="summary"><summary>El mundo en 3 minutos</summary>${list(A,a=>`<p>${link(a)} · ${e(a.bajada)}</p>`)}</details><div class="grid">${list(A.slice(3),(a,i)=>brief(a,i+3))}</div><h2 id="juegos">¿Cuánto sabes de hoy?</h2>${list(d.quiz,([q,opts,n,why],i)=>`<section data-test="${d.key}-${i}" data-ok="${n}"><h3>${e(q)}</h3>${list(opts,o=>`<button>${e(o)}</button>`)}<p hidden>${e(why)}</p></section>`)}<h2>Sudoku exprés</h2><p>Coloca del 1 al 4 en cada fila, columna y bloque de 2 × 2.</p><div id="sudoku" data-day="${d.key}"></div><button id="check">Comprobar</button><output></output>`
 page(d.key+'.html','Edición '+d.fecha,d,cover)
 if(d===latest)page('index.html','Portada',d,cover.replace('<details class="summary">',specialPages({page,d,all,editions,e,read,write,link})+'<details class="summary">'))
 for(const a of A){
 const related=all.filter(x=>x!==a&&(x.tema===a.tema||x.zona===a.zona)&&x.key<=a.key).slice(0,3)
 page(a.url,a.titulo,d,`<article data-id="${a.url}"><b>${e(a.tema)} / ${e(a.zona)}</b><h1>${e(a.titulo)}</h1><p class="lead">${e(a.bajada)}</p><small>${a.min} min</small> <button id="save">Guardar</button><button id="focus">Modo lectura</button>${art(a)}${list(Object.entries(a.cuerpo),([h,p])=>`<h3>${e(h)}</h3><p>${e(p)}</p>`)}${a.grafico?`<h3>Variación interanual</h3>${list(a.grafico,([label,v])=>`<details><summary>${e(label)} <meter min="0" max="${Math.max(...a.grafico.map(x=>x[1]))}" value="${Number(v)}"></meter> ${Number(v)} %</summary>Por cada 100 del año anterior, ahora hay ${100+Number(v)}.</details>`)}`:''}<h3>Fuentes</h3>${list(a.fuentes,([m,f,url])=>`<p><a href="${e(url)}">${e(m)} ↗</a> · ${e(f)}</p>`)}<a href="${d.key}.html">← Volver a esta edición</a>${related.length?'<h3>Relacionados</h3>'+list(related,x=>'<p>'+link(x)+'</p>'):''}</article>`)
 }
}
const select=(id,label,arr)=>`<select aria-label="${label}" id="${id}"><option value="">${label}</option>${list([...new Set(arr)],v=>`<option>${e(v)}</option>`)}</select>`
page('archivo.html','Hemeroteca',latest,`<h1>Hemeroteca</h1>${list(editions,d=>`<p><a href="${d.key}.html">${d.stamp}</a></p>`)}<input id="query" type="search" placeholder="Buscar artículos">${select('topic','Todos los temas',topics)}${select('region','Todas las regiones',all.map(a=>a.zona))}<label><input id="saved" type="checkbox"> Solo guardados</label><p id="count"></p>${list(all,a=>`<section data-topic="${e(a.tema)}" data-region="${e(a.zona)}"><b>${a.key.slice(0,10)} · ${e(a.tema)}</b><h3>${link(a)}</h3>${e(a.bajada)}</section>`)}`)
page('metodo.html','Transparencia',latest,'<article><h1>Cómo se hace Hyualdía</h1><p>Una IA investiga y redacta sin revisión humana sistemática. Puede equivocarse. Priorizamos el alcance humano, la duración de los efectos y la calidad de las pruebas. Distinguimos el día de publicación de la fecha de los hechos.</p><p>Un comunicado acredita lo que dice su emisor. Varias agencias que lo reproducen cuentan como un origen. Identificamos los extractos y las incertidumbres. Las ediciones históricas conservan su portada.</p><p>Los marcadores, la racha y los aciertos se guardan en este navegador. Puedes borrarlos eliminando los datos del sitio.</p><a href="https://github.com/jjcgmed/Hyualdia/issues/new">Avisar de un error en GitHub (público)</a></article>')
page('correcciones.html','Correcciones',latest,'<h1>Correcciones</h1>'+(list(JSON.parse(read('correcciones.json')),c=>'<p>'+e(c)+'</p>')||'Sin rectificaciones registradas.'))
write('feed.xml',`<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>Hyualdía</title><link>${base}</link><description>España y el mundo en contexto</description>${list(all.slice(0,50),a=>`<item><title>${e(a.titulo)}</title><link>${base+a.url}</link><guid>${base+a.url}</guid><description>${e(a.bajada)}</description></item>`)}</channel></rss>`)
for(const p of fs.readdirSync('public').filter(p=>p.endsWith('.html')))for(const [,url] of read('public/'+p).matchAll(/href="([^"?#]+)/g))if(!url.startsWith('https:'))assert(fs.existsSync('public/'+url),url)
console.log(all.length,'artículos verificados estructuralmente')
