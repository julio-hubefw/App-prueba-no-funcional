// El libro se puede abrir desde la casita o desde el deseo de la carta.
{
  const album = get('familyBook')
  const cover = get('albumCover')
  const spread = get('albumSpread')
  const art = get('paperArt')
  const wordsBook = get('albumWords')
  const next = get('albumNext')
  const prev = get('albumPrev')
  const pages = [
    {
      art:'chairs',
      title:'Un ratito más',
      question:'Abuelita, si pudiéramos pasar toda una tarde juntas haciendo lo que más te gusta, ¿qué haríamos?',
      text:'Jackeline, si pudiera regalarte un poquito de tiempo, sería para que esta noche te quedaras un ratito más junto a tu abuelita.',
      alt:'Dos sillones, uno azul y otro rojo, junto al árbol y la chimenea.',
      lights:[[85,21],[46,26],[66,26],[54,57]]
    },
    {
      art:'bells',
      title:'A dos voces',
      question:'Abuelita, ¿me enseñas una canción que te gustaba cantar en Navidad? Yo te sigo en el coro.',
      text:'Ojalá un día suene una canción y, antes de que empiece el coro, ya estés sonriendo porque te acuerdas de cómo la cantaban juntas.',
      alt:'Dos campanitas doradas con un lazo rojo, notas musicales y flores de Nochebuena.',
      lights:[[35,50],[67,50],[51,13],[50,34],[60,81]]
    },
    {
      art:'stories',
      title:'Cuéntame otra vez',
      question:'Abuelita, cuando eras niña, ¿qué era lo que más ilusión te hacía de la Nochebuena?',
      text:'Pregúntale cómo era la Navidad cuando ella era niña. Y si ya te contó esa historia, qué bonito poder escucharla otra vez en su voz.',
      alt:'De un libro de papel se despliega un pueblito iluminado bajo la luna.',
      lights:[[20,24],[45,21],[74,25],[62,9],[84,37]]
    },
    {
      art:'hearts',
      title:'Para las dos',
      question:'Abuelita, ¿qué te gustaría que hiciéramos juntas el año que viene? Yo ya tengo ganas de hacer planes contigo.',
      text:'Que tengan salud y muchas Nochebuenas juntas. Y que un martes cualquiera también sea un buen día para decirse «te quiero».',
      alt:'Dos corazones de papel, uno azul y otro rojo, unidos por ramas de pino y luces doradas.',
      lights:[[36,47],[68,60],[17,13],[91,40]]
    }
  ]
  let page = -1
  const book = paperBook(album,cover,spread)
  const ribbon = get('albumRibbon')
  const hint = get('albumHint')
  let questionMotion

  function writePage(asking) {
    const entry = pages[page]
    questionMotion?.cancel()
    ribbon.setAttribute('aria-expanded',String(asking))
    ribbon.setAttribute('aria-label',asking ? 'Volver a la dedicatoria' : 'Descubrir una pregunta para las dos')
    hint.textContent = asking ? 'Toca para volver ♥' : 'Toca el corazón'
    wordsBook.classList.toggle('question',asking)
    wordsBook.querySelector('h3').textContent = asking ? 'Para platicar' : entry.title
  }
  ribbon.onclick = () => {
    writePage(ribbon.getAttribute('aria-expanded') !== 'true')
    if (!reduced && wordsBook.animate) questionMotion = wordsBook.animate([
      {transform:'perspective(640px) rotateX(-58deg)',opacity:0},
      {transform:'perspective(640px) rotateX(0deg)',opacity:1}
    ],{duration:430,easing:'ease-out'})
  }

  function showLeaf(index) {
    if (index < -1 || index >= pages.length || index === page) return
    book.turn(page,index,() => renderLeaf(index))
  }

  function renderLeaf(index) {
    const opening = page === -1
    page = index
    cover.hidden = index !== -1
    spread.hidden = index === -1
    if (index === -1) {
      hint.textContent = '24 de diciembre'
      cover.focus({preventScroll:true})
      return
    }
    const entry = pages[index]
    art.replaceChildren()
    art.setAttribute('aria-label',entry.alt)
    const panel = document.createElement('div')
    panel.className = 'paperPanel '+entry.art
    for (const [i,[x,y]] of entry.lights.entries()) {
      const spark = document.createElement('span')
      spark.textContent = '✦'
      spark.style.left = x+'%'
      spark.style.top = y+'%'
      spark.style.animationDelay = (.5+i*.4)+'s'
      panel.append(spark)
    }
    layerPaper(panel,entry.art)
    art.append(panel)
    wordsBook.querySelector('.dedication').textContent = entry.text
    wordsBook.querySelector('.prompt').textContent = entry.question
    writePage(false)
    get('albumNo').textContent = (index+1)+' de '+pages.length
    prev.setAttribute('aria-label',index ? 'Página anterior' : 'Volver a la portada')
    const last = index === pages.length-1
    next.textContent = last ? 'Volver ♥' : '›'
    next.classList.toggle('finish',last)
    next.setAttribute('aria-label',last ? 'Cerrar el libro' : 'Página siguiente')
    if (opening) next.focus({preventScroll:true})
  }

  function openBook() {
    if (fox.classList.contains('giving') && scene !== 'letter') return
    book.stop()
    questionMotion?.cancel()
    clearNote()
    clearWish()
    stopMeteor()
    cover.hidden = false
    spread.hidden = true
    page = -1
    hint.textContent = '24 de diciembre'
    album.showModal()
    album.scrollTop = 0
    syncLandscape()
  }
  get('house').onclick = get('openAlbum').onclick = openBook
  get('albumMusic').onclick = () => music.click()
  get('albumClose').onclick = () => album.close()
  cover.onclick = () => showLeaf(0)
  prev.onclick = () => showLeaf(page-1)
  next.onclick = () => page === pages.length-1 ? album.close() : showLeaf(page+1)
  album.onclose = () => {
    if (album.open) return
    book.stop()
    touch = null
    questionMotion?.cancel()
    syncLandscape()
    if (greetings[scene] && !dialogOpen()) {
      discover('house')
      scheduleMeteor()
    }
  }

  album.onkeydown = event => {
    if (event.key === 'ArrowRight') showLeaf(page+1)
    if (event.key === 'ArrowLeft') showLeaf(page-1)
  }
  let touch
  spread.addEventListener('touchstart',event => {
    touch = event.touches.length===1 ? event.touches[0] : null
  },{passive:true})
  spread.addEventListener('touchend',event => {
    if (!touch) return
    const dx = event.changedTouches[0].clientX-touch.clientX
    const dy = event.changedTouches[0].clientY-touch.clientY
    touch = null
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)*1.4) {
      if (event.cancelable) event.preventDefault()
      showLeaf(page+(dx < 0 ? 1 : -1))
    }
  },{passive:false})
  spread.ontouchcancel = () => {touch = null}
}
