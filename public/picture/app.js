'use strict'
const $=s=>document.querySelector(s),stage=$('#stage'),ctx=stage.getContext('2d',{alpha:false})
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
const limit=(x,a,b)=>Math.max(a,Math.min(b,x))
const scene=makeTheatre(Math.min(1.0,Math.max(.78,devicePixelRatio*.55)))
let w,h,paint=false,movie=false,paused=false,mute=false,day=1,goal=1,recording=false
let filmTime=0,start=0,now=0,liveTime=0,prev=0,dirty=true,options={},lastTime=0
let drag=null,swing=0,vel=0,motion={},undo=[],chosen='#ff615a',ac,usingClock=false
const icons={
 sound:'<path d="M3 9H7L12 5V19L7 15H3Z" fill="currentColor"/><path d="M16 8Q20 12 16 16M19 5Q25 12 19 19"/>',
 mute:'<path d="M3 9H7L12 5V19L7 15H3Z" fill="currentColor"/><path d="M16 9L22 15M22 9L16 15"/>',
 night:'<path d="M20 15 A9 9 0 0 1 9 3 A9 9 0 1 0 20 15Z" fill="#45658b"/><path d="M17 3V9M14 6H20"/>',
 sun:'<circle cx="12" cy="12" r="5" fill="#ffcd38"/><path d="M12 1V4M12 20V23M1 12H4M20 12H23M4 4L6 6M18 18L20 20M4 20L6 18M18 6L20 4"/>',
 pause:'<path d="M8 5V19M16 5V19" stroke-width="4"/>',play:'<path d="M6 4L20 12L6 20Z" fill="currentColor"/>'
}
function icon(id,key,label){
 const q=$(id);q.title=label;q.setAttribute('aria-label',label);q.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+icons[key]+'</svg>'
}
const ocean=PaperSea.create(sound,chord)
const rig=$('#catch'),meter=$('#progress'),instruction=$('#instruction')
let game=null,notice='',noticeUntil=0,lastGuide='',keys=0
function hint(s,duration=2.6){
 notice=s;noticeUntil=now+duration
}
function gameHint(){
 if(!game){
  const tips=['点「涂颜色」，做张纸艺明信片','拖小船，上滑跳起，点浪花找小鱼','抓住星星，甩到船上试试','划过彩纸弹琴，拉拉小手和鞋子']
  const h=now<noticeUntil?notice:tips[Math.floor(now/6)%tips.length]
  if($('#hint').textContent!==h)$('#hint').textContent=h
  return
 }
 const g=game,fly=g.balls.some(a=>a.wing)
 const title=g.rush?(g.done?'追浪赛结束':'还剩 '+Math.ceil(g.remaining)+' 秒'):g.done?'星鲸来啦':(g.round+1)+' · '+g.name
 let label=g.paused?'航行暂停':!g.started?'按左右键或拖动小船接星星':
  g.time<g.until?g.feedback:fly?'追上翅膀星\n上滑或按跳跃':g.round===2?'留意成对的星星\n接住其中一颗':g.round===1?'上滑起跳，接飞星':'拖动小船接星星\n漏了还能接一次'
 if(g.rush&&!g.paused){
  if(!g.started)label='按方向键开船，跳过螃蟹'
  else if(g.crab&&!g.crab.hit)label='跳过螃蟹加 25 分\n碰到它扣 10 分'
  else if(g.time>=g.until)label=fly?'跳起接飞星':'追星连击，加油！'
 }
 const combo=g.done?'连击 '+g.best:g.pull>0?'吸力 '+Math.ceil(g.pull)+'s':g.streak>1?'连击 '+g.streak:''
 const key=[title,label,g.score,combo,g.caught,g.paused].join('/')
 if(key===lastGuide)return
 lastGuide=key
 $('#round').textContent=title
 $('#points').textContent=g.score+' 分'
 $('#stars').classList.toggle('timed',g.rush)
 if(g.rush)$('#stars').textContent=g.done?'本次最佳 '+g.record+' 分':'已接 '+g.caught+' 颗'
 else $('#stars').innerHTML=Array.from({length:g.need},(_,i)=>'<span class="'+(i<g.caught?'lit':'')+'">★</span>').join('')
 $('#combo').textContent=combo
 meter.setAttribute('aria-label',title+'，接到'+g.caught+'颗，'+g.score+'分')
 instruction.textContent=label.replace('\n',' · ')
 $('#port').hidden=$('#starboard').hidden=g.paused
 $('#jump span').textContent=g.paused?'继续':'跳跃'
 $('#jump').setAttribute('aria-label',g.paused?'继续航行':'跳跃')
}
function leaveGame(){
 ocean.reset();game=null;keys=0;lastGuide='';drag=null;motion={};swing=vel=0;noticeUntil=0;dirty=true
}
function startGame(rush=false){
 leaveGame();paint=false;game=ocean.start(rush);refresh()
}
rig.onclick=()=>startGame()
function steerBy(direction){
 if(!game||game.paused||game.done)return
 ocean.sailTo(0,direction); dirty=true
}
$('#port').onclick=()=>steerBy(-1)
$('#starboard').onclick=()=>steerBy(1)
$('#dock').onclick=$('#home').onclick=()=>{leaveGame();refresh()}
$('#again').onclick=()=>startGame()
$('#rush').onclick=()=>startGame(true)
$('#memory').onclick=()=>$('#photo').click()
function jump(){
 if(game&&(game.paused||game.done))return
 ocean.jump();motion.kick=now;dirty=true
}
const hopButton=$('#jump')
hopButton.onclick=()=>{if(game&&game.paused)freeze();else jump()}
function freeze(){
 if(!game||game.done)return
 drag=null;ocean.coast();keys=0;game.paused=!game.paused;refresh()
}
$('#hold').onclick=freeze
function updateOcean(opt,dt){
 const units=h/innerHeight
 const high=720+(stageFrame.high-innerHeight*.5)*units,low=720+(stageFrame.low-innerHeight*.5)*units
 const f=PaperSea.frame(w,h,high,low,!!game,paint,reduce.matches)
 if(keys&&game&&!game.paused)ocean.wheel(540+keys*f.width)
 const ended=game&&game.done
 opt.sea=ocean.step(dt,f,scene.pose().hands)
 if(game){
  const g=game;opt.game=g
  opt.day=g.round===0?1:g.round===1?.4:0
  if(g.done&&!ended){drag=null;ocean.coast();refresh()}
  if(!reduce.matches){
   const elapsed=g.time-(g.threw??-5)
   const reach=Math.sin(Math.PI*limit(elapsed/.72,0,1))
   const hit=Math.sin(Math.PI*limit((g.time-(g.scored??-4))/.63,0,1))
   if(g.throwSide==='left')opt.waveL=Math.max(opt.waveL,reach)
   if(g.throwSide==='right')opt.waveR=Math.max(opt.waveR,reach)
   if(g.throwSide==='shoe')opt.kick=Math.max(opt.kick,reach)
   opt.bounce=Math.max(opt.bounce,hit)
   opt.happy=Math.max(opt.happy,hit,.31)
   if(g.done){
    const a=g.time-g.finish
    opt.finale=a;opt.dance=Math.sin(a*7)*.94;opt.waveL=.55+.42*Math.sin(a*7);opt.waveR=1-opt.waveL
    opt.happy=.8
   }
  }
 }else if(drag&&drag.limb){
  const a=limit((drag.y-drag.cy)*units/200,-.48,1.19)
  opt[drag.limb]=a
  opt.dance=limit((drag.cx-drag.x)*units/248,-.95,.95)
 }
 gameHint()
}
let stageFrame
function measureSpace(){
 let high=$('#tools').getBoundingClientRect().bottom+8,low=$('#panel').getBoundingClientRect().top-8
 stageFrame={high,low}
}
function refresh(){
 icon('#light',goal?'night':'sun',goal?'换成星夜':'挂起彩虹')
 icon('#sound',mute?'mute':'sound',mute?'开启声音':'关闭声音')
 icon('#pause',paused?'play':'pause',paused?'继续':'暂停')
 $('#paint').setAttribute('aria-pressed',paint);$('#paint span').textContent=paint?'涂好了':'涂颜色'
 $('#mainBar').hidden=movie||!!game;$('#hint').hidden=movie||!!game||paint;$('#looks').hidden=!paint||movie||!!game
 meter.hidden=!game;rig.setAttribute('aria-pressed',!!game)
 $('#light').hidden=movie||!!game;$('#paints').hidden=!paint||movie;$('#filmBar').hidden=!movie
 $('#sailBar').hidden=!game||game.done;$('#finish').hidden=!game||!game.done
 $('#rush').textContent=game&&game.rush?'再比一场':'追浪赛'
 $('#hold').hidden=!game||game.done;icon('#hold',game&&game.paused?'play':'pause',game&&game.paused?'继续航行':'暂停航行')
 $('#logo').hidden=movie||!!game;$('#toStory').hidden=movie||!!game;document.body.classList.toggle('paint',paint&&!movie)
 gameHint()
 measureSpace();dirty=true
}
function fit(){
 let a=innerWidth/innerHeight
 w=Math.round(Math.max(1080,1440*a));h=Math.round(Math.max(1440,1080/a))
 let density=Math.min(1.0,1650/w,1920/h,devicePixelRatio*innerWidth/w)
 stage.width=Math.round(w*density);stage.height=Math.round(h*density)
 scene.clear('sky');measureSpace();dirty=true
}
function sound(note,amt=.15,when=0){
 if(mute)return
 try{
  ac??=new (window.AudioContext||window.webkitAudioContext)()
  if(ac.state==='suspended')ac.resume()
  let a=ac.currentTime+when,f=440*2**((note-69)/12)
  for(let [ratio,vol,span]of [[1,amt,.84],[2.01,amt*.22,.45],[4.09,amt*.11,.23]]){
   let osc=ac.createOscillator(),env=ac.createGain()
   osc.frequency.value=f*ratio
   env.gain.setValueAtTime(.0001,a);env.gain.exponentialRampToValueAtTime(vol,a+.009)
   env.gain.exponentialRampToValueAtTime(.0001,a+span)
   osc.connect(env).connect(ac.destination);osc.start(a);osc.stop(a+span+.01)
  }
 }catch{}
}
function chord(notes){notes.forEach((k,j)=>sound(k,.13,j*.089))}
const palette=[['#ff615a','草莓红'],['#ff9f36','蜜橘橙'],['#ffda3d','柠檬黄'],['#88d35b','苹果绿'],['#36c6bd','薄荷绿'],['#51a8ee','天空蓝'],['#b686ed','葡萄紫'],['#ff90bd','桃花粉']]
for(let [col,name]of palette){
 let b=document.createElement('button');b.setAttribute('aria-label',name);b.title=name
 b.className='paintDot';b.style.setProperty('--c',col);b.setAttribute('aria-pressed',col===chosen)
 b.onclick=()=>{chosen=col;sound(62+palette.findIndex(pair=>pair[0]===col)*2,.08)
  document.querySelectorAll('.paintDot').forEach(btn=>btn.setAttribute('aria-pressed',b===btn))}
 $('#paints').insertBefore(b,$('#undo'))
}
// Each hand-picked palette is a single undoable action, including its sky.
const themes={
 original:null,
 peach:{rays:['#ff9a81','#ffc854','#f77779','#ffd492','#ee94ae','#ffb789'],waves:['#bb94ce','#f692a3','#ffe2c0','#66baca'],shirt:'#e45674',shoes:['#399fba','#70ccba'],sail:'#ef7183'},
 lime:{rays:['#c2db53','#64c89e','#f9d465','#76d9af','#fae67b','#72b5bf'],waves:['#8cb4db','#39b19d','#ecf3ae','#5a96d4'],shirt:'#35a58b',shoes:['#fb8f50','#fcbd48'],sail:'#e78e42'},
 iris:{rays:['#b4a1ed','#ffe59a','#799bdd','#e19dd7','#71d8ce','#ffc35c'],waves:['#7474bd','#5aa4c6','#beaee7','#595aa3'],shirt:'#9161c6',shoes:['#f06984','#e7a02f'],sail:'#b99de5'}
}
let theme='original'
function syncLooks(){
 for(const key of Object.keys(themes))$('#'+key).setAttribute('aria-pressed',theme===key)
 $('#undo').hidden=undo.length===0
}
function remember(record){
 undo.push(record)
 if(undo.length>120)undo.shift()
}
function chooseLook(key){
 if(key===theme)return
 remember({all:{...scene.colors},theme,goal})
 scene.change(null,null)
 const preset=themes[key]
 if(preset){
  for(let i=0;i<17;i++)scene.change('ray'+i,preset.rays[i%preset.rays.length])
  preset.waves.forEach((col,i)=>scene.change('sea'+i,col))
  scene.change('body',preset.shirt)
  scene.change('boot',preset.shoes[0]);scene.change('tip',preset.shoes[1])
  scene.change('sail',preset.sail)
 }
 theme=key;day=goal=key==='iris'?0:1
 motion.face=now;syncLooks();refresh();chord([67,71,74])
}
for(const key of Object.keys(themes))$('#'+key).onclick=()=>chooseLook(key)
function setPaint(id){
 if(scene.colors[id]===chosen)return
 remember({id,color:scene.colors[id],theme,goal})
 scene.change(id,chosen);theme='';syncLooks();dirty=true
}
$('#undo').onclick=()=>{
 if(!undo.length)return
 const before=undo.pop()
 if(before.all){
  scene.change(null,null)
  for(const id of Object.keys(before.all))scene.change(id,before.all[id])
  goal=day=before.goal
 }else if(before.color)scene.change(before.id,before.color)
 else{
  const id=before.id
  delete scene.colors[id]
  scene.clear(id==='sail'?'sail':id.startsWith('ray')?id+'-':'fill-'+id)
 }
 theme=before.goal===goal?before.theme:''
 sound(64);syncLooks();refresh()
}
$('#paint').onclick=()=>{if(game)leaveGame();paint=!paint;refresh();sound(paint?81:76,.09)}
$('#light').onclick=()=>{goal=1-goal;theme='';syncLooks();chord(goal?[74,78,81,86]:[81,76,73]);refresh()}
$('#sound').onclick=()=>{mute=!mute;if(mute)pauseScore();else if(movie&&!paused)resumeSong();refresh();if(!movie)sound(81)}
function point(e){
 let box=stage.getBoundingClientRect(),x=540+(e.clientX/box.width-.5)*w,y=720+(e.clientY/box.height-.5)*h
 return scene.hit(x,y)
}
function touch(q){
 let id=q.id,ray=id.startsWith('ray')
 if(paint&&id==='sea'){setPaint('sea'+q.sheet);return}
 if(id==='sea'||id==='boat'||id==='whale')return
 if(paint&&id!=='sky'&&id!=='star')setPaint(id)
 if(id==='left'||id==='right'){motion[id]=now;chord(id==='left'?[74,78,81]:[78,81,86])}
 else if(ray)sound(q.note+2)
 else if(id==='star'){motion.star=now;chord([78,81,86,90])}
 else if(id==='face'){motion.face=now;chord([76,81])}
 else if(id==='boot'||id==='tip'){motion.kick=now;chord([62,69,74])}
 else if(id==='body'){motion.dance=now;chord([62,66,69,74])}
 else sound(83,.08)
 if(!reduce.matches)scene.tap(q,now,!ray&&!paint)
 dirty=true
}
function world(e){
 const b=stage.getBoundingClientRect()
 return {x:540+(e.clientX/b.width-.5)*w,y:720+(e.clientY/b.height-.5)*h}
}
function begin(e){
 if(movie||drag||!scene.pose().star||game&&game.paused||!$('#album').hidden)return
 recentButton=null
 const q=point(e),p=world(e),s=scene.pose().sea,boat=s.boat
 if(typeof e.pointerId==='number'&&stage.setPointerCapture)try{stage.setPointerCapture(e.pointerId)}catch(err){}
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,cx:e.clientX,cy:e.clientY,base:swing,last:q.id,
  lastX:p.x,lastY:p.y,stamp:e.timeStamp,origin:now,up:e.clientY,dx:0,dy:0,swiped:false,moved:false}
 if(q.id==='whale'&&(!game||game.done)){ocean.whale();dirty=true;return}
 if(!game&&paint&&q.id==='sea'){
  setPaint('sea'+q.sheet);sound(65+q.sheet*2);ocean.splash(p.x,false)
  drag.keys=true;drag.last=q.id+q.sheet;dirty=true;return
 }
 if(!game&&paint&&q.id==='boat'){
  setPaint('sail');sound(76);ocean.splash(boat.x,false);dirty=true;return
 }
 if(game||q.id==='boat'||q.id==='sea'||q.id==='sky'&&p.y>s.line-130){
  drag.sail=true;drag.boat=q.id==='boat';drag.grip=drag.boat?boat.x-p.x:0
  if(game&&game.done){ocean.splash(p.x);dirty=true;return}
  if(!game&&!drag.boat){ocean.splash(p.x);hint('再划一下，看看小鱼蹦多高')}
  dirty=true;return
 }
 if(q.id==='star'&&!paint){
  drag.throwing=true;ocean.toss(p.x,p.y,0,0,true);sound(79,.08)
  hint('松手抛出星星，试试落在船上');dirty=true;return
 }
 drag.keys=q.id.startsWith('ray')||paint
 if(!paint&&['left','right','boot','tip'].includes(q.id)){
  drag.joint=q.id==='left'?'waveL':q.id==='right'?'waveR':'kick'
 }
 touch(q)
}
function move(e){
 if(!drag||drag.id!==e.pointerId||movie||game&&game.paused)return
 const d=drag,p=world(e)
 d.cx=e.clientX;d.cy=e.clientY
 if(Math.hypot(d.cx-d.x,d.cy-d.y)>5)d.moved=true
 if(d.sail){
  if(!d.moved||game&&game.done)return
  ocean.wheel(p.x+d.grip)
  if(!game)hint('向上划，让小船跳过浪尖')
  if(d.cy>d.up)d.up=d.cy
  if(d.up-d.cy>30&&!d.swiped){jump();d.swiped=true;d.resetY=d.cy}
  if(d.swiped&&d.cy>d.resetY+16){d.swiped=false;d.up=d.cy}
 }else if(d.throwing){
  const dt=limit((e.timeStamp-d.stamp)/1000,.012,.09)
  d.dx=.32*d.dx+.68*(p.x-d.lastX)/dt;d.dy=.32*d.dy+.68*(p.y-d.lastY)/dt
  d.lastX=p.x;d.lastY=p.y;d.stamp=e.timeStamp
  ocean.toss(p.x,p.y,0,0,true)
 }else if(d.joint&&d.moved){
  d.limb=d.joint
 }else if(d.keys){
  let q=point(e)
  const hit=q.id==='sea'?q.id+q.sheet:q.id
  if(d.last!==hit&&(q.id.startsWith('ray')||paint&&q.id!=='sky'&&q.id!=='boat')){d.last=hit;touch(q)}
 }else if(!reduce.matches){swing=limit(d.base-(e.clientX-d.x)*w/innerWidth/118,-1.5,1.5);vel=0}
 dirty=true
}
function release(e){
 if(!drag||drag.id!==e.pointerId)return
 const d=drag,ok=e.type==='pointerup'||e.type==='touchend'
 if(d.sail){
  if(ok&&!d.moved&&d.boat){if(game&&game.done)ocean.whale();else jump();if(!game)hint('拖船左右开，上滑再跳一次')}
  ocean.coast()
  if(ok&&!d.moved&&game&&!game.done&&!d.boat){
   const x=world(e).x
   ocean.sailTo(x);ocean.splash(x,false)
  }
 }else if(d.throwing){
  if(ok){
   const p=world(e),scale=limit(1-(e.timeStamp-d.stamp)/200,0,1)
   ocean.toss(p.x,p.y,d.moved?d.dx*scale:-602,d.moved?d.dy*scale:-1043,false)
   motion.star=now
  }else ocean.endToss()
 }
 drag=null;dirty=true
}
function cancelControl(){
 if(drag&&drag.throwing)ocean.endToss()
 keys=0;drag=null;ocean.coast()
}
// Some embedded WebViews expose PointerEvent but deliver only touch events.
// Treat the first event stream as the owner until the gesture ends.
let lastStageInput=-1e6
if(window.PointerEvent){
 for(const [event,handler] of [['pointerdown',begin],['pointermove',move],['pointercancel',release],['lostpointercapture',release],['pointerup',release]]){
  stage.addEventListener(event,e=>{lastStageInput=performance.now();handler(e)})
 }
}
for(const [event,handler] of [['touchstart',begin],['touchmove',move],['touchend',release],['touchcancel',release]]){
 stage.addEventListener(event,e=>{
  lastStageInput=performance.now()
  if(e.cancelable)e.preventDefault()
  for(let i=0;i<e.changedTouches.length;i++){
   const touch=e.changedTouches[i]
   handler({pointerId:'touch-'+touch.identifier,clientX:touch.clientX,clientY:touch.clientY,timeStamp:e.timeStamp,type:e.type})
  }
 },{passive:false})
}
stage.addEventListener('click',e=>{
 if(drag||performance.now()-lastStageInput<480)return
 const ev={pointerId:'click',clientX:e.clientX,clientY:e.clientY,timeStamp:e.timeStamp}
 begin(ev);release({...ev,type:'pointerup'})
})
// On touch-only hosts handle a completed tap on the same enabled button.
// Preventing the synthetic mouse event avoids sending a second action after the UI changes.
let buttonTouch=null,recentButton=null
// Some hosts synthesize a trusted mouse click even after touchend.
document.addEventListener('click',e=>{
 if(!recentButton||!e.isTrusted||e.detail===0||performance.now()-recentButton.at>410)return
 if(e.target===recentButton.target||e.target===stage){
  recentButton=null;e.preventDefault();e.stopImmediatePropagation()
 }
},true)
document.addEventListener('touchstart',e=>{
 const btn=e.target.closest&&e.target.closest('button')
 const p=e.changedTouches[0]
 if(btn&&!btn.disabled&&p)buttonTouch={btn,id:p.identifier,x:p.clientX,y:p.clientY}
},{passive:true})
document.addEventListener('touchend',e=>{
 const item=buttonTouch
 if(!item)return
 const p=Array.from(e.changedTouches).find(t=>t.identifier===item.id)
 if(!p)return
 buttonTouch=null
 if(item.btn.disabled||!item.btn.getClientRects().length)return
 const b=item.btn.getBoundingClientRect()
 if(p.clientX<b.left-4||p.clientX>b.right+4||p.clientY<b.top-4||p.clientY>b.bottom+4)return
 if(Math.hypot(p.clientX-item.x,p.clientY-item.y)>18)return
 if(e.cancelable)e.preventDefault()
 recentButton={target:item.btn,at:performance.now()}
 item.btn.click()
},{passive:false})
document.addEventListener('touchcancel',()=>{buttonTouch=null},{passive:true})
window.addEventListener('blur',cancelControl)
const track=$('#filmTrack')
function seek(t){
 if(!movie)return
 filmTime=limit(t,0,23.94);dirty=true
 pauseScore()
 if(!paused)resumeSong()
}
function scrub(e){
 const rect=$('#timeline').getBoundingClientRect()
 if(!rect.width)return
 seek(24*(e.clientX-rect.left)/rect.width)
}
track.onclick=scrub
track.addEventListener('touchend',e=>{
 if(!e.changedTouches.length)return
 if(e.cancelable)e.preventDefault()
 scrub(e.changedTouches[0])
},{passive:false})
track.addEventListener('keydown',e=>{
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
  e.preventDefault();seek(filmTime+(e.key==='ArrowRight'?2:-2))
 }
})
function togglePause(){
 if(!movie)return
 paused=!paused;if(paused)pauseScore();else resumeSong()
 refresh()
}
function stopMovie(){
 movie=false;paused=false;usingClock=false;pauseScore();motion={};refresh()
}
$('#movie').onclick=()=>{
 if(game)leaveGame();drag=null;movie=true;paused=false;usingClock=false;filmTime=0;motion={};swing=vel=0;refresh();resumeSong()
}
$('#pause').onclick=togglePause;$('#stop').onclick=stopMovie
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){cancelControl();if(game&&!game.done&&!game.paused)freeze()}
 if(movie&&!paused&&document.hidden)togglePause()})
document.addEventListener('keydown',e=>{
 if(!$('#album').hidden)return
 if(game){
  if(['ArrowLeft','ArrowRight','ArrowUp','Space'].includes(e.code)&&e.target.tagName!=='INPUT'){
   e.preventDefault()
   if(e.code==='ArrowUp'||e.code==='Space'){if(!e.repeat)jump()}
   else keys=e.code==='ArrowLeft'?-1:1
  }
  if(e.code==='KeyP')freeze()
 }
 if(e.code==='Escape'){if(movie)stopMovie();else if(game){leaveGame();refresh()}else if(paint){paint=false;refresh()}}
 if(movie&&e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();togglePause()}
})

document.addEventListener('keyup',e=>{if(e.code==='ArrowLeft'||e.code==='ArrowRight'){keys=0;ocean.coast()}})
const wave=(name,dur)=>{let u=limit((now-(motion[name]??-8))/dur,0,1);return Math.sin(u*Math.PI)**2}
function tick(ms){
 requestAnimationFrame(tick)
 if(ms-prev*1000<(game||drag?14:26)&&!dirty)return
 let dt=limit(ms/1000-prev,0,.05);prev=ms/1000
 if(!$('#album').hidden||document.hidden)return
 if(game&&game.paused){if(!dirty)return;dt=0}
 now+=dt
 if(movie){
  if(!paused)filmTime=Math.max(0,ms/1000-start)
  if(filmTime>=23.995){stopMovie();return}
  if(paused&&!dirty)return
  track.setAttribute('aria-valuenow',Math.floor(filmTime))
  $('#timeline i').style.transform='scaleX('+filmTime/24+')'
  $('#filmTrack span').textContent='0:'+String(Math.ceil(24-filmTime)).padStart(2,'0')
  options={live:false,w,h,clock:now};lastTime=filmTime
 }else{

  if(!drag){vel+=dt*(-100*swing-10*vel);swing+=dt*vel}
  if(day!==goal)day=reduce.matches?goal:day+limit(goal-day,-dt*1.8,dt*1.8)
  if(!reduce.matches)liveTime+=dt
  let small=innerHeight<540,margin=h>1980?0:small?-68:paint?-57:-34
  let dance=wave('star',2.44)*Math.sin(now*8.6)
  options={w,h,live:true,quiet:reduce.matches,still:paint,day,clock:now,swing,y:margin,zoom:h>1980?1.02:small?(paint?.7:.79):paint?.88:.966}
  if(stageFrame&&innerHeight>=innerWidth){
   const {high,low}=stageFrame
   const units=h/innerHeight
   const space=(low-high)*units
   const swells=paint?252*limit(space/1210,.6,1):0
   const cap=(space-swells)/1080
   if(paint||cap<options.zoom+.18){
    options.zoom=limit(cap,paint?.38:.53,options.zoom)
    options.y=720+((high+low-innerHeight)*units-swells)*.5-(679+57*options.zoom)
   }
  }
  if(!reduce.matches){
   const music=wave('dance',2.5),bounce=Math.max(wave('face',.64),wave('catch',.64),wave('kick',.68))
   const phase=liveTime%7.4,hello=paint||game?0:Math.sin(Math.PI*limit((phase-.55)/1.75,0,1))**2
   const waveL=Math.max(wave('left',1.04),hello*.68),waveR=Math.max(wave('right',1.04),music*.77)
   const moving=music*Math.sin(9*now)
   Object.assign(options,{wink:wave('face',.64),happy:Math.max(wave('star',1.49),waveL*.63,waveR*.63,music*.9,bounce*.85),waveL,waveR,
    dance:dance+moving,kick:wave('kick',.77),bounce,rhythm:music*Math.abs(Math.sin(7*now))})
  }
  updateOcean(options,dt)
  lastTime=liveTime
 }
 scene.draw(ctx,lastTime,options);dirty=false
 if(!$('#loading').hidden)$('#loading').hidden=true
}
let fitTimer
window.addEventListener('resize',()=>{clearTimeout(fitTimer);fitTimer=setTimeout(fit,120)})
if(reduce.addEventListener)reduce.addEventListener('change',()=>dirty=true);else if(reduce.addListener)reduce.addListener(()=>dirty=true)
// The existing film score is delivered as an audio file.
const trackAudio=new Audio('./film.mp3')
trackAudio.preload='metadata'
function pauseScore(){ trackAudio.pause() }
function resumeSong(){
 start=performance.now()/1000-filmTime
 if(mute)return
 trackAudio.currentTime=filmTime
 trackAudio.play().catch(()=>{})
}
const album=$('#album'),saveBtn=$('#save'),shareBtn=$('#share'),snap=$('#snap'),tip=$('#tip'),back=$('#back')
let active='',requestId=0
const editBtn=$('#edit')
const formats=['plain','sunny','starry']
let format='plain'
function decorate(pic,kind){
 // The source stays at 3:4. Draw directly from the artwork rather than the UI.
 const night=kind==='starry',a=document.createElement('canvas')
 a.width=1080;a.height=1440
 const c=a.getContext('2d'),accent=night?'#6b56a8':'#c55042',ink=night?'#423d70':'#985030'
 c.fillStyle=night?'#f2edff':'#fff6dc';c.fillRect(0,0,1080,1440)
 c.save()
 c.shadowColor='#36295642';c.shadowBlur=13;c.shadowOffsetY=8
 c.fillStyle='#fffcf1';c.fillRect(50,30,980,1298)
 c.restore()
 c.drawImage(pic,60,39,960,1280)
 c.lineWidth=3;c.strokeStyle=night?'#a694ce':'#e29771';c.setLineDash([12,10])
 c.strokeRect(21,14,1038,1410);c.setLineDash([])
 // Two torn strips of diagonal washi and the postmark.
 for(const side of [-1,1]){
  c.save();c.translate(540+side*466,59);c.rotate(side*.645)
  c.beginPath();c.moveTo(-86,-17);c.lineTo(82,-17);c.lineTo(77,-6);c.lineTo(87,5);c.lineTo(79,18);c.lineTo(-85,18);c.lineTo(-78,6);c.lineTo(-87,-6);c.closePath()
  c.fillStyle=night?'#d4c2f9ee':'#ffc5adee';c.fill();c.clip()
  c.lineWidth=8;c.strokeStyle=night?'#a994d1':'#ee937b'
  for(let x=-96;x<104;x+=19){c.beginPath();c.moveTo(x,-21);c.lineTo(x+18,21);c.stroke()}
  c.restore()
 }
 c.save();c.translate(935,1347);c.rotate(-.18);c.strokeStyle=accent;c.lineWidth=4
 for(const r of [60,49]){c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.stroke()}
 c.fillStyle=accent;c.beginPath()
 if(night){
  for(let i=0;i<10;i++){const r=i%2?16:36,t=i*Math.PI/5-Math.PI/2;c.lineTo(Math.cos(t)*r,Math.sin(t)*r)}
  c.closePath();c.fill()
 }else{
  c.arc(0,0,19,0,Math.PI*2);c.fill()
  for(let i=0;i<10;i++){c.rotate(Math.PI/5);c.beginPath();c.moveTo(0,26);c.lineTo(0,36);c.stroke()}
 }
 for(let i=-1;i<=1;i++){
  c.beginPath();c.moveTo(-195,i*13);c.bezierCurveTo(-151,25+i*13,-111,-25+i*13,-53,i*13);c.stroke()
 }
 c.restore()
 c.font='bold 48px "Yuanti SC", "PingFang SC", "Hiragino Sans GB", sans-serif'
 c.textBaseline='middle';c.fillStyle=ink
 c.fillText(night?'送你一颗星星':'给你一口袋阳光',73,1375,670)
 return a
}
function chooseFormat(kind){
 if(active||album.hidden||format===kind)return
 renderCard(kind)
}
for(const key of formats)$('#'+key).onclick=()=>chooseFormat(key)
function showAvailableActions(){
 shareBtn.hidden=typeof navigator.share!=='function' || !navigator.canShare?.({files:[new File(['x'],'sun.jpg',{type:'image/jpeg'})]})
 saveBtn.hidden=false
 editBtn.hidden=false
 tip.textContent='可以长按保存，也可以下载到设备。'
}
editBtn.onclick=()=>{
 closeAlbum()
 if(game)leaveGame()
 paint=true;refresh()
}
function lockAlbum(action){
 active=action
 for(const key of formats)$('#'+key).disabled=!!active
 editBtn.disabled=saveBtn.disabled=shareBtn.disabled=!!active
}
function closeAlbum(){
 requestId++;lockAlbum('')
 album.hidden=true;snap.removeAttribute('src');tip.textContent='';dirty=true
 $(game?'#memory':'#photo').focus()
}
$('#photo').onclick=()=>{
 if(!album.hidden||movie||!scene.pose().star)return
 cancelControl()
 renderCard('plain')
 back.focus()
}
function renderCard(kind){
 let pic=document.createElement('canvas');pic.width=1080;pic.height=1440
 let output=pic
 try{
  scene.draw(pic.getContext('2d'),lastTime,{...options,live:true,day:game?options.day:goal,w:1080,h:1440,y:0,zoom:1,exporting:true})

  if(kind!=='plain')output=decorate(pic,kind)
  const image=output.toDataURL('image/jpeg',.94)
  if(!/^data:image\/(jpeg|png);base64,/.test(image))throw Error('image')
  format=kind
  for(const key of formats)$('#'+key).setAttribute('aria-pressed',key===kind)
  $('#formats').hidden=false
  snap.alt=kind==='plain'?'当前配色的纸太阳':kind==='sunny'?'晴天卡，给你一口袋阳光':'星光卡，送你一颗星星'
  snap.src=image;lockAlbum('')
  showAvailableActions()
  album.hidden=false;sound(81);dirty=true
 }catch(error){
  if(!album.hidden&&snap.getAttribute('src')){tip.textContent='换卡片失败，已保留上一张。';return}
  $('#formats').hidden=true
  snap.removeAttribute('src');lockAlbum('')
  saveBtn.hidden=shareBtn.hidden=true;editBtn.hidden=false
  tip.textContent='暂时无法生成图片，请返回画布后重试。'
  album.hidden=false;back.focus();dirty=true
 }
 finally{if(output!==pic)output.width=output.height=1;pic.width=pic.height=1}
}
album.addEventListener('click',e=>{if(e.target===album)closeAlbum()})
back.onclick=closeAlbum
document.addEventListener('keydown',e=>{
 if(album.hidden)return
 if(e.key==='Escape')closeAlbum()
 if(e.key==='Tab'){
  e.preventDefault()
  const list=Array.from(album.querySelectorAll('button')).filter(b=>!b.closest('[hidden]')&&!b.disabled)
  if(list.length)list[(list.indexOf(document.activeElement)+(e.shiftKey?-1:1)+list.length)%list.length].focus()
 }
})
saveBtn.onclick=()=>{
 if(active||!snap.src)return
 const a=document.createElement('a')
 a.href=snap.src
 a.download='茉茉的纸太阳-'+format+'.jpg'
 a.click()
 tip.textContent='如果没有开始下载，可以长按图片保存。'
}
shareBtn.onclick=async()=>{
 if(active||!snap.src)return
 const ticket=++requestId
 try{
  lockAlbum('share')
  const buffer=Uint8Array.from(atob(snap.src.split(',')[1]),s=>s.charCodeAt(0))
  const file=new File([buffer],'sun.jpg',{type:'image/jpeg'})
  await navigator.share({title:'小太阳，接住啦！',files:[file]})
 }catch(e){
  if(ticket===requestId&&e.name!=='AbortError')tip.textContent='也可以先保存图片，再和朋友分享。'
 }finally{if(ticket===requestId)lockAlbum('')}
}
fit();refresh();requestAnimationFrame(tick)
