// Cada estrella conserva su lugar y su mensaje aunque se toque en otro orden.
// Las coordenadas se expresan como porcentajes del mapa, también en horizontal.
{
  const entries = [
    ['J',26,11,'Justo cuando me pasa algo bonito, todavía pienso en contártelo.'],
    ['A',9,28,'A esta estrellita le pedí que cuidara de ti y de tu abuelita.'],
    ['C',13,54,'Cómo me gustaba que un «¿cómo te fue?» se volviera toda una plática.'],
    ['K',29,75,'Kilómetros de hilo gastó el zorrito en su bufanda. Dice que tejer con patitas cuesta.'],
    ['E',50,92,'Entre tantas luces de Navidad, mi favorita sigue siendo tu sonrisa.'],
    ['L',71,75,'Lo que más extraño son esas pláticas en las que se nos iba el tiempo.'],
    ['I',87,54,'Intenté disimular que te extraño. Creo que el zorrito me delató.'],
    ['N',91,28,'No hay prisa esta Nochebuena. Ojalá te sobre tiempo para reírte con tu abuelita.'],
    ['E',74,11,'Esta lucecita es tuya. Guárdala para una noche en la que necesites un abrazo.']
  ]
  const dialog = get('starryNight')
  const chart = get('starChart')
  const thread = get('threads')
  const join = get('joinStars')
  const message = get('skyMessage')
  const found = new Set()
  const storageKey = 'navidad.constelacion.v1'
  const links = []
  let selected = -1

  function svgNode(tag, attrs, parent) {
    const node = document.createElementNS(thread.namespaceURI,tag)
    for (const [key,value] of Object.entries(attrs)) node.setAttribute(key,value)
    parent.append(node)
    return node
  }

  // Cada toque ilumina los dos hilos de la estrella. Al unir dos luces, se completa el tramo.
  const buttons = entries.map(([letter,x,y],i) => {
    const next = entries[i+1]
    const end = next ? [next[1],next[2]] : [50,29]
    if (i===0) links.push(svgNode('path',{d:'M50 29 L'+x+' '+y},thread))
    links.push(svgNode('path',{d:'M'+x+' '+y+' L'+end.join(' ')},thread))
    const button = document.createElement('button')
    button.className = 'skyStar'
    button.style.left = x+'%'
    button.style.top = y+'%'
    button.style.setProperty('--offset',(-.79*i)+'s')
    const star = svgNode('svg',{viewBox:'0 0 64 64','aria-hidden':true},button)
    svgNode('path',{d:'M32 1 Q34 28 38 26 L49 15 L40 28 Q39 30 61 32 Q39 34 40 36 L49 49 L37 39 Q34 38 32 63 Q30 38 27 39 L15 49 L24 36 Q25 34 3 32 Q25 30 24 28 L15 15 L26 26 Q30 28 32 1'},star)
    const mark = document.createElement('span')
    mark.textContent = letter
    mark.setAttribute('aria-hidden','true')
    button.append(mark)
    button.onclick = () => choose(i)
    chart.insertBefore(button,join)
    return button
  })

  function choose(i,restoring=false) {
    if (selected >= 0) buttons[selected].removeAttribute('aria-current')
    selected = i
    const star = buttons[i]
    star.setAttribute('aria-current','true')
    const [letter,,,line] = entries[i]
    if (!found.has(i)) {
      found.add(i)
      if (!restoring) {
        try {
          localStorage.setItem(storageKey,JSON.stringify([...found]))
        } catch {
          // Sin permiso o espacio, el mapa sigue funcionando en memoria.
        }
      }
      star.classList.add('lit')
      star.setAttribute('aria-label','Estrella '+(i+1)+', '+letter+', volver a leer')
      for (const n of [i,i+1]) {
        const link = links[n]
        const lit = n===0 || n===entries.length || (found.has(n-1) && found.has(n))
        link.classList.toggle('linked',lit)
        link.classList.toggle('touched',!lit)
      }
    }
    get('starCount').textContent = found.size+' de '+entries.length
    join.hidden = found.size !== entries.length
    get('starCount').hidden = !join.hidden
    const update = document.createElement('p')
    update.textContent = line
    const status = document.createElement('span')
    status.className = 'starStatus'
    status.textContent = join.hidden ? get('starCount').textContent+'. ' : 'Ya puedes unir las estrellas. '
    update.prepend(status)
    message.replaceChildren(update)
  }
  // Al volver del regalo conservamos el mapa. Solo una repetición completa
  // del cuento vuelve a ocultar los mensajes.
  function resetMap() {
    found.clear()
    selected = -1
    buttons.forEach((button,i) => {
      button.classList.remove('lit')
      button.removeAttribute('aria-current')
      button.setAttribute('aria-label','Estrella '+(i+1)+' de '+entries.length)
    })
    for (const link of links) link.classList.remove('linked','touched')
    join.hidden = true
    get('starCount').hidden = false
    get('starCount').textContent = '0 de '+entries.length
    message.innerHTML = '<p>Toca las nueve estrellas.<br>En cada una te dejé un mensajito.</p>'
  }
  resetMap()
  // Guardamos solo las posiciones. El nombre y la carta no se almacenan.
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey))
    if (Array.isArray(saved) && saved.length <= entries.length) {
      for (const i of saved) {
        if (Number.isInteger(i) && i >= 0 && i < entries.length && !found.has(i)) choose(i,true)
      }
    }
  } catch {
    // La copia sin conexión puede abrirse en un visor sin almacenamiento.
  }
  get('again').addEventListener('click',() => {
    if (scene !== 'welcome') return
    resetMap()
    try { localStorage.removeItem(storageKey) } catch { /* Solo en memoria. */ }
  })

  // Un cielo tenue con pequeños brillos independientes del paisaje principal.
  for (let i=0;i<76;i++) {
    const point = document.createElement('i')
    point.style.left = ((i*37.7)%100)+'%'
    point.style.top = ((i*i*17.7+7)%68)+'%'
    point.style.animationDelay = (-i*.28)+'s'
    get('stardust').append(point)
  }

  // La punta sigue el largo real de cada trazo. Si cambia la orientación,
  // el viewBox mantiene la punta y las letras en las mismas coordenadas.
  const strokes = [...get('ink').children]
  const pen = get('penStar')
  let frame, lengths
  function stopWriting() {
    cancelAnimationFrame(frame)
    pen.style.opacity = 0
    for (const stroke of strokes) stroke.style.strokeDasharray = 'none'
  }
  function writeName(origins) {
    stopWriting()
    if (!lengths) {
      lengths = strokes.map(path => path.getTotalLength())
      // Nueve destellos sobre las letras, en el orden de su escritura.
      const points = [[91,36],[162,97],[212,96],[268,35],[309,94],[368,35],[395,68],[443,97],[490,94]]
      for (const [x,y] of points) {
        const anchor = svgNode('g',{transform:'translate('+x+' '+y+')'},get('skyGems'))
        svgNode('path',{d:'M0 -11 Q1 -1 10 0 Q1 1 0 11 Q-1 1 -10 0 Q-1 -1 0 -11'},anchor)
      }
    }
    if (reduced) return
    // Convertir el centro de cada botón desde píxeles de pantalla al sistema
    // de coordenadas del nombre. Al girar el teléfono los destinos no cambian.
    Array.from(get('skyGems').children).forEach((anchor,i) => {
      const rect = origins[i]
      const center = new DOMPoint(rect.x+rect.width/2,rect.y+rect.height/2)
      const origin = center.matrixTransform(anchor.getScreenCTM().inverse())
      const gem = anchor.firstElementChild
      gem.style.setProperty('--dx',origin.x+'px')
      gem.style.setProperty('--dy',origin.y+'px')
      gem.style.animationDelay = (i*.038)+'s'
    })
    const durations = [2730,110,420]
    strokes.forEach((stroke,i) => { stroke.style.strokeDasharray = '0 '+lengths[i] })
    let start
    function draw(now) {
      if (!dialog.open || document.hidden) return stopWriting()
      start ??= now
      let elapsed = now-start-900
      if (elapsed < 0) {
        frame = requestAnimationFrame(draw)
        return
      }
      for (let i=0;i<strokes.length;i++) {
        const path = strokes[i]
        if (elapsed >= durations[i]) {
          path.style.strokeDasharray = 'none'
          elapsed -= durations[i]
          continue
        }
        const distance = elapsed/durations[i]*lengths[i]
        path.style.strokeDasharray = distance+' '+lengths[i]
        const point = path.getPointAtLength(distance)
        pen.setAttribute('transform','translate('+point.x+' '+point.y+')')
        pen.style.opacity = 1
        frame = requestAnimationFrame(draw)
        return
      }
      stopWriting()
    }
    frame = requestAnimationFrame(draw)
  }
  get('openStars').onclick = () => {
    if (!greetings[scene] || fox.classList.contains('giving')) return
    clearNote()
    clearWish()
    stopMeteor()
    get('skySignature').hidden = true
    get('skyMap').hidden = false
    dialog.showModal()
    syncLandscape()
    const first = buttons.find((button,i) => !found.has(i))
    const initialFocus = first || join
    initialFocus.focus({preventScroll:true})
  }
  join.onclick = () => {
    const origins = buttons.map(button => button.getBoundingClientRect())
    get('skyMap').hidden = true
    get('skySignature').hidden = false
    get('returnStars').focus({preventScroll:true})
    writeName(origins)
  }
  get('readStars').onclick = () => {
    stopWriting()
    get('skySignature').hidden = true
    get('skyMap').hidden = false
    buttons[selected].focus({preventScroll:true})
  }
  get('starsMusic').onclick = () => music.click()
  get('closeStars').onclick = get('returnStars').onclick = () => dialog.close()
  dialog.onclose = () => {
    if (dialog.open) return
    stopWriting()
    syncLandscape()
    if (greetings[scene] && !dialogOpen()) scheduleMeteor()
  }
  motionPreference.addEventListener('change', () => {
    if (reduced) stopWriting()
  })
}
