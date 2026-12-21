'use strict'
const $=id=>document.getElementById(id), PI=Math.PI, tau=PI*2
function randomSeed(n){return ()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)}
function line(c,pts,color,w=1){
 c.beginPath();for(let [x,y] of pts)c.lineTo(x,y);c.strokeStyle=color;c.lineWidth=w;c.stroke()
}
function glow(c,x,y,r,color,alpha=1){
 c.save();c.globalAlpha*=alpha
 const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00')
 c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore()
}
function ground(){
 const cv=$('terrain'),ctx=cv.getContext('2d'),w=window.innerWidth,h=window.innerHeight,dpr=Math.min(1.5,devicePixelRatio)
 cv.width=w*dpr;cv.height=h*dpr;ctx.scale(dpr,dpr)
 const r=randomSeed(93)
 for(let j=0;j<Math.floor(w*h/1700);j++){
  let x=r()*w,y=r()*h,v=r()
  ctx.fillStyle=v>.92?'#78faff80':'#6fd6ff3d'
  if(x<w*.4&&y<h*.76)ctx.globalAlpha=.42;else ctx.globalAlpha=1
  ctx.fillRect(x,y,v+0.45,v+0.45)
 }
 ctx.globalAlpha=1
 for(let n=0;n<2;n++){
  const grad=ctx.createLinearGradient(0,0,w,0)
  grad.addColorStop(0,n?'#2cafbe29':'#32b3cc41');grad.addColorStop(.38,'#23a9bb08');grad.addColorStop(.84,'#22b7ca12');grad.addColorStop(1,n?'#27d3e045':'#28b6ca2c')
  for(let j=0;j<39;j++){
   ctx.beginPath()
   for(let px=-10;px<=w+10;px+=6){
    let x=px/w,t=j/39
    let v=.885+.14*t+.052*Math.sin(11*x-2*t)+.036*Math.cos(20*x+t*.93)+.009*Math.cos(x*35-3*t)
    if(n)v=.08+.245*t+.14*Math.cos(10*x+t*3)+.042*Math.sin(24*x-t*4)+.035*Math.cos(x*16+t*3)
    ctx.lineTo(px,h*v)
   }
   ctx.strokeStyle=grad;ctx.lineWidth=.7;ctx.stroke()
  }
 }
}
// The six paths and the seven keyboard controls share the same layout.
const topology=$('topology'), devices=[...topology.querySelectorAll('.device')]
let activeMotion=!matchMedia('(prefers-reduced-motion: reduce)').matches
let onScreen=true
function syncNetwork(){
 const paused=!activeMotion||!onScreen||document.hidden||$('home').hidden||document.querySelector('dialog').open
 topology.classList.toggle('paused',paused)
 document.dispatchEvent(new Event('nocchange'))
}
for(const wire of topology.querySelectorAll('path')){
 const pulse=wire.cloneNode()
 pulse.classList.add('pulse')
 pulse.style.animationDelay=(-.37-Number(wire.dataset.id)*.82)+'s'
 pulse.style.animationDuration=(wire.getTotalLength()/105+.65)+'s'
 wire.after(pulse)
}
function highlight(device){
 const id=device?.dataset.go
 for(const path of topology.querySelectorAll('path')){
  path.classList.toggle('active',id==='work'||'project'+path.dataset.id===id)
 }
}
for(const device of devices){
 device.addEventListener('pointerenter',()=>highlight(device))
 device.addEventListener('pointerleave',()=>highlight(null))
 device.addEventListener('focus',()=>highlight(device))
 device.addEventListener('blur',()=>highlight(null))
 device.addEventListener('keydown',e=>{
  const keys={ArrowRight:[1,0],ArrowLeft:[-1,0],ArrowDown:[0,1],ArrowUp:[0,-1]}
  if(!Object.hasOwn(keys,e.key)||e.altKey||e.metaKey||e.ctrlKey)return
  const [x,y]=keys[e.key]
  let best,score=Infinity
  for(const other of devices){
   const dx=other.offsetLeft-device.offsetLeft,dy=other.offsetTop-device.offsetTop
   const along=x*dx+y*dy,perp=Math.abs(x*dy-y*dx)
   if(along>1&&perp<1.5*along&&along+1.4*perp<score){best=other;score=along+1.4*perp}
  }
  if(best){e.preventDefault();best.focus()}
 })
}
if('IntersectionObserver' in window){
 new IntersectionObserver(([entry])=>{onScreen=entry.isIntersecting;syncNetwork()}).observe(topology)
}
document.addEventListener('visibilitychange',syncNetwork)
let timer
window.addEventListener('resize',()=>{clearTimeout(timer);timer=setTimeout(ground,140)})
ground()
function spark(c,x,y,color,k=1){
 glow(c,x,y,8*k,color,.38);glow(c,x,y,3*k,color,.91)
 c.fillStyle='#e2ffff';c.beginPath();c.arc(x,y,k,0,tau);c.fill()
}
