// Las viñetas de taller.webp se leen por filas. Los destellos usan porcentajes
// dentro de cada cuadro, así que acompañan a los objetos al girar el celular.
{
  const pages = [
    {
      title: 'Anoche, en la casita…',
      text: 'Me tejí una bufanda para salir a buscarte. Me quedó un poquito larga. ¡Mejor! Así alcanza para dos.',
      alt: 'El zorrito teje una bufanda roja junto a la ventana.',
      lights: [[57, 4], [26, 68], [80, 82]]
    },
    {
      title: 'Una luz para ti',
      text: 'Probé las lucecitas una por una. La más bonita la dejé mirando hacia donde ibas a llegar.',
      alt: 'De puntitas en un banquito, el zorrito enciende las luces del árbol.',
      lights: [[93, 29], [77, 39], [68, 63], [91, 84]]
    },
    {
      title: 'El toque secreto',
      text: 'A la casita le faltaba algo para que se sintiera tuya. Entonces me acordé de lo mucho que te gusta el café.',
      alt: 'El zorrito sirve café en una taza roja con un copo dorado.',
      lights: [[12, 37], [53, 82]], steam: true
    },
    {
      title: 'Ay, mis bigotes…',
      text: 'Bueno… ahora la casita huele a café. Y yo también.',
      alt: 'La taza se ha volcado. El zorrito mira las gotitas de café en su hocico.',
      lights: [[91, 14], [46, 84]]
    },
    {
      title: 'Querida Jackeline,',
      text: 'Empecé tu carta tres veces. En las tres, después de tu nombre, me salía escribir «¿Cómo estuvo tu día?».',
      alt: 'El zorrito sostiene una pluma junto a varios borradores y un farol.',
      lights: [[92, 58], [48, 87]]
    },
    {
      title: 'Un encargo especial',
      text: 'Le pedí a este chiquitín que te diera un abrazo de mi parte. Tuvimos que practicar un ratito.',
      alt: 'El zorrito abraza con los ojos cerrados al cactus de peluche sonriente.',
      hearts: [[75, 32], [88, 26], [81, 28]]
    },
    {
      title: 'El último nudito',
      text: 'Escondí un deseo debajo del lazo. Que al abrirlo se te escape una de esas sonrisas tuyas.',
      alt: 'El zorrito ata un lazo dorado alrededor del regalo rojo.',
      lights: [[53, 62], [71, 52], [34, 85]]
    },
    {
      title: 'Pasitos en la nieve',
      text: 'Salí tempranito para llegar antes que tú. Llevaba tu regalo bien apretadito contra el pecho.',
      alt: 'El zorrito cruza la nieve dejando un caminito de huellas.',
      lights: [[81, 4], [70, 48]], snow: true
    },
    {
      title: 'Solo cerré los ojitos…',
      text: 'Perdón si me quedé dormidito, Jackeline. Anoche me desvelé un poquito preparando todo para ti. ♥',
      alt: 'Tal como al comienzo del cuento, el zorrito duerme abrazado al regalo.',
      lights: [[61, 70]], snow: true
    }
  ]
  const dialog = get('workshop')
  const book = dialog.querySelector('.storybook')
  const art = get('workshopArt')
  const caption = get('workshopText')
  const next = get('nextPage')
  const prev = get('previousPage')
  const thread = get('thread')
  let page = 0
  for (const initial of 'JACKELINE') {
    const stitch = document.createElement('span')
    stitch.textContent = initial
    thread.append(stitch)
  }

  function drawPage(index) {
    if (index < 0 || index >= pages.length) return
    page = index
    const entry = pages[page]
    const frame = document.createElement('div')
    frame.className = 'workshopFrame'
    frame.style.backgroundPosition = (page % 3 * 50) + '% ' + Math.floor(page / 3) * 50 + '%'
    function glint(type, symbol, x, y, i) {
      const dot = document.createElement('i')
      dot.className = type
      dot.textContent = symbol
      dot.style.left = x + '%'
      dot.style.top = y + '%'
      dot.style.animationDelay = i * .52 + 's'
      frame.append(dot)
    }
    entry.lights?.forEach(([x,y],i) => glint('goldLight','✦',x,y,i))
    entry.hearts?.forEach(([x,y],i) => glint('softHeart','♥',x,y,i))
    if (entry.steam) frame.append(get('cup').querySelector('.steam').cloneNode(true))
    if (entry.snow) {
      for (let i=0;i<12;i++) glint('tinyFlake','', (i*41+5)%100, -3, -i)
    }
    art.setAttribute('aria-label',entry.alt)
    // La página anterior se queda debajo del fundido para evitar parpadeos.
    if (art.childElementCount > 1) art.firstElementChild.remove()
    if (art.firstElementChild) art.firstElementChild.replaceChildren()
    art.append(frame)
    Array.from(thread.children).forEach((letter,i) => {
      letter.classList.toggle('sewn',i <= page)
    })
    caption.querySelector('h3').textContent = entry.title
    caption.querySelector('p').textContent = entry.text
    if (!reduced) caption.animate([{opacity:.3,transform:'translateY(5px)'},{opacity:1,transform:'none'}], {duration:380,easing:'ease-out'})
    get('pageNumber').textContent = (page+1) + ' de ' + pages.length
    prev.disabled = page === 0
    const last = page === pages.length-1
    next.classList.toggle('lastPage',last)
    next.textContent = last ? 'Volver ♥' : '›'
    next.setAttribute('aria-label', last ? 'Volver al paisaje' : 'Página siguiente')
  }

  get('enterWorkshop').onclick = () => {
    if (!greetings[scene] || fox.classList.contains('giving')) return
    clearNote()
    clearWish()
    stopMeteor()
    art.replaceChildren()
    dialog.showModal()
    dialog.scrollTop = 0
    syncLandscape()
    drawPage(0)
  }
  get('workshopMusic').onclick = () => music.click()
  get('closeWorkshop').onclick = () => dialog.close()
  dialog.onclose = () => {
    // Un evento close pendiente puede llegar tras una reapertura inmediata.
    if (dialog.open) return
    start = null
    art.replaceChildren()
    syncLandscape()
    if (greetings[scene] && !dialogOpen()) scheduleMeteor()
  }
  prev.onclick = () => drawPage(page-1)
  next.onclick = () => page === pages.length-1 ? dialog.close() : drawPage(page+1)
  dialog.onkeydown = event => {
    if (event.key === 'ArrowLeft') drawPage(page-1)
    if (event.key === 'ArrowRight') drawPage(page+1)
  }

  // Deslizar sobre el dibujo o el texto, sin capturar el desplazamiento vertical.
  let start
  book.onpointerdown = event => {
    if (!event.isPrimary || event.button !== 0 || event.target.closest('button')) return
    start = {x:event.clientX, y:event.clientY}
    book.setPointerCapture(event.pointerId)
  }
  // Un barrido rápido puede iniciar la inercia del navegador y consumir
  // el siguiente toque. Cancelar solo el desplazamiento horizontal del libro.
  book.addEventListener('touchmove', event => {
    if (!start || event.touches.length !== 1 || !event.cancelable) return
    const finger = event.touches[0]
    const dx = Math.abs(finger.clientX - start.x)
    const dy = Math.abs(finger.clientY - start.y)
    if (dx > 10 && dx > 1.4*dy) event.preventDefault()
  }, {passive:false})
  book.onpointercancel = () => { start = null }
  book.onpointerup = event => {
    if (!start || !event.isPrimary) return
    const dx = event.clientX-start.x
    const dy = event.clientY-start.y
    start = null
    if (Math.abs(dx) > 42 && Math.abs(dx) > 1.4*Math.abs(dy)) drawPage(page+(dx < 0 ? 1 : -1))
  }
}
