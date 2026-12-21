'use strict'
const icons={
 back:'M20 12H4m7-7-7 7 7 7',
 cube:'m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5m-9 5v10',
 person:'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM4 21v-2c0-7 16-7 16 0v2',
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 file:'M14 2H6Q4 2 4 4v16q0 2 2 2h12q2 0 2-2V8ZM14 2v6h6M8 12h8M8 16h6',
 term:'M4 5l7 7-7 7m9-1h7',menu:'M3 6h18M3 12h18M3 18h18',
 mail:'M4 4.5h16q2 0 2 2v11q0 2-2 2H4q-2 0-2-2v-11q0-2 2-2ZM2.5 6l9.5 7L21.5 6',
 pin:'M20 10c0 5.4-8 12-8 12S4 15.4 4 10a8 8 0 0 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
 pointer:'M5 3l6 18 2.5-7.5L21 11Z M14 14l6 6',
 expand:'M9 4H4v5M15 4h5v5M4 15v5h5m11-5v5h-5',
 shrink:'M4 9h5V4m6 0v5h5M4 15h5v5m6 0v-5h5',
 pause:'M5 4h4v16H5zM15 4h4v16h-4z',play:'M6 4l14 8-14 8Z',
 minus:'M4 12h16',box:'M4 4h16v16H4z',x:'M5 5l14 14M19 5 5 19',
 git:'M9 22v-3c-3 1-4-1-4-1.5-.8-1.7-2-2-2-2m12 6.5v-4c0-1-.3-1.6-.85-2.1 3.7-.4 6.85-1.8 6.85-7.1 0-1.5-.5-2.7-1.4-3.7.2-.6.6-2-.1-3.8 0 0-1.2-.4-4.1 1.5a13 13 0 0 0-6.8 0C5.7.9 4.5 1.3 4.5 1.3c-.7 1.8-.3 3.2-.1 3.8C3.5 6.1 3 7.3 3 8.8c0 5.3 3.1 6.7 6.85 7.1-.6.55-.85 1.1-.85 2.1v1',
 linkedin:'M6 9v11H3V9zM6.3 4.8a1.8 1.8 0 1 1-3.6 0 1.8 1.8 0 0 1 3.6 0ZM10 9h3v1.5c1.5-2.8 8-3.1 8 2.9V20h-3v-6c0-3.5-5-3.4-5 0v6h-3Z',
 network:'M9 3h6v5H9ZM3 16h6v5H3Zm12 0h6v5h-6ZM12 8v4M6 16v-4h12v4',
 camera:'M3 6h12v12H3zM15 10l6-3v10l-6-3',
 audio:'M3 9v6M7 6v12M12 2v20M17 7v10M21 10v4',
 chip:'M5 5h14v14H5zM9 9h6v6H9zM9 2v3m6-3v3m0 14v3m-6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3',
 game:'M7 6h10c4 0 7 13 3 13-2 0-4-4-5-4H9c-1 0-3 4-5 4C0 19 3 6 7 6ZM6 11h4m-2-2v4m7-2h.1M18 9h.1',
 brief:'M2 7h20v13H2zM8 7V4h8v3M2 12l10 2 10-2m-10 0v4',
 copy:'M9 9h12v12H9ZM5 16H3V3h13v2',
 scan:'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6M2 12h20'
}
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="'+icons[k]+'"/></svg>'
document.querySelectorAll('[data-ico]').forEach(n=>n.insertAdjacentHTML('afterbegin',icon(n.dataset.ico)))
function symbol(id,key,label){$(id).innerHTML=icon(key);$(id).setAttribute('aria-label',label);$(id).title=label}
const clock=new Intl.DateTimeFormat('pt-BR',{hour:'2-digit',minute:'2-digit',second:'2-digit',timeZone:'America/Sao_Paulo'})
function updateTime(){$('clock').textContent=clock.format(new Date())}
updateTime();setInterval(updateTime,1000)
function setMotion(val){
 activeMotion=val
 document.body.classList.toggle('still',!val)
 syncNetwork()
}
setMotion(activeMotion)
matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',e=>setMotion(!e.matches))
$('expand').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{$('expand').hidden=true}}
if(!document.fullscreenEnabled)$('expand').hidden=true
document.onfullscreenchange=()=>symbol('expand',document.fullscreenElement?'shrink':'expand',document.fullscreenElement?'Sair da tela cheia':'Tela cheia')
const nav=document.querySelector('nav'),win=document.querySelector('dialog'),pane=$('content')
function menu(open){nav.classList.toggle('show',open);$('menu').setAttribute('aria-expanded',open);symbol('menu',open?'x':'menu','Menu')}
$('menu').onclick=()=>menu(!nav.classList.contains('show'))
function selected(id){
 nav.querySelectorAll('button').forEach(btn=>{
  const chosen=btn.dataset.go===id
  btn.classList.toggle('current',chosen)
  if(chosen)btn.setAttribute('aria-current','location');else btn.removeAttribute('aria-current')
 })
}
const publicUrl=new URL('./',document.baseURI).href
const titles=['Migração Kubuntu','Sistema de Selos','Sala Vanguardeira','Sentinela','Mapa CFTV','Lâmina Rubra']
const keys=['kubuntu','selos','vanguardeira','sentinela','cftv','lamina']
const signs=['network','scan','chip','audio','camera','game']
const summaries=['300+ estações integradas ao Active Directory','Gestão de veículos, QR Code e ocorrências','60+ TV Boxes reaproveitadas com Linux ARM','IA local aplicada ao suporte técnico','Cobertura de câmeras e auditoria de acessos','Motor em Kotlin e libGDX para um jogo J2ME']
SERVICES.push({cover:'./img/lamina-rubra.webp',name:'LÂMINA RUBRA',desc:'Motor independente para executar God of War: Betrayal em Windows, Linux e Android, com modos clássico e remasterizado. O projeto requer os arquivos originais do usuário e não distribui o jogo.',stack:['Kotlin','libGDX','J2ME','Windows','Linux','Android'],repo:'https://github.com/lteodoro780/lamina-rubra'})
const action=(id,label,ic='',cl='btn')=>'<button class="'+cl+'" data-go="'+id+'">'+(ic?icon(ic):'')+label+'</button>'
const link=(href,label,ic='',cl='btn')=>'<a class="'+cl+'" target="_blank" rel="noopener" href="'+href+'">'+(ic?icon(ic):'')+label+'</a>'
const tags=arr=>'<div class="tags">'+arr.map(a=>'<span>'+a+'</span>').join('')+'</div>'
const cards=(ids=[0,1,2,3,4,5],photos=false)=>'<div class="cards">'+ids.map(i=>`<button class="card" data-go="project${i}">${photos?'<img class="cover" loading="lazy" src="'+SERVICES[i].cover+'" alt="">':'<span class="sign">'+icon(signs[i])+'</span>'}<span><b>${titles[i]}</b><small>${summaries[i]}</small></span></button>`).join('')+'</div>'
function timeline(){return '<div class="timeline">'+INCIDENTS.map((item,i)=>`<article><span class="eyebrow">${item.ts}</span><h3>${['Escola de Sargentos das Armas','Sala Vanguardeira','Estácio'][i]}</h3><strong>${item.role}</strong><p>${item.summary}</p><details><summary>${i===2?'Formação':'Ver atividades'}</summary><ul>${item.details.map(d=>'<li>'+d+'</li>').join('')}</ul></details></article>`).join('')+'</div>'}
const galleryLinks=()=>'<div class="row references">'+link(publicUrl+'bastidores.html','Galeria de bastidores','camera','back')+link(publicUrl+'projetos.html','Projetos e documentação','file','back')+'</div>'
const introText=[
 'Liderei a migração de mais de 300 estações para Kubuntu. Usei uma imagem de referência com Rescuezilla, integrei as máquinas ao Active Directory e mantive a aplicação de políticas de grupo com o CID.',
 'Desenvolvi em Django um sistema para emitir e consultar selos veiculares por QR Code, registrar ocorrências e revisar leituras de placas.',
 'Participei da conversão de mais de 60 TV Boxes ARM em estações Linux para uso educacional. Preparei dispositivos, ajustei a rede e testei a conectividade do laboratório.',
 'Montei um ambiente de IA local com Docker, Ollama e Open WebUI para apoiar o suporte técnico. Testei consultas à API do Zabbix em laboratório. A integração continua em desenvolvimento.',
 'Desenvolvi um mapa offline em Django e MapLibre para visualizar a cobertura das câmeras, identificar pontos cegos e controlar o acesso às imagens.',
 'Escrevi um motor em Kotlin e libGDX para executar God of War: Betrayal no Windows, Linux e Android. Ele oferece modos clássico e remasterizado e requer o arquivo original do jogador.'
]
const contactBlock=()=>`<div class="contact"><img src="img/luis-florencio.webp" alt="Luis O. Florencio"><div><h2>Luis O. Florencio</h2><p>${PROFILE.role}<br>Três Corações, MG</p></div></div><div class="contactlinks">${link('mailto:'+PROFILE.email,PROFILE.email,'mail')}${link('https://'+PROFILE.linkedin,'LinkedIn','linkedin')}${link('https://'+PROFILE.github,'GitHub','git')}</div><button id="copy" class="btn">${icon('copy')}Copiar e-mail</button>`
function resumeView(){
 $('resume').innerHTML=`<section class="summary" id="summary"><img src="img/luis-florencio.webp" alt="Luis O. Florencio"><div><h1>Luis O. Florencio</h1><h3>${PROFILE.role}</h3><p>Três Corações, MG · Tecnólogo em Análise e Desenvolvimento de Sistemas</p><div class="row">${link('curriculo.html','Currículo','file','btn primary')}${action('contact','Contato','mail')}</div></div></section>
 <div class="metrics"><div><b>Desde 2021</b><p>Infraestrutura de TI na ESA</p></div><div><b>300+</b><p>Estações migradas para Kubuntu</p></div><div><b>60+</b><p>TV Boxes reaproveitadas em equipe</p></div></div>
 <section id="career" tabindex="-1"><h2>Experiência e formação</h2>${timeline()}</section>
 <section><h2>Competências técnicas</h2><div class="skills">${SKILLS.map(s=>'<details><summary>'+s.name+'</summary><p>'+s.evidence+'</p></details>').join('')}</div></section>
 <section id="work" tabindex="-1"><h2>Projetos</h2>${cards(undefined,true)}${galleryLinks()}</section>
 <section class="end"><h2>Contato</h2><div class="row">${link('mailto:'+PROFILE.email,PROFILE.email,'mail')}${link('https://'+PROFILE.linkedin,'LinkedIn','linkedin')}${link('https://'+PROFILE.github,'GitHub','git')}</div></section>`
}
resumeView()
function mode(rec){
 resumeSection='home'
 if(win.open)win.close()
 $('home').hidden=rec;$('resume').hidden=!rec
 $('immersive').setAttribute('aria-pressed',!rec);$('recruit').setAttribute('aria-pressed',rec)
 document.body.classList.toggle('reader',rec)
 menu(false);selected('home');scrollTo(0,0)
 syncNetwork()
}
let page='',drag,trail=[],remember=()=>({}),resumeSection='home'
$('previous').innerHTML=icon('back')
function windowState(){
 return {id:page,top:pane.scrollTop,remembered:remember(),large:win.classList.contains('large'),
  focus:document.activeElement.closest('[data-go]')?.dataset.go,
  details:[...pane.querySelectorAll('details')].map(d=>d.open)}
}
$('previous').onclick=()=>{if(trail.length)openPage(trail.at(-1).id)}
const minPages=new Map(),pageTitles={work:'Projetos',career:'Experiência e formação',contact:'Contato',terminal:'Terminal',skills:'Competências'}
const getTitle=id=>pageTitles[id]||titles[+id.at(-1)]
function screen(title,ic,html,extra=''){
 win.className=extra;win.style.removeProperty('transform')
 $('winTitle').innerHTML=icon(ic)+'<span>'+title+'</span>'
 pane.innerHTML=html
 pane.scrollTop=0
 $('previous').hidden=!trail.length
 if(!win.open)win.showModal()
 syncNetwork()
 if(activeMotion)pane.animate([{opacity:.55,transform:'translateY(7px)'},{opacity:1,transform:'none'}],{duration:210,easing:'ease-out'})
 $('close').focus({preventScroll:true})
}
function clearPage(){
 remember=()=>({})
}
function done(){
 clearPage();page='';trail=[];selected($('resume').hidden?'home':resumeSection);syncNetwork()
}
win.onclose=()=>{if(!win.open)done()}
$('close').onclick=()=>win.close()
$('max').onclick=()=>{
 let full=win.classList.toggle('large')
 win.style.removeProperty('transform')
 symbol('max',full?'shrink':'box',full?'Restaurar':'Maximizar')
}
$('min').onclick=()=>{
 minPages.set(page,{name:getTitle(page),...windowState(),trail:[...trail]});showMin();win.close()
}
function showMin(){
 $('minimized').innerHTML=Array.from(minPages).map(([id,{name}])=>'<button title="'+name+'" aria-label="Restaurar '+name+'" data-restore="'+id+'">'+icon(id==='terminal'?'term':id==='contact'?'mail':id==='career'?'brief':id.startsWith('project')?signs[+id.at(-1)]:'grid')+'</button>').join('')
}
win.onclick=e=>{
 if(e.target!==win)return
 const r=win.getBoundingClientRect()
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)win.close()
}
$('winBar').onpointerdown=e=>{
 if(e.target.closest('button')||win.classList.contains('large')||innerWidth<750)return
 const rect=win.getBoundingClientRect()
 drag=[e.clientX-rect.left,e.clientY-rect.top,rect.width,rect.height]
 $('winBar').setPointerCapture(e.pointerId)
}
$('winBar').onpointermove=e=>{
 if(!drag)return
 let [dx,dy,w,h]=drag,x=Math.max(0,Math.min(innerWidth-w,e.clientX-dx)),y=Math.max(0,Math.min(innerHeight-h,e.clientY-dy))
 win.style.transform='translate('+(x-(innerWidth-w)/2)+'px,'+(y-(innerHeight-h)/2)+'px)'
}
$('winBar').onlostpointercapture=()=>drag=null
window.addEventListener('resize',()=>{win.style.removeProperty('transform')})
function openPage(id){
 menu(false)
 if(id==='home'){
  if(win.open)win.close()
  if($('resume').hidden)historyMode(false)
  selected(id);scrollTo(0,0);return
 }
 let saved=minPages.get(id)
 if(!win.open)trail=saved?.trail||[]
 else if(page!==id){
  const index=trail.findIndex(entry=>entry.id===id)
  if(index>=0){saved=trail[index];trail=trail.slice(0,index)}
  else trail.push(windowState())
 }
 clearPage();page=id
 minPages.delete(id);showMin()
 symbol('max','box','Maximizar')
 selected(id.startsWith('project')?'work':id)
 if(id==='work')screen('Projetos','grid',cards(undefined,true)+galleryLinks())
 else if(id==='contact'){
  screen('Contato','mail',contactBlock(),'compact')
  $('copy').onclick=async()=>{
   try{await navigator.clipboard.writeText(PROFILE.email);$('copy').textContent='E-mail copiado'}catch{$('copy').textContent=PROFILE.email;getSelection().selectAllChildren($('copy'))}
  }
 }
 else if(id==='career')screen('Experiência e formação','brief',timeline()+'<div class="row">'+link('curriculo.html','Abrir currículo','file','btn primary')+action('skills','Competências','chip')+'</div>')
 else if(id==='skills')screen('Competências','chip','<div class="skills">'+SKILLS.map(s=>'<details><summary>'+s.name+'</summary><p>'+s.evidence+'</p></details>').join('')+'</div>')
 else if(id.startsWith('project')){
  let i=+id.at(-1),pr=SERVICES[i]
  screen(i===5?'Desenvolvimento de jogos':'Estudo de caso',signs[i],`
   <h2>${titles[i]}</h2><p>${introText[i]}</p>${tags(pr.stack)}
   <div class="row">
   ${pr.caseStudy?link(new URL(pr.caseStudy,publicUrl).href,'Estudo completo','file','btn primary'):''}
   ${pr.mapDemo?link(new URL(pr.mapDemo,publicUrl).href,'Abrir demo do mapa','camera'):''}
   ${pr.repo?link(pr.repo,'GitHub','git',pr.caseStudy?'btn':'btn primary'):''}</div>
   <figure><img src="${pr.cover}" alt="${titles[i]}"><figcaption>${['Ilustração da migração','Ilustração do projeto','Registro do laboratório','Ilustração do assistente','Captura do mapa com dados fictícios','Captura do projeto'][i]}</figcaption></figure>`)
 }else if(id==='terminal')terminal(saved?.remembered)
 if(saved){
  if(saved.large)$('max').click()
  pane.querySelectorAll('details').forEach((d,k)=>d.open=!!saved.details[k])
  pane.scrollTop=saved.top
  if(saved.focus)pane.querySelector('[data-go="'+saved.focus+'"]')?.focus({preventScroll:true})
 }
}
document.addEventListener('click',e=>{
 const trigger=e.target.closest('[data-go],[data-restore]')
 if(!trigger){if(nav.classList.contains('show')&&!e.target.closest('#menu'))menu(false);return}
 if(trigger.tagName==='A'){
  if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
  e.preventDefault()
 }
 let id=trigger.dataset.go||trigger.dataset.restore
 if(!$('resume').hidden&&!win.open&&['work','career'].includes(id)&&!trigger.dataset.restore){
  menu(false);selected(id);$(id).scrollIntoView({behavior:activeMotion?'smooth':'instant'});$(id).focus({preventScroll:true});return
 }
 openPage(id)
 if(activeMotion&&trigger.classList.contains('device')&&win.open){
  const box=trigger.getBoundingClientRect(), dialog=win.getBoundingClientRect()
  const dx=box.x+box.width/2-dialog.x-dialog.width/2,dy=box.y+box.height/2-dialog.y-dialog.height/2
  const sourceX=(50+100*dx/dialog.width)+'%',sourceY=(50+100*dy/dialog.height)+'%'
  pane.animate([{transformOrigin:sourceX+' '+sourceY,transform:'scale(.82)',opacity:0},{transformOrigin:sourceX+' '+sourceY,transform:'none',opacity:1}],{duration:260,easing:'cubic-bezier(.2,.8,.3,1)'})
 }
})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&nav.classList.contains('show')){menu(false);$('menu').focus()}
 if(e.key==='ArrowLeft'&&e.altKey&&win.open&&trail.length){e.preventDefault();$('previous').click()}
 if(e.key.toLowerCase()==='k'&&(e.ctrlKey||e.metaKey)){
  e.preventDefault()
  if(win.open&&page==='terminal')win.close();else openPage('terminal')
 }
})
let commands=[],logs=[]
function terminal(prior={}){
 screen('Terminal','term',`<p class="tiny">Console do portfólio · Atalhos de navegação</p><div id="out" role="log"></div>
 <form id="shell"><label for="cmd">luis@noc ~$</label><input id="cmd" aria-label="Comando" maxlength="100" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Digite help"></form>
 <div id="examples"></div>`,'terminal')
 const output=$('out'),field=$('cmd')
 field.value=prior.command||'';remember=()=>({command:field.value})
 function print(){
  output.textContent=logs.join('\n')
  output.scrollTop=output.scrollHeight
 }
 let index=commands.length
 function run(raw){
  let str=raw.trim().toLowerCase().replace(/\s+/g,' ')
  if(!str)return
  field.value='';commands.push(str);index=commands.length;logs.push('luis@noc ~$ '+str)
  let next=null
  if(str==='help')logs.push('whoami     skills --all     projects --list\ncontact    clear            exit\nopen '+keys.join(' | '))
  else if(str==='clear')logs=[]
  else if(str==='exit'){win.close();return}
  else if(str==='whoami')logs.push('Luis O. Florencio · '+PROFILE.role+'\n'+PROFILE.bio)
  else if(str==='skills --all'||str==='skills')logs.push(SKILLS.map(s=>'• '+s.name+' — '+s.evidence).join('\n'))
  else if(str==='projects --list'||str==='projects')logs.push(keys.map((key,i)=>'open '+key+' · '+titles[i]).join('\n'))
  else if(str==='contact')logs.push(PROFILE.email+'\n'+PROFILE.linkedin+'\n'+PROFILE.github)
  else if(str.startsWith('open ')){
   const [,key]=str.split(' '),n=keys.indexOf(key)
   if(n>=0)next='project'+n
   else logs.push('Projeto desconhecido. Digite projects --list.')
  }else logs.push('Comando desconhecido. Digite help para consultar os comandos.')
  if(logs.length>120)logs=logs.slice(-120)
  print();if(next)openPage(next);else field.focus()
 }
 if(!commands.length)logs=['L0·NOC / V5','Digite help ou selecione um comando abaixo.']
 print()
 $('shell').onsubmit=e=>{e.preventDefault();run(field.value)}
 field.onkeydown=e=>{
  if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();index=Math.max(0,Math.min(commands.length,index+(e.key==='ArrowUp'?-1:1)));field.value=commands[index]||''}
 }
 for(let label of ['help','whoami','skills --all','projects --list',...keys.map(key=>'open '+key),'contact']){
  const btn=document.createElement('button');btn.textContent=label;btn.onclick=()=>run(label);$('examples').append(btn)
 }
 field.focus()
}
function readMode(){mode(location.hash==='#recrutador')}
window.addEventListener('hashchange',readMode)
$('immersive').onclick=()=>{historyMode(false)}
$('recruit').onclick=()=>{historyMode(true)}
function historyMode(rec){
 window.history.replaceState(null,'',location.pathname+location.search+(rec?'#recrutador':''))
 mode(rec)
}
function updateResumeNav(){
 if($('resume').hidden||win.open)return
 const limit=document.querySelector('header').offsetHeight+70
 let id=$('work').getBoundingClientRect().top<limit||Math.ceil(scrollY+innerHeight)>=document.documentElement.scrollHeight-3?'work':$('career').getBoundingClientRect().top<limit?'career':'home'
 if(id!==resumeSection){resumeSection=id;selected(id)}
}
window.addEventListener('scroll',updateResumeNav,{passive:true})
if(location.hash==='#recrutador')readMode();else selected('home')
