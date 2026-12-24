(() => {
  const $ = s => document.querySelector(s)
  const flip = $('#flip')
  function loadPictures(scope) {
    for (const img of scope.querySelectorAll('img[data-src]')) {
      img.src = img.dataset.src
      img.removeAttribute('data-src')
    }
  }
  function toggleOriginals(on) {
    if (on) loadPictures($('main'))
    document.body.classList.toggle('originals',on)
    flip.setAttribute('aria-pressed',String(on))
    if($('#view'))$('#view').setAttribute('aria-label',on?'放大原画':'打开小游戏')
    flip.querySelector('span').textContent=on?'看彩画':'看原画'
  }
  flip.onclick=()=>toggleOriginals(!document.body.classList.contains('originals'))
  for (const dialog of document.querySelectorAll('dialog')){
    dialog.querySelector('.close').onclick=()=>dialog.close()
    dialog.addEventListener('click',event=>{
      const r=dialog.getBoundingClientRect()
      if(event.clientX<r.left||event.clientY<r.top||event.clientX>r.right||event.clientY>r.bottom) dialog.close()
    })
  }
  if($('#sheets')){
    $('#sheets').onclick=()=>{
      loadPictures($('#shelf'))
      $('#shelf').showModal()
    }
  }
  if($('#view'))$('#view').onclick=()=>{
    if(document.body.classList.contains('originals')){
      loadPictures($('#full'))
      $('#full').showModal()
    }else location.href=$('.primary').href
  }
  if($('#watch')){
    const video=$('#movie video'), box=$('#movie')
    function fallback(){ $('.missed').hidden=false }
    $('#watch').onclick=()=>{
      box.showModal()
      if(video.ended)video.currentTime=0
      video.play().catch(error=>{if(error.name!=='AbortError')fallback()})
    }
    video.addEventListener('error',fallback)
    video.addEventListener('playing',()=>$('.missed').hidden=true)
    box.addEventListener('close',()=>video.pause())
    document.addEventListener('visibilitychange',()=>{if(document.hidden)video.pause()})
  }
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&!$('dialog[open]'))toggleOriginals(false)
  })
})()
