// The background is a paper landscape. Redraw it when the size of the page changes.
;(() => {
'use strict'
const canvas=document.querySelector('#world')
const ctx=canvas.getContext('2d',{alpha:false})
const {min,max,sin,cos,PI}=Math
let seed=64558
const r=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
const cream='#fffef0', ink='#324a5e'
const work=document.body.classList.contains('work')
function put(x,y,s=1,a=0){ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.scale(s,s)}
function out(){ctx.restore()}
function path(d,c,edge,width=2){
 const p=typeof d==='string'?new Path2D(d):d
 if(c){ctx.fillStyle=c;ctx.fill(p)}
 if(edge){ctx.strokeStyle=edge;ctx.lineWidth=width;ctx.lineJoin='round';ctx.lineCap='round';ctx.stroke(p)}
 return p
}
function dot(x,y,w,h,c,a=0){const p=new Path2D();p.ellipse(x,y,w,h,a,0,PI*2);path(p,c);return p}
function line(d,c,w){path(d,null,c,w)}
function grad(y0,y1,...stops){
 const a=ctx.createLinearGradient(0,y0,0,y1)
 stops.forEach((v,i)=>a.addColorStop(i/(stops.length-1),v))
 return a
}
function hatch(p,x,y,w,h,n,tilt=-.28){
 ctx.save();ctx.clip(p)
 for(let i=0;i<n;i++){
   const u=x+r()*w,b=y+r()*h,l=10+r()*67
   const pen=new Path2D()
   pen.moveTo(u,b);pen.quadraticCurveTo(u+l*.52,b+l*tilt*.43+1,u+l,b+l*tilt)
   line(pen,i%3?'#fffdd934':'#2563620e',.4+r()*4)
 }
 out()
}
function cloud(x,y,size,rotation){
 put(x,y,size,rotation)
 const d='M-116 13Q-144 11-132-10Q-124-27-99-23C-103-55-72-74-47-59C-27-118 50-105 55-56C85-77 113-50 105-31C146-28 151 11 119 13Q46 18-10 15Q-76 17-116 13Z'
 ctx.save();ctx.translate(0,8);path(d,'#74b6db3b');out()
 const p=path(d,grad(-88,15,'#fffef4','#fffef3','#e2f4f4'),cream,4)
 hatch(p,-155,-90,280,128,142,-.08)
 line('M31-83Q49-69 47-53 M69-55Q88-61 96-41 M-104-11Q-85-25-73-12 Q-52-25-33-6','#c9e8ea',3)
 line('M-112 6L-71 6M69 8L114 5','#fffdf5',3)
 out()
}
function puff(x,y,s,col,edge){
 put(x,y,s)
 const p=new Path2D();p.moveTo(0,-1)
 for(let i=0;i<14;i++){let a=PI*2*i/14-PI/2,b=a+PI/14
 p.quadraticCurveTo(1.12*cos(b),1.12*sin(b),cos(b+PI/14),sin(b+PI/14))}
 p.closePath()
 path(p,col,edge,.061);out();return p
}
function sun(x,y,s){
 put(x,y,s,-.13)
 for(let i=0;i<13;i++){
  ctx.rotate(Math.PI*2/13)
  const p=new Path2D();p.moveTo(-1,-58);p.lineTo(r()*5-3,-70-r()*13)
  line(p,'#ef9a25',7.5)
  ctx.save();ctx.translate(1,1);line(p,'#ffc13e',4);out()
 }
 const p=dot(0,0,49,47,'#ffd33d')
 line(p,'#f89c23',4)
 hatch(p,-81,-53,140,120,125,-.52)
 line('M-36-20Q-32-33-13-38','#fff5af',4)
 dot(-17,-2,3.5,6,ink);dot(17,-3,3.5,6,ink)
 dot(-30,10,8,5,'#ff8a64',.13);dot(30,8,8,5,'#ff8a64',-.23)
 line('M-8 10Q0 22 10 9',ink,3.8)
 out()
}
function plane(x,y,s){
 put(x,y,s,-.14)
 ctx.save();ctx.setLineDash([6,9])
 line('M-31 27C-80 113-130 7-107 9C-76 12-106 89-205 70','#527f99',2.6)
 out()
 path('M-77-14L69-43L-24 54-29 17Z','#fff1d0',ink,3.4)
 path('M-29 18L69-43L-13 28-24 54Z','#ed7566',ink,3.1)
 const p=path('M-13 28L69-43L23 58Z','#fb957e',ink,3.5)
 hatch(p,-29,-55,111,134,86,.2)
 path('M-77-14L69-43L-29 17Z','#ffb197',ink,3)
 line('M-57-11L21-28M-4 29L18 47','#ffe4be',3.4);out()
}
function glint(x,y,s,c,a=.14){
 put(x,y,s,a)
 path('M0-14Q2-2 12 0Q2 1 0 15Q-2 1-11 0Q-2-2 0-14Z',c,c,2);out()
}
function grass(x,y,s,c,a){
 put(x,y,s,a);path('M0 0Q-22 0-31-24Q-8-23 0-5Q-11-42 0-54Q15-44 6-9Q21-37 38-27Q30-4 0 0',c)
 out()
}
function blade(x,y,s,c,a){
 put(x,y,s,a)
 const p=path('M0 0C-47-28-31-99-13-109Q8-122 21-86Q38-46 0 0',c)
 hatch(p,-50,-113,71,126,44,.47)
 line('M0-3Q5-44-6-71','#f6fdac82',3.3)
 out()
}
function bloom(x,y,angle,scale,c,face=false){
 put(x,y,scale,angle)
 line('M0 6Q10-66 0-136','#26765e',7)
 path('M3-42Q-37-41-53-81Q-9-85 3-42 M6-25Q19-78 58-65Q54-34 6-25','#59ad64','#32835c',2.5)
 line('M5-31L43-57M-2-46L-32-67','#95d765',2.7)
 ctx.translate(0,-137)
 for(let j=0;j<7;j++){
  ctx.rotate(PI*2/7);let a=dot(0,-29,14,21,c,.05)
  hatch(a,-30,-50,46,53,19,-.51)
 }
 const d=dot(0,0,face?24:18,face?23:17,'#ffc43e')
 line(d,'#f3a337',2.6);dot(-7,-7,5,3,'#ffe987',-.39)
 if(face){
  dot(-8,-2,2,3,ink);dot(8,-2,2,3,ink)
  line('M-4 5Q1 10 5 5',ink,2.6)
 }
 out()
}
function butterfly(x,y,s,a){
 put(x,y,s,a)
 path('M0-4C-4-42-41-40-22-6C-53 4-16 29 1 8C28 27 43 2 22-5C41-42 9-38 0-4Z','#ff9479','#b95851',2.7)
 dot(-17,-17,6,9,'#ffdc72',-.5);dot(17,-17,6,9,'#ffdc72',.5)
 dot(-14,5,4,4,cream);dot(14,5,4,4,cream)
 dot(0,0,4,13,ink);line('M-1-9Q-3-23-11-20 M1-9Q6-25 12-21',ink,2.5)
 out()
}
function edgeFlowers(x,h,k,side){
 put(x,h,k);ctx.scale(side,1)
 for(let j=0;j<24;j++){
  const u=j*12
  blade(u-20,31,.67+.66*r()-.0014*u,j%3===0?'#4db388':j%3===1?'#299f86':'#8ac95a',r()*1.5-.66)
 }
 for(let j=0;j<18;j++)grass(20+r()*272,12-r()*55,.51+r()*.63,j%2?'#77c846':'#359c75',r()*1.4-.7)
 bloom(51,8,-.06,1.26,side===1?'#fff7db':'#ff8682',true)
 bloom(98,15,.35,.89,side===1?'#ff7e7b':'#ffdc76')
 bloom(158,10,.46,.62,side===1?'#fff0b9':'#fff9ea')
 out()
}
function paint(){
 const W=document.documentElement.clientWidth,H=Math.round(document.body.getBoundingClientRect().height)
 if(W<1||H<1)return
 const ratio=min(2,devicePixelRatio||1,Math.sqrt(5e6/W/H)),small=W<=760,k=small?min(W/568,.84):min(W/1410,H/860,1.4)
 canvas.width=Math.ceil(W*ratio);canvas.height=Math.ceil(H*ratio);canvas.style.height=H+'px'
 ctx.scale(ratio,ratio);seed=6731
 ctx.fillStyle=grad(0,H,'#a4def6','#d1f2fc','#fef8dc','#f8eeb5')
 ctx.fillRect(0,0,W,H)
 const glow=ctx.createRadialGradient(W*.48,H*.32,20,W*.48,H*.32,W*.55)
 glow.addColorStop(0,'#fffdecaa');glow.addColorStop(1,'#effafa00');ctx.fillStyle=glow;ctx.fillRect(0,0,W,H)
 for(let j=0;j<235;j++){
   let u=r()*W,v=r()*H*.66
   dot(u,v,10+r()*128,r()*4,'#fffde518',-.15)
 }
 if(!small){
   const a=min(H*.214,250)
   sun(W*.128,a-7*k,k*.94)
   cloud(W*.032,a+101*k,k*1.15,-.035)
   cloud(W*.233,a+69*k,k*.48,.045)
   cloud(W*.994,H*.37,k*1.57,.018)
   plane(W*.872,a,k*.92)
   cloud(W*.665,13*k,k*.68,-.01)
   cloud(W*.278,-1*k,k*.88,.034)
   cloud(W*.018,H*.59,k*.78,.022)
   for(const [x,y,s] of [[.205,.17,.84],[.238,.09,.49],[.787,.13,.82],[.956,.20,.76],[.83,.083,.53],[.15,.32,.4],[.913,.53,.8],[.052,.47,.92]])
     glint(x*W,y*H,s*k,s>.8?'#ffbf34':cream)
   if(!work)butterfly(W*.07,H*.635,.86*k,-.39)
 }else{
   cloud(-13,H*.183,1.02*k,.03);cloud(W+30,H*.265,k*1.33,-.09)
   cloud(W*.03,H*.599,1.2*k,0);cloud(W*.98,H*.63,k,-.03)
   sun(W*.5,51*k,k*.51)
   for(const [x,y,s] of [[.36,.067,.82],[.87,.21,.8],[.08,.39,.7],[.93,.54,1],[.041,.78,.89]])glint(W*x,H*y,k*s,'#ffbb32')
 }
 // Layers of soft crayon, with the nearest flowers reaching over the hill.
 const foot=work&&small?88:small?146:236
 const baseline=H-foot*k
 for(let j=0;j<3;j++){
   const m=small?W*.31:W*.185
   const hill=x=>baseline+k*(j*66+sin(x/m+j*2.82)*26+cos(x*2.2/m+j*.99)*11+(.5-Math.abs(.5-x/W))*(small?102:245))
   const p=new Path2D()
   p.moveTo(-7,H+8)
   for(let x=-7;x<W+13;x+=7)p.lineTo(x,hill(x)+r()*2.1)
   p.lineTo(W+7,H+12);p.closePath()
   const c=['#9edab2','#afe077','#77c988'][j]
   path(p,grad(baseline+j*70*k,H+10,c,['#72bd94','#8aca56','#58b786'][j]))
   hatch(p,-80,baseline-38,W+80,H-baseline+51,W*1.55,-.21)
   for(let i=0;i<W*.1;i++){
    const x=r()*W,y=hill(x)+k*r()*86
    if(j===0)dot(x,y,k*(21+r()*12),k*(18+r()*14),c)
    else if(i%4)grass(x,y,(r()*.27+.17)*k,'#3e936562',r()-.7)
    else {dot(x,y,k*4,k*4,i%3===0?'#ff9d66':cream);dot(x,y,k*1.7,k*2,'#ffb532')}
   }
 }
 const b=k*(small?.68:.98)
 edgeFlowers(0,H,b,1);edgeFlowers(W,H,b,-1)
 if(!small) {
  ctx.save();ctx.translate(W*.5,H-k*55);ctx.scale(k,k);ctx.setLineDash([5,9])
  line('M-242 22Q-170-9-129 4C-70 24-62-40-102-26C-133-6-65 41 11 13Q88-10 123-7','#3d857d',2.4)
  ctx.restore()
  butterfly(W*.5+k*151,H-k*66,.82*k,.56)
 }else if(!work)butterfly(W*.48,H-k*80,.9*k,.44)
}
const texture=document.createElement('canvas')
texture.width=texture.height=246
const g=texture.getContext('2d'),grain=g.createImageData(246,246)
for(let n=0;n<grain.data.length;n+=4){
 let c=40+Math.floor(156*r())
 grain.data[n]=c;grain.data[n+1]=c*.93;grain.data[n+2]=c*.84
 grain.data[n+3]=Math.round(24*r()**2)
}
g.putImageData(grain,0,0)
document.body.style.setProperty('--grain','url('+texture.toDataURL()+')')
paint()
let job
new ResizeObserver(()=>{cancelAnimationFrame(job);job=requestAnimationFrame(paint)}).observe(document.body)
})()
