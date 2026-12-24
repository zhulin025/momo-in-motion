// The covers use the very same puppets as the games. Only animate cards in view.
;(() => {
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 function paper(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
 const cards=[]
 for(const canvas of document.querySelectorAll('.scene canvas')){
   const sun=canvas.dataset.art==='sun'
   const ctx=canvas.getContext('2d',{alpha:false})
   const w=canvas.width=window.innerWidth<=640?770:1100,h=canvas.height=Math.round(w*728/1100)
   const scene=sun?makeTheatre(.86):KitePaper.create(paper,.92)
   let target=0,hover=0
   const card=canvas.closest('.frame')||canvas
   card.addEventListener('pointerenter',()=>target=1)
   card.addEventListener('pointerleave',()=>target=0)
   const view={time:0,visible:true,canvas,draw(t){
     const {sin,cos,max}=Math
     hover+=(target-hover)*.115
     if(sun){
       const W=1934,H=W*h/w
       const sea=PaperSea.still(W,H,t,{boat:{x:127+71*sin(t*.83)}})
       scene.draw(ctx,t,{live:true,day:.94,w:W,h:H,clock:t,sea,zoom:.99,y:-34,quiet:reduce.matches,
          happy:.93,waveL:.25+.25*sin(2.67*t),waveR:hover*.5,kick:.5+.27*cos(1.8*t),dance:sin(1.8*t)*.23,bounce:.09+.19*hover})
     }else{
       const lift=sin(t*1.65),k=max(0,1-(t%2.9-1.06)**2)
       scene.draw(ctx,t,w,h,{idle:true,phase:.008,level:0,unit:w/1530,base:h*.788,
         height:85+14*lift+hover*46*k,joy:.91,hello:.25+.23*sin(3*t),
         look:.33*sin(t*1.85),lift:.28*cos(2*t),wind:hover*.5*sin(t*6),cheer:.16*hover,
         spin:hover*.25, pull:-44, mobile:false})
     }
   }}
   view.draw(1.12)
   canvas.classList.add('ready')
   cards.push(view)
 }
 if(!cards.length)return
 if('IntersectionObserver'in window){
   const io=new IntersectionObserver(entries=>{
     for(const item of entries)cards.find(c=>c.canvas===item.target).visible=item.isIntersecting
   })
   cards.forEach(card=>io.observe(card.canvas))
 }
 let then=0
 function loop(ms){
   requestAnimationFrame(loop)
   if(document.hidden||reduce.matches||document.body.classList.contains('originals')||document.querySelector('dialog[open]'))return
   const dt=Math.min(.14,(ms-then)/1000)
   if(dt<.064)return
   then=ms
   for(const c of cards)if(c.visible){c.time+=dt;c.draw(1.12+c.time)}
 }
 requestAnimationFrame(loop)
})()
