/* Sea, boat and catch rules. World space uses 1080 units across a portrait screen. */
;(function(root){
'use strict'
const {sin,cos,PI,abs,min,max,exp}=Math,TAU=2*PI
const clamp=(x,a,b)=>max(a,min(b,x))
function seaLevel(s,x,j=1){
 const l=s.layers[j],u=x-540
 const side=s.play||s.paint?0:clamp((abs(u)/s.width-.19)*3.6,0,1)
 let level=l.y+sin(u*.008+l.phase)*l.swell+cos(u*.013-l.phase*.77)*l.swell*.34
 level-=side*side*(3-2*side)*[112,71,67,52][j]
 // A paint tap still throws paper drops, but it cannot move the next brush target.
 if(s.paint)return level
 for(const kick of s.rings){
  const dx=abs(x-kick.x)-kick.age*500,d=dx/105
  if(abs(d)<3)level-=kick.power*exp(-d*d-kick.age*2.4)*cos(d*2.45)
 }
 return level
}
function sheet(s,x,j){
 const l=s.layers[j],v=((x-l.dx)/l.pitch)%1
 const u=v<0?v+1:v
 return seaLevel(s,x,j)+l.cusp*(.6-4*u*(1-u))
}
function frame(w,h,high,low,play,paint,quiet){
 const width=min(w,1580),k=clamp((low-high)/1210,.6,1)
 return {w,h,high,low,width,left:540-width/2,right:540+width/2,scale:k,
   line:low-(play?149:paint?252:80)*k,play,paint,quiet}
}
function water(f,t,rings){
 const s={...f,t,rings,layers:[]},k=f.scale
 for(let j=0;j<4;j++){
  const direction=j%2?1:-1,phase=j*1.74+direction*t*(1.41+j*.28)
  const swell=[38,49,39,42][j]*k*(f.quiet||f.paint ? .25 : 1)
  const pitch=[227,189,236,215][j]
  s.layers.push({y:f.line+[-86,0,104,183][j]*k,phase,swell,pitch,
   dx:direction*(t*(67+j*27)%pitch)+j*68,cusp:[71,36,61,51][j]*k})
 }
 return s
}
function craft(s,x,vx,height,vy,roll,jump){
 const k=s.scale,level=seaLevel(s,x)
 const a=Math.atan2(seaLevel(s,x+92*k)-seaLevel(s,x-92*k),184*k)
 return {x,y:level-height,level,height,vy,vx,air:jump,
  a:clamp((jump?.24:.78)*a+vx*.00015+roll+vy*.00016,-.46,.46),k:(s.play?1.29:1.13)*k}
}
function create(sound,chord){
 let clock=0,sea,boatX=221,vx=0,lift=0,vy=0,air=false,steer=null,rest=0,tilt=0
 let rings=[],drops=[],trails=[],fireworks=[],fish=[],g=null,whaleAt=-50,unlocked=false,phase=0
 let loose=null,thrown=0,flag=false,record=0
 const deck=['暖阳湾','飞星岛','星鲸夜']
 const goals=[3,3,5]
 function burst(x,y,power=1,origin='foam'){
  const k=sea?sea.scale:1
  if(origin==='foam'){
   rings.push({x,power:power*k*67,age:0});if(rings.length>5)rings.shift()
  }
  const n=origin==='foam'?13:23
  for(let i=0;i<n;i++){
   const side=i%2?1:-1
   drops.push({x,y,vx:side*(65+Math.random()*334)*k*power,vy:-(210+Math.random()*472)*k*power,
    life:.48+Math.random()*.47,age:0,size:(9+Math.random()*14)*k,kind:origin,i})
  }
  if(drops.length>105)drops.splice(0,drops.length-105)
 }
 function splash(x,large=true){
  if(!sea)return
  const y=seaLevel(sea,x);burst(x,y,large?1.28:.75)
  if(large){
   let dir=x>540?-1:1
   fish.push({x,y,dir,age:0});if(fish.length>3)fish.shift()
   chord([64,71,76])
  }
 }
 function jump(){
  if(!sea||air||g&&g.paused)return
  if(g)g.started=true
  air=true
  // The initial vertical impulse gives a 0.92 s flight. The wave slope adds a little height.
  vy=-(1370+max(0,-sea.boat.a*vx)*.24)*sea.scale
  lift=1;tilt=-.22;flag=!flag
  burst(boatX,seaLevel(sea,boatX),1.2);chord([67,74,79])
 }
 function wheel(x){
  if(!sea)return
  if(g)g.started=true
  steer=x;rest=0
 }
 // Tap steering sets a destination, whereas drag release retains momentum.
 function sailTo(x,direction=0){
  if(!g||g.paused||g.done)return
  g.started=true
  const width=sea?sea.width:1080
  steer=direction?(steer==null?boatX:steer)+direction*width*.245:x
  const edge=142*(sea?sea.scale:1)
  steer=clamp(steer,540-width/2+edge,540+width/2-edge)
  tilt=.12*Math.sign(steer-boatX)
  sound(direction<0?69:74,.07)
 }
 function coast(){
  if(steer!=null&&sea){
   // Preserve the velocity of short flicks between two render frames.
   vx=clamp((steer-boatX)*8,-2050,2050)
  }
  steer=null;rest=0
 }
 function waveWhale(){
  whaleAt=clock;chord([62,69,74,81])
  burst(540,seaLevel(sea,540),1.47)
 }
 function start(rush=false){
  reset()
  boatX=540;vx=0;air=false;lift=vy=0
  g={rush,record,remaining:30,crab:null,nextCrab:3.7,round:rush?2:0,score:0,streak:0,best:0,caught:0,miss:0,started:false,done:false,paused:false,
     balls:[],name:deck[0],need:goals[0],delay:.4,feedback:'',until:0,grace:0,seq:0,time:0,wind:0,
     nextSide:1,pull:0,last:null}
  if(rush){g.name='追浪赛';g.need=Infinity}
  chord([62,69,74])
  return g
 }
 function reset(){
  whaleAt=g&&g.done?clock:-50
  g=null;loose=null;steer=null;rings=[];vx=0;rest=0;drops=[];fish=[];trails=[];fireworks=[]
 }
 function toss(x,y,dx,dy,held){
  loose={x,y,vx:clamp(dx,-1630,1630),vy:clamp(dy,-1870,1540),held,bounce:0,age:0}
  if(!held){thrown++;sound(72+thrown%4*2,.1)}
 }
 function endToss(){loose=null}
 function homeBall(dt){
  let b=loose
  if(!b||b.held)return
  b.age+=dt
  b.vy+=dt*1720;b.y+=b.vy*dt;b.x+=b.vx*dt
  const pad=49*sea.scale,lo=sea.left+pad,hi=sea.right-pad
  if(b.x<lo||b.x>hi){b.x=clamp(b.x,lo,hi);b.vx*=-.87;sound(76,.08)}
  if(b.y<sea.high+pad){b.y=sea.high+pad;b.vy=abs(b.vy)*.7}
  const boat=sea.boat
  if(abs(b.x-boat.x)<137*sea.scale&&b.y>boat.y-164*sea.scale&&b.y<boat.y+27&&b.vy>0){
   burst(b.x,b.y,1.12,'star');jump();splash(boat.x,false);loose=null;waveWhale();return
  }
  if(b.y>seaLevel(sea,b.x)-28&&b.vy>0){
   b.y=seaLevel(sea,b.x)-36;burst(b.x,b.y,.89)
   b.vy=-max(648,abs(b.vy)*.72);b.vx=b.vx*.74+(boat.x-b.x)*.36
   sound(67+5*b.bounce);b.bounce++
  }
  if(b.bounce>=4||b.age>6){burst(b.x,b.y,.81,'star');loose=null}
 }
 function message(text,duration=.86){
  g.feedback=text;g.until=g.time+duration
 }
 function spawn(hands,wing,forcedSide){
  const s=sea,k=s.scale,idx=g.seq++,dir=forcedSide||g.nextSide
  g.nextSide=-dir
  const point=hands&&hands[idx%3===2?'shoe':dir>0?'left':'right']||{x:540,y:s.high+330*k}
  const duration=(g.round===0?1.87:1.48)+(g.miss>1?.36:0)+(s.quiet?.36:0)
  const a={id:idx,wing,dir,age:0,hit:false,bounces:0,trail:[],x:point.x,y:point.y,life:0}
  if(wing){
   a.x=dir>0?s.left-62:s.right+62
   a.speed=(g.round===1?362:456)*s.width/1080*(s.quiet?.75:1)*(g.miss>1?.77:1)
   a.y=s.line-350*k
  }else{
   const land=540+dir*(.245+Math.random()*.113)*s.width
   a.wind=g.round===2?-dir*193:0
   a.vx=(land-point.x)/duration-a.wind*duration/2
   const down=s.line-61*k-point.y
   a.gravity=2*(down+duration*360*k)/(duration*duration)
   a.vy=-360*k
  }
  g.balls.push(a);g.throwSide=idx%3===2?'shoe':dir>0?'left':'right';g.threw=g.time
  if(!forcedSide)sound(wing?83:69,.083)
 }
 function collect(a){
  a.hit=true;g.caught++;g.streak++;g.best=max(g.best,g.streak);g.miss=0
  let points=(a.wing?30:air?20:10)+min(g.streak-1,5)*5
  g.score+=points;g.scored=g.time
  tilt=.23;burst(a.x,a.y,.98,'star')
  fireworks.push({x:a.x,y:a.y,points,age:0})
  const root=67+min(7,g.streak)*2
  chord([root,root+4,root+7])
  message(a.bounces?'浪尖救回！':air?'空中接住！':g.streak>1?'连击 × '+g.streak:'接住啦！')
  if(g.streak%3===0){g.pull=4.6;message('彩虹吸力！',1.1)}
  if(!g.rush&&g.caught===g.need){
   g.balls=[];g.grace=1.46;g.delay=.28
   if(g.round===2){
    g.done=true;g.finish=g.time;unlocked=true;g.pull=0
    waveWhale();[74,78,81,86,88,90].forEach((n,i)=>sound(n,.12,.21+i*.13))
   }else{
    message('下一站 · '+deck[g.round+1],1.43)
    splash(boatX,true)
   }
  }
 }
 function race(dt){
  g.remaining=max(0,30-g.time)
  if(g.remaining<=0){
   g.done=true;g.finish=g.time;g.balls=[];g.crab=null;g.pull=0
   record=max(record,g.score);g.record=record
   waveWhale();chord([74,78,81,86]);return
  }
  const k=sea.scale
  if(!g.crab&&g.time>=g.nextCrab){
   const dir=g.seq%2?1:-1
   g.crab={dir,x:dir>0?sea.left-82:sea.right+82,hit:false}
   g.nextCrab=g.time+5+Math.random()*1.3
   message('螃蟹来了，跳过去！',1.29)
  }
  const crab=g.crab
  if(!crab)return
  crab.x+=crab.dir*dt*(332+g.time*4)*sea.width/1080
  crab.y=seaLevel(sea,crab.x)
  const dx=abs(crab.x-boatX)
  if(!crab.hit&&dx<131*k&&lift<92*k){
   crab.hit=true;g.streak=0;g.pull=0;g.score=max(0,g.score-10)
   burst(crab.x,crab.y,1.22);tilt=.41*crab.dir
   sound(49,.13);message('夹到啦，连击中断')
  }else if(!crab.hit&&dx<55*k&&lift>135*k){
   crab.hit=true;g.score+=25;message('越过螃蟹  +25')
   burst(crab.x,crab.y,.74,'star');chord([74,79,83])
  }
  if(crab.x<sea.left-92||crab.x>sea.right+92)g.crab=null
 }
 function targets(dt,hands){
  if(!g||!g.started||g.paused)return
  g.time+=dt
  if(g.done)return
  if(g.rush){race(dt);if(g.done)return}
  g.pull=max(0,g.pull-dt)
  if(g.grace>0){
   g.grace-=dt
   if(g.grace<=0){g.round++;g.caught=0;g.need=goals[g.round];g.name=deck[g.round];g.seq=0}
   return
  }
  g.delay-=dt
  if(g.rush&&g.delay<=0&&g.balls.length<3){
   spawn(hands,g.seq%4===2)
   g.delay=1.46-.69*g.time/30
  }else if(!g.rush&&g.delay<=0&&g.balls.length===0){
   const pair=g.round===2&&g.need-g.caught>1&&g.seq%3===0
   spawn(hands,g.round===1||g.round===2&&g.seq%3===2)
   if(pair)spawn(hands,false,g.nextSide)
   g.delay=.4
  }
  if(!g.balls.length)return
  const b=sea.boat,k=sea.scale
  for(const a of g.balls){
   a.age+=dt;a.trail.push({x:a.x,y:a.y});if(a.trail.length>10)a.trail.shift()
   if(a.wing){
    a.x+=a.dir*a.speed*dt
    a.y=sea.line-(364+26*sin(a.age*5))*k
    if(a.x>sea.right+77||a.x<sea.left-77)a.gone=true
   }else{
    a.vy+=a.gravity*dt;a.vx+=a.wind*dt;a.x+=a.vx*dt;a.y+=a.vy*dt
    if(a.x>sea.right-50||a.x<sea.left+50){
     a.x=clamp(a.x,sea.left+51,sea.right-51);a.vx*=-.9;a.wind=0
    }
   }
   const dx=b.x-a.x,dy=b.y-73*k-a.y
   const active=g.pull>0&&(!a.wing||air)
   if(active&&abs(dy)<245*k&&abs(dx)<276*k)a.x+=dx*min(1,dt*11)
   if((!a.wing||air)&&abs(b.x-a.x)<(active?163:135)*k+10&&dy<139*k&&dy>-103*k){
    collect(a);if(g.grace>0||g.done)return
    continue
   }
   if(!a.wing&&a.vy>0&&a.y>=seaLevel(sea,a.x)-27*k){
    const y=seaLevel(sea,a.x);burst(a.x,y,.82)
    if(!a.bounces){
     a.bounces++;a.gravity=1620*k;a.vy=-818*k;a.vx=(a.x<540?1:-1)*(abs(boatX-540)<120?97:255);a.wind=0;a.y=y-32*k
     sound(67,.07);message('弹回来了，快追！',.73)
    }else a.gone=true
   }
   if(a.gone){
    g.streak=0;g.miss++;g.pull=0;message(a.wing?'追上它，再上滑起跳':'漏了，再来一颗',1)
   }
  }
  g.balls=g.balls.filter(a=>!a.gone&&!a.hit)
  if(!g.rush&&g.balls.length===0)g.delay=g.round===1 ? .82 : .42
 }
 function step(dt,f,hands){
  if(g&&g.paused&&sea&&sea.w===f.w&&sea.h===f.h)return sea
  if(g&&g.paused)dt=0
  clock+=dt
  phase+=dt*(f.quiet?.38:1)
  for(const e of rings)e.age+=dt
  rings=rings.filter(e=>e.age<1.32)
  sea=water(f,phase,rings)
  const k=f.scale,edge=(f.play?142:124)*k
  const left=f.left+edge,right=f.right-edge
  const to=steer==null?null:clamp(steer,left,right)
  if(f.paint){
   // Hold the paper boat at the side while the brush is active.
   boatX+=(f.left+154*k-boatX)*(1-exp(-dt*10))
   vx=0
  }else if(to!=null){
   const desired=clamp((to-boatX)*18,-2190,2190)
   vx+=(desired-vx)*(1-exp(-dt*26))
  }else{
   rest+=dt
   vx*=exp(-dt*8.4)
   if(!g&&rest>1.1&&!f.quiet){
    const target=540-sin(phase*.86+1.1)*f.width*.337
    vx+=clamp((target-boatX)*.98,-239,239)*(1-exp(-dt*9))
   }
  }
  boatX=clamp(boatX+dt*vx,left,right)
  if(boatX===left||boatX===right)vx*=.33
  tilt*=exp(-dt*5)
  if(air){
   lift-=dt*(vy+1490*k*dt);vy+=2980*k*dt
   if(lift<=0){
    lift=0;air=false;vy=0;tilt=.23
    splash(boatX,false);sound(55,.09)
   }
  }
  sea.boat=craft(sea,boatX,vx,lift,vy,tilt,air)
  if(!air&&abs(vx)>80){
   trails.push({x:boatX-Math.sign(vx)*78*k,y:sea.boat.y,age:0})
   if(trails.length>23)trails.shift()
  }
  for(const d of drops){d.age+=dt;d.x+=d.vx*dt;d.y+=d.vy*dt;d.vy+=1210*dt*k}
  for(const list of [trails,fish,fireworks])for(const item of list)item.age+=dt
  drops=drops.filter(d=>d.age<d.life);trails=trails.filter(d=>d.age<.56)
  fish=fish.filter(d=>d.age<1.22);fireworks=fireworks.filter(d=>d.age<.9)
  if(g)targets(dt,hands);else homeBall(dt)
  Object.assign(sea,{game:g,flag,clock,loose,drops,trails,fish,fireworks,whale:clock-whaleAt,unlocked})
  return sea
 }
 return {start,reset,step,coast,wheel,sailTo,jump,splash,whale:waveWhale,toss,endToss,view:()=>sea}
}
function still(w,h,t,original,film){
 const f=frame(w,h,0,720+h/2-88,false,false,false)
 f.line=720+h/2-238
 const s=water(f,t,[]),x=film?540-318*cos(t*1.2):original&&original.unlocked?216:original?clamp(original.boat.x,144,936):206
 s.boat=craft(s,x,0,0,0,0,false)
 return Object.assign(s,{clock:t,portrait:true,flag:original&&original.flag,whale:original&&original.unlocked?.68:-1,unlocked:original&&original.unlocked,
  game:null,fish:[],trails:[],drops:[],fireworks:[]})
}
root.PaperSea={create,frame,still,level:seaLevel,sheet}
})(window)
