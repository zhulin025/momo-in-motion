/* 跳到云上去 · one picture, three ways to play */
;(() => {
'use strict'
const $ = s => document.querySelector(s)
const canvas = $('#art'), ctx = canvas.getContext('2d',{alpha:false})
function paper(w,h) {
  const c=document.createElement('canvas')
  c.width=Math.ceil(w);c.height=Math.ceil(h)
  return c
}
const artist = KitePaper.create(paper,1)
const {PI,sin,cos,min,max,abs}=Math, tau=2*PI
const clamp=(v,a=0,b=1)=>max(a,min(b,v))
const beat=(v,d=1)=>v>0&&v<d ? sin(PI*v/d)**2:0
const smooth=v=>{v=clamp(v);return v*v*(3-2*v)}
const motion=matchMedia('(prefers-reduced-motion: reduce)')
const icon=(b,id)=>$(b+' use').setAttribute('href','#i-'+id)
const label=(s,l)=>{$(s).setAttribute('aria-label',l);$(s).title=l}
const put=(s,l)=>{const el=$(s);if(el.textContent!==String(l))el.textContent=l}
const popup=$('#popup')
const open=()=>popup.open
let mode='home', W,H,D,short,compact,unit,base,topY,captionY
let scene=0,level=0, time=0, clock=0, pointerX=0, pointerAge=-10, stage
let puffs=[],gesture=null,spinAt=-10,flyAt=-10,hopAt=-10,hopAmp=1,pluck=0
let keys=new Set(), cueNote=0, tone=true, prev=0
let game=null,run=false,over=false,perfects=0,bestRun=0,landAt=-5,successAt=-6,missAt=-6,finishAt=-6,won=false
let guided=false
let moviePos=0,playing=false,fromMovie='home',soundSync=false
let colors={}, history=[],brush='#f882bd', lastTint=''
function get(k){try{return localStorage.getItem('skyrope1.'+k)}catch{}}
function save(k,v){try{localStorage.setItem('skyrope1.'+k,v)}catch{}}
try{
  const a=JSON.parse(get('crayons')||'{}')
  for(const key of Object.keys(a)){
    if((Object.hasOwn(artist.palette,key)||/^petal[0-6]$/.test(key))&&/^#[a-f0-9]{6}$/i.test(a[key]))colors[key]=a[key]
  }
}catch{}
function sample(name,v){
  const sound=new Audio('assets/'+name+'.mp3')
  sound.preload='auto';sound.volume=v
  return sound
}
const theme=sample('story',.84),pop=sample('jump',.47),twinkle=sample('win',.57)
function fx(win=false){
  if(!tone)return
  const audio=win?twinkle:pop
  audio.currentTime=0
  audio.play().catch(()=>{})
}
function setSound(val){
  tone=val;save('sound',val?'on':'off')
  icon('#sound',tone?'sound':'mute')
  label('#sound',tone?'关闭声音':'打开声音')
  theme.muted=!tone
  if(!tone){twinkle.pause();pop.pause()}
  else if(mode!=='movie')fx()
  else if(playing&&theme.paused)startTrack()
}
if(get('sound')==='off')setSound(false)
$('#sound').onclick=()=>setSound(!tone)
function spritz(x,y,w=.8,color='#ff6386'){
  puffs.push({x,y,w,color,seed:Math.floor(1+Math.random()*355),start:clock})
  if(puffs.length>8)puffs.shift()
}
function message(txt,dur=1){
  put('#note',txt)
  $('#note').classList.toggle('show',!!txt)
  cueNote=txt?clock+dur:clock
}
function dims(){
  const rect=canvas.getBoundingClientRect()
  W=rect.width;H=rect.height
  D=min(devicePixelRatio||1,2.25,Math.sqrt(2900000/(W*H)))
  if(W<1||H<1)return
  if(canvas.width!==Math.round(W*D)||canvas.height!==Math.round(H*D)){
    canvas.width=Math.round(W*D);canvas.height=Math.round(H*D)
  }
  short=H<=540
  compact=W/H<1.07
  let dock=mode==='home'?$('.dock'):mode==='paint'?$('.studio'):mode==='play'?$('.controller'):$('.cinema')
  const bottom=dock.getBoundingClientRect().top
  const inset=$('header').getBoundingClientRect()
  topY=inset.bottom
  if(mode==='home'){
    const gap=short?13:compact?max(34,H*.069):max(30,H*.057)
    base=bottom-gap
    const titleH=compact?min(W*.255,135):0
    captionY=compact ? min(topY+max(50,H*.097),base-220) : max((short?34:51),H*.105)
    unit=min(W/(compact?1030:1530),(base-captionY-titleH*.52)/(compact?627:617))
    if(short&&!compact)unit=min(W/1480,(base-captionY)/605)
    if(compact&&H>690)base-=max(0,(base-594*unit-captionY-titleH*.6)*.24)
  }else{
    const top=(mode==='play'?$('.scoreboard').getBoundingClientRect().bottom:topY)
    const free=max(115,bottom-top)
    base=bottom-max(short?12:29,free*(compact?.15:.098))
    unit=min(W/(compact?1048:1540),(base-top-8)/(compact?635:562))
    if(compact)base-=max(0,(base-top-623*unit)*.26)
  }
  unit=max(.105,unit)
}
function change(view){
  releaseAll()
  theme.pause();playing=false;soundSync=false
  mode=document.body.dataset.mode=view
  $('#note').hidden=false
  puffs.length=0;time=0;message('');storyText('');prev=performance.now()
  pluck=0;flyAt=hopAt=spinAt=-10
  if(mode==='home')level=scene
  if(mode==='paint'){level=0;updateUndo()}
  if(mode==='play')level=0
  canvas.style.cursor=''
  dims()
  // First frame before the next input, even when returning from a paused movie.
  render(0)
}
function back(){
  const from=mode
  change(from==='movie'?fromMovie:'home')
  if(from==='play'){game=null;run=false}
}
$('#back').onclick=back
$('#scene').onclick=()=>{
  scene=(scene+1)%3
  icon('#scene',['sun','dusk','moon'][scene])
  label('#scene',['换成晚霞','换成星空','回到花田'][scene])
  fx(true);spritz(40,-362,1.35)
}
function show(heading,body,options=[],wide=false){
  releaseAll()
  put('#headline',heading)
  $('#content').innerHTML=body
  $('#choices').replaceChildren()
  popup.classList.toggle('wide',wide)
  for(const [txt,action,mark,hero=false] of options){
    const link=typeof action==='string'
    const b=document.createElement(link?'a':'button')
    b.className='chip'+(hero?' gold':'')
    b.innerHTML=(mark?'<svg><use href="#i-'+mark+'"/></svg>':'')+txt
    if(link){b.href=action;b.download=heading+'.png'}
    else b.onclick=()=>{popup.close();action()}
    $('#choices').appendChild(b)
  }
  if(!open())popup.showModal()
}
$('#close').onclick=()=>popup.close()
popup.addEventListener('click',ev=>{
  const b=popup.getBoundingClientRect()
  if(ev.target===popup&&(ev.clientX<b.x||ev.clientY<b.y||ev.clientX>b.right||ev.clientY>b.bottom))popup.close()
})
popup.addEventListener('close',()=>{
  prev=performance.now()
  if(!open()&&mode==='play'&&over)back()
})
$('#original').onclick=()=>show('从一支蓝笔开始',
  '<img src="assets/original.webp" alt="小画家用蓝色水彩笔画下的原作"><p>闺女画了两道好大好大的弧线。<br>我看着看着，觉得那是一根跳绳。<br>要是花儿和小鸟一起甩，能跳多高呢？</p>',
  [['看动画',watch,'play',true]])
function postcard(finish=false){
  const c=paper(2400,1500)
  const out=KitePaper.create(paper,1.2)
  out.draw(c.getContext('2d'),4.44,c.width,c.height,{
    unit:1.52,base:1192,head:{y:-645,size:1.19},idle:true,phase:.015,
    height:101,lift:.28,joy:1,hello:.29,look:.11,colors,level:finish?2:0,rainbow:finish?1:0,
    finish:finish?1:0,effects:[{x:-209,y:-325,u:.54,w:.45,seed:29},{x:282,y:-383,u:.52,w:.41,seed:55}]
  })
  const url=c.toDataURL('image/png')
  out.clear()
  show('跳到云上去','<img src="'+url+'" alt="我的彩色纪念画"><p>也可以长按图片，保存到相册。</p>',
    [[finish?'再玩一次':'继续涂色',finish?prepare:()=>{},finish?'reset':'paint'],['保存图片',url,'save',true]],true)
}
$('#print').onclick=()=>show('我的涂色纸','<img alt="可以打印的涂色线稿" src="assets/colorpage.png"><p>下载后用 A4 纸横向打印，拿起蜡笔接着画吧。</p>',[['下载涂色纸','assets/colorpage.png','save',true]],true)
$('#save').onclick=()=>postcard()
function updateUndo(){
  $('#undo').disabled=!history.length
  $('#reset').disabled=!Object.keys(colors).length
  save('crayons',JSON.stringify(colors))
}
function remember(){
  history.push({...colors})
  if(history.length>64)history.shift()
}
$('#undo').onclick=()=>{
  if(history.length)colors=history.pop()
  updateUndo();fx()
}
$('#reset').onclick=()=>{
  if(Object.keys(colors).length)remember()
  colors={};updateUndo();fx()
}
const crayons=[['#fa5141','红'],['#ff973c','橙'],['#ffdc37','黄'],['#6bbe53','绿'],['#33c5b4','青'],['#367fdf','蓝'],['#a082ed','紫'],['#f882bd','粉'],['#fff9e5','奶白']]
function refreshBrush(){
  for(const b of $('#paints').children)b.setAttribute('aria-pressed',String(b.dataset.ink===brush))
}
for(const [ink,name] of crayons){
  const b=document.createElement('button')
  b.className='swatch';b.dataset.ink=ink
  b.title=name+'色';b.setAttribute('aria-label',b.title)
  b.style.setProperty('--paint',ink)
  b.onclick=()=>{brush=ink;refreshBrush();fx()}
  $('#paints').appendChild(b)
}
refreshBrush()
function paintHit(id,p){
  if(!id)id=(p.y>-50)?'field':'sky'
  if(id===lastTint||colors[id]===brush)return
  if(!lastTint)remember()
  lastTint=id
  colors[id]=brush
  spritz(p.x,p.y,.53,brush)
  if(id==='bird'||id==='wing'||id==='wing2')flyAt=clock
  updateUndo();fx()
  put('#paintPrompt','涂好啦？去动画里看看你的颜色')
}
$('#paint').onclick=()=>change('paint')

// The same animation used for the finished film is drawn with the child's current palette.
function startTrack(){
  theme.currentTime=moviePos
  soundSync=false
  theme.play().then(()=>{if(playing)soundSync=true}).catch(()=>{soundSync=false})
}
function playFilm(flag){
  if(moviePos>=29.99&&flag)moviePos=0
  playing=flag
  if(flag)startTrack()
  else theme.pause()
  icon('#toggle',flag?'pause':moviePos>=29.99?'reset':'play')
  label('#toggle',flag?'暂停播放':moviePos>=29.99?'再看一遍':'继续播放')
}
function watch(){
  fromMovie=mode
  moviePos=0
  change('movie')
  playFilm(true)
}
$('#watch').onclick=$('#review').onclick=watch
$('#toggle').onclick=()=>playFilm(!playing)
$('#seek').oninput=ev=>{
  moviePos=+ev.target.value
  if(Number.isFinite(theme.duration))theme.currentTime=moviePos
  if(!playing)playFilm(false)
  render(0)
}
function storyText(text,y=0){
  const b=$('#caption')
  if(text!==b.textContent)b.textContent=text
  b.style.top=y+'px'
}
const words=KitePaper.words
function filmFrame(dt){
  if(playing){
    if(soundSync&&!theme.paused&&!theme.ended)moviePos=theme.currentTime
    else moviePos+=dt
    if(theme.ended&&soundSync||moviePos>=30){moviePos=30;playFilm(false)}
  }
  artist.movie(ctx,moviePos,canvas.width,canvas.height,colors)
  if(compact){
    const line=words.find(([a,b])=>moviePos>a&&moviePos<b)
    const y=moviePos<4.5 ? H*.22 : min(H*.265,H*.62-W*.53)
    storyText(y>topY+14&&line?line[2]:'',y)
  }else storyText('')
  $('#seek').value=moviePos
  put('time','0:'+String(Math.floor(moviePos)).padStart(2,'0')+' / 0:30')
}

// Jump only when the rope is close. Steering, unlike tapping the picture, is continuous.
function prepare(){
  game=Skipping.create();over=false;run=false;won=false
  perfects=0;bestRun=0
  landAt=missAt=successAt=finishAt=-9
  change('play')
  put('#lesson','看到「跳！」就点一下，按住左右滑能摘星')
  fx()
}
function begin(){
  if(run||over)return
  run=true;prev=performance.now()
  put('#lesson','看到「跳！」点一下 · 按住左右滑去摘星')
}
$('#start').onclick=prepare
function pause(){
  if(mode!=='play'||over||open())return
  show('歇一会儿','<p>出现「跳！」时，轻点画面或按空格。<br>按住能跳得更高，左右滑动去摘星。<br>也可以用键盘的左右键移动。</p>',[['重新开始',prepare,'reset'],['接着跳',()=>{},'play',true]])
}
$('#pause').onclick=pause
function finish(){
  over=true
  const s=game.state,best=max(s.score,Number(get('best'))||0)
  save('best',best)
  show('跳到月亮旁边啦！','<div class="trophy">'+s.score+' 分</div><p>跳过 '+s.total+' 次，摘到 '+s.stars+' 颗星<br>最长连跳 '+bestRun+' 次 · 完美起跳 '+perfects+' 次<br>我的最高分 '+best+' 分</p>',
      [['存纪念画',()=>postcard(true),'heart'],['再跳一次',prepare,'reset',true]])
}
function stats(s){
  put('#count',s.count+' / '+s.goal)
  put('#round',['花田','晚霞','星空'][s.round])
  put('#stars',s.stars);put('#score',s.score+' 分')
  if($('#progress').children.length!==s.goal)$('#progress').innerHTML='<span></span>'.repeat(s.goal)
  Array.from($('#progress').children).forEach((el,k)=>el.classList.toggle('on',k<s.count))
  const go=$('#jump')
  const recent=clock-successAt<.86, failed=clock-missAt<.86
  let text='开始跳绳',kind='gold',fill=0
  if(s.done){text='到啦！';kind='success'}
  else if(run&&s.cue){text='跳！';kind='go'}
  else if(run&&recent){text=s.combo>1?s.combo+' 连跳':'跳过去啦';kind='success'}
  else if(run&&failed){text='再来！';kind='wait'}
  else if(run){
    kind='wait'
    text=s.height>0?'飞起来啦':'准备'
    fill=s.phase<.5?clamp(s.phase/(.5-[67,63,59][s.round]/120/s.period)):0
  }
  if(!go.classList.contains(kind)){
    go.classList.remove('wait','success','gold','go');go.classList.add(kind)
  }
  put('#jump strong',text)
  go.style.setProperty('--fill',fill.toFixed(3))
}
function match(dt){
  const s=game.state
  const gem=s.star
  if(run&&!over)game.step(dt)
  for(const ev of game.drain()){
    if(ev==='jump')fx()
    else if(ev==='land')landAt=clock
    else if(ev==='star'){
      if(gem)spritz(gem.x,-gem.height,.8,'#ffce39')
      fx(true);message('摘到星星  +8',.87)
    }else if(ev==='pass'||ev==='perfect'){
      bestRun=max(bestRun,s.combo)
      if(ev==='perfect')perfects++
      successAt=clock
      spritz(s.x, -105, ev==='perfect'?.93:.58)
      if(!s.stars||s.star)message(ev==='perfect'?'正正好！':s.combo>2?'好厉害！':'跳过去啦！',.76)
    }else if(ev==='miss'){
      missAt=clock
      message('等「跳！」亮起来再点',.94)
    }else if(ev==='next'){
      fx(true);spritz(0,-224,1.45)
      message(s.round===1?'跳进晚霞啦！':'下一站，月亮！',1)
    }else if(ev==='finish'){
      won=true;finishAt=clock
      message('跳到云上去！',1.3)
      fx(true)
    }
  }
  if(won&&!over&&clock-finishAt>1.38)finish()
  level=clamp(level+dt*.99,0,s.round)
  stats(s)
  const showMsg=!compact&&clock<cueNote
  $('#lesson').classList.toggle('yay',showMsg)
  if(run)put('#lesson',showMsg?$('#note').textContent:'看到「跳！」点一下 · 按住左右滑去摘星')
  $('#note').hidden=!compact
  const cheer=clamp(beat(clock-successAt,.94)+beat(clock-finishAt,1.7))
  return {
    phase:s.phase,round:s.round,level,height:s.height,x:s.x,star:won?null:s.star,
    lean:clamp(s.vx/670,-1,1),lift:clamp(s.vy/800,-1,1),look:s.star?clamp((s.star.x-s.x)/94,-1,1):.3,
    landing:beat(clock-landAt,.23),joy:max(cheer,s.height/229),cheer,wind:cheer*.41,
    flash:beat(clock-missAt,.48),blink:beat(clock-missAt,.28),hello:won?1:0,
    finish:won?1:0,rainbow:won?smooth((clock-finishAt)*2):0
  }
}
function jumpAction(){
  if(mode!=='play'||open()||over)return
  if(!run)begin()
  else game.press()
}
function hop(amp=1){
  hopAt=clock;hopAmp=amp
  spritz(0,-86,.38+amp*.37);fx()
}
function live(dt){
  const still=motion.matches,home=mode==='home',grabbing=gesture?.kind==='rope'
  if(home)level+=(scene-level)*min(1,dt*5)
  if(!grabbing)pluck*=Math.exp(-dt*8)
  const since=clock-hopAt
  let j=0,h=0,landing=0,hello=0,joy=.21,phase=.015,spin=clock-spinAt,flap=clock-flyAt
  const t=still?1.2:time
  if(home){
    const a=(t+.61)%4.93
    hello=.65*beat(a-2,1.65)
    if(!still&&a<1.9&&!grabbing){
      j=(a-.91)/.84;h=max(0,1-j*j)*102
      landing=beat(a-1.72,.18)
      joy=.27+.73*clamp(h/50)
    }else if(still){joy=.81;h=52}
    if(since<1.47&&!grabbing){
      phase=clamp(since/1.47)
      j=(since-.706)/.57
      h=max(0,1-j*j)*(113+64*hopAmp)
      landing=beat(since-1.25,.2)+beat(since,.14)
      joy=.45+.55*clamp(h/48)
      hello=.19
    }else if(grabbing){
      h=0;landing=clamp(pluck/200);hello=.71;joy=.83
    }
  }else{
    joy=.82;hello=.22
  }
  const action=beat(flap,1.42)
  return {
    interactive:true,height:h,lift:h?clamp(-j,-1,1):0,phase,
    landing,joy,hello,level,spin:tau*smooth(spin/1.12),
    waveBird:action,wind:action*(.28+.91*sin(flap*22)),
    cheer:max(beat(spin,1.03),.43*action),look:clock-pointerAge<2.5?pointerX:undefined,
    idle:since>=1.47||!!grabbing,pull:pluck,quiet:still,
    head:home?{y:(captionY-base)/unit,size:compact?min(W/unit/650,1.67):min(W/unit/1040,1.16,captionY/unit/65),age:still?5:time+1}:null
  }
}
function render(dt){
  if(mode==='movie'){filmFrame(dt);return}
  const config=mode==='play'?match(dt):live(dt)
  puffs=puffs.filter(p=>clock-p.start<.94)
  const effects=puffs.map(p=>({...p,u:(clock-p.start)/.94}))
  const space=base-566*unit-captionY
  if(compact&&mode==='home'&&space>115&&!guided&&!gesture){
    storyText('往下拉拉彩绳，松手！',captionY+space*.53)
  }else if(compact&&mode==='paint'&&base-570*unit-topY>125){
    storyText('今天，想穿什么颜色？',topY+(base-568*unit-topY)*.45)
  }else if(compact&&mode==='play'&&base-570*unit-topY>153&&clock>cueNote){
    const s=game.state
    if(s.cue)storyText('跳！',topY+(base-565*unit-topY)*.57)
    else if(!run)storyText('花儿和小鸟准备好啦',topY+(base-565*unit-topY)*.6)
    else storyText('')
  }else storyText('')
  const pose=(motion.matches&&mode!=='play'?1.34:time+1.14)
  stage=artist.draw(ctx,pose,canvas.width,canvas.height,{
    ...config,colors,mobile:compact,unit:unit*D,base:base*D,effects
  })
}
function frame(now){
  const d=max(0,(now-prev)/1000)
  const minStep=(mode==='play'?1/64:mode==='movie'?1/40:1/32)
  if(d>=minStep&&!document.hidden&&!open()){
    const dt=min(d,.12)
    prev=now;clock+=dt;time+=dt
    if(clock>cueNote)$('#note').classList.remove('show')
    if(mode!=='movie'||playing)render(dt)
  }
  requestAnimationFrame(frame)
}

function point(e){
  const x=(e.clientX-W/2)/unit,y=(e.clientY-base)/unit
  let id=artist.test(e.clientX*D,e.clientY*D)
  if(!id&&stage){
    const {fx,fy,fs,gx,gy,bx,by,bs}=stage.puppet
    if(Math.hypot((x-fx)/fs,(y-fy)/fs)<55)id='center'
    else if(y<0&&y>gy-312&&abs(x-gx)<88)id=y<gy-205?'skin':'dress'
    else if(abs(x-bx)<bs*53&&abs(y-by)<bs*71)id='bird'
    else if(abs(x-fx)<85&&y<0&&y>fy)id='stem'
  }
  return {x,y,id}
}
function press(e){
  if(e.button!==0||open()||gesture)return
  if(mode==='movie'){playFilm(!playing);return}
  e.preventDefault()
  const p=point(e)
  gesture={pid:e.pointerId,kind:mode,x:p.x,y:p.y,t:clock}
  e.currentTarget.setPointerCapture(e.pointerId)
  if(mode==='play'){
    gesture.off=game.state.x
    $('#jump').classList.add('down')
    jumpAction()
    return
  }
  if(mode==='paint'){
    lastTint='';paintHit(p.id,p)
  }else if(p.id==='rope'){
    gesture.kind='rope';guided=true;pluck=7;canvas.style.cursor='grabbing'
  }else if(p.id==='stem'||p.id==='center'||p.id?.startsWith('petal')){
    spinAt=clock;fx(true);spritz(p.x,p.y)
  }else if(['bird','wing','wing2'].includes(p.id)){
    flyAt=clock;fx(true);spritz(p.x+53,p.y-86)
  }else if(p.id)hop()
  else{spritz(p.x,p.y,.93);fx()}
}
function move(e){
  if(open()||mode==='movie'||(gesture&&e.pointerId!==gesture.pid))return
  if(mode==='play'&&!gesture)return
  const p=point(e)
  pointerX=clamp(p.x/202,-1,1);pointerAge=clock
  if(!gesture){
    if(mode==='home')canvas.style.cursor=p.id==='rope'?'grab':p.id?'pointer':''
    return
  }
  if(gesture.kind==='rope')pluck=clamp((p.y-gesture.y)*1.22,-39,251)
  if(gesture.kind==='paint'&&p.id)paintHit(p.id,p)
  if(gesture.kind==='play'){
    const dist=p.x-gesture.x
    if(abs(dist)>5)game.move(gesture.off+dist*1.41)
  }
}
function up(e){
  if(!gesture||e.pointerId!==gesture.pid)return
  if(gesture.kind==='rope'){
    canvas.style.cursor=''
    if(e.type!=='pointercancel')hop(.59+clamp(abs(pluck)/170))
  }
  releaseAll()
}
function releaseAll(){
  gesture=null
  keys.clear()
  if(game)game.release()
  $('#jump').classList.remove('down')
}
for(const target of [canvas,$('#jump')]){
  target.addEventListener('pointerdown',press)
  target.addEventListener('pointermove',move)
  for(const event of ['pointerup','pointercancel','lostpointercapture'])target.addEventListener(event,up)
}
$('#jump').onclick=e=>{
  if(e.detail===0&&!e.pointerType){jumpAction();game.release()}
}
for(const [selector,sign] of [['#left',-1],['#right',1]]){
  const shift=()=>{if(mode==='play'&&game)game.move(102*sign)}
  $(selector).onpointerdown=shift
  $(selector).onclick=e=>{if(!e.detail)shift()}
}
window.addEventListener('keydown',e=>{
  if(open()||e.ctrlKey||e.metaKey||e.altKey)return
  const k=e.code
  if(k==='Escape'){
    if(mode==='play')pause()
    else if(mode!=='home')back()
    return
  }
  if(mode==='movie'&&e.target===$('#seek')&&k!=='Space')return
  if(k==='Space'&&e.target.tagName==='BUTTON'&&e.target.matches(':focus-visible')&&!e.target.matches('#jump,#left,#right'))return
  if(k==='Space'||k==='ArrowUp'){
    e.preventDefault()
    if(e.repeat)return
    if(mode==='movie')playFilm(!playing)
    if(mode==='play'){keys.add(k);jumpAction()}
    if(mode==='home')hop(.85)
  }
  if(mode==='play'&&['ArrowLeft','ArrowRight'].includes(k)){
    e.preventDefault()
    game.move(k==='ArrowLeft'?-104:104)
  }
})
window.addEventListener('keyup',e=>{
  if(keys.delete(e.code)&&mode==='play')game.release()
})
window.addEventListener('blur',()=>{
  releaseAll()
  if(mode==='play'&&run&&!won)pause()
})
document.addEventListener('visibilitychange',()=>{
  prev=performance.now()
  if(!document.hidden)return
  if(mode==='movie'&&playing)playFilm(false)
  if(mode==='play'&&run&&!won)pause()
})
window.addEventListener('resize',()=>{dims();render(0)})
change('home')
requestAnimationFrame(frame)
})()
