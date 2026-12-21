'use strict'
;(()=>{
 const earth=$('earth'),canvas=$('sphere'),c=canvas.getContext('2d'),pin=$('place')
 const RAD=PI/180,rand=randomSeed(46),R=284,CX=413,CY=348
 const base=[-45.26,-21.7]
 // Decorative network paths. Only the home point represents a portfolio location.
 const ends=[[-42,63],[-98,37],[-87,1],[-75,-47],[4,45],[-8,35],[15,5],[16,-41],[46,29],[-19,64],[-83,-3]]
 function xyz(lon,lat){
  lon*=RAD;lat*=RAD
  return [Math.sin(lon)*Math.cos(lat),-Math.sin(lat),Math.cos(lon)*Math.cos(lat)]
 }
 const home=xyz(...base)
 const routes=ends.map((end,i)=>{
  const b=xyz(...end),steps=[]
  for(let k=0;k<=64;k++){
   const f=k/64,q=b.map((n,j)=>home[j]*(1-f)+n*f)
   const r=(1+(.18+.07*(i%4))*Math.sin(PI*f))/Math.hypot(...q)
   steps.push(q.map(n=>n*r))
  }
  return steps
 })
 const dots=[],grid=[],stars=Array.from({length:350},()=>[rand()*tau,290+rand()**2*91,rand(),rand()])
 function geography(){
  const map=document.createElement('canvas')
  map.width=1440;map.height=720
  const m=map.getContext('2d')
  for(const p of landPolygons){
   m.beginPath()
   for(const [lon,lat] of p)m.lineTo((180+lon)*4,(90-lat)*4)
   m.closePath();m.fill()
  }
  const pixels=m.getImageData(0,0,map.width,map.height).data
  for(let lat=-85;lat<86;lat+=.92){
   const step=.92/Math.cos(lat*RAD)
   for(let lon=-180+rand()*step;lon<180;lon+=step){
    const alpha=pixels[4*(Math.floor((90-lat)*4)*1440+Math.floor((180+lon)*4))+3]
    if(alpha>86) dots.push(...xyz(lon,lat),rand())
   }
  }
  for(let lat=-75;lat<=75;lat+=15)grid.push(Array.from({length:181},(_,j)=>xyz(j*2,lat)))
  for(let lon=-180;lon<180;lon+=15)grid.push(Array.from({length:91},(_,j)=>xyz(lon,j*2-90)))
 }
 let angle=-35,target=-35,time=0,held=null,ready=false
 function circle(x,y,r){c.beginPath();c.arc(x,y,r,0,tau)}
 function draw(){
  if(!ready){geography();ready=true}
  const yaw=(angle+Math.sin(time*.23)*5)*RAD,co=Math.cos(yaw),si=Math.sin(yaw)
  const tilt=-.16,ct=Math.cos(tilt),st=Math.sin(tilt)
  function project([x,y,z]){
   const u=x*co-z*si
   return [CX+(u*ct-y*st)*R,CY+(y*ct+u*st)*R,z*co+x*si]
  }
  c.setTransform(canvas.width/826,0,0,canvas.height/700,0,0)
  c.clearRect(0,0,826,700)
  const halo=c.createRadialGradient(CX,CY,R-2,CX,CY,380)
  halo.addColorStop(0,'#13ffdf55');halo.addColorStop(.11,'#0bdfcf2c');halo.addColorStop(.44,'#007c9220');halo.addColorStop(1,'#00447700')
  circle(CX,CY,380);c.fillStyle=halo;c.fill()
  for(const [a,r,w,l] of stars){
   const t=a+time*.009*w
   c.fillStyle='#71fced';c.globalAlpha=.15+l*.63
   c.fillRect(CX+Math.cos(t)*r,CY+Math.sin(t)*r,w*2+.25,w*2+.25)
  }
  c.globalAlpha=1
  circle(CX,CY,R)
  const sea=c.createRadialGradient(375,309,12,CX,CY,R)
  sea.addColorStop(0,'#03191f');sea.addColorStop(.52,'#03222c');sea.addColorStop(.89,'#073743');sea.addColorStop(.98,'#0b5965');sea.addColorStop(1,'#1fa3a1')
  c.fillStyle=sea;c.fill()
  c.strokeStyle='#61fff1aa';c.lineWidth=1.35;c.stroke()
  c.strokeStyle='#3edac838';c.lineWidth=.83;c.beginPath()
  for(const segment of grid){
   let pen=false
   for(const p of segment){
    const [x,y,z]=project(p)
    if(z>0){if(pen)c.lineTo(x,y);else c.moveTo(x,y)}
    pen=z>0
   }
  }
  c.stroke()
  // Orthographic projection of a uniformly sampled dot cloud, with limb shading.
  const palette=['#1da8b9','#31c8cd','#28e2c2','#5af2ce','#a8ffef']
  for(let j=0;j<dots.length;j+=4){
   const x=dots[j],y=dots[j+1],z=dots[j+2],l=dots[j+3],depth=z*co+x*si
   if(depth<0)continue
   const u=x*co-z*si,px=CX+(u*ct-y*st)*R,py=CY+(y*ct+u*st)*R
   const size=(1.12+1.89*l)*(.55+depth*.54)
   c.fillStyle=palette[Math.min(4,Math.floor(l*3.25+.7-.58*u))]
   c.globalAlpha=.42+.54*l
   c.fillRect(px-size/2,py-size/2,size,size)
  }
  c.globalAlpha=1
  const focus=routeFocus[step]
  const occupied=[]
  routes.forEach((arc,i)=>{
   const live=focus===i,shade=i%3===1?'#36c9ff':'#59ffcd'
   const pts=arc.map(project)
   c.beginPath();let pen=false
   for(const [x,y,z] of pts){
    if(z<0&&Math.hypot(x-CX,y-CY)<R){pen=false;continue}
    if(pen)c.lineTo(x,y);else c.moveTo(x,y)
    pen=true
   }
   c.strokeStyle=live?'#c1fff4':shade;c.lineWidth=live?2.6:1.3;c.globalAlpha=live?.98:step===0?.68:.36
   c.shadowBlur=live?12:4;c.shadowColor=shade;c.stroke();c.shadowBlur=0;c.globalAlpha=1
   const [dx,dy,dz]=pts[64]
   const spot=markers.get(i)
   if(spot){
    // Keep targets together with their projected positions as the earth rotates.
    const occluded=dz<.08
    spot.hidden=occluded
    if(!occluded){
     spot.style.left=dx/826*100+'%';spot.style.top=dy/700*100+'%'
     occupied.push([dx,dy,spot])
    }
   }
   if(dz>0){
    spark(c,dx,dy,shade,live?3:1.8)
    if(live){circle(dx,dy,10+4*Math.sin(4*time));c.strokeStyle='#a7ffdfbd';c.lineWidth=1.3;c.stroke()}
   }
   for(let dot=0;dot<(live?3:1);dot++){
    const t=((time*(.19+.027*(i%5))+i*.311+dot/3)%1)*64,k=Math.floor(t),a=pts[k],b=pts[k+1]
    if(a[2]>.01)spark(c,a[0]+(b[0]-a[0])*(t-k),a[1]+(b[1]-a[1])*(t-k),shade,live?2.6:1.52)
   }
  })
  const [x,y,z]=project(home)
  pin.hidden=z<.1||!photo.hidden
  origin=z>0?[x,y]:null
  points=occupied
  if(!pin.hidden){
   pin.classList.toggle("flipped",x>440)
   pin.style.left=x/826*100+'%';pin.style.top=y/700*100+'%'
  }
  if(z>0){
   glow(c,x,y,40,'#55ffbd',.37);spark(c,x,y,'#76ffca',4.7)
   for(const r of [10,19+Math.sin(time*3)*4]){
    circle(x,y,r);c.strokeStyle='#88ffddaf';c.lineWidth=1.45;c.stroke()
   }
  }
 }
 function resize(){
  if(!canvas.clientWidth)return
  const width=Math.min(1660,Math.round(canvas.clientWidth*Math.min(2.2,devicePixelRatio*1.32)))
  if(width!==canvas.width){canvas.width=width;canvas.height=Math.round(width/1.18)}
 }
 const stages=[
  ['Início'],
  ['Infraestrutura de TI','Desde 2021','Escola de Sargentos das Armas','Na ESA, trabalho com redes, servidores Linux e Windows, monitoramento e suporte. Concluí minha graduação em Análise e Desenvolvimento de Sistemas em 2026.','career','Ver experiência'],
  ['Migração Kubuntu','Kubuntu','Mais de 300 estações','Liderei a migração para Linux mantendo a autenticação no Active Directory. Automatizei a configuração dos nomes das máquinas, das políticas de grupo e das impressoras.','project0'],
  ['Sala Vanguardeira','Sala Vanguardeira','Mais de 60 TV Boxes reaproveitadas','Participei da transformação de TV Boxes em estações Linux para um laboratório de ensino. Preparei os dispositivos, configurei a rede e testei a conectividade.','project2'],
  ['Sistema de Selos','Sistema de Selos','Controle de acesso veicular','Desenvolvi um sistema em Django para consultar selos por QR Code, acompanhar ocorrências e revisar leituras de placas.','project1'],
  ['Mapa CFTV','Mapa CFTV','Cobertura e pontos cegos','Criei um mapa offline para visualizar o campo de visão das câmeras e auditar acessos. Você pode simular uma falha com dados fictícios.','project4'],
  ['Sentinela','Sentinela','IA local para suporte técnico','Montei um ambiente com Docker, Ollama e Open WebUI. Em laboratório, testei consultas à API do Zabbix para apoiar o diagnóstico de incidentes.','project3'],
  ['Lâmina Rubra','Lâmina Rubra','Desenvolvimento em Kotlin e libGDX','Fora da infraestrutura, desenvolvi um motor para executar um jogo J2ME no Windows, Linux e Android com os arquivos originais do jogador.','project5'],
  ['Contato','Vamos conversar?','Infraestrutura, redes e automação','Estou em Três Corações, Minas Gerais. Entre em contato para conversar sobre os projetos ou oportunidades em TI.','contact','Contato']
 ]
 const routeFocus=[-1,0,1,2,4,6,7,3,-1],directions=[-35,-40,-54,-51,-23,-20,-18,-50,-35]
 const photo=$('photo'),openPhoto=$('openPhoto'),orb=$('orb'),spots=$('spots')
 const markers=new Map()
 let points=[],origin=null
 const small=matchMedia('(max-width:600px)')
 const previews=[
  null,
  ['img/registro/lab-implantado.webp','Laboratório de informática da ESA','Experiência na ESA','brief'],
  [SERVICES[0].cover,'Ilustração da migração das estações para Kubuntu',titles[0],'network'],
  [SERVICES[2].cover,'Estações Linux no laboratório da Sala Vanguardeira',titles[2],'chip'],
  [SERVICES[1].cover,'Ilustração do sistema de gestão de selos veiculares',titles[1],'scan'],
  [SERVICES[4].cover,'Demonstração com dados fictícios de cobertura de câmeras',titles[4],'camera'],
  [SERVICES[3].cover,'Ilustração do assistente de IA local',titles[3],'audio'],
  [SERVICES[5].cover,'Captura do projeto Lâmina Rubra',titles[5],'game'],
  ['img/luis-florencio.webp','Retrato de Luis O. Florencio','Luis O. Florencio','person']
 ]
 for(let n=1;n<8;n++){
  const [, ,name,glyph]=previews[n],b=document.createElement('button')
  b.type='button';b.className='spot';b.dataset.step=n
  b.setAttribute('aria-label','Mostrar '+name);b.setAttribute('aria-controls','photo')
  b.innerHTML=icon(glyph)+'<span>'+name+'</span>'
  b.onclick=()=>show(n)
  markers.set(routeFocus[n],b);spots.append(b)
 }
 pin.onclick=()=>show(8)
 function preview(){
  const info=previews[step]
  photo.hidden=!info
  earth.classList.toggle('showing',!!info)
  const fromGlobe=orb.contains(document.activeElement)
  orb.inert=!!info&&small.matches
  for(const [i,button] of markers)button.setAttribute('aria-pressed',String(i===routeFocus[step]))
  if(!info)return
  const [url,alt,name]=info
  const image=$('shot')
  image.alt=alt;image.src=url
  photo.classList.toggle('portrait',step===8)
  $('photoName').textContent=name
  $('photoAction').innerHTML=(stages[step][5]||'Abrir projeto')+icon('back')
  openPhoto.dataset.go=stages[step][4]
  openPhoto.setAttribute('aria-label','Abrir detalhes · '+name)
  if(activeMotion)photo.animate([{opacity:0,transform:'translateX(12px)'},{opacity:1,transform:'none'}],{duration:270,easing:'ease-out'})
  if(orb.inert&&fromGlobe)openPhoto.focus({preventScroll:true})
 }
 function dismiss(){
  if(photo.hidden)return
  playing=false;updatePlayer()
  photo.hidden=true;earth.classList.remove('showing');orb.inert=false
  const spot=markers.get(routeFocus[step])
  sync()
  if(spot&&!spot.hidden)spot.focus({preventScroll:true})
  else play.focus({preventScroll:true})
 }
 $('hidePhoto').onclick=dismiss
 small.addEventListener('change',()=>{orb.inert=!photo.hidden&&small.matches})
 const slide=$('slide'),intro=$('intro'),play=$('playTour'),steps=$('steps')
 let step=0,playing=false,elapsed=0,raf=0,last=0,visible=true
 const duration=10500
 const ticks=stages.map(([label],i)=>{
  const button=document.createElement('button')
  button.title=label;button.setAttribute('aria-label','Etapa '+(i+1)+' de '+stages.length+' · '+label)
  button.onclick=()=>show(i)
  steps.append(button);return button
 })
 function updatePlayer(){
  const resume=elapsed>0||(step>0&&step<stages.length-1)
  play.innerHTML=icon(playing?'pause':'play')+(playing?'Pausar':resume?'Continuar':step===stages.length-1?'Recomeçar':'Apresentação')
  play.setAttribute('aria-label',playing?'Pausar apresentação':resume?'Continuar apresentação':step===stages.length-1?'Recomeçar apresentação':'Iniciar apresentação')
  steps.style.setProperty('--elapsed',playing||elapsed?elapsed/duration:1)
 }
 function show(index,automatic=false){
  if(!automatic)playing=false
  step=(index+stages.length)%stages.length;elapsed=0
  if(step===stages.length-1)playing=false
  target=directions[step]+Math.round((angle-directions[step])/360)*360
  if(!activeMotion)angle=target
  const [name,title,sub,desc,id,label]=stages[step]
  intro.hidden=!!step;slide.hidden=!step
  if(step){
   const counter=String(step+1).padStart(2,'0')+' / '+String(stages.length).padStart(2,'0')
   const kind=step===1?'Experiência':step===8?'Contato':'Projeto'
   slide.innerHTML='<span class="eyebrow">'+counter+' · '+kind+'</span><h1>'+title+'<span aria-hidden="true">_</span></h1><h2>'+sub+'</h2><p>'+desc+'</p><div class="buttons">'+action(id,label||'Abrir projeto',step===8?'mail':step===1?'brief':'grid','btn primary')+(step===8?link('curriculo.html','Currículo','file'):action('home','Início','back'))+'</div>'
  }
  if(activeMotion&&!$('home').hidden)(step?slide:intro).animate([{opacity:.1,transform:'translateY(11px)'},{opacity:1,transform:'none'}],{duration:390,easing:'ease-out'})
  ticks.forEach((b,i)=>{b.classList.toggle('past',i<step);if(i===step)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current')})
  preview();updatePlayer();sync()
 }
 function tick(now){
  raf=0
  if(now-last>=(canvas.width<650?42:33)){
   const delta=last?now-last:0,dt=Math.min(delta,125);last=now
   if(playing){
    elapsed+=delta
    if(elapsed>=duration){show(step+1,true);return}
    steps.style.setProperty('--elapsed',elapsed/duration)
   }
   if(activeMotion){
    if(!held)time+=dt*.001
    angle+=(target-angle)*Math.min(1,.0045*dt);draw()
   }
  }
  if(playing||activeMotion)raf=requestAnimationFrame(tick)
 }
 function sync(){
  cancelAnimationFrame(raf);raf=0;last=0
  if($('home').hidden||$('tour').hidden||win.open||!visible||document.hidden)return
  resize();draw()
  if(playing||activeMotion)raf=requestAnimationFrame(tick)
 }
 function layout(autoplay=false){
  const network=location.hash==='#rede'
  $('scene').hidden=!network;$('tour').hidden=network
  // Start only on arrival at the public globe. Keep deliberate pauses and
  // direct navigation to the network or recruiter view under visitor control.
  playing=autoplay===true&&activeMotion&&!network&&!$('home').hidden
  show(0,playing)
 }
 $('priorSlide').onclick=()=>show(step-1)
 $('nextSlide').onclick=()=>show(step+1)
 play.onclick=()=>{
  if(step===stages.length-1)show(0)
  playing=!playing;updatePlayer();sync()
 }
 $('seeNetwork').onclick=()=>{
  history.replaceState(null,'',location.pathname+location.search+'#rede')
  layout();menu(false);devices[0].focus({preventScroll:true})
 }
 $('seeEarth').onclick=()=>{historyMode(false);layout();play.focus({preventScroll:true})}
 window.addEventListener('hashchange',layout)
 $('immersive').addEventListener('click',layout)
 document.addEventListener('click',e=>{
  if(e.target.closest('[data-go="home"]'))layout()
 })
 document.addEventListener('keydown',e=>{
  if(e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||$('home').hidden||$('tour').hidden||win.open)return
  if(e.key==='Escape'&&!photo.hidden){dismiss();return}
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();show(step+(e.key==='ArrowLeft'?-1:1))}
 })
 orb.onpointerdown=e=>{
  if(e.button!==0||!e.isPrimary)return
  held={x:e.clientX,y:e.clientY,start:angle,id:e.pointerId,moved:false}
  if(playing){playing=false;updatePlayer()}
 }
 orb.onpointermove=e=>{
  if(!held||held.id!==e.pointerId)return
  const delta=e.clientX-held.x
  if(!held.moved&&Math.hypot(delta,e.clientY-held.y)<7)return
  if(!held.moved){held.moved=true;orb.setPointerCapture(e.pointerId)}
  angle=target=held.start-delta*165/canvas.getBoundingClientRect().width
  if(!activeMotion)draw()
 }
 orb.onpointerup=e=>{
  if(!held||held.id!==e.pointerId)return
  const {moved}=held;held=null
  if(moved||e.target!==canvas)return
  const box=canvas.getBoundingClientRect()
  const px=826*(e.clientX-box.left)/box.width,py=700*(e.clientY-box.top)/box.height
  if(Math.hypot(px-CX,py-CY)>R+14)return
  const hit=points.find(([x,y])=>Math.hypot(x-px,y-py)<33)
  if(hit)show(Number(hit[2].dataset.step))
  else if(origin&&Math.hypot(px-origin[0],py-origin[1])<26)show(8)
  else show(step+1)
 }
 orb.onpointercancel=orb.onlostpointercapture=()=>{held=null}
 document.addEventListener('nocchange',()=>{
  if(playing&&(win.open||$('home').hidden||!activeMotion)){playing=false;updatePlayer()}
  sync()
 })
 new ResizeObserver(sync).observe(earth)
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(earth)
 layout(true)
})()
