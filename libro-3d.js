// Piezas rígidas de papel. Los vértices de cada silueta se expresan en
// coordenadas de 627 × 627, independientemente del archivo de origen.
const cutouts = {
  chairs:[
    // Sillón azul, sillón rojo.
    [[51,402],[52,319],[69,297],[117,287],[166,290],[192,303],[207,330],[212,370],[253,377],[276,389],[278,414],[266,431],[264,475],[254,503],[241,504],[239,481],[140,502],[136,523],[119,524],[115,496],[105,496],[105,438],[73,432]],
    [[348,382],[364,376],[404,378],[407,343],[422,318],[452,306],[508,307],[544,320],[554,345],[545,396],[540,435],[528,441],[519,506],[503,506],[501,489],[394,480],[388,502],[373,502],[375,473],[356,469],[359,428],[344,423],[339,398]]
  ],
  bells:[
    [[140,286],[168,253],[194,233],[217,221],[241,216],[273,226],[296,250],[306,280],[300,380],[304,445],[293,454],[260,456],[191,445],[169,444],[146,430],[85,400],[63,378],[72,364],[92,342]],
    [[324,331],[321,287],[332,252],[352,231],[381,218],[415,218],[440,232],[474,278],[522,335],[560,380],[550,396],[508,423],[459,449],[436,447],[366,460],[325,458]]
  ],
  stories:[
    // Casitas de la aldea y pliegue inferior del libro.
    [[305,254],[337,222],[357,226],[359,199],[373,159],[390,201],[390,229],[408,230],[436,264],[413,287],[367,291],[320,302],[318,262]],
    [[108,358],[116,336],[133,320],[167,317],[191,294],[246,293],[282,321],[274,337],[269,360],[226,376],[192,379],[154,378],[115,391],[114,360]],
    [[429,341],[451,318],[468,293],[499,290],[511,274],[522,289],[543,336],[529,338],[524,373],[499,386],[439,376],[440,339]],
    [[5,519],[42,433],[54,408],[102,393],[153,385],[213,392],[259,409],[293,435],[315,468],[334,437],[361,414],[431,386],[472,378],[516,382],[562,403],[617,515],[559,520],[410,521],[345,541],[314,580],[275,544],[211,525],[130,520]]
  ],
  hearts:[
    [[55,303],[56,261],[77,215],[120,186],[163,180],[193,194],[223,219],[261,188],[307,181],[344,199],[375,237],[391,284],[366,353],[306,414],[226,501],[171,441],[109,383],[74,348]],
    [[309,387],[319,340],[343,308],[382,295],[415,300],[449,322],[481,298],[515,297],[553,312],[577,347],[580,384],[566,421],[540,453],[454,547],[387,481],[343,450],[318,420]]
  ]
}

function layerPaper(panel, scene) {
  for (const vertices of cutouts[scene]) {
    const piece = document.createElement('i')
    const outline = vertices.map(([x,y]) => x/6.27+'% '+y/6.27+'%').join(',')
    const fold = Math.max(...vertices.map(([,y]) => y))/6.27
    piece.style.setProperty('--edge','polygon('+outline+')')
    piece.style.transformOrigin = '50% '+fold+'%'
    panel.append(piece)
  }
}

// Una copia solo visual conserva la impresión de la página que se levanta.
// Los controles y el foco pertenecen siempre al libro que queda debajo.
function paperBook(album,cover,spread) {
  const left = spread.querySelector('.albumLeft')
  const right = spread.querySelector('.albumRight')
  let flight
  const running = new Set()

  function stop() {
    for (const animation of running) animation.cancel()
    running.clear()
    flight?.remove()
    flight = null
  }
  function move(element,frames,duration,delay=0) {
    const motion = element.animate(frames,{
      duration,delay,fill:'backwards',easing:'cubic-bezier(.34,.06,.22,1)'
    })
    running.add(motion)
    motion.addEventListener('finish', () => running.delete(motion), {once:true})
    return motion
  }
  function print(node) {
    const copy = node.cloneNode(true)
    copy.removeAttribute('id')
    for (const child of copy.querySelectorAll('[id]')) child.removeAttribute('id')
    copy.querySelectorAll('[hidden]').forEach(child => child.remove())
    return copy
  }
  function place(element,rect) {
    Object.assign(element.style,{
      left:rect.left+'px',top:rect.top+'px',width:rect.width+'px',height:rect.height+'px'
    })
  }
  function liftArt(delay,foldPanel) {
    const panel = spread.querySelector('.paperPanel')
    if (!panel) return
    if (foldPanel) move(panel,[
      {transform:'rotateX(70deg)',opacity:0},
      {opacity:1,offset:.28},
      {transform:'rotateX(-3deg)',offset:.74},
      {transform:'rotateX(0deg)',opacity:1}
    ],530,delay)
    panel.querySelectorAll('i').forEach((piece,i) => {
      move(piece,[
        {transform:'rotateX(52deg)',opacity:0},
        {opacity:1,offset:.35},
        {transform:'rotateX(-6deg) translateZ(6px)',offset:.75},
        {transform:'rotateX(0deg) translateZ(0px)',opacity:1}
      ],490,delay+(foldPanel ? 125 : 0)+i*48)
    })
  }

  // En horizontal una hoja viaja entre dos páginas. En vertical gira
  // toda la hoja desde el borde del libro para aprovechar la pantalla.
  function turn(from,to,render) {
    stop()
    if (reduced || !cover.animate) return render()
    const single = matchMedia('(orientation:portrait)').matches
    const back = to < from
    const binding = from === -1 || to === -1
    const duration = binding ? 860 : 650
    const old = from === -1 ? cover : spread
    const oldRect = old.getBoundingClientRect()
    const full = single || binding
    const outgoing = print(full ? old : back ? left : right)
    const waiting = full ? null : print(back ? right : left)
    render()
    const target = to === -1 ? cover : spread
    const newRect = target.getBoundingClientRect()
    flight = document.createElement('div')
    flight.className = 'pageFlight'
    flight.inert = true
    flight.setAttribute('aria-hidden','true')
    const hinge = document.createElement('div')
    hinge.className = 'pageHinge'
    flight.append(hinge)
    album.append(flight)

    let frames
    if (full) {
      // Para volver a la portada se recorre la misma bisagra a la inversa.
      const start = back ? newRect : oldRect
      const end = back ? oldRect : newRect
      if (back) {
        place(outgoing,oldRect)
        outgoing.classList.add('waitingPage')
        flight.prepend(outgoing)
        move(outgoing,[{opacity:1,offset:.55},{opacity:0}],duration)
        move(target,[{opacity:0},{opacity:0}],duration)
      } else {
        move(target,[{opacity:0,transform:'scale(.94)'},{opacity:1,transform:'none'}],duration*.67)
      }
      const front = back ? print(target) : outgoing
      front.classList.add('paperFace')
      hinge.append(front)
      place(hinge,start)
      const x = end.left-start.left+(single ? 0 : end.width/2)
      const y = end.top-start.top
      const w = (single ? end.width : end.width/2)/start.width
      const h = end.height/start.height
      frames = [
        {transform:'none',opacity:1},
        {opacity:1,offset:single ? .6 : .78},
        {transform:'translate('+x+'px,'+y+'px) rotateY('+(single ? -121 : -176)+'deg) scale('+w+','+h+')',opacity:0}
      ]
      if (!single) {
        const inside = document.createElement('div')
        inside.className = 'albumLeft'
        inside.classList.add('paperFace','reverseFace')
        hinge.append(inside)
      }
      if (back) frames = frames.reverse().map(f => ({...f,offset:f.offset ? 1-f.offset : undefined}))
    } else {
      const stationary = back ? right : left
      const revealed = back ? left : right
      const holder = document.createElement('div')
      place(holder,stationary.getBoundingClientRect())
      holder.className = 'waitingPage'
      holder.append(waiting)
      flight.prepend(holder)
      place(hinge,revealed.getBoundingClientRect())
      const reverse = print(stationary)
      outgoing.classList.add('paperFace')
      reverse.classList.add('paperFace','reverseFace')
      hinge.append(outgoing,reverse)
      if (back) hinge.classList.add('hingeRight')
      frames = [{transform:'rotateY(0deg)'},{transform:'rotateY('+(back ? 180 : -180)+'deg)'}]
    }
    const shade = document.createElement('div')
    shade.className = 'foldShadow'
    hinge.append(shade)
    move(shade,[{opacity:0},{opacity:.42},{opacity:0}],duration)
    const motion = move(hinge,frames,duration)
    motion.effect.updateTiming({fill:"both"})
    const snapshot = flight
    motion.onfinish = () => {
      snapshot.remove()
      if (flight === snapshot) flight = null
    }
    // Si la ilustración ya llegó impresa en la hoja que giró, solo
    // se levantan sus figuras para no mostrar la misma página dos veces.
    if (to === -1) return
    if (single && back || !single && !back && !binding) liftArt(duration-40,false)
    else liftArt(single ? 170 : binding ? 585 : 80,true)
  }
  window.addEventListener('resize',stop)
  motionPreference.addEventListener('change',stop)
  return {turn,stop}
}
