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
 symbol('motion',val?'pause':'play',val?'Pausar animações':'Retomar animações')
 syncNetwork()
}
try{if(localStorage.getItem('noc.motion')==='off')activeMotion=false}catch{}
$('motion').onclick=()=>{
 setMotion(!activeMotion)
 try{if(activeMotion)localStorage.removeItem('noc.motion');else localStorage.setItem('noc.motion','off')}catch{}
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
 'Desenvolvi em Django um sistema para emitir e consultar selos veiculares por QR Code, registrar ocorrências e revisar leituras de placas. A versão pública usa dados de demonstração.',
 'Participei da conversão de mais de 60 TV Boxes ARM em estações Linux para uso educacional. Preparei dispositivos, ajustei a rede e testei a conectividade do laboratório.',
 'Montei um ambiente de IA local com Docker, Ollama e Open WebUI para apoiar o suporte técnico. Testei consultas à API do Zabbix em laboratório. A integração continua em desenvolvimento.',
 'Desenvolvi um mapa offline em Django e MapLibre para visualizar a cobertura das câmeras, identificar pontos cegos e controlar o acesso às imagens. A demonstração pública usa dados fictícios.',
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
 $('motion').hidden=rec;document.body.classList.toggle('reader',rec)
 menu(false);selected('home');scrollTo(0,0)
 syncNetwork()
}
let page='',clean=()=>{},drag,trail=[],remember=()=>({}),resumeSection='home'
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
 clean();clean=()=>{};remember=()=>({})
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
 minPages.set(page,{name:(page.startsWith('demo')?'Simulação · ':'')+getTitle(page),...windowState(),trail:[...trail]});showMin();win.close()
}
function showMin(){
 $('minimized').innerHTML=Array.from(minPages).map(([id,{name}])=>'<button title="'+name+'" aria-label="Restaurar '+name+'" data-restore="'+id+'">'+icon(id==='terminal'?'term':id==='contact'?'mail':id==='career'?'brief':id.startsWith('project')||id.startsWith('demo')?signs[+id.at(-1)]:'grid')+'</button>').join('')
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
 selected(id.startsWith('project')||id.startsWith('demo')?'work':id)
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
   <div class="row">${i===4?link(publicUrl+'demos/mapa-cftv/index.html','Abrir mapa','camera','btn primary'):''}
   ${i<5?action('demo'+i,i===4?'Ver simulação':'Iniciar simulação','play',i===4?'btn':'btn primary'):''}
   ${pr.demo?link(new URL(pr.demo,publicUrl).href,'Estudo completo','file'):''}
   ${pr.repo?link(pr.repo,'GitHub','git',i===5?'btn primary':'btn'):''}</div>
   <figure><img src="${pr.cover}" alt="${titles[i]}"><figcaption>${['Ilustração da migração','Ilustração do projeto','Registro do laboratório','Ilustração do assistente','Captura da demonstração com dados fictícios','Captura do projeto'][i]}</figcaption></figure>`)
 }else if(id==='terminal')terminal(saved?.remembered)
 else if(id.startsWith('demo'))demo(+id.at(-1),saved?.remembered)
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
 screen('Terminal','term',`<p class="tiny">Console do portfólio · Comandos locais de demonstração</p><div id="out" role="log"></div>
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
  if(str==='help')logs.push('whoami     skills --all     projects --list\ncontact    clear            exit\ndemo '+keys.slice(0,5).join(' | ')+'\nopen lamina')
  else if(str==='clear')logs=[]
  else if(str==='exit'){win.close();return}
  else if(str==='whoami')logs.push('Luis O. Florencio · '+PROFILE.role+'\n'+PROFILE.bio)
  else if(str==='skills --all'||str==='skills')logs.push(SKILLS.map(s=>'• '+s.name+' — '+s.evidence).join('\n'))
  else if(str==='projects --list'||str==='projects')logs.push(keys.map((key,i)=>(i===5?'open ':'demo ')+key+' · '+titles[i]).join('\n'))
  else if(str==='contact')logs.push(PROFILE.email+'\n'+PROFILE.linkedin+'\n'+PROFILE.github)
  else if(str.startsWith('demo ')||str.startsWith('open ')){
   const [kind,key]=str.split(' '),n=keys.indexOf(key)
   if(n>=0)next=(kind==='open'||n===5?'project':'demo')+n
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
 for(let label of ['help','whoami','skills --all','projects --list','demo kubuntu','demo cftv','demo sentinela','contact']){
  const btn=document.createElement('button');btn.textContent=label;btn.onclick=()=>run(label);$('examples').append(btn)
 }
 field.focus()
}
function demo(i,prior={}){
 screen(titles[i],signs[i],`<div class="simTitle"><span class="eyebrow">Simulação · Dados fictícios</span>${i===4?link(publicUrl+'demos/mapa-cftv/index.html','Abrir mapa completo','camera','back'):action('project'+i,'Ver projeto','file','back')}</div>
 <canvas id="sim" width="1344" height="560" role="img" aria-label="Simulação interativa de ${titles[i]}"></canvas>
 <div id="readout" role="status"></div><div class="row" id="options"></div>`)
 const canvas=$('sim'),c=canvas.getContext('2d'),output=$('readout'),options=$('options')
 c.scale(2,2)
 const white='#d8eef8',mint='#52f5cb',blue='#55c5ff',warn='#ffb783',dim='#83a6b7'
 const text=(msg,x,y,tone=white,size=15,align='center')=>{
  c.fillStyle=tone;c.font=size+'px DM, monospace';c.textAlign=align;c.fillText(msg,x,y)
 }
 function rect(x,y,w,h,fill,stroke){
  c.fillStyle=fill;c.fillRect(x,y,w,h)
  if(stroke){c.strokeStyle=stroke;c.lineWidth=1;c.strokeRect(x+.5,y+.5,w-1,h-1)}
 }
 function surface(){
  rect(0,0,672,280,'#041017')
  for(let x=0;x<672;x+=24)for(let y=0;y<280;y+=24)rect(x,y,1.4,1.4,'#214351')
 }
 function control(label,fn,primary=false){
  const b=document.createElement('button');b.className='btn'+(primary?' primary':'');b.textContent=label;b.onclick=fn;options.append(b);return b
 }
 let loop=0,ended=false,cleanup=()=>{}
 clean=()=>{ended=true;cancelAnimationFrame(loop);cleanup()}
 if(i===0||i===2){
  const linux=i===0,num=linux?300:60,cols=linux?25:12,rows=num/cols,xgap=linux?22:45,ygap=linux?15:35
  const phases=linux?['Imagem Kubuntu','Ingresso no AD','Políticas GPO']:['Instalação do Armbian','Configuração de rede','Teste da estação']
  const inks=[blue,'#99aaff',mint];let step=prior.step||0,start=0,running=false;remember=()=>({step})
  function paint(p=0){
   surface()
   for(let a=0;a<3;a++){
    let x=112+224*a
    text(phases[a],x,32,a<=step?inks[a]:dim,16)
    rect(x-86,43,172,3,a<step?inks[a]:'#1a303e')
    if(step===a)rect(x-86,43,p*172,3,inks[a])
   }
   for(let j=0;j<num;j++){
    const x=336-cols*xgap/2+j%cols*xgap,y=67+Math.floor(j/cols)*ygap
    const done=j<Math.floor(num*p),color=done?inks[step]:inks[step-1]||'#294552'
    rect(x+3,y,xgap-6,ygap-6,color+'42',color)
    rect(x+xgap/2-3,y+ygap-5,6,1.5,color)
   }
   text(Math.floor(num*p)+' / '+num+' estações',336,267,white,16)
  }
  function prompt(){output.textContent=step===3?'Simulação concluída em '+num+' estações. Os tempos e o progresso são ilustrativos.':(step+1)+' de 3 · '+(linux?['Aplique a imagem de referência capturada com Rescuezilla.','Atribua nomes únicos e integre as estações ao Active Directory.','Distribua configurações, atualizações e impressoras por GPO.']:['Reaproveite os TV Boxes ARM com uma imagem Linux.','Prepare as estações para a rede do laboratório.','Confira a conectividade de cada estação.'])[step]}
  function frame(now){
   let p=activeMotion?Math.min(1,(now-start)/1750):1
   paint(p)
   if(p<1){loop=requestAnimationFrame(frame);return}
   step++;running=false;next.disabled=false;next.textContent=step===3?'Repetir simulação':phases[step];prompt()
  }
  const next=control(phases[step]||'Repetir simulação',()=>{
   if(running)return
   if(step===3){step=0;paint();prompt();next.textContent=phases[step];return}
   start=performance.now();running=true;next.disabled=true;loop=requestAnimationFrame(frame)
  },true)
  control('Concluir etapas',()=>{cancelAnimationFrame(loop);running=false;step=2;paint(1);step++;next.disabled=false;next.textContent='Repetir simulação';prompt()})
  if(step===3){step=2;paint(1);step++}else paint();prompt()
 }else if(i===1){
  const states=[['NOC-0101','Válido','Acesso autorizado',mint],['LAB-0225','Vencido','Revisar validade',warn],['TST-0780','Sem cadastro','Consultar responsável',warn]]
  let current=prior.current||0;remember=()=>({current})
  function draw(){
   const [tag,state,result,color]=states[current];surface()
   rect(75,63,270,102,white);rect(81,69,258,25,'#1f74b7')
   text('DEMONSTRAÇÃO',210,87,white,14)
   text(tag,210,143,'#0c1721',46)
   text('Consulta de selo',496,93,dim,16)
   text(state,496,137,color,27)
   line(c,[[35,230],[638,230]],'#435867',2)
   for(let t=42;t<620;t+=36)rect(t,245,18,2,dim)
   rect(270,186,15,44,dim)
   line(c,[[278,189],current?[390,189]:[319,137]],color,7)
   text(result,490,210,color,16)
   output.textContent=tag+' · '+state+' · '+result+'. Escolha uma placa fictícia para consultar outro veículo.'
   Array.from(options.children).forEach((b,i)=>b.classList.toggle('primary',i===current))
  }
  states.forEach(([tag],j)=>control(tag,()=>{current=j;draw()}));draw()
 }else if(i===4){
  const cams=[[124,71,.52],[344,102,1.3],[549,204,3.7],[82,216,-.5]]
  let current=prior.current||0,offline=prior.offline||[false,false,false,false];remember=()=>({current,offline})
  function draw(){
   surface()
   for(let [x,y,w,h] of [[18,18,195,96],[230,18,159,90],[416,18,227,119],[18,147,147,106],[191,151,180,105],[412,159,233,92]])rect(x,y,w,h,'#0e2330','#355565')
   for(let j=0;j<cams.length;j++){
    let [x,y,angle]=cams[j],col=offline[j]?warn:j===current?mint:blue
    if(!offline[j]){
     c.beginPath();c.moveTo(x,y);c.arc(x,y,120,angle-.49,angle+.49);c.closePath();c.fillStyle=col+'36';c.fill();c.strokeStyle=col+'9f';c.stroke()
    }
    glow(c,x,y,25,col,.62)
    c.beginPath();c.arc(x,y,8,0,tau);c.fillStyle=col;c.fill()
    text('C0'+(j+1),x,y-17,col,17)
   }
   output.textContent='C0'+(current+1)+' · '+(offline[current]?'Sem sinal. A área perdeu cobertura.':'Sinal ativo. O cone mostra o campo de visão.')+' '+offline.filter(v=>!v).length+' de 4 câmeras ativas.'
   Array.from(options.children).slice(0,4).forEach((b,i)=>b.classList.toggle('primary',i===current))
   toggle.textContent=offline[current]?'Restaurar sinal':'Simular falha'
  }
  cams.forEach((_,j)=>control('C0'+(j+1),()=>{current=j;draw()}))
  const toggle=control('Simular falha',()=>{offline[current]=!offline[current];draw()})
  canvas.style.cursor='pointer'
  canvas.onclick=e=>{
   const x=e.offsetX/canvas.clientWidth*672,y=e.offsetY/canvas.clientHeight*280
   let nearest=Infinity;cams.forEach(([cx,cy],j)=>{const d=Math.hypot(cx-x,cy-y);if(d<nearest){nearest=d;current=j}});draw()
  };draw()
 }else if(i===3){
  let stream,ctx,analyser,bin,manual=false,energy=0,phase=0
  function stop(){
   stream?.getTracks().forEach(t=>t.stop());stream=null;if(ctx&&ctx.state!=='closed')ctx.close();ctx=null;analyser=null
  }
  cleanup=stop
  const desc='Esfera reativa ao som. Use o sinal de teste ou ative o microfone. O áudio é analisado nesta aba, sem gravação ou envio.'
  output.textContent=desc
  const signal=control('Sinal de teste',()=>{stop();manual=!manual;mic.textContent='Usar microfone';signal.textContent=manual?'Parar sinal':'Sinal de teste';output.textContent=manual?'Pulso sintético ativo. A amplitude controla a expansão da esfera.':desc},true)
  const mic=control('Usar microfone',async()=>{
   if(stream){stop();mic.textContent='Usar microfone';output.textContent=desc;return}
   let ac
   try{
    mic.disabled=signal.disabled=true
    ac=new AudioContext();await ac.resume()
    if(ended){ac.close();return}
    const source=await navigator.mediaDevices.getUserMedia({audio:true})
    if(ended){source.getTracks().forEach(t=>t.stop());ac.close();return}
    ctx=ac;stream=source;manual=false;signal.textContent='Sinal de teste'
    analyser=ctx.createAnalyser();analyser.fftSize=512;bin=new Uint8Array(512)
    ctx.createMediaStreamSource(stream).connect(analyser)
    mic.textContent='Desligar microfone';output.textContent='Microfone ativo. Fale para alterar a forma. Fechar a simulação também desliga o microfone.'
   }catch{if(ac&&ac.state!=='closed')ac.close();stop();output.textContent='Microfone indisponível. Experimente o sinal de teste.'}
   finally{mic.disabled=signal.disabled=false}
  })
  function sphere(now){
   if(ended)return
   surface()
   let v=manual?.15+.8*Math.pow(Math.sin(now*.005),6):0
   if(analyser){
    analyser.getByteTimeDomainData(bin);let sum=0
    for(let x of bin)sum+=(x-128)**2
    v=Math.min(1,Math.sqrt(sum/512)/15)
   }
   energy+=(v-energy)*.36
   if(activeMotion)phase=now*.00055
   const R=83+(activeMotion?energy*27:0)
   glow(c,336,139,R*1.54,'#00ceb9',.23)
   for(let j=0;j<4200;j++){
    let y=j/2100-1,t=j*2.39996+phase,s=Math.sqrt(1-y*y),r=R+Math.sin(8*y+Math.cos(t*4)+phase*4)*(6+(activeMotion?energy*10:0))
    c.fillStyle=Math.sin(t)>0?mint:blue
    c.globalAlpha=.56+.42*Math.sin(t)
    c.fillRect(336+Math.cos(t)*s*r,140+y*r,1.7,1.7)
   }
   c.globalAlpha=1
   for(let j=0;j<36;j++){
    let height=3+energy*67*(.58+.42*Math.sin(j*3.3+phase*10))
    for(let t of [-1,1])rect(335+t*(150+4*j),140-height/2,2,height,mint)
   }
   if(activeMotion||manual||analyser)loop=requestAnimationFrame(sphere)
   else loop=requestAnimationFrame(recheck)
  }
  function recheck(now){if(manual||analyser)sphere(now);else loop=requestAnimationFrame(recheck)}
  sphere(0)
 }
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
