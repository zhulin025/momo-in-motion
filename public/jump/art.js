/* 跳到云上去 • The flower, two pigtails, tiny hands and loop-wing bird are
   articulated in the coordinates of the original blue marker drawing. */
;(function(root,define){
 const api=define()
 if(typeof module==='object')module.exports=api
 else root.KitePaper=api
})(typeof window==='object'?window:globalThis,function(){
'use strict'
const {sin,cos,abs,atan2,sqrt,pow,max,min,floor,PI}=Math,TAU=2*PI
const clamp=(n,a=0,b=1)=>max(a,min(b,n)),mix=(a,b,t)=>a+(b-a)*t
function ease(t,a=0,b=1){t=clamp((t-a)/(b-a));return t*t*(3-2*t)}
function beat(t,a,d){return t>a&&t<a+d?sin(PI*(t-a)/d)**2:0}
function wave(t,a,b,d=.5){return ease(t,a,a+d)*(1-ease(t,b,b+d))}
function rand(seed=303){return ()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)}
const N='#124c86',D='#193959',W='#fff9df',B='#186db3'
const palette={hair:'#197abe',dress:'#f65146',skin:'#ffcf92',shoes:'#176baa',petal:'#ffce33',center:'#ff9748',stem:'#67b767',bird:'#ffe084',wing:'#4ccaba',wing2:'#fc8762',rope:'#ff6453',sky:'#6ecff0',field:'#b3d865'}
const tint=(s,b,k)=>'#'+[1,3,5].map(i=>Math.round(mix(parseInt(s.slice(i,i+2),16),parseInt(b.slice(i,i+2),16),k)).toString(16).padStart(2,'0')).join('')
const lighter=(s,a=.25)=>tint(s,'#fffce6',a),darker=(s,a=.19)=>tint(s,'#213a79',a)
const words=[
  [1.94,4.5,'一颗星星掉进了画里。'],
  [4.84,8.72,'花儿抓住绳子的一头，'],
  [9.11,11.93,'小鸟衔起另一头。'],
  [12.28,15.15,'一、二、三，跳！'],
  [15.49,18.1,'“咦，草地怎么变小了？”'],
  [18.52,21.33,'“晚霞跑到脚底下啦！”'],
  [21.93,25.75,'“月亮，你也来跳吗？”']
]
function create(factory,quality=1){
const layer=(w,h)=>factory(Math.ceil(w),Math.ceil(h)),cache=new Map(),inkpaths=new Map()
let g,U=1,col=palette,hit=[],o={},mono=0,device=1
const P=d=>{if(typeof d!=='string')return d;if(inkpaths.has(d))return inkpaths.get(d)
 const v=new Path2D(d);if(inkpaths.size>400)inkpaths.clear();inkpaths.set(d,v);return v}
function save(){g.save()}function out(){g.restore()}
function at(x,y,a=0,s=1,sy=s){save();g.translate(x,y);if(a)g.rotate(a);if(s!==1||sy!==1)g.scale(s,sy)}
function around(x,y,a=0,s=1,sy=s){at(x,y,a,s,sy);g.translate(-x,-y)}
function opacity(t){g.globalAlpha*=clamp(t)}
function path(d,fill,stroke,w=1){const p=P(d)
 if(fill){g.fillStyle=fill;g.fill(p)}
 if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.stroke(p)}
 return p}
function line(p,c,w){path(p,null,c,w)}
function ellipse(x,y,w,h=w,a=0){const p=new Path2D();p.ellipse(x,y,w,h,a,0,TAU);return p}
function dot(x,y,w,c,h=w,a=0){return path(ellipse(x,y,w,h,a),c)}
function seg(x,y,X,Y,c,w){let p=new Path2D();p.moveTo(x,y);p.lineTo(X,Y);line(p,c,w)}
function bend(x,y,a,b,u,v){const p=new Path2D();p.moveTo(x,y);p.quadraticCurveTo(a,b,u,v);return p}
function grad(x,y,u,v,...s){const z=g.createLinearGradient(x,y,u,v);s.forEach((c,i)=>z.addColorStop(i/(s.length-1),c));return z}
function shadow(blur,x,y,c='#355b833b'){g.shadowColor=c;g.shadowBlur=blur*U;g.shadowOffsetX=x*U;g.shadowOffsetY=y*U}
function clean(){g.shadowColor='transparent';g.shadowBlur=0;g.shadowOffsetX=g.shadowOffsetY=0}
function stamp(key,x,y,w,h,f,density=1){
 let tile=cache.get(key)
 if(!tile){
  const old=g,u=U,k=density*quality
  tile=layer(w*k,h*k);g=tile.getContext('2d');U=k
  g.scale(tile.width/w,tile.height/h);g.translate(-x,-y);f();g=old;U=u
  if(cache.size>130)cache.delete(cache.keys().next().value)
  cache.set(key,tile)
 }
 g.drawImage(tile,x,y,w,h)
}
function speckle(box,strength=1,seed=92,step=1){
 const [x,y,w,h]=box,R=rand(seed)
 save()
 for(let i=0;i<w*h*.032/step;i++){
  g.fillStyle=R()>.46?'#fff9de':'#232e58'
  g.globalAlpha=R()*.16*strength
  g.fillRect(x+w*R(),y+h*R(),(.42+R()*1.9)*step,(.36+R()*.94)*step)
 }
 out()
}
function pencil(p,c,w){
 line(p,c,w);save();g.translate(-w*.23,-w*.17);opacity(.5);line(p,c,w*.77);out()
}
function wax(d,color,b,outline=N,w=4,seed=8){
 const [x,y,l,h]=b,p=P(d),r=rand(seed+l)
 path(p,grad(x,y,x+l*.58,y+h,lighter(color,.26),color,darker(color,.105)))
 save();g.clip(p);at(x+l*.5,y+h*.5,-.35-.19*r())
 let a=Math.hypot(l,h)
 for(let i=-a/2;i<a/2;i+=1.75+r()*5){
  const j=i+(r()-.5)*4
  line(bend(-a/2,j,0,i-1.5+r()*4,a/2,i+2*r()),r()>.4?'#fffce631':'#1d497615',1+r()*6)
  for(let k=0;k<2;k++){
   let t=-a*.53+r()*a*.76
   seg(t,i,t+a*r()*.62,j,'#fffde441',r()*1.35+.18)
  }
 }
 out();speckle(b,1.65,seed,.63);out()
 if(outline)pencil(p,outline,w)
 return p
}
function pick(id,x,y,w,h=w,ang=0){
 if(!o.interactive)return
 const m=g.getTransform(),a=m.a*cos(ang)+m.c*sin(ang),b=m.b*cos(ang)+m.d*sin(ang)
 const exact={dress,center:disk,wing:fan,wing2:fanB,bird:birdFace,
 hair:x>200?tailB:tailA,shoes:x<145?shoeA:shoeB,skin:y<500?face:null}[id]||(id.startsWith('petal')?petals[+id.slice(-1)]:null)
 let area
 if(exact&&typeof Path2D.prototype.addPath==='function'){
  area=new Path2D()
  area.addPath(P(exact),m)
 }
 hit.push({id,area,x:m.a*x+m.c*y+m.e,y:m.b*x+m.d*y+m.f,w:w*Math.hypot(a,b),h:h*Math.hypot(m.c*cos(ang)-m.a*sin(ang),m.d*cos(ang)-m.b*sin(ang)),a:atan2(b,a)})
}
function test(x,y){
 for(let i=hit.length-1;i>=0;i--){
  const h=hit[i]
  if(h.area&&g.isPointInPath(h.area,x,y))return h.id
 }
 for(let i=hit.length-1;i>=0;i--){
 const q=hit[i],a=x-q.x,b=y-q.y
 if(((a*cos(q.a)+b*sin(q.a))/q.w)**2+((-a*sin(q.a)+b*cos(q.a))/q.h)**2<1)return q.id
 }return null}
function starP(r,k=.53,n=5){let p=new Path2D()
 for(let i=0;i<n*2;i++){let a=PI*i/n-PI/2,l=r*(i%2?k:1)
 if(i)p.lineTo(l*cos(a),l*sin(a));else p.moveTo(0,-r)}
 p.closePath();return p}
function star(x,y,r,a=0,c='#ffcf37',border='#fff9d8',face=false){
 at(x,y,a,r/30);const p=starP(29,.56)
 if(border)line(p,border,8)
 path(p,c,'#ed992b',2.5);line('M-17 -5L-6 -8L0 -21','#fff2a3',3.5)
 if(face){dot(-6,-1,2.1,D,3);dot(6,-1,2.1,D,3);line('M-3 4Q0 7 3 4',D,1.8)}
 out()
}
const heart='M0 12C-4 8-20 0-12-9Q-6-15 0-7Q7-15 12-9C19-1 6 9 0 12Z'
function twinkle(x,y,r,c=W,a=0){at(x,y,a,r/15);path('M0 -17Q2 -2 13 0Q2 2 0 18Q-2 2 -13 0Q-2 -2 0 -17Z',c);out()}
function puff(x,y,r,col,seed=17){
 const R=rand(seed);let p=new Path2D();const n=13
 for(let i=0;i<=n;i++){
  const a=TAU*i/n,f=TAU*(i+.5)/n,rr=r*(1.1+R()*.35)
  if(!i)p.moveTo(x+r,y)
  p.quadraticCurveTo(x+rr*cos(f),y+rr*sin(f),x+r*cos(f+PI/n),y+r*sin(f+PI/n))
 }
 p.closePath();path(p,col);return p
}
// The meadow is painted in separate depth planes. Their cloud edges do not translate together.
function cloud(x,y,s,flip=false,shade=0){
 at(x,y,0,(flip?-1:1)*s,s)
 stamp('cloud'+shade,-214,-117,430,180,()=>{
  const shape='M-180 17C-203 6-175-24-141-22Q-141-56-102-52C-81-123 5-115 26-70Q63-89 93-44Q137-51 144-19C197-21 213 17 178 22Q78 32 10 26Q-75 35-180 17Z'
  const c=shade===1?'#f2d6f2':shade===2?'#ffdcb3':'#fffbe6'
  save();g.translate(-3,9);path(shape,shade===1?'#926dc0':'#64add154');out()
  path(shape,grad(0,-104,0,30,lighter(c,.36),c,shade===1?'#dcb0d9':shade===2?'#ffbfaa':'#d1f2f0'),W,3.3)
  save();g.clip(P(shape));speckle([-200,-110,420,152],1.25)
  for(let i=0;i<12;i++)seg(-188+i*14,16,-153+i*13,6,'#65c2cc38',2)
  out()
  line('M-110 -31Q-71 -37-71 -66Q-52 -93-19 -86',W,5.3)
  line('M118 -23Q98 -26 93 -12Q62 -35 49 -11Q20 -20 6 1',shade===1?'#ffffff9c':'#acd6cc87',3.2)
 },1.18)
 out()
}
function windmill(x,y,t,s){
 at(x,y,0,s)
 path('M-27 2L-17-99L15-99L26 3Z','#fff2bc','#d49263',3)
 path('M-27-94L-5-129Q-1-134 5-129L27-94Z','#ef7550','#b45b42',3)
 path('M-9 0L-9-21Q0-36 9-21L9 0Z','#71647c')
 dot(1,-58,6,'#78acba',8)
 at(0,-95,t*.41+.22)
 for(let i=0;i<4;i++){
  path('M0-5L-9-77L7-77L12-14Z',W,'#c88857',2.2)
  for(let j=0;j<4;j++)seg(-5,-34-10*j,6,-34-10*j,'#e6c389',2)
  seg(0,0,-9,-79,'#a9624e',3);g.rotate(PI/2)
 }
 dot(0,0,8,'#ef845a');out();out()
}
function grass(x,y,s,c,tilt=0){
 at(x,y,tilt,s)
 path('M0 0Q-20-7-18-25Q-4-21 0 0Q-7-34 6-38Q12-28 3-2Q16-24 22-19Q21-6 0 0Z',c);out()
}
function bloom(x,y,s,c,a=0,n=6){
 at(x,y,a,s)
 for(let i=0;i<n;i++){dot(0,-12,6,c,10);g.rotate(TAU/n)}
 dot(0,0,7,'#f5a52c');dot(-1,-2,4,'#ffdb48');out()
}
function field(t,span,offset){
 const k=span
 if(offset>1450)return
 at(0,offset*1.04)
 stamp('hills'+k,-k,-269,k*2,622,()=>{
  const r=rand(721)
  for(let i=0;i<3;i++){
   let p=new Path2D(),height=x=>-117+i*44+sin(x*.008+i*1.88)*54-61*(Math.min(1,abs(x)/810))+.74*sin(x*.22)
   p.moveTo(-k,440)
   for(let x=-k;x<=k+15;x+=7)p.lineTo(x,height(x))
   p.lineTo(k+15,440);p.closePath()
   const c=['#94d5c4','#62bfa4','#73c779'][i]
   path(p,grad(0,-183,0,79,lighter(c),c,darker(c,.11)))
   save();g.clip(p)
   for(let j=0;j<460;j++){let x=r()*2*k-k
    seg(x,height(x)+r()*85,x+10+r()*84,height(x)+r()*128,'#fffdda20',2+r()*13)}
   out()
   for(let j=0;j<k/10;j++){
    let x=r()*2*k-k,l=5+r()*21,y=height(x)
    dot(x,y,l,c,l*1.4);dot(x-l*.36,y-l*.71,l*.3,'#f4fa9335',l*.49)
   }
  }
  speckle([-k,-213,k*2,390],1.16)
 },.83)
 windmill(650,-107,t,.84)
 windmill(-729,-129,t,.74)
 out()
 at(0,offset*1.33)
 g.fillStyle=tint(col.field,'#137e83',.6);g.fillRect(-k,720,k*2,3600)
 stamp('grass'+k+col.field,-k,-138,k*2,940,()=>{
  const r=rand(821),c=col.field
  const p=new Path2D()
  p.moveTo(-k,810)
  for(let x=-k;x<=k+14;x+=7)p.lineTo(x,-53-abs(x)*.046+17*sin(x*.005)+r()*3)
  p.lineTo(k+14,820);p.closePath()
  path(p,grad(0,-102,0,334,lighter(c,.39),c,tint(c,'#137e83',.6)))
  save();g.clip(p)
  for(let i=0;i<k*1.3;i++){
   let x=(r()-.5)*2*k,y=r()*540-100
   seg(x,y,x+r()*97,y-r()*28,i%2?'#fffed42b':'#62963a22',r()*6+1)
  }
  speckle([-k,-120,2*k,623],1.32)
  for(let i=0;i<k*.6;i++){
   let x=(r()-.5)*2*k,y=r()*380-97
   if(abs(x)<475&&y<100)continue
   if(i%4)grass(x,y,r()*.46+.17,i%2?'#86b946':'#4799616b',r()*.8-.4)
   else bloom(x,y,.21+r()*.4,[W,'#fff9ee','#ffa740','#f79074'][i%7%4],r())
  }
  for(let i=0;i<50;i++){let a=i*6.7;seg(-490+r()*850,12+r()*36,-406+r()*890,18+r()*20,'#f8e9862b',1.2)}
  out()
 },.86)
 out()
}
function foreground(t,span,dy){
 if(dy>1400)return
 at(0,dy*1.5)
 for(const side of [-1,1]){
  at(0,0,0,side,1)
  stamp('fringe'+span+side,262,-65,span-253,862,()=>{
   const R=rand(429+side)
   for(let l=0;l<3;l++){
    for(let i=0;i<42;i++){
     let x=350+R()*(span-265),y=max(34,246-(x-387)*.38)+R()*138+l*60
     if(x>910)y+=62
     const c=['#399e70','#2f9774','#257e73'][l]
     dot(x,y,47+R()*32,c,83+R()*30,.31)
     for(let j=0;j<14;j++){
      at(x,y-56,R()*1.64-.96,.6+R()*.9)
      path('M0 5Q-32-36-3-51Q17-47 0 5',j%3?lighter(c,R()*.22):darker(c,.07))
      seg(0,2,-3,-36,'#bed671b3',2.2);out()
     }
    }
   }
  },.8)
  for(let i=0;i<8;i++){
   let x=441+i*67+20*sin(i*122+side),y=200-(x-441)*.31+28*cos(i*19+side)
   if(x>span+40)break
   const a=.13*sin(t*1.9+i*.93)+cos(i*12)*.29
   at(x,y,a,.7+.37*(sin(i*1.33+side)+.4))
   seg(0,6,0,-54,'#2e7d64',5);grass(0,0,1.1,'#67ba5f')
   bloom(0,-53,1.4,[W,'#ff9b61','#ffe466','#fc8372',W][i%5],-.3*a,5+i%3)
   out()
  }
  out()
 }
 out()
}

// Blue-felt-tip puppet. The main pivots follow the original tilted head, sleeves and two odd shoes.
const dress='M157 502Q147 506 137 528L119 565Q116 572 137 572L181 577Q187 574 186 561L196 521Q168 515 157 502Z',
 face='M154 481Q156 458 170 452Q186 438 209 449C228 455 239 483 228 500Q213 527 184 523Q149 518 154 481Z',
 tailA='M167 467Q151 480 143 451L138 439Q152 414 165 433L183 448Z',
 tailB='M219 497Q241 478 265 495L274 517Q266 535 243 538L214 528Q207 522 219 497Z',
 shoeA='M118 615L146 616L150 635L143 651Q117 664 108 650L101 644L108 634Z',
 shoeB='M141 602Q154 594 171 600L177 614L173 624Q158 631 142 625Z'
function closedEye(x,y,w,c,bl){
 if(bl>.86){line(bend(x-w,y,x,y+8,x+w,y-1),c,3.3);return true}
 return false
}
function girl(t,q){
 const {gx,gy,scale,flight:f,lean,look,lift,land,hello,joy,blink:bl}=q
 const angle=.038*sin(t*3.16)+.095*lean
 const hair=col.hair
 at(gx,gy,0,scale,scale*(1-land*.078))
 at(-153,-650);around(155,563,angle)
 function foot(right){
  const x=right?156:135,y=right?613:634
  const bendAmt=(right?-.3:.25)*land+(right?-1.05:.49)*f
  const a=right?-.15*f-.18*lean:.21*f+.1*lean
  around(x,565,a+(right?-.25:.08),1,right?1.31:1)
  const dx=right?8:0
  const knee=right?588:598
  line(bend(x,567,x+dx-4,knee-6,x+dx,knee),N,5.1)
  around(x+dx,knee,bendAmt)
  line(bend(x+dx,knee,x+dx-1,y-9,x+dx,y),N,5.1)
  around(x+dx,y,right?-.14+.16*joy:.13*f,1,right?.8:1)
  const shape=right?shoeB:shoeA
  const b=right?[137,591,48,44]:[95,602,63,62]
  stamp('boot'+right+col.shoes,...b,()=>{
   wax(shape,col.shoes,b,N,4.3)
   save();g.clip(P(shape))
   line(right?'M140 620Q161 627 178 615':'M98 638Q119 656 154 642',W,6)
   line(right?'M155 601L151 608 M163 602L160 608':'M115 621L129 625 M112 628L126 632',W,3.5)
   out()
  },2)
  pick('shoes',x+dx,y,31,27)
  out();out();out()
 }
 foot(false);foot(true)
 function arm(r){
  const x=r?181:143,y=r?549:534,v=r?220:73,w=r?578:526
  const a=(r?-1:1)*(.13*sin(t*3+(r?2:0))+.38*f+.34*hello*(r?.22:1)+.15*joy-land*.23)
  around(x,y,a)
  line(r?'M177 551Q193 558 206 563':'M145 534 Q125 531 106 529',N,5)
  around(r?206:106,r?563:529,(r?-1:1)*(.09*joy+f*.13+hello*(r?.11:.36)))
  line(r?'M205 563L220 579':'M107 529L80 524',N,5)
  around(v,w,(r?-.22:.15)*f+.41*hello*sin(t*15)+.08*sin(t*4))
  const palm=r?'M205 576Q215 554 237 568Q252 577 236 588Q213 603 205 576Z':'M60 516Q73 498 83 518Q96 532 82 546Q61 559 48 543Q52 527 60 516Z'
  path(palm,col.skin,N,4.6)
  const fingers=r?[[209,571,191,567],[210,580,196,593],[218,589,213,604],[225,590,230,619],[237,586,253,602],[239,578,274,594]]:[[76,511,76,496],[68,518,52,506],[58,529,42,525],[51,540,38,540],[55,548,41,566],[68,549,64,577],[80,547,92,570],[87,540,98,545]]
  for(let i=0;i<fingers.length;i++){
   const [x0,y0,x1,y1]=fingers[i];around(x0,y0,.12*sin(t*8+i*.8)*(hello+f))
   line(bend(x0,y0,(x0+x1)/2+sin(i)*3,(y0+y1)/2+cos(i)*3,x1,y1),N,4.1)
   out()
  }
  pick('skin',v,w,32,36)
  out();out();out()
 }
 arm(false);arm(true)
 around(159,522,-.05*lean,1+.06*f,1)
 stamp('frock'+col.dress,104,490,105,101,()=>{
  wax(dress,col.dress,[111,499,88,86],N,4.9)
  save();g.clip(P(dress));line('M114 558Q149 569 194 565','#fff4ce',4.5)
  for(let i=0;i<6;i++)dot(131+i*11,569+.9*i,1.34,W)
  path('M140 536L158 540Q154 561 142 554Q136 551 140 536','#ffb531',W,2.3)
  line('M152 510Q168 541 192 517',W,5)
  dot(170,537,3.1,W);dot(168,547,3,W);out()
 },2)
 pick('dress',156,542,37,34);out()
 around(183,511,-.08+.074*sin(t*2.45)+.12*lean+.14*hello-.21*f-.09*look)
 for(let r of [true,false]){
  const x=r?222:169,y=r?507:454
  around(x,y,(r?1:-1)*(.14*sin(t*3.51+(r?.7:0))-.62*lift+.21*land))
  const b=r?[198,468,86,78]:[126,412,65,72]
  stamp('hair'+r+hair,...b,()=>{
   const shape=r?tailB:tailA
   wax(shape,hair,b,N,4.7)
   line(r?'M236 495Q243 491 253 494':'M146 437 Q153 429 161 437','#89d4f9',2.8)
   seg(r?218:163,r?516:460,r?230:176,r?497:447,'#ffd541',6)
   dot(r?226:165,r?505:460,5,'#ff7565')
  },2)
  pick('hair',r?246:154,r?511:443,r?34:24,r?26:23);out()
 }
 stamp('face'+col.skin,141,433,108,103,()=>wax(face,col.skin,[147,440,98,91],N,4.35),2.1)
 pick('skin',193,483,41,41)
 dot(166,488,8,'#fe8064',4.4,.2);dot(217,504,8,'#fb765e',4.6,.23)
 for(let r of [false,true]){
  const x=r?211:180,y=r?479:466
  around(x,y,-.06,1,1-.79*bl)
  if(!closedEye(x,y,14,D,bl)){
   path(r?'M199 468Q204 455 214 462Q228 472 229 485Q228 494 219 496Q201 494 194 487Q191 478 199 468Z':'M160 459Q169 446 187 450C205 454 196 477 185 480Q166 485 160 470Z','#fffef1',N,3.95)
   const xx=x+1+look*6,yy=y-3.5+3*sin(t*2.12)-joy*3
   dot(xx,yy,3.15,D,4.55,.14);dot(xx-1,yy-1.55,.97,W)
  }
  out()
 }
 if(joy>.52)path('M174 494Q189 505 205 501Q194 519 181 508Q176 505 174 494Z','#922b49',D,2.4)
 else line('M162 486Q187 506 220 501',N,3.6)
 out()
 out();out();out()
}
const petals=[
 'M150 302Q146 269 154 262Q171 262 177 269L177 295Z',
 'M186 299Q204 240 223 278L211 301Z',
 'M213 298Q260 275 246 305Q241 317 220 323Z',
 'M217 325Q276 331 241 351L219 348Z',
 'M216 345Q268 399 212 402Q194 398 189 361Z',
 'M171 354Q144 406 128 387Q130 373 145 350Z',
 'M150 333Q128 337 108 334Q104 302 146 309Z']
const disk='M140 314Q148 288 184 289Q220 283 226 322Q235 359 198 366Q162 378 140 349Q132 331 140 314Z'
function blossom(t,q){
 const {fx,fy,fs,cheer,whirl,ax,ay}=q, stem=darker(col.stem,.24)
 let rootX=fx-(o.mobile?40:111),rootY=10+min(0,fy+(o.mobile?375:336))*.61
 const sprout=new Path2D()
 sprout.moveTo(rootX,rootY);sprout.bezierCurveTo(rootX-24,rootY-107,fx-86,fy+74,fx-14,fy+28)
 line(sprout,N,14*fs);line(sprout,col.stem,7.8*fs)
 at(rootX,rootY-25*fs,.1*sin(t*2)-.16*cheer,fs)
 path('M2 1C-5-44-45-71-97-47Q-83 2 2 1',col.stem,N,4)
 line('M-1 0Q-37-33-69-40',stem,3)
 path('M1 0Q17-58 82-57Q62-3 1 0',col.stem===palette.stem?'#94ca51':lighter(col.stem,.13),N,4)
 line('M4-5L59-44',stem,3)
 pick('stem',-42,-23,64,38);pick('stem',39,-23,45,36)
 out()
 const stalk=bend(rootX,rootY-76*fs,fx+23,fy+168*fs,ax,ay)
 line(stalk,N,13*fs);line(stalk,col.stem,7.1*fs)
 if(o.interactive)for(let u=.1;u<1;u+=.1){let k=1-u;pick('stem',k*k*rootX+2*k*u*(fx+23)+u*u*ax,k*k*(rootY-76*fs)+2*k*u*(fy+168*fs)+u*u*ay,21)}
 at(ax,ay,-.17+.2*sin(t*2),fs)
 path('M-4 3Q-43-4-48-32Q-12-33 2-5Q4-41 30-38Q43-13-4 3',col.stem,N,3.9)
 dot(0,0,11,N);dot(0,0,7,'#ffce50');out()
 at(fx,fy,whirl-.11+.095*sin(t*2.31),fs*(1+.06*cheer))
 at(-181,-328)
 for(let i=0;i<petals.length;i++){
  around(181,328,.047*sin(t*3+i),1+.042*sin(t*2+i))
  const c=col['petal'+i]||(i%3===2?lighter(col.petal,.28):col.petal)
  stamp('petal'+i+c,99,249,168,165,()=>wax(petals[i],c,[103,252,156,160],N,4.1,i+30),2.5)
  const pts=[[161,277],[204,277],[235,303],[239,338],[217,381],[149,377],[122,321]][i]
  pick('petal'+i,pts[0],pts[1],20,22);out()
 }
 stamp('disk'+col.center,123,272,122,115,()=>wax(disk,col.center,[130,280,109,100],N,4.8),2.5)
 pick('center',181,326,43,38)
 around(181,328,-whirl)
 let shut=beat(t%4.8,1.85,.28)
 for(let side of [-1,1]){
  let x=182+side*16
  if(shut>.7||cheer>.62)line(bend(x-4,321,x,314,x+5,321),D,3.7)
  else {dot(x+2,321,3.3,D,5*(1-.64*shut));dot(x+1,319,1.2,W)}
  dot(x+side*9,334,6,'#ff6f59',3.7)
 }
 line('M173 334Q183 347 194 333',D,3.6)
 out();out();out()
}
const fan='M341 512C341 447 356 425 322 383C272 302 289 295 368 321C449 342 558 455 485 457Q559 478 518 499Q454 499 404 523Q371 527 341 512Z',
fanB='M382 533Q447 488 526 493Q570 561 520 607Q455 641 405 596Q366 564 393 521Z',
birdFace='M298 460Q303 447 358 452Q376 453 378 494C393 540 374 567 335 549Q278 529 298 460Z'
function bird(t,q){
 const {bx,by,bs,flap,bob,birdLift,tipX,tipY,cheer}=q
 // The lower loop folds after the main wing, like a page being turned.
 at(bx,by,0,bs)
 for(let i=0;i<2;i++){
  at(i?-15:12,42,(i?-.05:.09)+birdLift*(i?-.77:-.54))
  const l=80-13*bob
  line(bend(0,0,i?-6:6,l*.46,0,l),N,6)
  at(0,l,birdLift*.65*(i?-1:1))
  path('M-10 1 Q9-7 30 3 L36 17 Q12 23 -8 14L-15 9Z','#ffc247',N,4)
  line('M3 5L10 16M15 4L22 15',N,3);out();out()
 }
 at(0,0,-.12+.09*sin(t*2.4)+.15*cheer)
 for(let i of [1,0]){
  const v=(i?-.11:.19)+(i?.25:.44)*flap+.08*sin(t*4.34)
  at(11,4,v,.71,.74-(i?-.08:.106)*flap)
  at(-341,-510)
  const c=i?col.wing2:col.wing
  stamp('fan'+i+c,275,289,285,351,()=>{
   wax(i?fanB:fan,c,[280,293,276,339],N,5.75,49)
   if(i){
    line('M464 568Q421 528 429 522Q459 499 512 500',N,5)
    line('M417 543Q430 579 470 592',W,3.8)
    dot(482,592,5,W)
   }else{
    line('M360 479Q403 418 485 457',darker(c,.33),5)
    line('M366 456Q386 369 328 330',lighter(c,.59),6)
    line('M359 479Q437 466 475 481',W,4)
    for(let j=0;j<4;j++)dot(389+j*17,374+j*13,8-j,lighter(c,.68),14-j*2,-.6)
   }
  },1.58)
  if(i)pick('wing2',469,554,84,62);else pick('wing',407,410,109,75,.82)
  out();out()
 }
 at(-337,-503)
 around(337,511,.05,.99,1-.066*bob)
 stamp('bird'+col.bird,278,433,125,135,()=>{
  wax(birdFace,col.bird,[282,442,119,120],N,4.5,3)
  line('M315 451Q306 426 286 432 M322 449 Q330 424 318 419',N,4)
  path('M298 494 L263 501 Q274 513 302 514Z','#ff8746',N,4.1)
 },1.88)
 pick('bird',337,500,49,54)
 around(336,504,.10+.08*flap)
 for(let i of [0,1]){
  const eye=i?'M340 496Q351 479 370 493Q388 507 374 530Q368 547 343 543Q324 532 340 496Z':'M307 474Q318 442 343 464Q363 480 344 504Q335 520 317 510Q305 501 307 474Z'
  const x=i?353:325,y=i?510:481
  const b=beat((t+.21)%4.5,2.06,.26)
  if(closedEye(x,y,15,N,b*1.22))continue
  around(x,y,0,1,1-.88*b)
  path(eye,'#fffcdf',N,4)
  dot(x-5+3*sin(t*3),y-2-3*birdLift,3.65,D,6,.06);dot(x-6,y-4,1.1,W)
  out()
 }
 out()
 dot(315,524,9,'#ff8467',4.7,.41);out();out();out();out()
 const handle=bend(bx-38*bs,by+14*bs,bx-67*bs,by+33,tipX,tipY)
 line(handle,N,15);line(handle,col.wing,8)
 dot(tipX,tipY,12,N);dot(tipX,tipY,7,'#ffca3a')
}

const letters=[
 ['M9 12L31 11L31 34L9 35ZM20 36L20 68M6 47L7 70M6 71L34 63M22 49L29 48','M50 8Q53 58 34 75M38 23L47 34M35 56L46 48M62 9L62 65Q63 79 79 70L80 63M75 23L69 33M68 46L78 53'],
 ['M6 12L44 11M25 14L10 34L41 31M35 24L46 36M28 39L27 67M10 50L44 48M7 71L45 65','M56 19L55 54M72 9L73 67Q73 79 61 73'],
 ['M17 14Q42 12 66 13M7 36L74 35M37 38Q25 60 12 69Q33 70 66 65M56 51L73 73'],
 ['M37 10L38 68M40 35L69 33M7 70Q36 68 75 70'],
 ['M14 22L67 21M41 6L41 38M6 42L76 40M39 43Q28 63 15 71L65 67M54 53L71 74']
]
function heading(x,y,s,t=10,freeze=false){
 at(x,y,0,s)
 const colors=['#f75549','#f6a21a','#159ec5','#4bb66e','#fb664e']
 for(let i=0;i<5;i++){
  const b=freeze?0:beat(t,0+i*.08,.6)
  at((i-2)*94,[8,-2,2,-2,7][i]-11*b,[-.13,-.04,.03,.07,.12][i],1+b*.11)
  stamp('type'+i,-56,-57,118,126,()=>{
   at(-41,-40)
   for(const layer of [[0,6,'#1a537c',31],[0,1,W,29],[0,0,'#fff8df',24],[0,3,darker(colors[i],.25),i<2?10:14],[0,0,colors[i],i<2?9:13]]){
    at(layer[0],layer[1]);letters[i].forEach(p=>line(p,layer[2],layer[3]));out()
   }
   save();letters[i].forEach(p=>{let a=P(p);line(a,'#ffffff1c',i<2?1.8:3)});out();out()
  },2.15)
  out()
 }
 star(-279,0,24,-.29);star(274,-8,21,.29)
 for(let k of [-1,1]){
  at(k*259,-6,0,k,1);line('M14-35L29-55 M29-21L56-28 M23 24L43 38',W,6);out()
 }
 out()
}
function sky(t,span,top,bottom,level,loc){
 const dusk=clamp(level),night=clamp(level-1)
 const c1=tint(tint(col.sky,'#637add',dusk),'#172e70',night)
 const c2=tint(tint(lighter(col.sky,.5),'#f6b8b1',dusk),'#3d5da6',night)
 const c3=tint(tint('#fff6c9','#ffdf94',dusk),'#ac85d5',night)
 g.fillStyle=grad(0,top,0,max(40,bottom*.38),c1,c2,c3);g.fillRect(-span,top-2,2*span,bottom-top+5)
 const roll=t*5
 const R=rand(763)
 const sy=top+(-50-top)*.26
 if(night>0){
  save();opacity(night)
  for(let j=0;j<104;j++){
   const x=R()*span*2-span,y=top+R()*(bottom-top),k=R()
   if(k>.79)twinkle(x,y,7+4*sin(t*3+j),W,j)
   else dot(x,y,1+R()*2,'#fffdee85')
  }
  at(loc.mobile?337:span*.59,loc.mobile?sy+78:sy-21,-.25)
  dot(0,0,107,'#e0e4fd0f');dot(0,0,83,'#ffe57d12')
  path('M14-68C-32-51-19 29 50 31C24 78-66 68-66-3Q-66-65 14-68Z','#ffe18a',W,5)
  dot(-40,7,3.5,D);dot(-32,18,7,'#ff9782',4)
  out();out()
 }
 for(let i=0;i<28;i++){
  let x=(R()-.5)*2*span,y=top+(bottom-top)*R()
  if(abs(x)<280&&y>-650)continue
  twinkle(x,y,6+sin(i+t*2)*3,i%3?'#ffffe3cc':'#fff594',i*.35)
 }
 const hue=night>.5?1:dusk>.58?2:0
 // Banks of cotton clouds at several distances.
 for(let i=0;i<5;i++){
  const dir=i%2?-1:1,offset=[.86,.82,.60,.54,1.05][i]
  const x=dir*min((loc.mobile?548:span)*offset,940)+(i%3-1)*sin(t*.16+i)*49
  const y=top+(-top+50)*[.17,.22,.53,.55,.72][i]+sin(t*.59+i)*9
  save();opacity(.93-dusk*.12)
  cloud(x,y,[1.28,1.2,.68,.6,1.26][i],dir===1,hue);out()
 }
 const dy=level*865
 if(level<1.3)field(t,span,dy)
 if(level>.015){
  let height=630*(1-dusk)
  at(0,height);opacity(ease(level,0,.64))
  if(loc.mobile){
   for(let l=5;l>=1;l--)for(let j=-2;j<=2;j++)cloud(262*j+66*sin(l+j+t*.28),267+l*128+sin(j+l+t*.45)*24,1.48,(j+l)%2!==0,hue)
  }
  for(let i=0;i<15;i++){
   let z=i%2===1?1:-1,k=1.02+sin(i*38)*.19
   cloud(z*((i%9)*134-40),((i/9)|0)*128+168+sin(i+t*.79)*17,k,z===-1,hue)
  }
  stamp('groundCloud'+hue,-699,-68,1398,269,()=>{
   const d='M-631 65Q-567-34-407 12C-300-72-211-8-148-9Q-83-51 12-14Q146-76 238-2Q384-49 489 11Q618-17 644 78Q522 162 431 109Q293 178 124 130Q20 197-86 134Q-287 173-341 115Q-558 153-631 65Z'
   const c=hue===1?'#f2d8f7':'#fff5d7'
   path(d,grad(0,-56,0,143,W,c,hue===1?'#a7a1e9':'#ffcba6'),W,6)
   save();g.clip(P(d));speckle([-660,-66,1320,242],1.2);out()
   line('M-520 80Q-410 45-380 77M-335 120Q-315 90-235 97 M327 65 Q392 34 426 55 Q478 35 499 66',W,5)
  },.92)
  out()
 }
}
function sprinkles(t,x,y,amount,color='#ff6e77',seed=41,wide=1){
 if(amount<=0||amount>=1)return
 const r=rand(seed)
 for(let i=0;i<19;i++){
  let u=(i+r())/19*TAU,k=(1-(1-amount)**2)*(.33+.67*r())*206*wide
  at(x+cos(u)*k,y+sin(u)*k-amount*175+amount*amount*233,t*2+i)
  opacity(1-ease(amount,.56,1))
  if(i%4===1)star(0,0,9+6*r(),u)
  else if(i%4===0)twinkle(0,0,20,W)
  else if(i%3===0)path(heart,color,W,2.4)
  else {g.fillStyle=[color,'#ffdc46','#59c8db','#eb90bb'][i%4];g.fillRect(-5,-10,10,18)}
  out()
 }
}
function ribbon(t,q,p,config){
 const {ax,ay,tipX,tipY}=q
 const s=cos(p*TAU),depth=sin(p*TAU),twist=16*sin(p*TAU)
 let apex=mix(8+config.round*10,config.mobile?-566:-508,(s+1)/2)
 apex+=config.pull||0
 apex+=config.idle?sin(t*2.16)*14:0
 if(config.flash)apex+=config.flash*sin(t*33)*22
 const mid=(ax+tipX)*.5
 const cord=new Path2D()
 cord.moveTo(ax,ay)
 cord.bezierCurveTo(ax+12+twist,mix(ay,apex,.44),mix(ax,mid,.36),apex,mid,apex)
 cord.bezierCurveTo(mix(tipX,mid,.64),apex,tipX-18+twist,mix(tipY,apex,.51),tipX,tipY)
 const w=12+depth*2.7
 if(config.rainbow>0){
  for(let i=0;i<5;i++){
   save();opacity(config.rainbow)
   g.translate(0,-(i+1)*11*config.rainbow)
   line(cord,['#fc9eb6','#7cb5ff','#63dec4','#ffdc4a','#ff8957'][i],14);out()
  }
 }
 save();g.translate(3,6);line(cord,'#2352842d',w+4);out()
 line(cord,N,w+5.1);line(cord,col.rope,w)
 save();g.setLineDash([11,21]);g.lineDashOffset=t*-18
 line(cord,'#fff3cc',w*.66);out()
 save();g.translate(-.6,-1.85);line(cord,'#fff4b85e',w*.2);out()
 for(let i=0;i<13;i++){
  let v=i/12,k=v<.5?v*2:(1-v)*2,z=1-k,side=v<.5
  let a=side?ax:tipX,b=side?ay:tipY
  const x=z**3*a+3*z*z*k*(a+(side?12:-18)+twist)+3*z*k*k*mix(a,mid,.36)+k**3*mid
  const y=z**3*b+3*z*z*k*mix(b,apex,side?.44:.51)+(3*z*k*k+k**3)*apex
  pick('rope',x,y,39,35)
 }
 if(config.idle){for(let i=-1;i<2;i++)twinkle(mid+i*97,apex-10+i*i*22,10+sin(t*5+i)*4,'#fffadd',.18)}
 return apex
}
function stage(t,s){
 let {phase=0,height=0,x=0,landing=0,lift=0,joy=0,hello=0,cheer=0,wind=0,flat=false,round=0,mobile=false}=s
 let m=mobile?1:0,anim=t,px=s.progress==null?1:s.progress
 const A=s.ashift||0
 let flowerX=-(mobile?326:469)+6*sin(t*1.4),flowerY=-(mobile?343:303)-12*sin(t*2.44)-30*cheer-A
 let bX=(mobile?297:421)+24*(s.waveBird||0),bY=-118*(s.waveBird||0)-(mobile?162:186)-abs(sin(t*2))*12-28*cheer-A
 let kidS=mobile?1.62:1.54
 let q={
  gx:mix(-209,x-18,px),gy:mix(-7,-height,px),scale:mix(1.45,kidS,px),land:landing,flight:clamp(height/115),lean:clamp(s.lean||0,-1,1),look:s.look??.37*sin(t*1.83),lift,hello,joy,
  blink:max(beat((t+1.27)%3.6,1.56,.22),beat(t%4.4,3.87,.24),s.blink||0),cheer,
  fx:mix(-170,flowerX,px),fy:mix(-473,flowerY,px),fs:mix(1.48,mobile?1.36:1.58,px),
  whirl:(s.spin||0)+.24*cheer,ax:-(mobile?237:323),ay:-(mobile?219:169)+18*sin(TAU*phase+.17)-A,
  bx:mix(55,bX,px),by:mix(-206,bY,px),bs:mix(1.5,mobile?1.16:1.34,px),tipX:mobile?214:316,tipY:-(mobile?159:174)+14*sin(TAU*phase-.32)-A,
  flap:sin(t*(A>0?12:5.86))*(.39+.52*cheer)+wind,bob:beat(t%1.44,.83,.61),birdLift:clamp(cheer*.73+A*.012+(s.waveBird||0))
 }
 q.ax=mix(-64,q.ax,px);q.ay=mix(-222,q.ay,px);q.tipX=mix(-32,q.tipX,px);q.tipY=mix(-213,q.tipY,px)
 at(0,0)
 opacity(px*(1-.95*beat(s.level||0,.08,.86)))
 dot(q.gx+7,9,130-height*.14,'#29487127',13-height*.012);dot(q.gx+11,8,81,'#3c636b25',7)
 dot(bX+14,6,95,'#2d4c7131',13);dot(flowerX-(mobile?46:107),8,125,'#234f7640',14)
 out()
 const front=sin(phase*TAU)>=0&&cos(phase*TAU)<.65&&!s.idle
 const rope=()=>{save();opacity(clamp(px*2));ribbon(t,q,phase,{...s,round,mobile});out()}
 if(!front)rope()
 blossom(t,q)
 bird(t,q)
 girl(t,q)
 if(front)rope()
 if(s.star){
  const {x:x0,height:y}=s.star
  at(x0,-y+5*sin(t*4.3))
  dot(0,0,56,'#fff9c534');twinkle(-39,-25,10);twinkle(43,24,8)
  star(0,0,34+3*sin(t*4.1),.19*sin(t*2),'#ffcb27',W,true);out()
 }
 if(landing>0){save();opacity(landing)
  for(let k of [-1,1]){seg(x+82*k,4,x+123*k,-18,W,7);seg(x+75*k,-8,x+98*k,-41,'#fff582',6)}
  out()
 }
 return q
}
// The opening is hand traced at 585 x 780, before the shapes separate.
function opening(t){
 const c='#096fae'
 stamp('marker',25,189,545,489,()=>{
  function ink(d,fill){path(d,fill?c:null);pencil(d,c,4.62)}
  ink('M76 450Q84 387 105 377Q120 358 144 349M39 416Q58 402 127 428L119 448Q45 436 39 416Z',false)
  wax('M39 415Q61 401 127 428L119 448Q45 436 39 415Z',c,[31,395,104,72],c,3)
  petals.forEach(k=>ink(k));wax(disk,c,[130,280,110,103],c,4)
  ink('M159 528Q288 197 305 211C372 240 379 476 327 489L234 543L182 559')
  for(let d of [fan,fanB])ink(d)
  ink('M460 569L431 524Q475 495 527 495 M313 542L307 627L296 633L319 647L346 653L350 645L334 630L330 545M286 633L353 630M306 633L325 655M318 630L330 654M326 628L339 653')
  ink(birdFace);ink('M305 478Q325 440 347 475Q356 503 333 511Q309 509 305 478M334 499Q356 472 375 517Q380 556 346 545Q328 537 334 499')
  dot(333,475,4,c,6);dot(359,515,3,c,5)
  ink('M138 566L134 627M156 568L155 615M144 535L79 523M184 549L211 576')
  ink(shoeA,true);ink(shoeB,true);ink(dress,true);ink(face);ink(tailA,true);ink(tailB,true)
  ink('M60 516Q73 498 83 518Q96 532 82 546Q61 559 48 543Q52 527 60 516M76 511L76 496M68 518L52 506 M58 529L42 525 M51 540L38 540 M55 548L41 566M68 549L64 577 M80 547L92 570 M87 540L98 545')
  ink('M205 576Q215 554 237 568Q252 577 236 588Q213 603 205 576M209 571L191 567M210 580L196 593M218 589L213 604M225 590L230 619M237 586L253 602M239 578L274 594')
  ink('M160 459Q169 446 187 450C205 454 196 477 185 480Q166 485 160 470M199 468Q204 455 214 462Q228 472 229 485Q228 494 219 496Q201 494 194 487Q191 478 199 468M162 486Q187 506 220 501')
  dot(181,463,3.4,c,4);dot(209,474,3.2,c,4)
 },2)
}
function grain(ctx,w,h){
 if(!cache.has('grain')){
  const a=layer(432,432),c=a.getContext('2d'),im=c.createImageData(432,432),r=rand(12345)
  for(let i=0;i<im.data.length;i+=4){
   const v=r(),l=v>.53?255:26
   im.data[i]=l;im.data[i+1]=l;im.data[i+2]=l===255?232:57;im.data[i+3]=(r()+r())*(l===255?12:7)
  }
  c.putImageData(im,0,0);cache.set('grain',a)
 }
 const a=cache.get('grain'),k=432*max(1,min(1.45,w/1620))
 for(let y=0;y<h;y+=k)for(let x=0;x<w;x+=k)ctx.drawImage(a,x,y,k,k)
}
function draw(ctx,t,w,h,s={}){
 g=ctx;o=s;hit=[];col=Object.assign({},palette,s.colors)
 const mobile=s.mobile??w/h<1.07
 const unit=s.unit||min(w/(mobile?1020:1450),h/865)
 U=unit;device=unit
 const y=s.base||h*.751
 const top=-y/unit,bottom=(h-y)/unit,span=max(840,Math.ceil(w/unit/200)*100+60)
 const x=w*.5+(s.pan||0)*unit
 save();g.setTransform(1,0,0,1,0,0);g.translate(x,y);g.scale(unit,unit)
 const level=s.level||0, dy=level*865
 sky(t,span,top,bottom,level,s)
 if(s.path){
  let p=s.path
  save();opacity(p.opacity??1)
  for(let i=0;i<24;i++){
   let f=i/24,tx=p.x+f*(-p.vx),ty=p.y-f*p.vy+53*f*f
   if(!(i%4))twinkle(tx,ty,15-f*10,i%8?W:'#ffdf47',2*f)
   else dot(tx,ty,(1-f)*8,'#fff3aa')
  }
  star(p.x,p.y,37,p.r||0,'#ffdb41',W,true);out()
 }
 let q=stage(t,{...s,mobile})
 if(level<1.08){
  foreground(t,span,dy)
  if(mobile&&bottom>295){
   at(0,dy*1.5)
   stamp('fringe-near',-584,280,1168,922,()=>{
    const R=rand(463)
    for(let l=0;l<5;l++){
     const c=['#267d73','#19717a','#1b7673','#207c71','#2e9471'][l]
     for(let i=0;i<32;i++){
      let x=R()*1220-610,y=647-abs(x)*.36+R()*67+l*124
      dot(x,y,61+R()*52,c,104+R()*36,.27)
      for(let j=0;j<8;j++)grass(x+67*(R()-.5),y-R()*98,.68+R()*.88,lighter(c,R()*.23),R()*.88-.4)
      if(i%3===0)bloom(x,y-92,1+R(),[W,'#ff8a72','#ffce2e'][i%7%3],R())
     }
    }
   },.72)
   out()
  }
 }
 if(s.effects)for(const a of s.effects)sprinkles(t,a.x,a.y,a.u,a.color,a.seed,a.w)
 if(s.head){
  const {x=0,y=-590,size=1,age=5}=s.head
  heading(x,y,size,age,s.quiet)
 }
 if(s.finish){
  for(let i=0;i<23;i++){
   const r=rand(874*i),x=(r()-.5)*1360,Y=top+(t*(100+r()*80)+r()*958)%(bottom-top+45)
   if(abs(x)<205)continue
   at(x,Y,3*sin(t+2*i));opacity(s.finish);if(i%2)star(0,0,12+i%8);else path(heart,['#fd7971','#ffe992','#f398c5'][i%3],W,2);out()
  }
 }
 out()
 if(!s.noGrain)grain(g,w,h)
 return {unit,base:y,x,top,bottom,hit:[...hit],puppet:q}
}
function movie(ctx,t,w,h,colors){
 t=clamp(t,0,30)
 const vertical=w/h<1.07, k=vertical?min(w/1040,h/1000):min(w/1600,h/900)
 const pageK=vertical?min(w/914,h/963):k,e=t-4.8
 const u=ease(t,2.65,4.86)
 const left=wave(t,6.52,8.65,.87),right=wave(t,9.68,11.12,.89)
 const push=wave(t,17.11,19.5,1.04)
 const zoom=1+.061*sin(PI*clamp(t/4.8))+.055*beat(t,14.2,3.64)+.38*left+.39*right+.208*push
 const ground=mix(774,676,u)+23*beat(t,13.8,3.38)
 const lv=ease(t,13.91,17.9)+ease(t,18.47,22.92)
 let phase=0,jump=0,landing=0,v=0,cheer=0,spin=0,loops=[4.8,7.2,9.6,12,16.8,19.2,21.6,24]
 let effects=[]
 function fire(when,x,y,w=1){const a=(t-when)/1.14;if(a>=0&&a<1)effects.push({x,y,u:a,w,seed:26+floor(when*8)})}
 for(let i=0;i<loops.length;i++){
  const z=t-loops[i]
  if(z<0||z>=2.4)continue
  phase=z/2.4
  const peak=[104,143,171,187,173,196,206,167][i],d=.41+i*.014
  const p=(z-1.2)/d
  if(abs(p)<=1){jump=(1-p*p)*peak;v=-p}
  landing=beat(z,.52-.012*i,.29)+beat(z,1.53+i*.014,.35)
  cheer=beat(z,.78,1.32)
  if(i>0)fire(loops[i]+1.21,(-1)**i*95,-300-peak,.72)
 }
 const high=wave(t,14.2,16.39,.37),flight=ease(t,13.74,15.78)
 jump+=119*high+42*beat(t,14.1,2.47)
 cheer=max(cheer,high,beat(t,3.6,1.8),beat(t,26.42,2.4))
 spin=TAU*(ease(t,3.46,5.39)+ease(t,14,16)+ease(t,20.84,22.85)+ease(t,26.33,28.31))
 let s={unit:k*zoom,pan:193*left-216*right,base:h*.5+k*(ground-450+125*(left+right)+83*push),mobile:false,level:lv,round:floor(lv+.5),progress:u,phase,x:sin(t*1.74)*49*joyTravel(),
  height:jump,lift:v,landing,joy:max(cheer*.92,wave(t,26.5,30)),hello:max(beat(t,4.55,.91),wave(t,26.72,28.8)),
  cheer,spin,ashift:high*87,wind:beat(t,13.72,1.2)*.6,lean:sin(t*3.42)*.36,
  pull:28*ease(t,25.34,26.78),rainbow:ease(t,25.34,26.78),effects,colors,finish:ease(t,25.8,27),noGrain:true}
 if(vertical){
  s.mobile=true
  s.unit=k*(zoom+.045*(left+right)-.082*push)
  s.pan=118*left-136*right
  s.base=mix(h*.52+286*k,h*.62+64*k,u)+k*(90*(left+right)+29*push)
  s.pull+=10*ease(t,25.4,26.5)
 }
 function joyTravel(){return ease(t,4.6,6)*(1-ease(t,24.4,26.5))}
 if(t>26.37)s.head={y:(vertical?-756:-604)+44*(1-ease(t,26.37,26.88)),size:(vertical?1.48:1.06)*ease(t,26.37,26.83),age:t-26.37}
 if(t>4.75&&t<25.33){
  const a=(t-4.75)/2.4,xx=cos(a*PI)*(vertical?198:278),yy=-407-77*abs(sin(a*PI))-.275*jump
  s.path={x:xx,y:yy,vx:-132*sin(a*PI),vy:-36*cos(a*PI),r:a*.73,opacity:ease(t,4.75,5.55)*(1-ease(t,24.7,25.33))}
 }
 fire(4.55,-381,-311);fire(15.62,475,-232,1.5);fire(18.25,-440,-362,1.5)
 fire(25.4,-89,-475,1.5);fire(26.65,317,-397,1.6);fire(26.83,-350,-315,1.49)
 if(t>2.61)draw(ctx,t,w,h,s)
 g=ctx
 if(t<4.65){
  save();g.setTransform(1,0,0,1,0,0)
  if(t>2.64){
   const r=ease(t,2.636,4.648)*max(1210*k,Math.hypot(w,h)*.636)
   const mask=new Path2D();mask.rect(-1,-1,w+2,h+2);mask.arc(w*.5-145*pageK,h*.5+99*pageK,r,0,TAU)
   g.clip(mask,'evenodd')
  }
  g.fillStyle='#fff6d9';g.fillRect(0,0,w,h)
  at(w/2,h*.5,0,pageK)
  const boundW=w/pageK, boundH=h/pageK
  for(let i=-Math.ceil(boundH/180);i<=Math.ceil(boundH/180);i++)seg(-boundW,i*90+30,boundW,i*90+30,'#b5d4cf55',2.1)
  seg(vertical?-406:-572,-boundH,vertical?-406:-572,boundH,'#edb3b071',3)
  at(0,0,-.028*sin(t*1.77),1.51+.036*t);g.translate(-294,-433);opening(t);out()
  if(t<3.74){
   const f=ease(t,.25,2.62),z=15+20*ease(f,.03,.35)
   let x=mix(vertical?380:707,-146,f),y=mix(vertical?-552:-390,97,f)-220*sin(f*PI)
   save();opacity(min(1,t*3));star(x,y,z,5*f,'#ffd336',W,true)
   for(let i=0;i<7;i++)twinkle(x+i*20,y-i*16,13-i*1.7,'#ffb436',t)
   out()
  }
  out();out()
 }
 grain(ctx,w,h)
}
return {draw,movie,test,clear:()=>cache.clear(),palette}
}
return {create,palette,words}
})
