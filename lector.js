const $=s=>document.querySelector(s),many=s=>[...document.querySelectorAll(s)]
let data={saved:[],read:[],days:[],quiz:{}}
try{Object.assign(data,JSON.parse(localStorage.getItem('hyualdia-v1')))}catch{}
const today=Math.floor((Date.now()-new Date().getTimezoneOffset()*60000)/86400000)
function sync(){
 try{localStorage.setItem('hyualdia-v1',JSON.stringify(data))}catch{}
 document.body.classList.toggle('dark',!!data.dark)
 let n=0,day=data.days.includes(today)?today:today-1
 while(data.days.includes(day--))n++
 $('#stats').textContent=data.read.length+' artículos leídos · Racha de '+n+' días · '+Object.values(data.quiz).filter(Boolean).length+' aciertos'
}
sync()
$('#theme').onclick=()=>{data.dark=!data.dark;sync()}
$('#random').onclick=()=>{const urls=JSON.parse($('#urls').textContent);location.href=urls[Math.floor(Math.random()*urls.length)]}
for(const a of many('[data-url]'))a.classList.toggle('read',data.read.includes(a.dataset.url))
const id=$('article')?.dataset.id
if(id){
 const label=()=>$('#save').textContent=data.saved.includes(id)?'Quitar de guardados':'Guardar'
 label()
 $('#save').onclick=()=>{data.saved=data.saved.includes(id)?data.saved.filter(x=>x!==id):data.saved.concat(id);sync();label()}
 $('#focus').onclick=()=>document.body.classList.toggle('focus')
 function progress(){
 const pct=Math.min(100,100*scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight))
 $('#progress').style.width=pct+'%'
 if(pct>80){if(!data.read.includes(id))data.read.push(id);if(!data.days.includes(today))data.days.push(today);sync()}
 }
 addEventListener('scroll',progress);progress()
}
if($('#query')){
 const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
 $('#topic').value=new URLSearchParams(location.search).get('tema')||''
 function filter(){
 let n=0
 for(const s of many('[data-topic]')){
 s.hidden=!norm(s.textContent).includes(norm($('#query').value))||['topic','region'].some(k=>$('#'+k).value&&$('#'+k).value!==s.dataset[k])||($('#saved').checked&&!data.saved.includes(s.querySelector('a').dataset.url))
 if(!s.hidden)n++
 }
 $('#count').textContent=n===1?'1 resultado':n+' resultados'
 }
 const hash=()=>{$('#saved').checked=location.hash==='#guardados';filter()}
 addEventListener('hashchange',hash);hash();document.oninput=filter
}
for(const s of many('[data-test]')){
 const k=s.dataset.test,buttons=[...s.querySelectorAll('button')]
 function show(ok){buttons.forEach(b=>b.disabled=true);const p=s.querySelector('p');p.hidden=false;p.prepend((ok?'Correcto. ':'Respuesta correcta · '+buttons[s.dataset.ok].textContent+'. '))}
 if(k in data.quiz)show(data.quiz[k])
 buttons.forEach((b,i)=>b.onclick=()=>{show(data.quiz[k]=i===Number(s.dataset.ok));sync()})
}
if($('#sudoku')){
 const offset=Number($('#sudoku').dataset.day.slice(8,10))%4
 const cells=[...'1234341221434321'].map((v,i)=>{
 const c=document.createElement('input');c.inputMode='numeric';c.maxLength=1;c.setAttribute('aria-label','Casilla '+(i+1))
 if([0,2,5,7,8,11,13,14].includes(i)){c.value=(+v+offset-1)%4+1;c.readOnly=true}
 $('#sudoku').append(c);return c})
 $('#check').onclick=()=>{
 const valid=arr=>arr.map(i=>cells[i].value).sort().join('')==='1234'
 $('output').textContent=[0,1,2,3].every(i=>{let j=8*Math.floor(i/2)+2*(i%2);return valid([0,1,2,3].map(x=>4*i+x))&&valid([0,1,2,3].map(x=>4*x+i))&&valid([j,j+1,j+4,j+5])})?'¡Resuelto!':'Revisa las casillas'}
}
if($('#sudoku')){
 const puzzles=[
 ['KIEV',[['TOKIO','Capital de Japón'],['RIGA','Capital de Letonia'],['BERNA','Ciudad federal suiza'],['VIENA','Capital de Austria']]],
 ['AGUA',[['SAL','Se disuelve en el mar'],['GOTA','Pequeña porción de líquido'],['NUBE','Conjunto visible de gotas suspendidas'],['LAGO','Masa de agua rodeada de tierra']]],
 ['LUNA',[['SOL','Estrella más cercana a la Tierra'],['LUZ','La refleja nuestro satélite'],['NOCHE','Periodo entre el ocaso y el alba'],['MAREA','Cambio del nivel del mar ligado a la gravedad lunar']]],
 ['EURO',[['BCE','Siglas del banco central de la zona euro'],['SUMA','Resultado de una adición'],['AHORRO','Ingreso que no se consume'],['ORO','Metal de símbolo Au']]]
 ]
 const [word,rows]=puzzles[Number($('#sudoku').dataset.day.slice(8,10))%4]
 const game=document.createElement('section')
 $('main').append(game)
 game.innerHTML='<h2>Crucigrama breve</h2><p>Resuelve las horizontales y descubre la palabra vertical en la columna destacada. Sin tildes.</p>'
 const cells=[]
 rows.forEach(([answer,hint],i)=>{
 const title=document.createElement('p');title.textContent=(i+1)+'. '+hint;game.append(title)
 const row=document.createElement('div');game.append(row)
 const pos=answer.indexOf(word[i])
 row.style.paddingLeft=(2-pos)*30+'px'
 for(const [j,l] of [...answer].entries()){
 const input=document.createElement('input')
 input.maxLength=1;input.autocomplete='off';input.setAttribute('aria-label',hint+' letra '+(j+1))
 input.style.cssText='width:30px;text-transform:uppercase;text-align:center;padding:5px 0;margin:0;'+(j===pos?'border:2px solid var(--red)':'')
 input.oninput=()=>{if(input.value)input.nextElementSibling?.focus()}
 row.append(input);cells.push([input,l])
 }
 })
 const btn=document.createElement('button'),msg=document.createElement('output')
 btn.textContent='Comprobar crucigrama'
 btn.onclick=()=>{const n=cells.filter(([c,l])=>c.value.toUpperCase()===l).length;msg.textContent=n===cells.length?'¡Resuelto! '+word:n+' de '+cells.length+' letras correctas'}
 game.append(btn,msg)
}
